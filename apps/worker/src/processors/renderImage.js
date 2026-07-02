const { createCanvas } = require("@napi-rs/canvas");
const { db } = require("@render-service/shared");
const { uploadBuffer } = require("../storage");

async function renderImage(job) {
  const { jobId } = job.data;
  console.log(`[Worker] Processing job ${jobId}`);

  // 1. Đọc payload từ DB
  const { rows } = await db.query("SELECT payload FROM jobs WHERE id = $1", [
    jobId,
  ]);
  if (rows.length === 0) throw new Error(`Job ${jobId} not found`);

  const { text, width, height } = rows[0].payload;

  // 2. Update status → processing
  await db.query(
    `UPDATE jobs SET status='processing', updated_at=NOW() WHERE id=$1`,
    [jobId],
  );

  // 3. Render PNG (tối giản)
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#e94560";
  ctx.font = `bold ${Math.floor(height / 5)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);

  const buffer = canvas.toBuffer("image/png");

  // 4. Upload lên MinIO
  const filename = `${jobId}.png`;
  const imageUrl = await uploadBuffer(filename, buffer);

  // 5. Update status → done
  await db.query(
    `UPDATE jobs SET status='done', image_url=$1, updated_at=NOW() WHERE id=$2`,
    [imageUrl, jobId],
  );

  console.log(`[Worker] Job ${jobId} done: ${imageUrl}`);
  return { imageUrl };
}

module.exports = renderImage;

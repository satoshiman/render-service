const { Worker } = require("bullmq");
const { redis, db } = require("@render-service/shared");
const renderImage = require("./processors/renderImage");

const worker = new Worker("render", renderImage, {
  connection: redis,
  concurrency: 5, // Xử lý 5 job song song
});

worker.on("completed", (job, result) => {
  console.log(`✅ Job ${job.id} completed:`, result.imageUrl);
});

worker.on("failed", async (job, err) => {
  console.error(
    `❌ Job ${job.id} failed (attempt ${job.attemptsMade}):`,
    err.message,
  );

  // Nếu đã hết retry → đánh dấu failed trong DB
  if (job.attemptsMade >= job.opts.attempts) {
    await db
      .query(
        `UPDATE jobs SET status='failed', retry_count=$1, updated_at=NOW() WHERE id=$2`,
        [job.attemptsMade, job.data.jobId],
      )
      .catch(console.error);
  }
});

worker.on("error", (err) => {
  console.error("Worker error:", err);
});

console.log("🤖 Worker started, waiting for jobs...");

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, closing worker...");
  await worker.close();
  process.exit(0);
});

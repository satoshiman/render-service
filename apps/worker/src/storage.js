const { Client } = require("minio");

const minio = new Client({
  endPoint: process.env.MINIO_ENDPOINT || "localhost",
  port: parseInt(process.env.MINIO_PORT || "9000"),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY || "minioadmin",
  secretKey: process.env.MINIO_SECRET_KEY || "minioadmin",
});

const BUCKET = "images";

async function ensureBucket() {
  const exists = await minio.bucketExists(BUCKET);
  if (!exists) {
    await minio.makeBucket(BUCKET);
    // Cho phép public read
    await minio.setBucketPolicy(
      BUCKET,
      JSON.stringify({
        Version: "2012-10-17",
        Statement: [
          {
            Effect: "Allow",
            Principal: { AWS: ["*"] },
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${BUCKET}/*`],
          },
        ],
      }),
    );
    console.log(`Bucket '${BUCKET}' created`);
  }
}

async function uploadBuffer(filename, buffer, contentType = "image/png") {
  await ensureBucket();
  await minio.putObject(BUCKET, filename, buffer, buffer.length, {
    "Content-Type": contentType,
  });
  return `${process.env.MINIO_PUBLIC_URL || "http://localhost:9000"}/${BUCKET}/${filename}`;
}

module.exports = { uploadBuffer };

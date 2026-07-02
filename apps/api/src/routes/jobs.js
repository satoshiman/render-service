const { Router } = require("express");
const { db, redis } = require("@render-service/shared");

const router = Router();
const CACHE_TTL = 30; // seconds

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const cacheKey = `job:${id}`;

  try {
    // 1. Check cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json({ ...JSON.parse(cached), source: "cache" });
    }

    // 2. Cache miss — query DB
    const { rows } = await db.query(
      `SELECT id, status, image_url, retry_count, created_at, updated_at
       FROM jobs WHERE id = $1`,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Job not found" });
    }

    const job = rows[0];

    // 3. Chỉ cache khi job đã xong (tránh cache status cũ)
    if (job.status === "done" || job.status === "failed") {
      await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(job));
    }

    res.json({ ...job, source: "db" });
  } catch (err) {
    console.error("GET /jobs/:id error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

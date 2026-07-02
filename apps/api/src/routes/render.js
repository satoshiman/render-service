const { Router } = require("express");
const { db, renderQueue } = require("@render-service/shared");

const router = Router();

router.post("/", async (req, res) => {
  const { text, width = 400, height = 200 } = req.body;

  if (!text) {
    return res.status(400).json({ error: "text is required" });
  }

  try {
    // Tạo job trong DB
    const { rows } = await db.query(
      `INSERT INTO jobs (payload) VALUES ($1) RETURNING id`,
      [JSON.stringify({ text, width, height })],
    );
    const jobId = rows[0].id;

    // Enqueue vào BullMQ
    await renderQueue.add("render-image", { jobId }, { jobId });

    res.status(202).json({ job_id: jobId, status: "pending" });
  } catch (err) {
    console.error("POST /render error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

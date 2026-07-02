const express = require("express");
const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/render", require("./routes/render"));
app.use("/jobs", require("./routes/jobs"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API running on :${PORT}`);
});

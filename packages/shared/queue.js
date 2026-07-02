const { Queue } = require("bullmq");
const redis = require("./redis");

const renderQueue = new Queue("render", {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000, // 2s, 4s, 8s
    },
    removeOnComplete: 100, // giữ 100 jobs gần nhất
    removeOnFail: 50,
  },
});

module.exports = renderQueue;

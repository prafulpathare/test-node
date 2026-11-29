const express = require('express');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const startTime = Date.now();

app.use(express.json());

// Basic & detailed health check endpoint
app.get('/health', async (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const memoryUsage = process.memoryUsage();

  // Optional: verify downstream dependencies (e.g., database, cache)
  let dbHealthy = true;
  try {
    // await db.raw('SELECT 1');
  } catch (err) {
    dbHealthy = false;
  }

  const healthStatus = {
    status: dbHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptimeSeconds,
    processUptimeSeconds: Math.floor(process.uptime()),
    host: os.hostname(),
    memory: {
      rssMB: Number((memoryUsage.rss / 1024 / 1024).toFixed(2)),
      heapUsedMB: Number((memoryUsage.heapUsed / 1024 / 1024).toFixed(2)),
      heapTotalMB: Number((memoryUsage.heapTotal / 1024 / 1024).toFixed(2)),
    },
    checks: {
      database: dbHealthy ? 'up' : 'down',
    },
  };

  const httpStatus = dbHealthy ? 200 : 503;
  res.status(httpStatus).json(healthStatus);
});

// Lightweight liveness probe for container orchestrators (Kubernetes, Docker)
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'alive' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

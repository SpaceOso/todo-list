const express = require('express');
const { checkDbHealth } = require('../db');
const { setDbHealth } = require('../metrics');

const router = express.Router();
const startTime = Date.now();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    version: process.env.APP_VERSION || 'dev',
    timestamp: new Date().toISOString(),
  });
});

router.get('/ready', async (_req, res) => {
  const db = await checkDbHealth();
  setDbHealth(db.healthy);

  if (!db.healthy) {
    return res.status(503).json({
      status: 'not_ready',
      checks: { database: db },
    });
  }

  res.json({
    status: 'ready',
    checks: { database: db },
  });
});

module.exports = router;

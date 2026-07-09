const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const promBundle = require('express-prom-bundle');
const logger = require('./logger');
const { register } = require('./metrics');
const healthRoutes = require('./routes/health');
const todoRoutes = require('./routes/todos');

function createApp() {
  const app = express();

  app.use(pinoHttp({ logger }));
  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
  app.use(express.json({ limit: '1mb' }));

  app.use(
    promBundle({
      includeMethod: true,
      includePath: true,
      includeStatusCode: true,
      promRegistry: register,
      metricsPath: '/metrics',
      normalizePath: [['^/api/todos/[0-9a-f-]+', '/api/todos/#id']],
    })
  );

  app.use(healthRoutes);
  app.use('/api/todos', todoRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'not found' });
  });

  app.use((err, _req, res, _next) => {
    logger.error({ err }, 'Unhandled error');
    res.status(500).json({ error: 'internal server error' });
  });

  return app;
}

module.exports = { createApp };

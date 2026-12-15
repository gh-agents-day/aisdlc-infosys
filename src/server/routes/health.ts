import { Router } from 'express';
import { config } from '../config.js';

export function healthRouter(): Router {
  const router = Router();

  router.get('/healthz', (_req, res) => {
    res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
  });

  router.get('/api/version', (_req, res) => {
    res.json({
      version: config.version,
      commit: config.commit,
      environment: config.environment,
    });
  });

  return router;
}

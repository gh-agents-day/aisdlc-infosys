import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import type { Store } from './store/types.js';
import { config } from './config.js';
import { healthRouter } from './routes/health.js';
import { playersRouter } from './routes/players.js';
import { scoresRouter } from './routes/scores.js';
import { leaderboardRouter } from './routes/leaderboard.js';
import { replaysRouter } from './routes/replays.js';

export function createApp(store: Store): Express {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.use(healthRouter());
  app.use('/api/players', playersRouter(store));
  app.use('/api/scores', scoresRouter(store));
  app.use('/api/leaderboard', leaderboardRouter(store));
  app.use('/api/replays', replaysRouter());

  // Serve the built game (vite build -> dist/public) in production.
  if (fs.existsSync(config.staticDir)) {
    app.use(express.static(config.staticDir));
    app.get('/{*splat}', (_req, res) => res.sendFile(path.join(config.staticDir, 'index.html')));
  }

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  });

  return app;
}

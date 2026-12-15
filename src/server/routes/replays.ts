import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

// Ghost replays: recorded runs that players can race against.
export function replaysRouter(): Router {
  const router = Router();

  router.get('/:file', (req, res) => {
    const filePath = path.join(config.replayDir, req.params.file);
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        res.status(404).json({ error: 'replay not found' });
        return;
      }
      res.type('application/json').send(data);
    });
  });

  return router;
}

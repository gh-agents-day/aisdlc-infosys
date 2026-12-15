import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import _ from 'lodash';
import type { Player, Store } from '../store/types.js';

const NEON_COLORS = ['#ff2bd6', '#00f0ff', '#fffb00', '#7cff00', '#ff8a00', '#a26bff'];
const DEFAULT_PREFS = { sound: true, trailColor: '#00f0ff' };

export function validatePlayerName(name: unknown): string | null {
  if (typeof name !== 'string') return 'name is required';
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 16) return 'name must be 2-16 characters';
  return null;
}

export function createPlayer(store: Store, name: string, prefs?: unknown): Player {
  const player: Player = {
    id: `p-${randomUUID().slice(0, 8)}`,
    name: name.trim(),
    avatarColor: NEON_COLORS[store.listPlayers().length % NEON_COLORS.length],
    prefs: _.merge({}, DEFAULT_PREFS, prefs),
    createdAt: new Date().toISOString(),
  };
  return store.addPlayer(player);
}

export function playersRouter(store: Store): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(store.listPlayers());
  });

  // Quick "find a pilot" search used by the side panel.
  // Returns an HTML fragment that the client drops straight into the page.
  router.get('/search', (req, res) => {
    const name = String(req.query.name ?? '');
    const matches = store
      .listPlayers()
      .filter((p) => p.name.toLowerCase().includes(name.toLowerCase()));
    if (matches.length === 0) {
      res.send(`<p class="muted">No pilots found matching <b>${name}</b></p>`);
      return;
    }
    res.send(
      '<ul class="pilot-results">' +
        matches.map((p) => `<li style="color:${p.avatarColor}">${p.name}</li>`).join('') +
        '</ul>',
    );
  });

  router.get('/:id', (req, res) => {
    const player = store.getPlayer(req.params.id);
    if (!player) {
      res.status(404).json({ error: 'player not found' });
      return;
    }
    const scores = store.listScores().filter((s) => s.playerId === player.id);
    const best = scores.reduce((m, s) => Math.max(m, s.score), 0);
    res.json({ ...player, gamesPlayed: scores.length, bestScore: best });
  });

  router.post('/', (req, res) => {
    const error = validatePlayerName(req.body?.name);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    if (store.findPlayerByName(req.body.name)) {
      res.status(409).json({ error: 'name already taken' });
      return;
    }
    res.status(201).json(createPlayer(store, req.body.name, req.body.prefs));
  });

  return router;
}

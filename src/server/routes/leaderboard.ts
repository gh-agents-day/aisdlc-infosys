import { Router } from 'express';
import type { LeaderboardRow, Store } from '../store/types.js';

/** Best score per player, highest first. */
export function buildLeaderboard(store: Store, limit = 10): LeaderboardRow[] {
  const best = new Map<string, LeaderboardRow>();
  for (const s of store.listScores()) {
    const current = best.get(s.playerId);
    if (!current || s.score > current.score) {
      best.set(s.playerId, {
        rank: 0,
        playerId: s.playerId,
        playerName: s.playerName,
        avatarColor: store.getPlayer(s.playerId)?.avatarColor ?? '#ffffff',
        score: s.score,
        distance: s.distance,
        createdAt: s.createdAt,
      });
    }
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

export function leaderboardRouter(store: Store): Router {
  const router = Router();
  router.get('/', (req, res) => {
    const limit = Math.min(Number(req.query.limit ?? 10) || 10, 100);
    res.json(buildLeaderboard(store, limit));
  });
  return router;
}

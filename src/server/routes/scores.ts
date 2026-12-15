import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import type { RunStats, Store } from '../store/types.js';
import { calculateScore } from '../scoring.js';
import { createPlayer, validatePlayerName } from './players.js';
import { buildLeaderboard } from './leaderboard.js';

const STAT_FIELDS: (keyof RunStats)[] = ['distance', 'orbs', 'nearMisses', 'maxCombo', 'durationMs'];

export function parseRunStats(body: Record<string, unknown>): RunStats | string {
  const out: Partial<RunStats> = {};
  for (const field of STAT_FIELDS) {
    const v = body[field];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      return `${field} must be a non-negative number`;
    }
    out[field] = Math.floor(v);
  }
  return out as RunStats;
}

export function scoresRouter(store: Store): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const nameError = validatePlayerName(body.playerName);
    if (nameError) {
      res.status(400).json({ error: nameError });
      return;
    }
    const stats = parseRunStats(body);
    if (typeof stats === 'string') {
      res.status(400).json({ error: stats });
      return;
    }

    const playerName = String(body.playerName);
    const player = store.findPlayerByName(playerName) ?? createPlayer(store, playerName);
    const score = calculateScore(
      stats.distance,
      stats.orbs,
      stats.nearMisses,
      stats.maxCombo,
      stats.durationMs,
    );

    const entry = store.addScore({
      id: randomUUID(),
      playerId: player.id,
      playerName: player.name,
      score,
      ...stats,
      createdAt: new Date().toISOString(),
    });

    const board = buildLeaderboard(store, 100);
    const rank = board.find((r) => r.playerId === player.id)?.rank ?? null;
    res.status(201).json({ entry, rank, personalBest: rank !== null && board[rank - 1].score === score });
  });

  return router;
}

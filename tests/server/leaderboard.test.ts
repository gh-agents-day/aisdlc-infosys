import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app';
import { JsonStore } from '../../src/server/store/jsonStore';

describe('GET /api/leaderboard', () => {
  it('returns the best score per player, highest first', async () => {
    const app = createApp(new JsonStore());
    const res = await request(app).get('/api/leaderboard');
    expect(res.status).toBe(200);
    expect(res.body[0].playerName).toBe('NovaKat');
    expect(res.body[0].rank).toBe(1);
    const names = res.body.map((r: { playerName: string }) => r.playerName);
    expect(new Set(names).size).toBe(names.length);
  });
});

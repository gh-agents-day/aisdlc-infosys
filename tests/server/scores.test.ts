import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app';
import { JsonStore } from '../../src/server/store/jsonStore';

describe('POST /api/scores', () => {
  it('records a run and returns the official score and rank', async () => {
    const app = createApp(new JsonStore());
    const res = await request(app)
      .post('/api/scores')
      .send({ playerName: 'Tester', distance: 1200, orbs: 4, nearMisses: 2, maxCombo: 3, durationMs: 60000 });
    expect(res.status).toBe(201);
    expect(res.body.entry.score).toBeGreaterThan(0);
    expect(res.body.rank).toBeTypeOf('number');
  });
});

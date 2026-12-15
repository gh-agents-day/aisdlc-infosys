---
name: api-unit-tests
description: Patterns for writing Vitest + supertest tests for the Neon Drift Express API and pure modules (scoring, store, engine). Use when adding or improving tests or raising coverage.
---
# Writing tests for Neon Drift

## API tests
```ts
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app';
import { JsonStore } from '../../src/server/store/jsonStore';

describe('POST /api/players', () => {
  it('rejects a 1-character name with 400', async () => {
    const app = createApp(new JsonStore()); // fresh, in-memory, seeded
    const res = await request(app).post('/api/players').send({ name: 'x' });
    expect(res.status).toBe(400);
  });
});
```
- Build a **new** app per test when the test writes data, so tests stay isolated.
- Seed data (`src/server/store/seed.ts`): NovaKat is #1 with 18,450 points.

## Pure-function tests
- `calculateScore(distance, orbs, nearMisses, maxCombo, durationMs, mode?)`. Use the table in TSD §5.2 and cover every boundary (1000/3000 distance, 10/25 orbs, combo 5/10, anti-cheat ratio 0.5).
- Use `it.each` tables for boundaries.

## Running
- `npm test` runs everything. `npx vitest run tests/server/scoring.test.ts` runs one file.
- `npm run coverage` prints a table. The gate thresholds are in `vitest.config.ts`.

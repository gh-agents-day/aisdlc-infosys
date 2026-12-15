import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app';
import { JsonStore } from '../../src/server/store/jsonStore';

describe('health endpoints', () => {
  const app = createApp(new JsonStore());

  it('GET /healthz returns ok', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/version returns version info', async () => {
    const res = await request(app).get('/api/version');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('version');
    expect(res.body).toHaveProperty('environment');
  });
});

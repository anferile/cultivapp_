/**
 * Integration smoke test - boots the express app (without DB) and hits /health.
 * Works without a running database because /health does not query Prisma.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';

const request = require('supertest');
const app = require('../../src/app');

describe('GET /api/v1/health', () => {
  test('responds with ok status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  test('404 on unknown route', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
  });

  test('protected route requires token', async () => {
    const res = await request(app).get('/api/v1/crops');
    expect(res.status).toBe(401);
  });
});

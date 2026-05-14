process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';

const request = require('supertest');
const app = require('../../src/app');

describe('Body validation', () => {
  test('login with missing fields returns 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  test('register with short password returns 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ fullName: 'X', email: 'a@b.com', password: '123' });
    expect(res.status).toBe(400);
  });
});

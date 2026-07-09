const request = require('supertest');
const express = require('express');
const authRoutes = require('../src/routes/authRoutes');

const app = express();
app.use(express.json());
app.use('/api/v1/auth', authRoutes);

describe('Auth API Validation Tests', () => {
  it('should return 400 for incomplete registration data', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        phone: '+998901234567'
        // Missing password and other fields
      });
    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 for incomplete login data', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        phone: '+998901234567'
      });
    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
  });
});

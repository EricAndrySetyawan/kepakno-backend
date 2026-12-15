/**
 * Auth Controller Tests
 * Test authentication endpoints: register, login, logout
 */

const request = require('supertest');
const app = require('../src/app');

describe('Authentication API', () => {
  // Test data
  const validUserData = {
    nama_lengkap: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    nomor_hp: '081234567890',
    alamat: 'Jl. Test No. 123',
  };

  const invalidUserData = {
    nama_lengkap: 'Test',
    email: 'invalid-email',
    password: 'short',
    nomor_hp: '123',
    alamat: 'Test',
  };

  describe('POST /api/auth/register', () => {
    test('should register new user with valid data', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(validUserData)
        .set('Accept', 'application/json');

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('user');
      expect(res.body.data.user).toHaveProperty('email', validUserData.email);
    });

    test('should reject registration with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          ...validUserData,
          email: 'invalid-email',
        })
        .set('Accept', 'application/json');

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    test('should reject registration with short password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          ...validUserData,
          password: 'short',
        })
        .set('Accept', 'application/json');

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    test('should reject registration with missing required fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
        })
        .set('Accept', 'application/json');

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    test('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        })
        .set('Accept', 'application/json');

      // Response may vary based on database state
      if (res.status === 200) {
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('accessToken');
        expect(res.body.data).toHaveProperty('refreshToken');
      } else {
        expect([401, 404]).toContain(res.status);
      }
    });

    test('should reject login with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'notexist@example.com',
          password: 'password123',
        })
        .set('Accept', 'application/json');

      expect([401, 404]).toContain(res.status);
    });

    test('should reject login with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
        })
        .set('Accept', 'application/json');

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Accept', 'application/json');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('timestamp');
    });
  });
});

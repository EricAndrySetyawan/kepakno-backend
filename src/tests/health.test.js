const request = require('supertest');
const app = require('../app');

describe('Health Check Endpoint', () => {
  it('should return health status', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      message: 'API is running',
    });

    expect(response.body.timestamp).toBeDefined();
  });

  it('should handle 404 for unknown endpoints', async () => {
    const response = await request(app)
      .get('/api/unknown-endpoint')
      .expect(404);

    expect(response.body).toEqual({
      success: false,
      message: 'Endpoint tidak ditemukan',
    });
  });
});

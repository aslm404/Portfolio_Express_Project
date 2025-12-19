import { describe, it, expect, beforeAll } from '@jest/globals';
import request from 'supertest';
import app from '../../index.js';

describe('Health Check Endpoint', () => {
  beforeAll(async () => {
    // Wait for app to initialize (database, etc.)
    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });
  });

  it('should return 200 status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
  });

  it('should return JSON with status ok', async () => {
    const response = await request(app).get('/health');
    expect(response.body.status).toBe('ok');
    expect(response.body.timestamp).toBeDefined();
    expect(response.body.uptime).toBeDefined();
  });
});


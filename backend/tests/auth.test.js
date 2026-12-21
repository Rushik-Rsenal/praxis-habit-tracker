import 'dotenv/config';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import * as userRepo from '../src/repositories/userRepository.js';
import * as categoryRepo from '../src/repositories/categoryRepository.js';

// Mock the repository layer so tests don't write to real Firestore
vi.mock('../src/repositories/userRepository.js');
vi.mock('../src/repositories/categoryRepository.js');

describe('Auth & Protected Categories', () => {
  let token;

  beforeEach(() => {
    vi.clearAllMocks();
    // Fallback secret in case JWT_SECRET isn't set in the test environment
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';
  });

  // 1. Registering a User
  it('POST /api/auth/register creates a user and returns a JWT token', async () => {
    userRepo.findUserByEmail.mockResolvedValue(null);
    userRepo.createUser.mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      passwordHash: 'hashed-password',
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toEqual({
      id: 'user-123',
      email: 'test@example.com',
    });
    expect(res.body.user).not.toHaveProperty('passwordHash');

    // Save the token to reuse in the authorized categories test
    token = res.body.token;
  });

  // 2. Confirm categories are locked out with no auth header
  it('GET /api/categories returns 401 when no Authorization header is provided', async () => {
    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
    expect(categoryRepo.findCategoriesByUserId).not.toHaveBeenCalled();
  });

  // 3. Success case when authorization works
  it('GET /api/categories returns 200 and user categories with a valid Bearer token', async () => {
    const mockCategories = [
      { id: 'cat-1', userId: 'user-123', name: 'Fitness' },
    ];
    categoryRepo.findCategoriesByUserId.mockResolvedValue(mockCategories);

    const res = await request(app)
      .get('/api/categories')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockCategories);
    expect(categoryRepo.findCategoriesByUserId).toHaveBeenCalledWith('user-123');
  });
});
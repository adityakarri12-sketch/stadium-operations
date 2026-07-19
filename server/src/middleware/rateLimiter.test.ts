import { describe, it, expect, vi } from 'vitest';
import { rateLimiter } from './rateLimiter';
import { Request, Response, NextFunction } from 'express';

describe('Rate Limiter Middleware Tests', () => {
  it('allows request within limit and calls next()', () => {
    const req = { ip: '127.0.0.1' } as Request;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;

    rateLimiter(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});

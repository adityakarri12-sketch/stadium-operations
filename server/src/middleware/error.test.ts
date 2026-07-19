import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { errorHandler } from './error';

describe('errorHandler', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it('preserves custom http status codes', () => {
    process.env.NODE_ENV = 'development';

    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const err = new Error('teapot') as Error & { statusCode: number };
    err.statusCode = 418;

    errorHandler(err, {} as Request, res, vi.fn() as NextFunction);

    expect(status).toHaveBeenCalledWith(418);
    expect(json).toHaveBeenCalledWith({ success: false, message: 'teapot' });
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('hides internal error details in production', () => {
    process.env.NODE_ENV = 'production';

    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;

    errorHandler(new Error('database exploded'), {} as Request, res, vi.fn() as NextFunction);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: 'An unexpected error occurred on the server.',
    });
  });
});
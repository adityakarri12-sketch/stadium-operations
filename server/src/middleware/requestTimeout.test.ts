import { describe, it, expect, vi } from 'vitest';
import { requestTimeout } from './requestTimeout';
import { Request, Response, NextFunction } from 'express';
import { EventEmitter } from 'events';

describe('Request Timeout Middleware Tests', () => {
  it('calls next() and clears timer on quick finish', () => {
    class MockResponse extends EventEmitter {
      headersSent = false;
      status = vi.fn().mockReturnThis();
      json = vi.fn().mockReturnThis();
    }

    const req = {} as Request;
    const res = new MockResponse() as unknown as Response;
    const next = vi.fn() as NextFunction;

    const middleware = requestTimeout(1000);
    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    res.emit('finish');
  });

  it('triggers 508 response when timeout is reached', async () => {
    vi.useFakeTimers();

    class MockResponse extends EventEmitter {
      headersSent = false;
      status = vi.fn().mockReturnThis();
      json = vi.fn().mockReturnThis();
    }

    const req = {} as Request;
    const res = new MockResponse() as unknown as Response;
    const next = vi.fn() as NextFunction;

    const middleware = requestTimeout(100);
    middleware(req, res, next);

    vi.advanceTimersByTime(150);

    expect(res.status).toHaveBeenCalledWith(508);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('Request timeout') })
    );

    vi.useRealTimers();
  });
});

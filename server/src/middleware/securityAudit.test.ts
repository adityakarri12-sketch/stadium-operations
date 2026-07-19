import { describe, it, expect, vi } from 'vitest';
import { securityAuditLogger } from './securityAudit';
import { Request, Response, NextFunction } from 'express';
import { EventEmitter } from 'events';

describe('Security Audit Middleware Tests', () => {
  it('logs audit warning on HTTP 4xx error response', () => {
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    class MockResponse extends EventEmitter {
      statusCode = 400;
    }

    const req = {
      method: 'POST',
      path: '/api/incident',
      ip: '192.168.1.1',
      get: () => 'TestAgent',
    } as unknown as Request;

    const res = new MockResponse() as unknown as Response;
    const next = vi.fn() as NextFunction;

    securityAuditLogger(req, res, next);
    expect(next).toHaveBeenCalled();

    // Trigger finish event
    res.emit('finish');

    expect(consoleSpy).toHaveBeenCalledWith('[SECURITY AUDIT]', expect.stringContaining('HTTP 400'));
    consoleSpy.mockRestore();
  });
});

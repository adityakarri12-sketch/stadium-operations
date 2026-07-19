import { Request, Response, NextFunction } from 'express';

interface SecurityAuditLog {
  timestamp: string;
  method: string;
  path: string;
  ip: string;
  userAgent?: string;
  status?: number;
  message?: string;
}

export const securityAuditLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    if (res.statusCode >= 400) {
      const log: SecurityAuditLog = {
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        ip: req.ip || req.socket.remoteAddress || 'unknown',
        userAgent: req.get('user-agent'),
        status: res.statusCode,
        message: `HTTP ${res.statusCode} (${duration}ms)`,
      };
      // Log security relevant events (e.g. rate limit, validation failure, 4xx, 5xx)
      console.warn('[SECURITY AUDIT]', JSON.stringify(log));
    }
  });

  next();
};

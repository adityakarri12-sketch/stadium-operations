import { Request, Response, NextFunction } from 'express';

const DEFAULT_TIMEOUT_MS = 15000;

export const requestTimeout = (timeoutMs: number = DEFAULT_TIMEOUT_MS) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        res.status(508).json({
          success: false,
          error: 'Request timeout: server took too long to respond.',
        });
      }
    }, timeoutMs);

    res.on('finish', () => clearTimeout(timer));
    res.on('close', () => clearTimeout(timer));

    next();
  };
};

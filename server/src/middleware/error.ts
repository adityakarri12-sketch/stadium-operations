import { Request, Response, NextFunction } from 'express';

interface HttpError extends Error {
  statusCode?: number;
  status?: number;
}

const getStatusCode = (error: HttpError): number => {
  const statusCode = error.statusCode ?? error.status ?? 500;
  return Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 600 ? statusCode : 500;
};

export const errorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err instanceof Error ? err.stack || err.message : err);

  const error = err as HttpError;
  const statusCode = getStatusCode(error);
  const isProduction = process.env.NODE_ENV === 'production';
  const message = isProduction
    ? 'An unexpected error occurred on the server.'
    : err instanceof Error
      ? err.message || 'Internal Server Error'
      : 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
  });
};

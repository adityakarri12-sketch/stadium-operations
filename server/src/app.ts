import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import chatRoutes from './routes/chat';
import apiRoutes from './routes/api';
import analyticsRoutes from './routes/analytics';
import { errorHandler } from './middleware/error';
import { securityAuditLogger } from './middleware/securityAudit';
import { requestTimeout } from './middleware/requestTimeout';

const app = express();

app.set('trust proxy', 1);

// Security Middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", 'http://localhost:*', 'https://*.netlify.app'],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

app.disable('x-powered-by');

// Extra Security Headers & Timeout Guards
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  next();
});

app.use(requestTimeout(15000));

const allowedOrigins = env.CLIENT_ORIGIN
  ? env.CLIENT_ORIGIN.split(',').map((o) => o.trim())
  : ['http://localhost:5173', 'http://localhost:4173'];

const hasWildcard = allowedOrigins.includes('*');

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (hasWildcard) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: Origin ${origin} not allowed`));
    },
    credentials: !hasWildcard,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(securityAuditLogger);

// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api', apiRoutes);

// 404 Fallback Guard
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// Global Error Handler
app.use(errorHandler);

export default app;

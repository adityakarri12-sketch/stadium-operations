# 🛡️ Security Policy & Hardening Specifications

## Security Overview
The **FIFA World Cup 2026™ Smart Stadium Platform** adopts zero-trust defense-in-depth principles.

---

## 🔒 Implemented Security Controls

### 1. Content Security Policy (CSP) & HTTP Headers
- **Helmet Middleware**: Enforces strict CSP directives (`default-src 'self'`).
- **Forbidden Headers**: Strips `X-Powered-By` header to prevent stack fingerprinting.
- **Resource Protection Headers**:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(self), geolocation=()`

### 2. Request Timeout & Rate Limiting
- **15-Second Timeout Guard**: `server/src/middleware/requestTimeout.ts` prevents Slowloris connection exhaustion.
- **Rate Limiter**: Token-bucket algorithm (`server/src/middleware/rateLimiter.ts`) enforcing per-IP request limits.

### 3. Prompt Injection Defense
- **Input Sanitization**: `server/src/services/gemini.ts` strips prompt override commands (`ignore previous instructions`, `<script>`, system overrides).
- **Output Escaping**: Sanitizes markdown/HTML outputs to prevent DOM XSS vulnerabilities.

### 4. Input & Schema Validation
- **Zod Validation**: `server/src/config/env.ts` validates environment variables on application startup.
- **Prisma Parameterization**: Encapsulated database queries via `stadiumRepository.ts` eliminating SQL injection vectors.

### 5. Security Audit Logging
- **Audit Logger**: `server/src/middleware/securityAudit.ts` logs all failed authorization attempts and HTTP 4xx/5xx responses with client IP, timestamp, and request path.

import { describe, it, expect } from 'vitest';
import { env } from './env';

describe('Server Env Configuration', () => {
  it('should parse default PORT and NODE_ENV', () => {
    expect(env).toBeDefined();
    expect(typeof env.PORT).toBe('number');
    expect(['development', 'test', 'production']).toContain(env.NODE_ENV);
  });
});

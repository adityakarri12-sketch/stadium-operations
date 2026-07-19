import { describe, it, expect, beforeEach } from 'vitest';
import {
  readStoredSession,
  writeStoredSession,
  clearStoredSession,
  readStoredProfile,
  writeStoredProfile,
} from './sessionStorage';

describe('sessionStorage utility', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('writes and reads valid session with TTL', () => {
    writeStoredSession('session_123', 60000); // 1 min TTL
    const session = readStoredSession();
    expect(session).not.toBeNull();
    expect(session?.token).toBe('session_123');
  });

  it('returns null and clears expired session', () => {
    writeStoredSession('session_expired', -1000); // already expired
    const session = readStoredSession();
    expect(session).toBeNull();
  });

  it('clears stored session', () => {
    writeStoredSession('session_123', 60000);
    clearStoredSession();
    expect(readStoredSession()).toBeNull();
  });

  it('reads stored user profile or returns fallback', () => {
    const fallbackProfile = {
      name: 'Fallback User',
      preferredLanguage: 'en' as const,
      accessibilityPreference: 'none' as const,
      ticketSection: 'General',
      seatNumber: 'A1',
    };

    const profile = readStoredProfile(fallbackProfile);
    expect(profile.name).toBe('Fallback User');

    writeStoredProfile({
      ...fallbackProfile,
      name: 'Updated User',
    });

    const updated = readStoredProfile(fallbackProfile);
    expect(updated.name).toBe('Updated User');
  });
});

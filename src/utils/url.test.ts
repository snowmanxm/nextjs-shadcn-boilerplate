import { describe, expect, it } from 'vitest';

import { joinUrl, sanitizeReturnTo } from './url';

describe('url helpers', () => {
  it('joins relative and absolute URL segments cleanly', () => {
    expect(joinUrl('/api', '/auth/session')).toBe('/api/auth/session');
    expect(joinUrl('http://localhost:5000/', '/api/:path*')).toBe(
      'http://localhost:5000/api/:path*',
    );
    expect(joinUrl('/api/v1', '/users')).toBe('/api/v1/users');
    expect(joinUrl(undefined, null, '')).toBe('');
  });

  it('sanitizes returnTo paths and rejects open redirects', () => {
    expect(sanitizeReturnTo('/dashboard?tab=overview')).toBe('/dashboard?tab=overview');
    expect(sanitizeReturnTo('https://evil.example/steal')).toBe('/');
    expect(sanitizeReturnTo('//evil.example/steal')).toBe('/');
    expect(sanitizeReturnTo('/\\evil.example')).toBe('/');
    expect(sanitizeReturnTo(null, '/home')).toBe('/home');
  });
});

import { describe, expect, it } from 'vitest';

import { createContentSecurityPolicy } from './content-security-policy';

describe('createContentSecurityPolicy', () => {
  it('injects the nonce and production hardening directives by default', () => {
    const policy = createContentSecurityPolicy('test-nonce');

    expect(policy).toContain("script-src 'self' 'nonce-test-nonce' 'strict-dynamic'");
    expect(policy).toContain("style-src 'self' 'nonce-test-nonce'");
    expect(policy).toContain('upgrade-insecure-requests');
    expect(policy).not.toContain("'unsafe-eval'");
  });

  it('allows dev eval, inline dev styles, and local http/ws connections in development mode', () => {
    const policy = createContentSecurityPolicy('dev-nonce', true);

    expect(policy).toContain("script-src 'self' 'nonce-dev-nonce' 'strict-dynamic' 'unsafe-eval'");
    expect(policy).toContain("style-src 'self' 'unsafe-inline'");
    expect(policy).not.toContain("style-src 'self' 'nonce-dev-nonce'");
    expect(policy).toContain("connect-src 'self' https: wss: http: ws:");
    expect(policy).not.toContain('upgrade-insecure-requests');
  });
});

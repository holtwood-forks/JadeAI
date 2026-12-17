import { describe, expect, it } from 'vitest';
import { DESKTOP_API_TOKEN_HEADER, validateDesktopLoopbackHeaders } from './desktop-loopback';

const env = {
  JADE_RUNTIME: 'desktop',
  PORT: '30567',
  JADE_DESKTOP_TOKEN: 'secret-token',
};

function headers(values: Record<string, string>) {
  return new Headers(values);
}

describe('validateDesktopLoopbackHeaders', () => {
  it('allows non-desktop runtimes without desktop headers', () => {
    expect(validateDesktopLoopbackHeaders(headers({}), { JADE_RUNTIME: undefined })).toEqual({ ok: true });
  });

  it('accepts the exact loopback host and launch token', () => {
    expect(validateDesktopLoopbackHeaders(headers({
      host: '127.0.0.1:30567',
      [DESKTOP_API_TOKEN_HEADER]: 'secret-token',
    }), env)).toEqual({ ok: true });
  });

  it.each([
    ['attacker.example:30567', 'secret-token'],
    ['127.0.0.1:30568', 'secret-token'],
    ['localhost:30567', 'secret-token'],
    ['127.0.0.1:30567', 'wrong-token'],
    ['127.0.0.1:30567', ''],
  ])('rejects host/token combination %s / %s', (host, token) => {
    const values: Record<string, string> = { host };
    if (token) values[DESKTOP_API_TOKEN_HEADER] = token;
    expect(validateDesktopLoopbackHeaders(headers(values), env).ok).toBe(false);
  });

  it('fails closed when the desktop token or port is missing from the environment', () => {
    const valid = headers({ host: '127.0.0.1:30567', [DESKTOP_API_TOKEN_HEADER]: 'secret-token' });
    expect(validateDesktopLoopbackHeaders(valid, { ...env, PORT: undefined }).ok).toBe(false);
    expect(validateDesktopLoopbackHeaders(valid, { ...env, JADE_DESKTOP_TOKEN: undefined }).ok).toBe(false);
  });
});

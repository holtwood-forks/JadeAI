import type { Session } from 'electron';
import { describe, expect, it, vi } from 'vitest';
import { DESKTOP_API_TOKEN_HEADER, installDesktopApiTokenInjection } from './desktop-api-token';

type Listener = (
  details: { url: string; requestHeaders: Record<string, string> },
  callback: (response: { requestHeaders: Record<string, string> }) => void,
) => void;

function install(token = 'secret-token') {
  let listener: Listener | undefined;
  const targetSession = {
    webRequest: {
      onBeforeSendHeaders: vi.fn((candidate: Listener) => {
        listener = candidate;
      }),
    },
  } as unknown as Session;
  const injection = installDesktopApiTokenInjection(targetSession, token);
  if (!listener) throw new Error('listener was not registered');
  return { injection, listener };
}

function send(listener: Listener, url: string, requestHeaders: Record<string, string> = {}) {
  let response: { requestHeaders: Record<string, string> } | undefined;
  listener({ url, requestHeaders }, (candidate) => {
    response = candidate;
  });
  if (!response) throw new Error('listener did not invoke callback');
  return response.requestHeaders;
}

describe('installDesktopApiTokenInjection', () => {
  it('injects the token only after the trusted loopback origin is known', () => {
    const { injection, listener } = install();
    expect(send(listener, 'http://127.0.0.1:30567/api/resume')[DESKTOP_API_TOKEN_HEADER]).toBeUndefined();

    injection.setTrustedOrigin('http://127.0.0.1:30567');
    expect(send(listener, 'http://127.0.0.1:30567/api/resume')[DESKTOP_API_TOKEN_HEADER]).toBe('secret-token');
  });

  it('does not leak the token to another origin, port or malformed URL', () => {
    const { injection, listener } = install();
    injection.setTrustedOrigin('http://127.0.0.1:30567');

    for (const url of [
      'https://example.com/api/resume',
      'http://127.0.0.1:30568/api/resume',
      'http://localhost:30567/api/resume',
      'not a url',
    ]) {
      expect(send(listener, url)[DESKTOP_API_TOKEN_HEADER]).toBeUndefined();
    }
  });

  it('overwrites any renderer-supplied case-variant of the credential header', () => {
    const { injection, listener } = install();
    injection.setTrustedOrigin('http://127.0.0.1:30567');

    const headers = send(listener, 'http://127.0.0.1:30567/api/resume', {
      'X-Jade-Desktop-Token': 'forged',
    });
    expect(headers['X-Jade-Desktop-Token']).toBeUndefined();
    expect(headers[DESKTOP_API_TOKEN_HEADER]).toBe('secret-token');
  });

  it('stops injecting when the trusted origin is cleared', () => {
    const { injection, listener } = install();
    injection.setTrustedOrigin('http://127.0.0.1:30567');
    injection.setTrustedOrigin(null);
    expect(send(listener, 'http://127.0.0.1:30567/api/resume')[DESKTOP_API_TOKEN_HEADER]).toBeUndefined();
  });

  it('rotates the injected token when a new server attempt starts', () => {
    const { injection, listener } = install('first-token');
    injection.setTrustedOrigin('http://127.0.0.1:30567');
    injection.setToken('second-token');

    expect(send(listener, 'http://127.0.0.1:30567/api/resume')[DESKTOP_API_TOKEN_HEADER]).toBe('second-token');
  });
});

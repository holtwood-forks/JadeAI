import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('next-intl/middleware', () => ({
  default: () => () => new Response(null, { status: 200 }),
}));
vi.mock('./i18n/routing', () => ({ routing: {} }));

const { default: proxy, config } = await import('./proxy');
import { DESKTOP_API_TOKEN_HEADER } from './lib/security/desktop-loopback';

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

function desktopEnv() {
  process.env.JADE_RUNTIME = 'desktop';
  process.env.PORT = '30567';
  process.env.JADE_DESKTOP_TOKEN = 'secret-token';
  process.env.AUTH_ENABLED = 'false';
}

describe('desktop loopback proxy guard', () => {
  it('includes API routes in the middleware matcher', () => {
    expect(config.matcher).toContain('/api/:path*');
  });

  it('rejects API requests without the per-start desktop token', async () => {
    desktopEnv();
    const request = new NextRequest('http://127.0.0.1:30567/api/resume', {
      headers: { host: '127.0.0.1:30567' },
    });
    const response = await proxy(request);
    expect(response.status).toBe(403);
  });

  it('rejects API requests with a rebound Host header', async () => {
    desktopEnv();
    const request = new NextRequest('http://127.0.0.1:30567/api/resume', {
      headers: {
        host: 'attacker.example:30567',
        [DESKTOP_API_TOKEN_HEADER]: 'secret-token',
      },
    });
    const response = await proxy(request);
    expect(response.status).toBe(403);
  });

  it('allows API requests with exact loopback Host and launch token', async () => {
    desktopEnv();
    const request = new NextRequest('http://127.0.0.1:30567/api/resume', {
      headers: {
        host: '127.0.0.1:30567',
        [DESKTOP_API_TOKEN_HEADER]: 'secret-token',
      },
    });
    const response = await proxy(request);
    expect(response.status).not.toBe(403);
  });

  it('does not require desktop headers outside desktop runtime', async () => {
    process.env.JADE_RUNTIME = undefined;
    process.env.AUTH_ENABLED = 'false';
    const request = new NextRequest('http://localhost:3000/api/resume');
    const response = await proxy(request);
    expect(response.status).not.toBe(403);
  });
});

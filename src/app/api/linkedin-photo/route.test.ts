import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from './route';
import { resolveCurrentUser } from '@/lib/auth/helpers';
import { checkRateLimit, getClientIp, getRateLimitKey } from '@/lib/rate-limit';

vi.mock('@/lib/auth/helpers', () => ({ resolveCurrentUser: vi.fn() }));
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(() => ({ allowed: true, remaining: 1, retryAfterSeconds: 60 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'rate' }, { status: 429 })),
  getRateLimitKey: vi.fn(() => 'authenticated-rate-key'),
  getClientIp: vi.fn(() => 'client-ip'),
}));

function request() {
  return new NextRequest('http://localhost/api/linkedin-photo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': 'gemini-key' },
    body: JSON.stringify({ image: 'data:image/jpeg;base64,aGVsbG8=', prompt: 'headshot' }),
  });
}

function mockGeminiSuccess() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'aGVsbG8=' } }] } }],
    }),
  }));
}

describe('POST /api/linkedin-photo authentication model', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGeminiSuccess();
  });

  it('allows anonymous BYOK generation and uses a strict anonymous rate bucket', async () => {
    vi.mocked(resolveCurrentUser).mockResolvedValue(null);

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(getClientIp).toHaveBeenCalled();
    expect(getRateLimitKey).not.toHaveBeenCalled();
    expect(checkRateLimit).toHaveBeenCalledWith('linkedin-photo:anonymous:client-ip', { limit: 3, windowMs: 60_000 });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('generativelanguage.googleapis.com'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('keeps authenticated callers on their authenticated rate bucket', async () => {
    vi.mocked(resolveCurrentUser).mockResolvedValue({
      user: { id: 'user-1' },
      identity: { type: 'oauth', source: 'nextauth', userId: 'user-1' },
    } as Awaited<ReturnType<typeof resolveCurrentUser>>);

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(getRateLimitKey).toHaveBeenCalledWith('linkedin-photo', { id: 'user-1' }, expect.anything());
    expect(checkRateLimit).toHaveBeenCalledWith('authenticated-rate-key', { limit: 10, windowMs: 60_000 });
  });
});

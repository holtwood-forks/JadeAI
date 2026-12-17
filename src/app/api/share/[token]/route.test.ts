import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from './route';
import { resumeRepository } from '@/lib/db/repositories/resume.repository';
import { shareRepository } from '@/lib/db/repositories/share.repository';

vi.mock('@/lib/db/repositories/resume.repository', () => ({
  resumeRepository: {
    findById: vi.fn(),
    findByShareToken: vi.fn(),
  },
}));
vi.mock('@/lib/db/repositories/share.repository', () => ({
  shareRepository: {
    findByToken: vi.fn(),
    incrementViewCount: vi.fn(),
  },
}));
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(() => ({ allowed: true, remaining: 9, retryAfterSeconds: 60 })),
  getClientIp: vi.fn(() => 'client-ip'),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'rate' }, { status: 429 })),
}));

describe('GET /api/share/[token] legacy cutover', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 404 for a legacy resumes.shareToken instead of accepting the invisible fallback', async () => {
    vi.mocked(shareRepository.findByToken).mockResolvedValue(null);
    vi.mocked((resumeRepository as unknown as { findByShareToken: ReturnType<typeof vi.fn> }).findByShareToken)
      .mockResolvedValue({ id: 'legacy-resume', isPublic: true, sections: [] });

    const response = await GET(new NextRequest('http://localhost/api/share/legacy-token'), {
      params: Promise.resolve({ token: 'legacy-token' }),
    });

    expect(response.status).toBe(404);
    expect((resumeRepository as unknown as { findByShareToken: ReturnType<typeof vi.fn> }).findByShareToken).not.toHaveBeenCalled();
  });
});

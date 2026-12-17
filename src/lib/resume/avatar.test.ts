import { describe, expect, it } from 'vitest';
import { isValidResumeAvatar, MAX_RESUME_AVATAR_DATA_URL_LENGTH } from './avatar';

describe('isValidResumeAvatar', () => {
  it('accepts empty and embedded raster avatars', () => {
    expect(isValidResumeAvatar('')).toBe(true);
    expect(isValidResumeAvatar('data:image/png;base64,aGVsbG8=')).toBe(true);
    expect(isValidResumeAvatar('data:image/jpeg;base64,aGVsbG8=')).toBe(true);
    expect(isValidResumeAvatar('data:image/webp;base64,aGVsbG8=')).toBe(true);
    expect(isValidResumeAvatar('data:image/gif;base64,aGVsbG8=')).toBe(true);
  });

  it('rejects network URLs, SVG, non-strings and oversized values', () => {
    expect(isValidResumeAvatar('https://example.com/avatar.png')).toBe(false);
    expect(isValidResumeAvatar('http://127.0.0.1:3000/avatar.png')).toBe(false);
    expect(isValidResumeAvatar('data:image/svg+xml;base64,PHN2Zy8+')).toBe(false);
    expect(isValidResumeAvatar(null)).toBe(false);
    expect(isValidResumeAvatar(42)).toBe(false);
    expect(isValidResumeAvatar(`data:image/png;base64,${'a'.repeat(MAX_RESUME_AVATAR_DATA_URL_LENGTH)}`)).toBe(false);
  });
});

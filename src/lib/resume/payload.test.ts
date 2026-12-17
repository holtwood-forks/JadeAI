import { describe, expect, it } from 'vitest';
import { validateResumeSections } from './payload';

describe('validateResumeSections avatar policy', () => {
  it('accepts missing, empty and embedded raster avatars', () => {
    for (const avatar of [undefined, '', 'data:image/png;base64,aGVsbG8=']) {
      expect(() => validateResumeSections([
        { type: 'personal_info', content: { fullName: 'A', ...(avatar === undefined ? {} : { avatar }) } },
      ])).not.toThrow();
    }
  });

  it.each([
    'https://example.com/avatar.png',
    'http://127.0.0.1:3000/avatar.png',
    'data:image/svg+xml;base64,PHN2Zy8+',
  ])('rejects unsafe avatar %s', (avatar) => {
    expect(() => validateResumeSections([
      { type: 'personal_info', content: { avatar } },
    ])).toThrow(/embedded PNG\/JPEG\/WebP\/GIF data URL/);
  });
});

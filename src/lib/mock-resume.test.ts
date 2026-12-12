import { describe, expect, it } from 'vitest';
import { buildMockResume } from './mock-resume';

describe('buildMockResume', () => {
  it('keeps per-template default identity colors instead of flattening every preview', () => {
    expect(buildMockResume('elegant', 'zh').themeConfig.primaryColor).toBe('#d4af37');
    expect(buildMockResume('modern', 'en').themeConfig.primaryColor).toBe('#e94560');
    expect(buildMockResume('coder', 'en').themeConfig.accentColor).toBe('#58a6ff');
  });

  it('still provides the shared non-color typography and spacing defaults', () => {
    const resume = buildMockResume('classic', 'zh');
    expect(resume.themeConfig.fontSize).toBe('medium');
    expect(resume.themeConfig.lineSpacing).toBe(1.5);
    expect(resume.themeConfig.sectionSpacing).toBe(16);
    expect(resume.themeConfig.margin).toEqual({ top: 20, right: 20, bottom: 20, left: 20 });
  });
});

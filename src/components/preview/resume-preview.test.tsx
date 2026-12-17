import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Resume } from '@/types/resume';
import { pdfResumeFixture } from '@/lib/pdf/resume-pdf.fixtures';

vi.mock('next/dynamic', () => ({
  default: () => function MockTemplate() {
    return <div>template</div>;
  },
}));

const { ResumePreview } = await import('./resume-preview');

describe('ResumePreview theme resolution', () => {
  it('uses template-specific defaults for sparse themeConfig', () => {
    const resume = {
      ...pdfResumeFixture('modern'),
      themeConfig: {},
    } as unknown as Resume;

    const html = renderToString(<ResumePreview resume={resume} />);

    expect(html).toContain('--theme-primary-color: #e94560');
    expect(html).not.toContain('--theme-primary-color: #1a1a1a');
  });
});

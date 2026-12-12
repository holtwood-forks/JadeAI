import { describe, expect, it } from 'vitest';
import { createPdfSnapshotKey } from './snapshot-key';
import { pdfResumeFixture } from './resume-pdf.fixtures';

describe('createPdfSnapshotKey', () => {
  it('keeps the same key when object key order changes', () => {
    const resume = pdfResumeFixture();
    const reordered = {
      ...resume,
      sections: resume.sections.map((section: (typeof resume.sections)[number]) => ({
        ...section,
        content: Object.fromEntries(Object.entries(section.content as Record<string, unknown>).reverse()),
      })),
    };

    expect(createPdfSnapshotKey(reordered)).toBe(createPdfSnapshotKey(resume));
  });

  it('changes when export-relevant content changes', () => {
    const resume = pdfResumeFixture();
    const edited = { ...resume, title: `${resume.title} updated` };

    expect(createPdfSnapshotKey(edited)).not.toBe(createPdfSnapshotKey(resume));
  });
});

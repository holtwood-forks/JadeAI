import { inflateRawSync } from 'node:zlib';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Resume } from '@/types/resume';
import { ModernTemplate } from '@/components/preview/templates/modern';
import { SidebarTemplate } from '@/components/preview/templates/sidebar';
import { generateHtml } from '@/app/api/resume/[id]/export/builders';
import { buildModernHtml } from '@/app/api/resume/[id]/export/templates/modern';
import { buildSidebarHtml } from '@/app/api/resume/[id]/export/templates/sidebar';
import { generatePlainText } from '@/app/api/resume/[id]/export/plain-text';
import { generateDocxBuffer } from '@/app/api/resume/[id]/export/docx';
import { parsedResumeSchema } from '@/lib/ai/parse-schema';
import { test, expect } from 'vitest';

function createResume(template: string): Resume {
  const now = new Date('2026-05-28T00:00:00.000Z');
  return {
    id: 'resume-1',
    userId: 'user-1',
    title: 'Test Resume',
    template,
    themeConfig: {
      primaryColor: '#111111',
      accentColor: '#ef4444',
      fontFamily: 'Inter',
      fontSize: 'medium',
      lineSpacing: 1.5,
      margin: { top: 20, right: 20, bottom: 20, left: 20 },
      sectionSpacing: 16,
      avatarStyle: 'oneInch',
    },
    isDefault: false,
    language: 'zh',
    sections: [
      {
        id: 'personal',
        resumeId: 'resume-1',
        type: 'personal_info',
        title: '个人信息',
        sortOrder: 0,
        visible: true,
        content: {
          fullName: '测试用户',
          jobTitle: '工程师',
          email: '',
          phone: '',
          location: '',
        },
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'languages',
        resumeId: 'resume-1',
        type: 'languages',
        title: '语言能力',
        sortOrder: 1,
        visible: true,
        content: {
          items: [
            {
              id: 'lang-1',
              language: '英语',
              proficiency: '六级',
              description: '能熟练阅读英文技术文档与论文，具备基本的英文技术交流能力。',
            },
          ],
        },
        createdAt: now,
        updatedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

test('modern preview renders language descriptions', () => {
  const html = renderToStaticMarkup(<ModernTemplate resume={createResume('modern')} />);
  expect(html).toMatch(/能熟练阅读英文技术文档与论文/);
  expect(html).toMatch(/w-full text-sm leading-relaxed text-zinc-600/);
});

test('modern preview language descriptions are not hard-capped to 320px', () => {
  const html = renderToStaticMarkup(<ModernTemplate resume={createResume('modern')} />);
  expect(html).not.toMatch(/max-w-\[320px\]/);
});

test('sidebar preview renders language descriptions', () => {
  const html = renderToStaticMarkup(<SidebarTemplate resume={createResume('sidebar')} />);
  expect(html).toMatch(/能熟练阅读英文技术文档与论文/);
});

test('modern HTML export renders language descriptions', () => {
  const html = buildModernHtml(createResume('modern') as any);
  expect(html).toMatch(/能熟练阅读英文技术文档与论文/);
  expect(html).toMatch(/w-full text-sm leading-relaxed text-zinc-600/);
});

test('modern HTML export language descriptions are not hard-capped to 320px', () => {
  const html = buildModernHtml(createResume('modern') as any);
  expect(html).not.toMatch(/max-w-\[320px\]|max-width:320px/);
});

test('modern HTML export wraps emoji with PDF-safe font fallback', () => {
  const resume = createResume('modern');
  const languageSection = resume.sections.find((section) => section.type === 'languages');
  if (!languageSection) throw new Error('expected languages section');
  (languageSection.content as any).items[0].description =
    '📄 https://link.springer.com/article/10.1186/s40246-024-00666-w';

  const html = buildModernHtml(resume as any);

  expect(html).toMatch(/font-family:"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", emoji/);
  expect(html).toMatch(/>📄<\/span>/);
});

test('sidebar HTML export renders language descriptions', () => {
  const html = buildSidebarHtml(createResume('sidebar') as any);
  expect(html).toMatch(/能熟练阅读英文技术文档与论文/);
});

test('generateHtml fills missing theme margin defaults for export CSS', async () => {
  const resume = createResume('classic');
  resume.themeConfig = {
    primaryColor: '#111111',
    accentColor: '#ef4444',
    fontFamily: 'Inter',
    fontSize: 'medium',
    lineSpacing: 1.5,
    margin: { top: 32 } as any,
    sectionSpacing: 16,
    avatarStyle: 'oneInch',
  };

  const html = await generateHtml(resume as any, true, 'http://jadeai.test');

  expect(html).toMatch(/--base-margin-top: 32px;/);
  expect(html).toMatch(/--base-margin-right: 20px;/);
  expect(html).toMatch(/--base-margin-bottom: 20px;/);
  expect(html).toMatch(/--base-margin-left: 20px;/);
});

test('plain-text export renders language descriptions', () => {
  const text = generatePlainText(createResume('modern') as any);
  expect(text).toMatch(/能熟练阅读英文技术文档与论文/);
});

// docx 是 zip 容器。Windows runner 没有 unzip 命令行工具，这里用 zlib
// 直接解析中央目录并解压目标条目，保持测试跨平台。
function extractZipEntryText(buf: Buffer, entryName: string): string {
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('not a zip file');
  const entryCount = buf.readUInt16LE(eocdOffset + 10);
  let offset = buf.readUInt32LE(eocdOffset + 16);
  for (let i = 0; i < entryCount; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) throw new Error('bad central directory');
    const method = buf.readUInt16LE(offset + 10);
    const compressedSize = buf.readUInt32LE(offset + 20);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const localHeaderOffset = buf.readUInt32LE(offset + 42);
    const name = buf.toString('utf8', offset + 46, offset + 46 + nameLen);
    if (name === entryName) {
      const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const data = buf.subarray(dataStart, dataStart + compressedSize);
      return (method === 8 ? inflateRawSync(data) : data).toString('utf8');
    }
    offset += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`zip entry not found: ${entryName}`);
}

test('docx export renders language descriptions', async () => {
  const buf = await generateDocxBuffer(createResume('modern') as any);
  const xml = extractZipEntryText(buf, 'word/document.xml');
  expect(xml).toMatch(/能熟练阅读英文技术文档与论文/);
});

test('parsed resume schema accepts language descriptions', () => {
  const parsed = parsedResumeSchema.parse({
    personalInfo: {
      fullName: '',
      jobTitle: '',
      age: '',
      gender: '',
      politicalStatus: '',
      ethnicity: '',
      hometown: '',
      maritalStatus: '',
      yearsOfExperience: '',
      educationLevel: '',
      email: '',
      phone: '',
      wechat: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
    },
    languages: [
      {
        language: '英语',
        proficiency: '六级',
        description: '能熟练阅读英文技术文档与论文，具备基本的英文技术交流能力。',
      },
    ],
  });

  expect(parsed.languages?.[0]?.description).toBe('能熟练阅读英文技术文档与论文，具备基本的英文技术交流能力。');
});

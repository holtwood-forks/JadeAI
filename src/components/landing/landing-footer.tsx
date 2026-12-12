'use client';

import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { Github } from 'lucide-react';
import { useRuntimeConfig } from '@/components/providers/runtime-config-provider';

export function LandingFooter() {
  const t = useTranslations('landing.footer');
  const locale = useLocale();
  const isZh = locale === 'zh';
  const year = new Date().getFullYear();
  const { githubRepo, recruitEnabled } = useRuntimeConfig();
  const githubRepoUrl = `https://github.com/${githubRepo}`;

  const columns: {
    title: string;
    links: { label: string; href: string; external?: boolean }[];
  }[] = [
    {
      title: t('product.title'),
      links: [
        { label: t('product.templates'), href: '/templates' },
        { label: isZh ? 'AI 模拟面试' : 'AI Mock Interview', href: '/interview' },
        { label: isZh ? 'AI 职业照生成' : 'AI LinkedIn Headshot', href: '/linkedin-photo' },
        ...(recruitEnabled
          ? [{ label: isZh ? 'AI 智能招聘' : 'AI Hiring Workbench', href: '/recruit' }]
          : []),
        {
          label: isZh ? '下载桌面客户端 (macOS/Win)' : 'Desktop App (macOS/Win)',
          href: `${githubRepoUrl}/releases/latest`,
          external: true,
        },
      ],
    },
    {
      title: t('resources.title'),
      links: [
        { label: t('resources.blog'), href: '/blog' },
        { label: isZh ? 'ATS 简历模板' : 'ATS Resume Template', href: '/templates/ats' },
        { label: isZh ? '程序员简历模板' : 'Developer Resume Template', href: '/templates/developer' },
        { label: t('resources.resumeTips'), href: '/blog/ats-resume-guide-2026' },
      ],
    },
    {
      title: t('legal.title'),
      links: [
        { label: t('legal.privacy'), href: '/privacy' },
        { label: t('legal.terms'), href: '/terms' },
        { label: 'GitHub Open Source', href: githubRepoUrl, external: true },
      ],
    },
  ];

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-12 sm:py-16">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            {/* Brand column */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Image src="/logo.svg" alt="JadeAI" width={100} height={30} className="h-auto w-auto" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                {isZh
                  ? '开源免费的 AI 智能简历生成器，50 套专业模板与无水印 PDF/DOCX 导出。'
                  : 'Free open-source AI resume builder with 50+ ATS-friendly templates and watermark-free export.'}
              </p>
              <div className="mt-6 flex items-center gap-4">
                <a
                  href={githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="JadeAI GitHub Repository"
                  className="text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                >
                  <Github className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Link columns */}
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="block text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-zinc-200 py-6 dark:border-zinc-800">
          <p suppressHydrationWarning className="text-center text-sm text-zinc-400 dark:text-zinc-500">
            {t('copyright', { year })}
          </p>
        </div>
      </div>
    </footer>
  );
}

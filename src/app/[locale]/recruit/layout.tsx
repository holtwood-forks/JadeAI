import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { SettingsDialog } from '@/components/settings/settings-dialog';
import { resolveRecruitEnabled } from '@/lib/features';
import { buildPageMetadata, normalizeLocale } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const isZh = locale === 'zh';

  return buildPageMetadata({
    locale,
    path: '/recruit',
    title: isZh
      ? 'AI 智能招聘与候选人评估工作台 - 简历筛选与面试题生成'
      : 'AI Hiring & Candidate Evaluation Workbench - Resume Screening & Interview Questions',
    description: isZh
      ? '面向面试官与招聘团队的免费开源 AI 辅助招聘工作台：一键解析候选人简历、按维度自动评估、生成定制化面试追问清单与评估报告。'
      : 'Free open-source AI hiring workbench for recruiters and engineering managers: evaluate candidate resumes by custom criteria, generate tailored interview questions, and export hiring reports.',
    keywords: isZh
      ? ['AI招聘筛选', '候选人简历评估', 'AI生成面试题', '开源ATS招聘工具']
      : ['AI candidate screening', 'resume evaluation tool', 'AI interview question generator', 'open source hiring workbench'],
  });
}

export default async function RecruitLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  if (!resolveRecruitEnabled(process.env)) {
    const { locale } = await params;
    redirect(`/${locale}/dashboard`);
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-background">
      <Header />
      {/* 宽度交给下面各自的容器：列表页要和 Header 一样是 max-w-7xl px-4，
          工作区要用满宽屏。在这里先套一层 px-4 的话，列表页再 mx-auto 居中
          就会比 Header 的 logo 左移 16px，两者对不齐。 */}
      <main>{children}</main>
      <SettingsDialog />
    </div>
  );
}

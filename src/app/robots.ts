import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { resolveRecruitEnabled } from '@/lib/features';

// Self-hosted instances set PUBLIC_SITE_URL and FEATURE_RECRUIT at runtime;
// prerendering robots.txt would bake the build machine's values into the image.
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const recruitEnabled = resolveRecruitEnabled(process.env);

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/en',
          '/zh',
          '/en/templates',
          '/zh/templates',
          '/en/blog',
          '/zh/blog',
          '/en/linkedin-photo',
          '/zh/linkedin-photo',
          '/en/interview',
          '/zh/interview',
          ...(recruitEnabled ? ['/en/recruit', '/zh/recruit'] : []),
          '/en/privacy',
          '/zh/privacy',
          '/en/terms',
          '/zh/terms',
        ],
        disallow: [
          '/api/',
          '/en/dashboard',
          '/zh/dashboard',
          '/en/editor/',
          '/zh/editor/',
          '/en/preview/',
          '/zh/preview/',
          '/en/login',
          '/zh/login',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

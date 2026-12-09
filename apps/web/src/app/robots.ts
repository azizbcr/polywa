import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { publicEnv } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  const base = publicEnv.siteUrl.replace(/\/$/, '');
  const privatePaths = ['/admin', '/auth', '/formulations/edit'];
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/auth/', ...routing.locales.flatMap((l) => privatePaths.map((p) => `/${l}${p}`))] },
    sitemap: `${base}/sitemap.xml`,
  };
}

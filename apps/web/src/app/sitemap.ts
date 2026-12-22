import type { MetadataRoute } from 'next';
import { CALCULATORS } from '@polywa/calc';
import { ADDITIVES, MARKETS, POLYMER_INDEX, PROCESSES, RECYCLED_POLYMERS, TEST_METHODS, GLOSSARY, PROCESS_DEFECTS, QMS_STANDARDS, QUALITY_CASES, QUALITY_TOOLS } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { publicEnv } from '@/lib/env';
import type { PagePath } from '@/lib/seo';

/** Every public page, in every language, with hreflang alternates. Admin, auth and the formulation editor are left out. */
export function sitemapPaths(): PagePath[] {
  return [
    '',
    '/materials',
    '/tools',
    '/about',
    '/download',
    '/polymers',
    ...POLYMER_INDEX.map((p) => `/polymers/${p.slug}` as const),
    '/test-methods',
    '/plastic-id',
    '/test-methods/specimen-preparation',
    ...TEST_METHODS.map((m) => `/test-methods/${m.slug}` as const),
    '/markets',
    ...MARKETS.map((m) => `/markets/${m.slug}` as const),
    ...PROCESS_DEFECTS.map((d) => `/processes/troubleshooting/${d.slug}` as const),
    '/chemical-resistance',
    '/compare',
    '/recommend',
    '/calculators',
    ...CALCULATORS.map((c) => `/calculators/${c.key}` as const),
    '/formulations',
    '/processes',
    '/processes/troubleshooting',
    ...PROCESSES.map((p) => `/processes/${p.slug}` as const),
    '/additives',
    ...ADDITIVES.map((a) => `/additives/${a.slug}` as const),
    '/recycling',
    '/recycling/troubleshooting',
    '/recycling/qc-form',
    '/recycling/mfi-guide',
    ...RECYCLED_POLYMERS.map((r) => `/recycling/${r.slug}` as const),
    '/quality',
    ...QUALITY_TOOLS.map((q) => `/quality/${q.slug}` as const),
    ...QMS_STANDARDS.map((q) => `/quality/${q.slug}` as const),
    ...QUALITY_CASES.map((c) => `/quality/cases/${c.slug}` as const),
    '/glossary',
    '/editorial',
    '/privacy',
    '/trade-names',
    ...GLOSSARY.map((g) => `/glossary/${g.slug}` as const),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicEnv.siteUrl.replace(/\/$/, '');
  // aziz's personal site lives outside the locale tree: the desktop plus its indexable classic view (TR + EN).
  const cvLangs = { tr: `${base}/azizbicer/klasik`, en: `${base}/azizbicer/classic` };
  const personal: MetadataRoute.Sitemap = [
    { url: `${base}/azizbicer`, changeFrequency: 'monthly', priority: 0.5 },
    { url: cvLangs.tr, changeFrequency: 'monthly', priority: 0.5, alternates: { languages: cvLangs } },
    { url: cvLangs.en, changeFrequency: 'monthly', priority: 0.5, alternates: { languages: cvLangs } },
  ];
  return [
    ...sitemapPaths().flatMap((path) =>
      routing.locales.map((locale) => ({
        url: `${base}/${locale}${path}`,
        changeFrequency: 'weekly' as const,
        priority: path === '' ? 1 : path.split('/').length === 2 ? 0.8 : 0.6,
        alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${base}/${l}${path}`])) },
      })),
    ),
    ...personal,
  ];
}

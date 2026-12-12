import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

/** Path of a page without the locale prefix, e.g. '' for home, '/polymers/pp'. */
export type PagePath = '' | `/${string}`;

/** Canonical + hreflang links for one page; each language points to the same page in that language. */
export function alternatesFor(locale: string, path: PagePath): NonNullable<Metadata['alternates']> {
  const languages: Record<string, string> = Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`]));
  languages['x-default'] = `/${routing.defaultLocale}${path}`;
  return { canonical: `/${locale}${path}`, languages };
}

/** Page metadata with canonical, hreflang and Open Graph tags. Description is trimmed to a search-snippet length. */
export function pageMeta(locale: string, path: PagePath, m: { title?: string; description?: string; noindex?: boolean }): Metadata {
  const description = m.description ? clip(m.description, 160) : undefined;
  return {
    ...(m.title ? { title: m.title } : {}),
    ...(description ? { description } : {}),
    alternates: alternatesFor(locale, path),
    openGraph: {
      type: 'website',
      siteName: 'Polywa',
      locale: locale === 'tr' ? 'tr_TR' : 'en_US',
      url: `/${locale}${path}`,
      ...(m.title ? { title: m.title } : {}),
      ...(description ? { description } : {}),
    },
    // Without this, X/Twitter cards would fall back to the site-wide title and description from the layout.
    twitter: { card: 'summary_large_image', ...(m.title ? { title: m.title } : {}), ...(description ? { description } : {}) },
    ...(m.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function clip(s: string, max: number): string {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:.\s]+$/, '')}…`;
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SearchBrowser } from '@/components/search/SearchBrowser';
import { buildSearchIndex } from '@/lib/search-index';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'search' });
  return pageMeta(locale, '/search', { title: t('title'), noindex: true });
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string | string[] }> }) {
  const { locale } = await params;
  const { q } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('search');
  const tc = await getTranslations('calc');
  const entries = buildSearchIndex(locale, (key) => ({
    title: tc(`items.${key}.title` as 'items.density.title'),
    description: tc(`items.${key}.description` as 'items.density.description'),
  }));
  const initial = ((Array.isArray(q) ? q[0] : q) ?? '').slice(0, 100);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
      <SearchBrowser key={initial} entries={entries} initialQuery={initial} />
    </div>
  );
}

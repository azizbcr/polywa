import { ScopedMessages } from '@/components/i18n/ScopedMessages';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { POLYMER_CATEGORIES, POLYMER_INDEX, getPolymerOverview, polymerSearchText } from '@polywa/content';
import { listPolymers } from '@/lib/content/polymers';
import { pick } from '@/lib/content/locale';
import { Notice } from '@/components/content/Notice';
import { PolymerBrowser, type BrowserItem } from '@/components/polymers/PolymerBrowser';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'materials' });
  return pageMeta(locale, '/polymers', { title: t('title'), description: t('subtitle') });
}

export default async function MaterialsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('materials');
  const tc = await getTranslations('common');
  const res = await listPolymers(locale);
  const highlight = (slug: string) => {
    const o = getPolymerOverview(slug);
    return o ? pick(o.strengths, locale).slice(0, 2).join(' · ') : null;
  };

  // The database is the source of truth; the built-in index (same identities as the seed) is a fallback.
  const fromDb = res.status === 'ok' && res.data.length > 0;
  const items: BrowserItem[] = fromDb
    ? res.data.map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: p.name, structureClass: p.structureClass, morphology: p.morphology, categorySlug: p.categorySlug, highlight: highlight(p.slug), search: polymerSearchText(p.slug, [p.abbreviation, p.name]) }))
    : POLYMER_INDEX.map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: pick(p.name, locale), structureClass: p.structureClass, morphology: p.morphology, categorySlug: p.category, highlight: highlight(p.slug), search: polymerSearchText(p.slug) }));
  const categories = POLYMER_CATEGORIES.filter((c) => items.some((i) => i.categorySlug === c.slug)).map((c) => ({ slug: c.slug, name: pick(c.name, locale) }));

  return (
    <div className="space-y-4">
      <PageHero photo="granules" title={t('title')} lead={t('subtitle')} />
      {!fromDb && <Notice tone="info">{t('fallback')}</Notice>}
      {res.status === 'ok' && res.data.some((p) => p.isDemo) && <Notice tone="info">{tc('demoBanner')}</Notice>}
      <ScopedMessages ns={['polymers', 'materials']}><PolymerBrowser items={items} categories={categories} /></ScopedMessages>
    </div>
  );
}

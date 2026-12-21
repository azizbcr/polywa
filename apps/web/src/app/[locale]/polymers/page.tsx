import { ScopedMessages } from '@/components/i18n/ScopedMessages';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { POLYMER_CATEGORIES, POLYMER_INDEX, getPolymerOverview, polymerSearchText, usageRank, usageTier } from '@polywa/content';
import { listPolymers } from '@/lib/content/polymers';
import { pick } from '@/lib/content/locale';
import { Notice } from '@/components/content/Notice';
import { PolymerBrowser, type BrowserItem } from '@/components/polymers/PolymerBrowser';
import { PhotoBand } from '@/components/photo/PhotoBand';
import { pageMeta } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'materials' });
  return pageMeta(locale, '/polymers', { title: t('title'), description: t('subtitle') });
}

/**
 * /polymers: every polymer identity, ordered by how widely it is used (editorial, see
 * @polywa/content polymer-usage). The sixteen most used open as numbered tiles, the common
 * families follow, and specialist grades sit in a closed list at the bottom.
 */
export default async function PolymersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('materials');
  const tc = await getTranslations('common');
  const res = await listPolymers(locale);
  const extra = (slug: string) => {
    const o = getPolymerOverview(slug);
    const tier = usageTier(slug);
    return {
      tier,
      highlight: o ? pick(o.strengths, locale).slice(0, 2).join(' · ') : null,
      uses: o && tier === 1 ? pick(o.applications, locale).slice(0, 3) : null,
    };
  };

  // The database is the source of truth; the built-in index (same identities as the seed) is a fallback.
  const fromDb = res.status === 'ok' && res.data.length > 0;
  const items: BrowserItem[] = (fromDb
    ? res.data.map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: p.name, structureClass: p.structureClass, morphology: p.morphology, categorySlug: p.categorySlug, search: polymerSearchText(p.slug, [p.abbreviation, p.name]), ...extra(p.slug) }))
    : POLYMER_INDEX.map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: pick(p.name, locale), structureClass: p.structureClass, morphology: p.morphology, categorySlug: p.category, search: polymerSearchText(p.slug), ...extra(p.slug) }))
  )
    .map((p, i) => ({ p, i }))
    .sort((a, b) => usageRank(a.p.slug) - usageRank(b.p.slug) || a.i - b.i)
    .map(({ p }) => p);
  const categories = POLYMER_CATEGORIES.filter((c) => items.some((i) => i.categorySlug === c.slug)).map((c) => ({ slug: c.slug, name: pick(c.name, locale) }));

  return (
    <div className="space-y-12 lg:space-y-16">
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 border-b-2 border-fg pb-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:pb-14">
        <div>
          <p className="font-mono text-sm text-fg-muted">{t('kicker', { count: items.length })}</p>
          <h1 className="wide mt-3 font-display text-[clamp(2.75rem,7vw,5.25rem)] font-extrabold leading-[0.92] text-fg">{t('title')}</h1>
        </div>
        <div className="space-y-4">
          <p className="max-w-[48ch] text-lead leading-relaxed text-fg-muted">{t('lead')}</p>
          <p className="border-l-2 border-steel pl-3 text-sm leading-relaxed text-fg-muted">{t('orderNote')}</p>
        </div>
      </header>
      {!fromDb && <Notice tone="info">{t('fallback')}</Notice>}
      {res.status === 'ok' && res.data.some((p) => p.isDemo) && <Notice tone="info">{tc('demoBanner')}</Notice>}
      <ScopedMessages ns={['polymers', 'materials']}>
        <PolymerBrowser items={items} categories={categories} band={<PhotoBand photo="masterbatch" caption={t('band')} position="50% 55%" />} />
      </ScopedMessages>
    </div>
  );
}

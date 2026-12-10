import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MARKETS, MARKET_SCENES, polymersForMarket } from '@polywa/content';
import { MarketTile } from '@/components/markets/MarketTile';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'markets' });
  return pageMeta(locale, '/markets', { title: t('title'), description: t('lead') });
}

export default async function MarketsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('markets');
  return (
    <div className="space-y-6">
      <PageHero photo="plantReflection" title={t('title')} lead={t('lead')} />
      <DraftNote />
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:gap-4">
        {MARKETS.map((m) => (
          <li key={m.slug}>
            <MarketTile slug={m.slug} name={pick(m.name, locale)} blurb={pick(m.blurb, locale)} count={t('count', { count: polymersForMarket(m.slug).length })} badge={MARKET_SCENES[m.slug] ? t('sceneBadge') : undefined} large />
          </li>
        ))}
      </ul>
    </div>
  );
}

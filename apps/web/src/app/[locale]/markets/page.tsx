import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MARKETS, polymersForMarket } from '@polywa/content';
import { MarketTile } from '@/components/markets/MarketTile';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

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
      <header>
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 max-w-[62ch] text-fg-muted">{t('lead')}</p>
      </header>
      <DraftNote />
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:gap-4">
        {MARKETS.map((m) => (
          <li key={m.slug}>
            <MarketTile slug={m.slug} name={pick(m.name, locale)} blurb={pick(m.blurb, locale)} count={t('count', { count: polymersForMarket(m.slug).length })} large />
          </li>
        ))}
      </ul>
    </div>
  );
}

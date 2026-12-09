import { getTranslations, setRequestLocale } from 'next-intl/server';
import { NEED_PROPERTIES, POLYMER_INDEX } from '@polywa/content';
import { listEvidence } from '@/lib/content/evidence';
import { pick } from '@/lib/content/locale';
import { Recommender } from '@/components/recommend/Recommender';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'recommend' });
  return pageMeta(locale, '/recommend', { title: t('title'), description: t('subtitle') });
}

export default async function RecommendPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string | string[] }> }) {
  const { locale } = await params;
  const { q } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('recommend');
  const polymers = POLYMER_INDEX.map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: pick(p.name, locale), structureClass: p.structureClass }));
  const initial = (Array.isArray(q) ? q[0] : q) ?? '';
  // Sourced values for every property any need can show; the client picks the ones for the chosen needs.
  const evidence = await listEvidence([...new Set(Object.values(NEED_PROPERTIES).flat())], locale);

  return (
    <div className="space-y-5">
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      {/* key: a new ?q= from the home search box remounts with fresh state */}
      <Recommender key={initial} polymers={polymers} evidence={evidence} initialQuery={initial.slice(0, 300)} />
    </div>
  );
}

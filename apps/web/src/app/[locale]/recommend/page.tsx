import { ScopedMessages } from '@/components/i18n/ScopedMessages';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { NEED_PROPERTIES, POLYMER_INDEX, RECOMMENDER_NEEDS } from '@polywa/content';
import { listEvidence } from '@/lib/content/evidence';
import { pick } from '@/lib/content/locale';
import { Recommender } from '@/components/recommend/Recommender';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'recommend' });
  return pageMeta(locale, '/recommend', { title: t('title'), description: t('subtitle') });
}

export default async function RecommendPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ q?: string | string[]; need?: string | string[] }> }) {
  const { locale } = await params;
  const { q, need } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('recommend');
  const polymers = POLYMER_INDEX.map((p) => ({ slug: p.slug, abbreviation: p.abbreviation, name: pick(p.name, locale), structureClass: p.structureClass }));
  const initial = (Array.isArray(q) ? q[0] : q) ?? '';
  // Ticked needs from the home page's quick form (?need=impact&need=heat), kept in catalogue order.
  const ticked = new Set([need ?? []].flat());
  const initialNeeds = RECOMMENDER_NEEDS.map((n) => n.key).filter((k) => ticked.has(k));
  // Sourced values for every property any need can show; the client picks the ones for the chosen needs.
  const evidence = await listEvidence([...new Set(Object.values(NEED_PROPERTIES).flat())], locale);

  return (
    <div className="space-y-5">
      <PageHero photo="carInterior" title={t('title')} lead={t('subtitle')} />
      {/* key: a new ?q= from the home search box remounts with fresh state */}
      <ScopedMessages ns={['recommend', 'polymers']}><Recommender key={`${initial}|${initialNeeds.join(',')}`} polymers={polymers} evidence={evidence} initialQuery={initial.slice(0, 300)} initialNeeds={initialNeeds} /></ScopedMessages>
    </div>
  );
}

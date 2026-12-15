import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLING_TOPICS, RECYCLED_POLYMERS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { MarkList } from '@/components/additives/Lists';
import { RuledLink } from '@/components/ui/RuledLink';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { RecyclingLine } from '@/components/recycling/RecyclingLine';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'recycling' });
  return pageMeta(locale, '/recycling', { title: t('title'), description: t('subtitle') });
}

export default async function RecyclingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('recycling');
  const tq = await getTranslations('qcForm');
  const tm = await getTranslations('mfiGuide');
  const routes = RECYCLING_TOPICS.filter((x) => x.kind === 'route');
  const steps = RECYCLING_TOPICS.filter((x) => x.kind === 'step');

  return (
    <div className="space-y-10">
      <PageHero photo="recyclingBales" title={t('title')} lead={t('subtitle')} />

      <section aria-labelledby="routes-h">
        <h2 id="routes-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-bold text-fg dark:border-fg">{t('routes')}</h2>
        <div className="grid md:grid-cols-2 md:gap-x-10">
          {routes.map((r) => (
            <article key={r.slug} id={r.slug} className="scroll-mt-24 border-b border-border py-6">
              <h3 className="font-display text-2xl font-bold text-fg">{pick(r.name, locale)}</h3>
              <p className="mt-2 leading-relaxed text-fg-muted">{pick(r.summary, locale)}</p>
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                <div><h4 className="mb-1.5 font-semibold text-fg">{t('points')}</h4><MarkList items={pick(r.points, locale)} mark="+" tone="text-success" /></div>
                <div><h4 className="mb-1.5 font-semibold text-fg">{t('watchOut')}</h4><MarkList items={pick(r.watchOut, locale)} mark="!" tone="text-warning" /></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="chain-h">
        <h2 id="chain-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-bold text-fg dark:border-fg">{t('chain')}</h2>
        <RecyclingLine
          className="mt-4"
          parts={steps.map((x) => ({ key: x.slug, name: pick(x.name, locale), does: pick(x.summary, locale), points: pick(x.points, locale), watch: pick(x.watchOut, locale).map((w) => `${w}.`).join(' ') }))}
          labels={{ title: t('chain'), does: t('lineDoes'), watch: t('watchOut'), hint: t('lineHint') }}
        />
      </section>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="poly-h">
          <h2 id="poly-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-bold text-fg dark:border-fg">{t('polymers')}</h2>
          <p className="mt-2 text-sm text-fg-muted">{t('polymersLead')}</p>
          <ul className="mt-3 grid border-t border-border sm:grid-cols-2 sm:gap-x-6">
            {RECYCLED_POLYMERS.map((r) => (
              <li key={r.slug}>
                <Link href={`/recycling/${r.slug}`} className="group grid h-full grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-border py-2.5 transition-colors">
                  <span className="font-display text-xl font-bold text-teal">{r.slug.slice(0, 1)}{r.slug.slice(1).toUpperCase()}</span>
                  <span className="text-sm leading-snug text-fg group-hover:text-primary">{pick(r.name, locale)}</span>
                  <span aria-hidden className="text-fg-muted group-hover:text-primary">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tools-h" className="space-y-3">
          <h2 id="tools-h" className="border-b-2 border-ink pb-2 font-display text-2xl font-bold text-fg dark:border-fg">{t('tools')}</h2>
          <RuledLink href="/recycling/troubleshooting" title={t('troubleshooting')} body={t('troubleshootingLead')} />
          <RuledLink href="/recycling/qc-form" title={tq('cta')} body={tq('ctaBody')} />
          <RuledLink href="/recycling/mfi-guide" title={tm('cta')} body={tm('ctaBody')} />
        </section>
      </div>
    </div>
  );
}

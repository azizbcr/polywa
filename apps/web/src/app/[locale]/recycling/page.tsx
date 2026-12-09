import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLING_TOPICS, RECYCLED_POLYMERS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { MarkList } from '@/components/additives/Lists';
import { RuledLink } from '@/components/ui/RuledLink';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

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
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-2 text-fg-muted">{t('subtitle')}</p>
      </header>
      <DraftNote />

      <section aria-labelledby="routes-h">
        <h2 id="routes-h" className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t('routes')}</h2>
        <div className="grid md:grid-cols-2 md:divide-x md:divide-border">
          {routes.map((r, i) => (
            <article key={r.slug} id={r.slug} className={`border-b border-border py-5 md:border-b-0 ${i === 0 ? 'md:pr-8' : 'md:pl-8'}`}>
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
        <h2 id="chain-h" className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t('chain')}</h2>
        <ol>
          {steps.map((s, i) => (
            <li key={s.slug} id={s.slug} className="border-b border-border">
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-3.5 [&::-webkit-details-marker]:hidden">
                  <span className="tnum font-display text-2xl font-bold leading-none text-fg-muted group-open:text-primary">{i + 1}</span>
                  <span>
                    <span className="block font-display text-lg font-semibold text-fg group-hover:text-primary">{pick(s.name, locale)}</span>
                    <span className="mt-0.5 line-clamp-1 text-sm text-fg-muted group-open:hidden">{pick(s.summary, locale)}</span>
                  </span>
                  <span aria-hidden className="text-fg-muted transition-transform group-open:rotate-90">›</span>
                </summary>
                <div className="pb-5 pl-[3.25rem]">
                  <p className="max-w-[70ch] leading-relaxed text-fg-muted">{pick(s.summary, locale)}</p>
                  <div className="mt-4 grid max-w-4xl gap-4 text-sm sm:grid-cols-2">
                    <div><h4 className="mb-1.5 font-semibold text-fg">{t('points')}</h4><MarkList items={pick(s.points, locale)} mark="+" tone="text-success" /></div>
                    <div><h4 className="mb-1.5 font-semibold text-fg">{t('watchOut')}</h4><MarkList items={pick(s.watchOut, locale)} mark="!" tone="text-warning" /></div>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="poly-h">
          <h2 id="poly-h" className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t('polymers')}</h2>
          <p className="mt-2 text-sm text-fg-muted">{t('polymersLead')}</p>
          <ul className="mt-2">
            {RECYCLED_POLYMERS.map((r) => (
              <li key={r.slug} className="border-b border-border">
                <Link href={`/recycling/${r.slug}`} className="group grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-3">
                  <span className="font-display text-xl font-bold text-teal">{r.slug.slice(0, 1)}{r.slug.slice(1).toUpperCase()}</span>
                  <span className="text-fg group-hover:text-primary group-hover:underline group-hover:underline-offset-4">{pick(r.name, locale)}</span>
                  <span aria-hidden className="text-fg-muted group-hover:text-primary">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tools-h" className="space-y-5">
          <h2 id="tools-h" className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t('tools')}</h2>
          <RuledLink href="/recycling/troubleshooting" title={t('troubleshooting')} body={t('troubleshootingLead')} />
          <RuledLink href="/recycling/qc-form" title={tq('cta')} body={tq('ctaBody')} />
          <RuledLink href="/recycling/mfi-guide" title={tm('cta')} body={tm('ctaBody')} />
        </section>
      </div>
    </div>
  );
}

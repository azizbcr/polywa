import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLING_TOPICS, RECYCLED_POLYMERS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { MarkList } from '@/components/additives/Lists';
import { IconArrow } from '@/components/layout/Icons';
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
  const routes = RECYCLING_TOPICS.filter((x) => x.kind === 'route');
  const steps = RECYCLING_TOPICS.filter((x) => x.kind === 'step');

  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      <DraftNote />

      <section aria-labelledby="routes-h">
        <h2 id="routes-h" className="mb-3 font-display text-xl font-bold text-fg">{t('routes')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {routes.map((r) => (
            <article key={r.slug} id={r.slug} className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-display text-lg font-bold text-fg">{pick(r.name, locale)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{pick(r.summary, locale)}</p>
              <h4 className="mb-1.5 mt-4 text-sm font-semibold text-fg">{t('points')}</h4>
              <div className="text-sm"><MarkList items={pick(r.points, locale)} mark="+" tone="text-success" /></div>
              <h4 className="mb-1.5 mt-4 text-sm font-semibold text-fg">{t('watchOut')}</h4>
              <div className="text-sm"><MarkList items={pick(r.watchOut, locale)} mark="!" tone="text-warning" /></div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="chain-h" className="max-w-4xl">
        <h2 id="chain-h" className="mb-3 font-display text-xl font-bold text-fg">{t('chain')}</h2>
        <ol className="relative border-l-2 border-primary/30">
          {steps.map((s, i) => (
            <li key={s.slug} id={s.slug} className="relative pb-2 pl-6">
              <span aria-hidden className="absolute -left-[0.8rem] top-3 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-bg font-display text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <details className="group rounded-xl px-2 py-2 open:bg-surface open:ring-1 open:ring-border">
                <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-base font-bold text-fg group-hover:text-primary">{pick(s.name, locale)}</span>
                  <span className="mt-0.5 block text-sm text-fg-muted group-open:hidden line-clamp-1">{pick(s.summary, locale)}</span>
                </summary>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">{pick(s.summary, locale)}</p>
                <div className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
                  <div><h4 className="mb-1.5 font-semibold text-fg">{t('points')}</h4><MarkList items={pick(s.points, locale)} mark="+" tone="text-success" /></div>
                  <div><h4 className="mb-1.5 font-semibold text-fg">{t('watchOut')}</h4><MarkList items={pick(s.watchOut, locale)} mark="!" tone="text-warning" /></div>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="poly-h">
        <h2 id="poly-h" className="font-display text-xl font-bold text-fg">{t('polymers')}</h2>
        <p className="mb-3 mt-1 text-sm text-fg-muted">{t('polymersLead')}</p>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {RECYCLED_POLYMERS.map((r) => (
            <li key={r.slug}>
              <Link href={`/recycling/${r.slug}`} className="group flex h-full flex-col rounded-2xl bg-gradient-to-br from-teal/10 to-transparent p-4 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="font-display text-2xl font-bold text-fg group-hover:text-primary">{r.slug.slice(0, 1)}{r.slug.slice(1).toUpperCase()}</span>
                <span className="mt-1 text-sm leading-snug text-fg-muted">{pick(r.name, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/recycling/troubleshooting" className="group flex items-center justify-between gap-4 rounded-2xl bg-navy p-5 text-white transition hover:shadow-lg">
        <span>
          <span className="block font-display text-lg font-bold">{t('troubleshooting')}</span>
          <span className="mt-1 block text-sm text-white/75">{t('troubleshootingLead')}</span>
        </span>
        <IconArrow className="size-6 shrink-0 transition group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

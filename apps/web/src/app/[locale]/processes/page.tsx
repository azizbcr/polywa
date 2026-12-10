import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PROCESSES, PROCESS_DEFECTS, getProcessDeepDive } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { ProcessGlyph } from '@/components/processes/ProcessGlyph';
import { MouldingDefectAnimation } from '@/components/defects/MouldingDefectAnimation';
import { defectAnimLabels } from '@/components/defects/labels';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'processes' });
  return pageMeta(locale, '/processes', { title: t('title'), description: t('subtitle') });
}

const POPULAR = ['short-shot', 'sink-marks', 'warpage', 'melt-fracture'];

export default async function ProcessesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('processes');
  const anim = await defectAnimLabels('short-shot');
  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <PageHero photo="moldingLine" title={t('title')} lead={t('subtitle')} />
        <DraftNote />
      </div>

      <section aria-labelledby="pi-pick" className="space-y-4">
        <div className="max-w-2xl">
          <h2 id="pi-pick" className="font-display text-2xl font-bold">{t('index.pick')}</h2>
          <p className="mt-1 text-fg-muted">{t('index.pickLead')}</p>
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {PROCESSES.map((p) => {
            const deep = getProcessDeepDive(p.slug);
            const stages = deep?.stages.map((s) => pick(s.name, locale)) ?? [];
            return (
              <li key={p.slug}>
                <Link href={`/processes/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary">
                  <span className="relative block border-b border-border bg-[radial-gradient(120%_120%_at_30%_20%,#16243A_0%,#0A0F16_75%)] px-4 py-3">
                    <ProcessGlyph slug={p.slug} className="h-20 w-full" />
                  </span>
                  <span className="flex flex-1 flex-col p-4">
                    <span className="font-display text-lg font-semibold leading-tight text-fg group-hover:text-primary">{pick(p.name, locale)}</span>
                    <span className="mt-1.5 line-clamp-3 text-sm leading-snug text-fg-muted">{pick(p.summary, locale)}</span>
                    {stages.length > 0 && (
                      <span className="mt-3 block">
                        <span className="sr-only">{t('index.stages')}: </span>
                        <span aria-hidden className="flex items-center gap-1">
                          {stages.map((_, i) => (
                            <span key={i} className="h-1 flex-1 rounded-full bg-[linear-gradient(90deg,#3B82F6,#22D3EE)]" style={{ opacity: 0.35 + (0.65 * (i + 1)) / stages.length }} />
                          ))}
                        </span>
                        <span className="mt-1.5 flex justify-between gap-3 text-xs text-fg-muted">
                          <span className="truncate">{stages[0]}</span>
                          <span className="truncate text-right">{stages[stages.length - 1]}</span>
                        </span>
                      </span>
                    )}
                    <span className="mt-auto flex items-end justify-between gap-3 pt-4 text-sm">
                      {deep ? (
                        <span className="text-fg-muted">
                          {t('index.parts', { count: deep.parts.length })}, {t('index.products', { count: deep.products.length })}
                        </span>
                      ) : <span />}
                      <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-teal transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="pi-trouble" className="overflow-hidden rounded-2xl border border-white/10 bg-[#0E131A] text-white">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-10">
          <div>
            <h2 id="pi-trouble" className="font-display text-2xl font-bold">{t('troubleshootingCta')}</h2>
            <p className="mt-2 max-w-[52ch] text-white/75">{t('index.troubleBody', { count: PROCESS_DEFECTS.length })}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {POPULAR.map((slug) => {
                const d = PROCESS_DEFECTS.find((x) => x.slug === slug);
                return d ? (
                  <li key={slug}>
                    <Link href={`/processes/troubleshooting/${slug}`} className="inline-block rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/85 hover:border-teal hover:text-teal">
                      {pick(d.name, locale)}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
            <Link href="/processes/troubleshooting" className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-[#06111F] hover:opacity-90">
              {t('index.troubleOpen')}
            </Link>
          </div>
          <MouldingDefectAnimation variant="short-shot" labels={anim} />
        </div>
      </section>
    </div>
  );
}

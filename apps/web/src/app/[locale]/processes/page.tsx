import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PROCESSES, PROCESS_DEFECTS, getProcessDeepDive } from '@polywa/content';
import { Link } from '@/i18n/navigation';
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
      </div>

      <section aria-labelledby="pi-pick" className="space-y-4">
        <div className="max-w-2xl">
          <h2 id="pi-pick" className="font-display text-2xl font-bold">{t('index.pick')}</h2>
          <p className="mt-1 text-fg-muted">{t('index.pickLead')}</p>
        </div>
        <ul className="border-t-2 border-ink dark:border-white">
          {PROCESSES.map((p) => {
            const deep = getProcessDeepDive(p.slug);
            return (
              <li key={p.slug} className="border-b border-border">
                <Link href={`/processes/${p.slug}`} className="group/p grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-5 gap-y-2 py-5 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:gap-x-8">
                  <span className="row-span-2 grid h-20 place-items-center bg-[#16191D] px-2 sm:row-span-1 sm:h-24">
                    <ProcessGlyph slug={p.slug} className="h-14 w-full" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl font-bold leading-tight text-fg transition-colors group-hover/p:text-primary">{pick(p.name, locale)}</span>
                    <span className="mt-1.5 line-clamp-2 max-w-[70ch] text-[15px] leading-relaxed text-fg-muted">{pick(p.summary, locale)}</span>
                  </span>
                  <span className="flex items-center gap-4 text-sm text-fg-muted sm:justify-end">
                    {deep && <span className="tnum">{t('index.parts', { count: deep.parts.length })} · {t('index.products', { count: deep.products.length })}</span>}
                    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-primary transition-transform duration-200 group-hover/p:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="pi-trouble" className="overflow-hidden rounded-md bg-[#16191D] text-white">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-10">
          <div>
            <h2 id="pi-trouble" className="font-display text-2xl font-bold">{t('troubleshootingCta')}</h2>
            <p className="mt-2 max-w-[52ch] text-white/75">{t('index.troubleBody', { count: PROCESS_DEFECTS.length })}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {POPULAR.map((slug) => {
                const d = PROCESS_DEFECTS.find((x) => x.slug === slug);
                return d ? (
                  <li key={slug}>
                    <Link href={`/processes/troubleshooting/${slug}`} className="inline-block rounded-sm border border-white/15 px-3 py-1.5 text-sm text-white/85 hover:border-teal hover:text-teal">
                      {pick(d.name, locale)}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
            <Link href="/processes/troubleshooting" className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-accent">
              {t('index.troubleOpen')}
            </Link>
          </div>
          <MouldingDefectAnimation variant="short-shot" labels={anim} />
        </div>
      </section>
    </div>
  );
}

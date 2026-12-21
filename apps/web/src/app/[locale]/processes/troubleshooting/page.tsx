import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, PROCESSES, PROCESS_DEFECTS, TEST_METHODS, type DefectProcess } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { ChipLinks } from '@/components/content/ChipLinks';
import { MarkList } from '@/components/additives/Lists';
import { OpenHashDetails } from '@/components/content/OpenHashDetails';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { ANIMATED_DEFECTS, MouldingDefectAnimation, type MouldingDefect } from '@/components/defects/MouldingDefectAnimation';
import { defectAnimLabels, extrusionAnimLabels } from '@/components/defects/labels';
import { CLOSEUP_DEFECTS, DefectCloseup, type CloseupDefect } from '@/components/defects/DefectCloseup';
import { EXTRUSION_ANIMATED, ExtrusionDefectAnimation, type ExtrusionDefect } from '@/components/defects/ExtrusionDefectAnimation';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ p?: string }> };

export async function generateMetadata({ params }: Pick<Props, 'params'>) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'processes' });
  return pageMeta(locale, '/processes/troubleshooting', { title: t('troubleshooting'), description: t('troubleshootingLead') });
}

const FILTERS: DefectProcess[] = ['injection-molding', 'extrusion'];

export default async function ProcessTroubleshootingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { p } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations('processes');
  const tcalc = await getTranslations('calc');
  const xLabels = Object.fromEntries(await Promise.all(EXTRUSION_ANIMATED.map(async (v) => [v, await extrusionAnimLabels(v)] as const)));
  const animLabels = Object.fromEntries(await Promise.all(ANIMATED_DEFECTS.map(async (v) => [v, await defectAnimLabels(v)] as const)));
  const active = FILTERS.find((f) => f === p);
  const items = active ? PROCESS_DEFECTS.filter((x) => x.process === active) : PROCESS_DEFECTS;
  const processName = (slug: string) => pick(PROCESSES.find((x) => x.slug === slug)!.name, locale);
  const testName = (slug: string) => pick(TEST_METHODS.find((m) => m.slug === slug)!.name, locale);
  const termName = (slug: string) => pick(GLOSSARY.find((g) => g.slug === slug)!.term, locale);

  const chip = (href: string, label: string, on: boolean) => (
    <Link
      key={href}
      href={href}
      aria-current={on ? 'page' : undefined}
      className={`inline-block rounded-sm border px-3.5 py-1.5 text-sm ${on ? 'border-ink bg-ink font-semibold text-white dark:border-white dark:bg-white dark:text-ink' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="space-y-8">
      <PageHero photo="moldedParts" title={t('troubleshooting')} lead={t('troubleshootingLead')} back={{ href: '/processes', label: t('title') }} />
      <OpenHashDetails />

      <nav className="flex flex-wrap items-center gap-2" aria-label={t('troubleshooting')}>
        {chip('/processes/troubleshooting', t('filterAll'), !active)}
        {FILTERS.map((f) => chip(`/processes/troubleshooting?p=${f}`, processName(f), active === f))}
        <span className="text-sm text-fg-muted">{t('count', { count: items.length })}</span>
      </nav>

      <section className="space-y-2">
        {items.map((x) => (
          <details key={x.slug} id={x.slug} className="group scroll-mt-24 rounded-xl border border-border bg-surface px-4 open:border-primary/50">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-center gap-4">
                {(CLOSEUP_DEFECTS as readonly string[]).includes(x.slug) && (
                  <span className="w-24 shrink-0 overflow-hidden rounded-md border border-border sm:w-36">
                    <DefectCloseup variant={x.slug as CloseupDefect} s={0.85} id={`l-${x.slug}`} />
                  </span>
                )}
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-fg-muted">{processName(x.process)}</span>
                <span className="block font-display text-lg font-bold text-fg group-hover:text-primary">{pick(x.name, locale)}</span>
                <span className="mt-0.5 block text-sm text-fg-muted">{pick(x.symptoms, locale)[0]}</span>
              </span>
              </span>
              <span aria-hidden className="text-xl text-fg-muted transition group-open:rotate-45">+</span>
            </summary>
            {x.slug in animLabels && <MouldingDefectAnimation variant={x.slug as MouldingDefect} labels={animLabels[x.slug]!} className="mb-5 max-w-xl" />}
            {x.slug in xLabels && <ExtrusionDefectAnimation variant={x.slug as ExtrusionDefect} labels={xLabels[x.slug]!} className="mb-5 max-w-xl" />}
            <Link href={`/processes/troubleshooting/${x.slug}`} className="mb-4 inline-block rounded-md border border-primary/50 px-3 py-1 text-sm font-semibold text-primary hover:bg-primary/10">{t('defect.openDetail')}</Link>
            <div className="grid gap-5 pb-5 text-sm md:grid-cols-3">
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('symptoms')}</h3><MarkList items={pick(x.symptoms, locale)} mark="•" tone="text-primary" /></div>
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('causes')}</h3><MarkList items={pick(x.causes, locale)} mark="?" tone="text-warning" /></div>
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('actions')}</h3><MarkList items={pick(x.actions, locale)} mark="→" tone="text-success" /></div>
              <div className="space-y-4 md:col-span-3">
                <ChipLinks label={t('tests')} items={x.relatedTests.map((s) => ({ href: `/test-methods/${s}`, text: testName(s) }))} />
                <ChipLinks label={t('terms')} items={x.relatedTerms.map((s) => ({ href: `/glossary/${s}`, text: termName(s) }))} />
                <ChipLinks label={t('calculators')} items={x.relatedCalculators.map((k) => ({ href: `/calculators/${k}`, text: tcalc(`items.${k}.title` as 'items.density.title') }))} />
              </div>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, POLYMER_INDEX, PROCESS_DEFECTS, TEST_METHODS } from '@polywa/content';
import { CALCULATORS } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { SectionIndex } from '@/components/layout/SectionIndex';
import { pageMeta } from '@/lib/seo';
import { HeroDsc, type HeroCopy } from '@/components/brand/HeroDsc';
import { FieldLog, type LogEntry } from '@/components/brand/FieldLog';
import { ScrollStory, type Chapter } from '@/components/brand/ScrollStory';
import { Reveal } from '@/components/brand/Reveal';
import { Odometer } from '@/components/brand/Odometer';
import { PhotoField, type FieldTile } from '@/components/photo/PhotoField';
import { PhotoBand } from '@/components/photo/PhotoBand';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Absolute title: the home page shows the full site title, not "x · Polywa".
  return { ...pageMeta(locale, '', { description: t('description') }), title: { absolute: t('title') } };
}

/** Real counts from the content packages; the readout band shows these and nothing else. */
const COUNTS = {
  polymers: POLYMER_INDEX.length,
  calculators: CALCULATORS.length,
  tests: TEST_METHODS.length,
  defects: PROCESS_DEFECTS.length,
  terms: GLOSSARY.length,
};

/**
 * Home, three acts: the DSC hero (what Polywa is, in one image), the questions people who work with polymers ask and the tools that
 * answer them (why it exists), and the app itself told by scrolling (what is inside). Then the readout of
 * what the library holds and the site index.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('brand.home');
  const hero = t.raw('hero') as HeroCopy;
  hero.lead = t('hero.lead', COUNTS);
  // Arrays come raw from i18n; fill the {count} placeholders with the real numbers.
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in COUNTS ? String(COUNTS[k as keyof typeof COUNTS]) : m));
  const log = (t.raw('log.entries') as LogEntry[]).map((e) => ({ ...e, a: fill(e.a) }));
  const chapters = (t.raw('story.chapters') as Chapter[]).map((c) => ({ ...c, title: fill(c.title), body: fill(c.body) }));
  const field: FieldTile[] = ([
    ['injection', 'injectionOperator', '/processes/injection-molding', '50% 40%', 'inject'],
    ['extrusion', 'corrugatedPipes', '/processes/extrusion', undefined, 'extrude'],
    ['lab', 'labScientist', '/test-methods', '60% 50%', 'lab'],
    ['quality', 'caliper', '/quality', undefined, 'quality'],
    ['recycling', 'petBales', '/recycling', undefined, 'recycle'],
  ] as const).map(([key, photo, href, position, video]) => ({ key, photo, href, position, video, title: t(`field.tiles.${key}.title`), body: t(`field.tiles.${key}.body`) }));
  const h2 = 'font-display text-[2.25rem] font-extrabold leading-[1.02] text-fg lg:text-[3.5rem]';

  return (
    <div className="space-y-24 lg:space-y-36">
      <HeroDsc copy={hero} />

      {/* Act 2: six questions people ask. Header is split: claim left, how to read the log right. */}
      <section aria-labelledby="log-h">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h2 id="log-h" className={`wide ${h2}`}>{t('log.title')}</h2>
          <p className="max-w-[48ch] text-lead leading-relaxed text-fg-muted">{t('log.lead')}</p>
        </div>
        <div className="mt-12">
          <FieldLog entries={log} open={t('log.open')} />
        </div>
        <p className="mt-4 border-t border-border pt-4 font-mono text-xs text-fg-muted">{t('log.note')}</p>
      </section>

      {/* From the floor: the places the sections come from, as photographs that open them. */}
      <section aria-labelledby="field-h">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono text-sm text-fg-muted">{t('field.kicker')}</p>
            <h2 id="field-h" className={`wide mt-3 ${h2}`}>{t('field.title')}</h2>
          </div>
          <p className="max-w-[48ch] text-lead leading-relaxed text-fg-muted">{t('field.lead')}</p>
        </div>
        <div className="mt-12">
          <PhotoField tiles={field} />
        </div>
        <p className="mt-4 border-t border-border pt-4 font-mono text-xs text-fg-muted">{t('field.note')}</p>
      </section>

      {/* Act 3: what is inside the app, by scrolling. */}
      <section aria-labelledby="story-h">
        <div className="max-w-3xl">
          <p className="font-mono text-sm text-fg-muted">{t('story.kicker')}</p>
          <h2 id="story-h" className={`wide mt-3 ${h2}`}>{t('story.title')}</h2>
        </div>
        <div className="mt-8 lg:mt-0">
          <ScrollStory chapters={chapters} />
        </div>
      </section>

      <PhotoBand photo="petBales" video="band" caption={t('band.caption')} tall />

      {/* Readout: what the library holds, rolled in like counters on a test machine. Real counts only. */}
      <section aria-labelledby="ro-h" className="mx-[calc(50%-50vw)] border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="ro-h" className="font-display text-2xl font-bold text-fg">{t('readout.title')}</h2>
            <p className="font-mono text-xs text-fg-muted">{t('readout.note')}</p>
          </div>
          <Reveal as="dl" className="mt-10 grid grid-cols-2 border-l border-t border-border sm:grid-cols-5">
            {(Object.keys(COUNTS) as (keyof typeof COUNTS)[]).map((k, i) => (
              <div key={k} className="relative last:col-span-2 sm:last:col-span-1 border-b border-r border-border px-4 pb-5 pt-10 lg:px-6">
                {/* scale ticks along the top edge of each cell, like a gauge face */}
                <span aria-hidden className="absolute inset-x-0 top-0 h-2 bg-[repeating-linear-gradient(to_right,var(--pw-border)_0_1px,transparent_1px_8px)]" />
                <dd className="text-[2.75rem] font-medium leading-none text-fg lg:text-[3.5rem]"><Odometer value={COUNTS[k]} stagger={70 + i * 10} /></dd>
                <dt className="mt-3 text-sm leading-snug text-fg-muted">{t(`readout.items.${k}`)}</dt>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Index of the whole site. */}
      <section aria-labelledby="idx-h">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h2 id="idx-h" className={h2}>{t('index.title')}</h2>
          <p className="max-w-[48ch] text-lead leading-relaxed text-fg-muted">{t('index.lead')}</p>
        </div>
        <div className="mt-10">
          <SectionIndex variant="page" />
        </div>
      </section>

      {/* Close: one line, one action. */}
      <section aria-labelledby="end-h" className="grid grid-cols-[minmax(0,1fr)] items-end gap-6 border-t-2 border-fg pt-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <h2 id="end-h" className="max-w-[22ch] font-display text-[2rem] font-extrabold leading-[1.05] text-fg lg:text-[2.75rem]">{t('end.title')}</h2>
        <Link href="/download" className="btn-brand inline-flex min-h-12 w-fit items-center gap-3 bg-primary px-6 font-display text-lg font-bold text-on-primary [--btn-hover:var(--pw-ink)] dark:[--btn-hover:#fff] dark:hover:text-[#14171A]">
          {t('end.cta')} <span aria-hidden>→</span>
        </Link>
      </section>
    </div>
  );
}

import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ADDITIVES, PROCESS_DEFECTS, TEST_METHODS, getTestMethod, getTestStandards } from '@polywa/content';
import { BarFigure, TensileBarFigure } from '@/components/testing/SpecimenSheet';
import { StandardsList } from '@/components/testing/StandardsList';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { TermText } from '@/components/content/TermText';
import { pick } from '@/lib/content/locale';
import { IconTesting } from '@/components/layout/Icons';
import { ANIMATED_TESTS, TestAnimation, type AnimatedTest } from '@/components/testing/TestAnimation';
import { testAnimLabels } from '@/components/testing/labels';
import { pageMeta } from '@/lib/seo';
import { heroImg } from '@/lib/photo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TEST_METHODS.map((m) => ({ locale, slug: m.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const m = getTestMethod(slug);
  return m ? pageMeta(locale, `/test-methods/${slug}`, { title: pick(m.name, locale), description: pick(m.measures, locale) }) : {};
}

export default async function TestMethodPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const m = getTestMethod(slug);
  if (!m) notFound();
  const t = await getTranslations('testing');
  const t2 = await getTranslations('testing2');
  const tp = await getTranslations('processes');
  const anim = ANIMATED_TESTS.find((x) => x === slug) as AnimatedTest | undefined;
  const animLabels = anim ? await testAnimLabels(anim) : null;
  const defects = PROCESS_DEFECTS.filter((d) => d.relatedTests.includes(slug));
  const additives = ADDITIVES.filter((a) => a.relatedTests?.includes(slug));
  const std = getTestStandards(slug);
  const siblings = TEST_METHODS.filter((x) => x.category === m.category && x.slug !== slug);
  const seen = new Set<string>();
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const tt = (text: string, id: string) => <TermText text={text} locale={locale} seen={seen} idPrefix={id} labels={termLabels} />;
  const heading = 'font-display text-section font-bold text-fg';

  return (
    <article className="space-y-12">
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(m.category === 'analytical' ? 'microscope' : m.category === 'mechanical' ? 'testingMachine' : m.category === 'thermal' ? 'labBench' : 'testLab')} alt="" className="kb absolute inset-0 size-full object-cover opacity-40" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_35%,rgb(22_25_29/0.75))]" />
        <div className={`relative mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:px-8 lg:py-14 ${anim ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center' : ''}`}>
          <div>
            <Link href="/test-methods" className="inline-block text-sm text-teal hover:underline">← {t2('title')}</Link>
            <p className="mt-6 w-fit rounded-sm border border-teal/40 bg-teal/10 px-3 py-0.5 text-xs font-semibold text-teal">{t2(`categories.${m.category}`)}</p>
            <h1 className="mt-3 font-display text-title font-bold">{pick(m.name, locale)}</h1>
            <p className="mt-5 max-w-[48ch] text-lead leading-relaxed text-[#C9D3DF]">{pick(m.measures, locale)}</p>
            <p className="mt-5 flex max-w-[48ch] items-start gap-2.5 text-sm text-[#C9D3DF]">
              <IconTesting className="mt-0.5 size-5 shrink-0 text-teal" />
              <span><span className="text-[#93A3B5]">{t2('instrument')}: </span>{pick(m.instrument, locale)}</span>
            </p>
            <p className="mt-4 text-sm text-[#93A3B5]"><span aria-hidden className="mr-1.5 underline decoration-teal decoration-dotted decoration-2 underline-offset-4">Aa</span>{t2('termHint')}</p>
          </div>
          {anim && animLabels && (
            <div>
              <p className="mb-2 text-sm font-semibold text-teal">{t2('howItRuns')}</p>
              <TestAnimation test={anim} labels={animLabels} />
            </div>
          )}
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 className={heading}>{t('principle')}</h2>
        <p className="max-w-[56ch] text-lead leading-relaxed text-fg">{tt(pick(m.principle, locale), 'p')}</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 className={heading}>{t('useItFor')}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {pick(m.useItFor, locale).map((x, i) => (
            <li key={x} className="flex gap-3 rounded-md border border-border bg-surface p-4 text-base leading-relaxed text-fg"><span aria-hidden className="mt-2 size-2 shrink-0 bg-primary" /><span>{tt(x, `u${i}`)}</span></li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <h2 className={heading}>{t('report')}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {pick(m.report, locale).map((x) => (
            <li key={x} className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4 text-base leading-snug text-fg">
              <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-[4px] border-[1.5px] border-teal text-xs font-bold text-teal">✓</span>
              {x}
            </li>
          ))}
        </ul>
      </section>

      {std && (
        <>
          <section id="standards" className="grid scroll-mt-24 gap-6 lg:grid-cols-[14rem_1fr]">
            <h2 className={heading}>{t('standards')}</h2>
            <div className="space-y-3">
              {std.standards.length > 0 && <StandardsList items={std.standards} locale={locale} />}
              {std.noStandardNote && <p className="max-w-[56ch] rounded-lg border border-dashed border-border p-4 text-base leading-relaxed text-fg-muted">{pick(std.noStandardNote, locale)}</p>}
            </div>
          </section>

          <section id="specimen" className="grid scroll-mt-24 gap-6 lg:grid-cols-[14rem_1fr]">
            <h2 className={heading}>{t('specimen')}</h2>
            <div className="space-y-6">
              <ol className="space-y-3">
                {pick(std.specimen, locale).map((x, i) => (
                  <li key={x} className="flex items-start gap-3 text-base leading-relaxed text-fg">
                    <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary tnum">{i + 1}</span>
                    <span>{tt(x, `s${i}`)}</span>
                  </li>
                ))}
              </ol>
              {slug === 'tensile' && <TensileBarFigure />}
              {['flexural', 'izod', 'charpy', 'hdt'].includes(slug) && <BarFigure />}
              <div className="rounded-lg border border-border bg-surface p-4">
                <h3 className="text-sm font-semibold text-fg">{t('conditioning')}</h3>
                <ul className="mt-2 space-y-1.5 text-base leading-relaxed text-fg">
                  {pick(std.conditioning, locale).map((x) => <li key={x} className="pl-4 [text-indent:-1rem] before:mr-2 before:text-teal before:content-['•']">{x}</li>)}
                </ul>
              </div>
              <div className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/5 p-4">
                <h3 className="text-sm font-semibold text-fg">{t('pitfalls')}</h3>
                <ul className="mt-2 space-y-1.5 text-base leading-relaxed text-fg">
                  {pick(std.pitfalls, locale).map((x) => <li key={x} className="pl-4 [text-indent:-1rem] before:mr-2 before:text-[#F59E0B] before:content-['!']">{x}</li>)}
                </ul>
              </div>
              <Link href="/test-methods/specimen-preparation" className="inline-block text-sm font-medium text-teal hover:underline">{t('prepGuide')} →</Link>
            </div>
          </section>
        </>
      )}

      {(defects.length > 0 || additives.length > 0 || siblings.length > 0) && (
        <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
          <ChipLinks label={t2('inDefects')} items={defects.map((d) => ({ href: `/processes/troubleshooting/${d.slug}`, text: pick(d.name, locale) }))} />
          <ChipLinks label={t2('inAdditives')} items={additives.map((a) => ({ href: `/additives/${a.slug}`, text: pick(a.name, locale) }))} />
          <ChipLinks label={t2('sameCategory')} items={siblings.map((x) => ({ href: `/test-methods/${x.slug}`, text: pick(x.name, locale) }))} />
        </section>
      )}

      <DraftNote review={m.review} />
      <p className="max-w-[60ch] text-sm text-fg-muted">{t('standardsNote')}</p>
    </article>
  );
}

import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ADDITIVES, GLOSSARY, PROCESSES, PROCESS_DEFECTS, TEST_METHODS, type PhotoKey } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { TermText } from '@/components/content/TermText';
import { MouldingDefectAnimation, type MouldingDefect } from '@/components/defects/MouldingDefectAnimation';
import { defectAnimLabels, extrusionAnimLabels } from '@/components/defects/labels';
import { ExtrusionDefectAnimation, type ExtrusionDefect } from '@/components/defects/ExtrusionDefectAnimation';
import { TestAnimation, type AnimatedTest } from '@/components/testing/TestAnimation';
import { testAnimLabels } from '@/components/testing/labels';
import { MorphologyViz, type MorphKind } from '@/components/polymers/MorphologyViz';
import { asLocale, other, pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { heroImg } from '@/lib/photo';
import { JsonLd } from '@/components/seo/JsonLd';
import { publicEnv } from '@/lib/env';

type Params = { params: Promise<{ locale: string; slug: string }> };

const getTerm = (slug: string) => GLOSSARY.find((g) => g.slug === slug);

/** Terms that one of our animations or interactive pages shows directly. */
const DEFECT_FOR: Record<string, MouldingDefect> = { 'short-shot': 'short-shot', flash: 'flash', 'sink-mark': 'sink-marks', warpage: 'warpage', 'weld-line': 'weld-lines', 'parting-line': 'flash', 'clamp-force': 'flash', 'projected-area': 'flash', 'holding-pressure': 'sink-marks', shrinkage: 'sink-marks', jetting: 'jetting-flow-marks', splay: 'splay', hygroscopic: 'splay', drying: 'splay', vent: 'burn-marks', regrind: 'brittle-parts', hydrolysis: 'brittle-parts', purging: 'black-specks-molding' };
const XDEFECT_FOR: Record<string, ExtrusionDefect> = { 'melt-fracture': 'melt-fracture' };
const TEST_FOR: Record<string, AnimatedTest> = {
  'melt-flow-rate': 'mfi-mfr', 'melt-volume-rate': 'mfi-mfr', 'tensile-strength': 'tensile', 'yield-stress': 'tensile', 'elongation-at-break': 'tensile', 'tensile-modulus': 'tensile',
  'glass-transition-temperature': 'dsc', 'melting-temperature': 'dsc', 'impact-strength': 'charpy', 'notch-sensitivity': 'charpy', toughness: 'charpy',
  'flexural-modulus': 'flexural', 'hardness-shore': 'shore-a', density: 'density', 'specific-gravity': 'density',
  viscosity: 'rheology', 'shear-thinning': 'rheology', 'thermal-degradation': 'tga', filler: 'ash-content', reinforcement: 'ash-content',
};

const MORPH_FOR: Record<string, MorphKind> = { amorphous: 'amorph', 'semi-crystalline': 'semi', crystallinity: 'semi', spherulite: 'semi', elastomer: 'elastomer', 'cross-linking': 'thermoset', thermoset: 'thermoset', vulcanization: 'elastomer', curing: 'thermoset' };
const PROCESS_FOR: Record<string, string> = { 'injection-molding': 'injection-molding', gate: 'injection-molding', 'hot-runner': 'injection-molding', cushion: 'injection-molding', 'back-pressure': 'injection-molding', 'switch-over': 'injection-molding', 'ejector-pin': 'injection-molding', extruder: 'extrusion', 'screw-l-d': 'extrusion', 'die-swell': 'extrusion', 'draw-down': 'extrusion', compounding: 'twin-screw-compounding', masterbatch: 'twin-screw-compounding' };
const PHOTO_FOR: Record<string, PhotoKey> = { polymer_science: 'molecule', thermal: 'testLab', rheology: 'granules', additives: 'masterbatch', processing: 'injectionOperator', recycling: 'petBales', testing: 'labScientist', quality: 'caliper' };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => GLOSSARY.map((g) => ({ locale, slug: g.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const g = getTerm(slug);
  return g ? pageMeta(locale, `/glossary/${slug}`, { title: pick(g.term, locale), description: pick(g.definition, locale) }) : {};
}

export default async function GlossaryTermPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const g = getTerm(slug);
  if (!g) notFound();
  const t = await getTranslations('glossary');
  const tp = await getTranslations('processes');
  const tpol = await getTranslations('polymers');
  const l = asLocale(locale);
  const o = other(l);
  const name = (s: string) => pick(getTerm(s)!.term, locale);

  // Everything that points at this term: other terms, additives and defect guides.
  const seeAlso = [...new Set([...(g.related ?? []), ...GLOSSARY.filter((x) => x.related?.includes(slug)).map((x) => x.slug)])].filter((s) => s !== slug);
  const additives = ADDITIVES.filter((a) => a.relatedTerms?.includes(slug));
  const defects = PROCESS_DEFECTS.filter((d) => d.relatedTerms.includes(slug));

  const defectAnim = DEFECT_FOR[slug];
  const xAnim = XDEFECT_FOR[slug];
  const xLabels = xAnim ? await extrusionAnimLabels(xAnim) : null;
  const testAnim = TEST_FOR[slug];
  const morph = MORPH_FOR[slug];
  const proc = PROCESS_FOR[slug] ? PROCESSES.find((p) => p.slug === PROCESS_FOR[slug]) : undefined;
  const dLabels = defectAnim ? await defectAnimLabels(defectAnim) : null;
  const tLabels = testAnim ? await testAnimLabels(testAnim) : null;
  const stretchy = morph === 'elastomer';
  const hasAction = Boolean(defectAnim || xAnim || testAnim || morph || proc);
  const termLabels = { open: tp('defect.termOpen'), close: tp('defect.termClose') };
  const photo = PHOTO_FOR[g.category] ?? 'molecule';

  const site = publicEnv.siteUrl.replace(/\/$/, '');
  const termLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: pick(g.term, locale),
    description: pick(g.definition, locale),
    url: `${site}/${locale}/glossary/${slug}`,
    inLanguage: locale,
    inDefinedTermSet: { '@type': 'DefinedTermSet', name: t('title'), url: `${site}/${locale}/glossary` },
  };

  return (
    <article className="space-y-10">
      <JsonLd data={termLd} />
      <header className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img {...heroImg(photo)} alt="" className="kb absolute inset-0 size-full object-cover opacity-40" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(22_25_29/0.97)_40%,rgb(22_25_29/0.8))]" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 lg:px-8 lg:py-14">
          <Link href="/glossary" className="inline-block text-sm text-teal hover:underline">← {t('title')}</Link>
          <p className="mt-6 w-fit rounded-sm border border-teal/40 bg-teal/10 px-3 py-0.5 text-xs font-semibold text-teal">{t(`categories.${g.category}` as 'categories.testing')}</p>
          <h1 className="mt-3 font-display text-title font-bold">{g.term[l]}</h1>
          {g.term[o].toLocaleLowerCase(l) !== g.term[l].toLocaleLowerCase(l) && (
            <p className="mt-1 font-display text-lg font-semibold text-[#93A3B5]">
              {t('otherLanguage')}: <span lang={o}>{g.term[o]}</span>
            </p>
          )}
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-[#DCE4EE] sm:text-xl">
            <TermText text={g.definition[l]} locale={locale} seen={new Set([slug])} idPrefix="d" labels={termLabels} />
          </p>
        </div>
      </header>

      {hasAction && (
        <section className="space-y-4">
          <h2 className="font-display text-section font-bold text-fg">{t('inAction')}</h2>
          <div className="max-w-3xl">
            {defectAnim && dLabels && (
              <Link href={`/processes/troubleshooting/${defectAnim}`} className="block">
                <MouldingDefectAnimation variant={defectAnim} labels={dLabels} />
              </Link>
            )}
            {xAnim && xLabels && (
              <Link href={`/processes/troubleshooting/${xAnim}`} className="block">
                <ExtrusionDefectAnimation variant={xAnim} labels={xLabels} />
              </Link>
            )}
            {!defectAnim && !xAnim && testAnim && tLabels && (
              <Link href={`/test-methods/${testAnim}`} className="block">
                <TestAnimation test={testAnim} labels={tLabels} />
              </Link>
            )}
            {!defectAnim && !xAnim && !testAnim && morph && (
              <MorphologyViz
                kind={morph}
                labels={{
                  title: tpol('morph.title'),
                  lead: tpol('morph.lead'),
                  a: stretchy ? tpol('morph.relaxed') : tpol('morph.cold'),
                  b: stretchy ? tpol('morph.stretched') : tpol('morph.hot'),
                  captionA: tpol(`morph.${morph}.cold` as 'morph.semi.cold'),
                  captionB: tpol(`morph.${morph}.hot` as 'morph.semi.hot'),
                  follow: tpol('morph.follow'),
                  slider: stretchy ? tpol('morph.strain') : tpol('morph.temperature'),
                  phases: morph === 'semi' || morph === 'amorph' ? ([tpol(`morph.phase.${morph}.below` as 'morph.phase.semi.below'), tpol(`morph.phase.${morph}.band` as 'morph.phase.semi.band'), tpol(`morph.phase.${morph}.above` as 'morph.phase.semi.above')] as [string, string, string]) : undefined,
                }}
              />
            )}
          </div>
          {proc && (
            <Link href={`/processes/${proc.slug}`} className="inline-flex items-center gap-2 rounded-lg border border-primary/50 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10">
              {t('openProcess', { name: pick(proc.name, locale).toLocaleLowerCase(locale) })} ›
            </Link>
          )}
        </section>
      )}

      <section className="space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <ChipLinks label={t('related')} items={seeAlso.map((s) => ({ href: `/glossary/${s}`, text: name(s) }))} />
        <ChipLinks label={t('usedInDefects')} items={defects.map((d) => ({ href: `/processes/troubleshooting/${d.slug}`, text: pick(d.name, locale) }))} />
        <ChipLinks label={t('usedInAdditives')} items={additives.map((a) => ({ href: `/additives/${a.slug}`, text: pick(a.name, locale) }))} />
        <ChipLinks label={t('usedInTests')} items={testAnim ? [{ href: `/test-methods/${testAnim}`, text: pick(TEST_METHODS.find((m) => m.slug === testAnim)!.name, locale) }] : []} />
      </section>
      <DraftNote review={g.review} />
    </article>
  );
}

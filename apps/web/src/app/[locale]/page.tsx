import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FAMILY_PHOTOS, GLOSSARY, getProcess, MARKET_PHOTOS, MARKETS, photoUrl, polymersForMarket, POLYMER_CATEGORIES, POLYMER_INDEX, POLYMER_TIPS, PROCESS_DEFECTS, TEST_METHODS } from '@polywa/content';
import { CALCULATORS } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { dayIndex, tipHref } from '@/lib/content/links';
import { MORE } from '@/components/layout/nav';
import { IconCalculator, IconCompare, IconFactory, IconMaterials, IconRecommend } from '@/components/layout/Icons';
import { MarketTile } from '@/components/markets/MarketTile';
import { ANIMATED_DEFECTS, MouldingDefectAnimation, type DefectAnimationLabels } from '@/components/defects/MouldingDefectAnimation';
import { defectAnimLabels, extrusionAnimLabels } from '@/components/defects/labels';
import { testAnimLabels } from '@/components/testing/labels';
import { ANIMATED_TESTS, TestAnimation } from '@/components/testing/TestAnimation';
import { EXTRUSION_ANIMATED, ExtrusionDefectAnimation } from '@/components/defects/ExtrusionDefectAnimation';
import { pageMeta } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Absolute title: the home page shows the full site title, not "x · Polywa".
  return { ...pageMeta(locale, '', { description: t('description') }), title: { absolute: t('title') } };
}

/** Quick links under the search box: polymers people open most. */
const POPULAR = ['pp', 'pa6', 'abs', 'pc', 'peek'];

// Hero photo: chemical plant at night by waa towaw, Unsplash License (free commercial use).
// Hotlinked from Unsplash's CDN, which resizes per request.
const HERO_PHOTO = {
  id: 'photo-1768128834332-7d3479c8d634',
  page: 'https://unsplash.com/photos/M2PPBz3p5a8',
  credit: 'Photo: waa towaw / Unsplash',
};
const heroPhoto = (w: number) => `https://images.unsplash.com/${HERO_PHOTO.id}?w=${w}&q=80&fm=jpg&fit=crop&auto=format`;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home2');
  const tm = await getTranslations('markets');
  const flashAnim = await defectAnimLabels('flash');
  const shortAnim = await defectAnimLabels('short-shot');
  const tensileAnim = await testAnimLabels('tensile');
  const fractureAnim = await extrusionAnimLabels('melt-fracture');

  // Rotate the tips so a different one leads each day.
  const start = dayIndex(POLYMER_TIPS.length);
  const tips = [...POLYMER_TIPS.slice(start), ...POLYMER_TIPS.slice(0, start)].slice(0, 6);
  const term = GLOSSARY[dayIndex(GLOSSARY.length)]!;
  const counts = { materials: POLYMER_INDEX.length, testing: TEST_METHODS.length, defects: PROCESS_DEFECTS.length };
  // The four jobs people come here for, in the order they usually arise: pick, weigh up, shortlist, fix.
  const tasks = [
    { key: 'find', href: '/polymers', count: counts.materials, Icon: IconMaterials },
    { key: 'compare', href: '/compare', count: 0, Icon: IconCompare },
    { key: 'recommend', href: '/recommend', count: 0, Icon: IconRecommend },
    { key: 'fix', href: '/processes/troubleshooting', count: Math.max(counts.defects - 3, 0), Icon: IconFactory },
  ] as const;
  // The hero headline is two clauses; the second (the outcome) carries the brand gradient.
  const title = t('heroTitle');
  const cut = title.indexOf(', ');
  const [lead, outcome] = cut > 0 ? [title.slice(0, cut + 1), title.slice(cut + 2)] : [title, ''];
  const stats = [
    { key: 'polymers', value: counts.materials },
    { key: 'tests', value: counts.testing },
    { key: 'defects', value: counts.defects },
    { key: 'calculators', value: CALCULATORS.length },
    { key: 'terms', value: GLOSSARY.length },
  ] as const;
  const families = POLYMER_CATEGORIES.map((c) => {
    const members = POLYMER_INDEX.filter((p) => p.category === c.slug);
    return { ...c, count: members.length, sample: members.slice(0, 4).map((p) => p.abbreviation) };
  }).filter((f) => f.count > 0);

  return (
    <div className="space-y-14 lg:space-y-20">
      {/* Hero: full-bleed plant-at-night photo, purpose, product finder. */}
      <section className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <img
          src={heroPhoto(1920)}
          srcSet={[960, 1600, 2400, 3200].map((w) => `${heroPhoto(w)} ${w}w`).join(', ')}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[65%_55%] opacity-90"
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(14_19_26/0.97)_0%,rgb(14_19_26/0.88)_38%,rgb(14_19_26/0.35)_75%,rgb(14_19_26/0.2))] max-lg:bg-[linear-gradient(180deg,rgb(14_19_26/0.75),rgb(14_19_26/0.94)_55%)]" />
        <a href={HERO_PHOTO.page} target="_blank" rel="noopener" className="absolute right-3 top-2 z-10 text-[11px] text-white/45 hover:text-white/80">
          {HERO_PHOTO.credit}
        </a>
        <div className="relative mx-auto flex min-h-[34rem] max-w-6xl flex-col justify-center px-4 pb-20 pt-10 lg:min-h-[40rem] lg:px-8 lg:pb-28 lg:pt-16">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[13px] text-[#B8C4D3] backdrop-blur">
            <span aria-hidden className="size-1.5 rounded-full bg-teal shadow-[0_0_8px_#22D3EE]" />
            {t('heroBadge', { count: counts.materials })}
          </p>
          <h1 className="mt-5 max-w-[17ch] font-display text-[2.4rem] font-bold leading-[1.05] sm:text-5xl lg:max-w-[19ch] lg:text-[3.6rem]">
            {lead}
            {outcome && (
              <>
                {' '}
                <span className="text-gradient">{outcome}</span>
              </>
            )}
          </h1>
          <p className="mt-5 max-w-[50ch] text-[17px] leading-relaxed text-[#B8C4D3]">{t('heroLead')}</p>
          <form action={`/${locale}/search`} method="get" role="search" className="mt-8 flex max-w-xl items-center gap-2 rounded-xl border border-white/20 bg-black/40 p-1.5 pl-4 backdrop-blur focus-within:border-teal/70">
            <label htmlFor="home-q" className="sr-only">{t('searchLabel')}</label>
            <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-[#93A3B5]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input id="home-q" name="q" type="search" placeholder={t('searchHint')} className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-white placeholder:text-white/50 focus:outline-none" />
            <button type="submit" className="bg-gradient-brand rounded-lg px-5 py-2.5 text-sm font-semibold text-[#06111F] hover:brightness-110">{t('searchButton')}</button>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[#B8C4D3]">{t('popular')}:</span>
            {POPULAR.map((slug) => {
              const p = POLYMER_INDEX.find((x) => x.slug === slug);
              return p ? (
                <Link key={slug} href={`/polymers/${slug}`} className="rounded-md border border-white/15 bg-black/30 px-2.5 py-1 font-medium text-white/90 backdrop-blur hover:border-teal/60 hover:text-white">
                  {p.abbreviation}
                </Link>
              ) : null;
            })}
          </div>
        </div>
      </section>

      {/* Scale at a glance: what is already inside. */}
      <section aria-label={t('stats', { polymers: counts.materials, tests: counts.testing, defects: counts.defects })} className="relative z-10 -mt-[4.5rem] lg:-mt-[5.5rem]">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-5">
          {stats.map(({ key, value }, i) => (
            <div key={key} className={`bg-surface px-4 py-4 lg:px-5 lg:py-5 ${i === stats.length - 1 ? 'max-sm:col-span-2' : ''}`}>
              <dt className="sr-only">{t(`statLabels.${key}`)}</dt>
              <dd>
                <span className="block font-display text-3xl font-bold tracking-tight text-fg tnum lg:text-[2.1rem]">{value}</span>
                <span className="mt-0.5 block text-sm text-fg-muted">{t(`statLabels.${key}`)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* What you can do here: four jobs, each one tap away. This is the answer to "what is this site for?" */}
      <section aria-labelledby="tasks-h">
        <h2 id="tasks-h" className="text-base font-semibold text-fg">{t('tasksTitle')}</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {tasks.map(({ key, href, count, Icon }) => (
            <li key={key}>
              <Link href={href} className="group flex h-full min-h-[8.5rem] flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/60 lg:min-h-[10rem] lg:p-5">
                <span aria-hidden className="bg-gradient-brand mb-3 grid size-9 place-items-center rounded-lg text-[#06111F]">
                  <Icon className="size-5" />
                </span>
                <span className="font-display text-lg font-bold leading-tight text-fg group-hover:text-primary lg:text-xl">{t(`task.${key}.title`)}</span>
                <span className="mt-1.5 text-sm leading-snug text-fg-muted">{t(`task.${key}.body`, { count })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Applications: photo tiles, one per industry, like a corporate "markets" index. */}
      <section aria-labelledby="mk-h">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="mk-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{tm('homeTitle')}</h2>
            <p className="mt-1 max-w-[56ch] text-fg-muted">{tm('homeLead')}</p>
          </div>
          <Link href="/markets" className="text-sm font-semibold text-primary hover:underline">{tm('back')}</Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {MARKETS.map((m, i) => (
            <li key={m.slug} className={i === 0 ? 'col-span-2 lg:row-span-2' : i === MARKETS.length - 1 ? 'col-span-2' : ''}>
              <MarketTile slug={m.slug} name={pick(m.name, locale)} blurb={i === 0 ? pick(m.blurb, locale) : undefined} count={tm('count', { count: polymersForMarket(m.slug).length })} large={i === 0} />
            </li>
          ))}
        </ul>
      </section>

      {/* Feature: the defect guide, text beside a real entry. */}
      <section aria-labelledby="fx-h" className="relative mx-[calc(50%-50vw)] overflow-hidden border-y border-border bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-20">
          <div>
            <h2 id="fx-h" className="font-display text-2xl font-bold text-fg sm:text-[2.2rem] sm:leading-tight">{t('featureFix.title')}</h2>
            <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-fg-muted">{t('featureFix.body', { count: counts.defects })}</p>
            <Link href="/processes/troubleshooting" className="bg-gradient-brand mt-6 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-semibold text-[#06111F] hover:brightness-110">
              <IconFactory className="size-5" />
              {t('featureFix.cta')}
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-navy p-4 sm:p-8">
            <img src={photoUrl('moldingLine', 1200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-60" />
            <span aria-hidden className="absolute inset-0 bg-[rgb(14_19_26/0.35)]" />
            <div className="relative">
          <DefectPreview locale={locale} labels={{ from: t('previewFrom'), symptom: t('previewSymptom'), cause: t('previewCause'), action: t('previewAction'), open: t('previewOpen') }} anim={flashAnim} />
            </div>
          </div>
        </div>
      </section>

      {/* Learn by watching: three of the animations, each opening its page. */}
      <section aria-labelledby="watch-h" className="space-y-6">
        <div className="max-w-3xl">
          <h2 id="watch-h" className="font-display text-2xl font-bold text-fg sm:text-[2.2rem] sm:leading-tight">{t('watch.title')}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-fg-muted">{t('watch.lead')}</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            { href: '/test-methods/tensile', title: t('watch.test'), node: <TestAnimation test="tensile" labels={tensileAnim} /> },
            { href: '/processes/troubleshooting/short-shot', title: t('watch.defect'), node: <MouldingDefectAnimation variant="short-shot" labels={shortAnim} /> },
            { href: '/processes/troubleshooting/melt-fracture', title: t('watch.extrusion'), node: <ExtrusionDefectAnimation variant="melt-fracture" labels={fractureAnim} /> },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="group flex flex-col rounded-2xl border border-border bg-surface p-3 transition hover:border-primary/60">
              {c.node}
              <span className="mt-auto flex items-center justify-between px-1 pb-1 pt-3">
                <span className="font-display text-lg font-bold text-fg group-hover:text-primary">{c.title}</span>
                <span className="text-sm font-semibold text-teal">{t('watch.open')} ›</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {[
            { href: '/processes/troubleshooting', text: t('watch.allDefects', { count: ANIMATED_DEFECTS.length + EXTRUSION_ANIMATED.length }) },
            { href: '/test-methods', text: t('watch.allTests', { count: ANIMATED_TESTS.length }) },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-fg hover:border-primary hover:text-primary">
              <span aria-hidden className="grid size-5 place-items-center rounded-full bg-[linear-gradient(135deg,#3B82F6,#22D3EE)]">
                <svg viewBox="0 0 24 24" className="size-2.5 translate-x-px fill-[#06111F]"><path d="M7 4.5v15l12-7.5z" /></svg>
              </span>
              {x.text}
            </Link>
          ))}
        </div>
      </section>

      {/* Trust: why the numbers here can be used. Left: three promises. Right: a real value row as proof. */}
      <section aria-labelledby="trust-h" className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
        <div>
          <h2 id="trust-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('trustTitle')}</h2>
          <p className="mt-2 max-w-[48ch] text-fg-muted">{t('trustLead')}</p>
          <ul className="mt-6 space-y-5">
            {(['sourced', 'noGuess', 'shopfloor'] as const).map((k) => (
              <li key={k} className="flex gap-3.5">
                <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-accent/50 text-accent">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                </span>
                <div>
                  <p className="font-semibold text-fg">{t(`trust.${k}.title`)}</p>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-fg-muted">{t(`trust.${k}.body`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
<div className="relative overflow-hidden rounded-2xl bg-navy p-4 sm:p-8">
          <img src={photoUrl('testLab', 1200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-55" />
          <span aria-hidden className="absolute inset-0 bg-[rgb(14_19_26/0.4)]" />
          <div className="relative">
                    <SampleValueRow
          labels={{ caption: t('sampleRow'), property: t('sampleProperty'), verified: t('sampleVerified'), source: t('sampleSource') }}
        />
          </div>
        </div>
      </section>

      {/* Families: the catalogue's shape, one tap into each part. */}
      <section aria-labelledby="fam-h">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="fam-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('familiesTitle')}</h2>
          <Link href="/polymers" className="text-sm font-semibold text-primary hover:underline">{t('allMaterials', { count: counts.materials })}</Link>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
          {families.map((f) => (
            <li key={f.slug}>
              <Link href="/polymers" className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/60">
                <span className="relative block h-24 overflow-hidden bg-navy lg:h-32">
                  <img src={photoUrl(FAMILY_PHOTOS[f.slug] ?? 'granules', 640)} alt="" loading="lazy" className="size-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none" />
                </span>
                <span className="flex flex-1 flex-col p-4 lg:p-5">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[17px] font-bold leading-tight text-fg group-hover:text-primary lg:text-lg">{pick(f.name, locale)}</span>
                </span>
                <span className="mt-1 text-sm text-fg-muted">{t('familyCount', { count: f.count })}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  {f.sample.map((a) => (
                    <span key={a} className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-xs text-fg">{a}</span>
                  ))}
                </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Knowledge base: short notes set as article cards. */}
      <section aria-labelledby="tips-h">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="tips-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('insightsTitle')}</h2>
          <p className="hidden text-xs text-fg-muted sm:block">{t('draftNote')}</p>
        </div>
        <ul className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0">
          {tips.map((tip, i) => (
            <li key={tip.slug} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface">
                <div className="relative h-28 overflow-hidden">
                  <img src={photoUrl(MARKET_PHOTOS[MARKETS[(i + start) % MARKETS.length]!.slug], 640)} alt="" loading="lazy" className="size-full object-cover opacity-80" />
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgb(14_19_26/0.6))]" />
                  <span className={`absolute bottom-2.5 left-4 rounded-md bg-black/55 px-2 py-0.5 text-xs font-semibold backdrop-blur ${tip.kind === 'fact' ? 'text-[#8AB8FF]' : 'text-teal'}`}>{t(`tipKind.${tip.kind}`)}</span>
                </div>
                <div className="flex flex-1 flex-col p-4 lg:p-5">
                  <h3 className="font-display text-lg font-bold leading-snug text-fg">{pick(tip.title, locale)}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fg-muted">{pick(tip.body, locale)}</p>
                  {tip.link && (
                    <Link href={tipHref(tip.link)} className="mt-3 w-fit text-sm font-semibold text-primary hover:underline">
                      {t('readMore')}
                    </Link>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-fg-muted sm:hidden">{t('draftNote')}</p>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <section aria-labelledby="tools-h">
          <h2 id="tools-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('toolsTitle')}</h2>
          <ul className="mt-5 grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
            {MORE.map(({ key, href, Icon }) => (
              <li key={key} className="border-b border-border">
                <Link href={href} className="group flex items-center gap-3 py-3.5 text-[15px] font-medium text-fg hover:text-primary">
                  <Icon className="size-5 shrink-0 text-fg-muted group-hover:text-primary" />
                  {t(`tools.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="term-h" className="self-start rounded-lg bg-surface-muted p-6">
          <h2 id="term-h" className="text-sm font-semibold text-accent">{t('termTitle')}</h2>
          <p className="mt-3 font-display text-2xl font-bold text-fg">{pick(term.term, locale)}</p>
          <p className="text-sm italic text-fg-muted" lang={locale === 'tr' ? 'en' : 'tr'}>{pick(term.term, locale === 'tr' ? 'en' : 'tr')}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-fg">{pick(term.definition, locale)}</p>
          <Link href={`/glossary/${term.slug}`} className="mt-4 inline-block text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
            {t('readMore')}
          </Link>
        </section>
      </div>

      {/* Closing call to action. */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy px-6 py-10 text-white sm:px-10 lg:py-14">
        <img src={heroPhoto(1600)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[70%_50%] opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(14_19_26/0.96)_35%,rgb(14_19_26/0.55))]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('ctaTitle')}</h2>
            <p className="mt-2 max-w-[52ch] text-[#93A3B5]">{t('ctaBody')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/polymers" className="bg-gradient-brand inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-semibold text-[#06111F] hover:brightness-110">
              <IconMaterials className="size-5" />
              {t('ctaPrimary')}
            </Link>
            <Link href="/calculators" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-2.5 font-semibold text-white hover:border-teal/60">
              <IconCalculator className="size-5" />
              {t('ctaSecondary')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Feature preview: one real entry from the defect guide, set as an app window. Content comes from packages/content. */
function DefectPreview({ locale, labels, anim }: { locale: string; labels: { from: string; symptom: string; cause: string; action: string; open: string }; anim: DefectAnimationLabels }) {
  const d = PROCESS_DEFECTS.find((x) => x.slug === 'flash') ?? PROCESS_DEFECTS[0]!;
  const rows = [
    { label: labels.symptom, text: pick(d.symptoms, locale)[0], tone: 'text-[#93A3B5]' },
    { label: labels.cause, text: pick(d.causes, locale)[0], tone: 'text-[#FBBF24]' },
    { label: labels.action, text: pick(d.actions, locale)[0], tone: 'text-teal' },
  ];
  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-px rounded-2xl bg-[linear-gradient(135deg,rgb(59_130_246/0.6),rgb(34_211_238/0.15)_45%,transparent_70%)]" />
      <div className="relative rounded-2xl bg-[#111823]/95 p-1 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] backdrop-blur">
        <div className="flex items-center gap-1.5 px-3 py-2.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-3 text-xs text-white/45">{labels.from}</span>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#151C26] p-5">
          <p className="text-xs text-white/50">{getProcess(d.process) ? pick(getProcess(d.process)!.name, locale) : d.process}</p>
          <p className="mt-1 font-display text-2xl font-bold">{pick(d.name, locale)}</p>
          <MouldingDefectAnimation variant="flash" labels={anim} className="mt-4" />
          <dl className="mt-4 space-y-3">
            {rows.map((r) => (
              <div key={r.label} className="rounded-lg border border-white/8 bg-white/[0.03] px-3.5 py-3">
                <dt className={`text-xs font-semibold ${r.tone}`}>{r.label}</dt>
                <dd className="mt-1 text-[14.5px] leading-snug text-white/85">{r.text}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/processes/troubleshooting/${d.slug}`} className="mt-4 inline-block text-sm font-semibold text-teal hover:underline">
            {labels.open}
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * A real verified row (batch 005: PA12, Ensinger TECAMID 12 natural product page) shown as a picture of how
 * every value is presented. Keep it in sync with the database row if that value is ever corrected.
 */
function SampleValueRow({ labels }: { labels: { caption: string; property: string; verified: string; source: string } }) {
  return (
    <figure className="rounded-2xl border border-border bg-surface p-2 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.6)]">
      <div className="rounded-xl border border-border bg-bg p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <span className="text-sm text-fg-muted">{labels.property}</span>
          <span className="font-display text-3xl font-bold text-fg tnum">53 <span className="text-lg font-semibold text-fg-muted">MPa</span></span>
        </div>
        <div className="mt-4 grid gap-2 text-[13.5px] sm:grid-cols-2">
          <span className="rounded-md bg-surface-muted px-2.5 py-1.5 text-fg">PA12 · TECAMID 12 natural (Ensinger)</span>
          <span className="rounded-md bg-surface-muted px-2.5 py-1.5 font-mono text-[12.5px] text-fg">DIN EN ISO 527-2 · 50 mm/min</span>
        </div>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-0.5 font-medium text-success">
            <span aria-hidden className="size-1.5 rounded-full bg-success" />
            {labels.verified}
          </span>
          <a href="https://www.ensingerplastics.com/en/shapes/products/pa12-tecamid-12-natural" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
            {labels.source}
          </a>
        </div>
      </div>
      <figcaption className="px-3 pb-1 pt-2.5 text-xs text-fg-muted">{labels.caption}</figcaption>
    </figure>
  );
}

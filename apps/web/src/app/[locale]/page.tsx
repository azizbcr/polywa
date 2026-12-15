import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FAMILY_PHOTOS, GLOSSARY, MARKET_PHOTOS, MARKETS, photoUrl, polymersForMarket, POLYMER_CATEGORIES, POLYMER_INDEX, POLYMER_TIPS, PROCESS_DEFECTS, RECOMMENDER_NEEDS, TEST_METHODS } from '@polywa/content';
import { CALCULATORS } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { dayIndex, tipHref } from '@/lib/content/links';
import { MORE } from '@/components/layout/nav';
import { IconCompare, IconFactory, IconMaterials, IconQuality, IconRecommend, IconTesting } from '@/components/layout/Icons';
import { MarketTile } from '@/components/markets/MarketTile';
import { ANIMATED_DEFECTS, MouldingDefectAnimation } from '@/components/defects/MouldingDefectAnimation';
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
  const h = await getTranslations('home3');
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

  const services = [
    { key: 'testing', href: '/test-methods', photo: 'testLab', Icon: IconTesting },
    { key: 'processes', href: '/processes', photo: 'moldingLine', Icon: IconFactory },
    { key: 'quality', href: '/quality', photo: 'productionLine', Icon: IconQuality },
  ] as const;
  const stepPhotos = ['granules', 'testLab', 'resinSacks', 'moldingLine'] as const;
  const quickNeeds = ['impact', 'heat', 'chemical', 'transparency', 'flexibility', 'weathering', 'food_contact', 'low_cost'];
  const btn = 'inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3.5 font-display text-[17px] font-semibold transition-colors';
  const bleed = 'mx-[calc(50%-50vw)]';
  const inner = 'mx-auto max-w-6xl px-4 lg:px-8';
  const animatedDefects = ANIMATED_DEFECTS.length + EXTRUSION_ANIMATED.length;

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Hero: full-bleed plant photo, centred headline, two actions, then the site search. */}
      <section className={`relative -mt-5 ${bleed} overflow-hidden bg-navy text-white lg:-mt-10`}>
        <img
          src={heroPhoto(1920)}
          srcSet={[960, 1600, 2400, 3200].map((w) => `${heroPhoto(w)} ${w}w`).join(', ')}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[60%_55%]"
        />
        <div aria-hidden className="absolute inset-0 bg-[rgb(22_25_29/0.68)]" />
        <a href={HERO_PHOTO.page} target="_blank" rel="noopener" className="absolute bottom-2 right-3 z-10 text-[11px] text-white/45 hover:text-white/80">
          {HERO_PHOTO.credit}
        </a>
        <div className={`relative ${inner} flex min-h-[36rem] flex-col items-center justify-center pb-36 pt-16 text-center lg:min-h-[42rem] lg:pb-44`}>
          <p className="text-[15px] font-semibold text-white/80">{t('heroBadge', { count: counts.materials })}</p>
          <h1 className="mt-4 max-w-[20ch] text-balance font-display text-[2.9rem] font-bold leading-[1.02] sm:text-6xl lg:text-[5.2rem]">{t('heroTitle')}</h1>
          <p className="mt-6 max-w-[56ch] text-[17px] leading-relaxed text-white/85 lg:text-lg">{t('heroLead')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/polymers" className={`${btn} bg-primary text-on-primary hover:bg-[#9A3605]`}>{t('heroCta')}</Link>
            <Link href="/processes/troubleshooting" className={`${btn} bg-white text-ink hover:bg-white/85`}>{h('heroCtaFix')}</Link>
          </div>
          <form action={`/${locale}/search`} method="get" role="search" className="mt-8 flex w-full max-w-lg items-center gap-2 rounded-sm bg-white p-1.5 pl-4 text-fg shadow-lg ring-[#F7782A] focus-within:ring-2">
            <label htmlFor="home-q" className="sr-only">{t('searchLabel')}</label>
            <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-[#6B7480]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input id="home-q" name="q" type="search" placeholder={t('searchHint')} className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-[#16191D] placeholder:text-[#6B7480] focus:outline-none" />
            <button type="submit" className="rounded-sm bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">{t('searchButton')}</button>
          </form>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-white/75">{t('popular')}:</span>
            {POPULAR.map((slug) => {
              const p = POLYMER_INDEX.find((x) => x.slug === slug);
              return p ? (
                <Link key={slug} href={`/polymers/${slug}`} className="rounded-sm border border-white/25 px-2.5 py-0.5 font-medium text-white/90 hover:border-[#F7782A] hover:text-white">
                  {p.abbreviation}
                </Link>
              ) : null;
            })}
          </div>
        </div>
      </section>

      {/* Three reference areas as photo cards, pulled up over the hero's lower edge. */}
      <section aria-labelledby="svc-h" className="relative z-10 !mt-[-7rem] lg:!mt-[-9rem]">
        <h2 id="svc-h" className="sr-only">{h('servicesTitle')}</h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {services.map(({ key, href, photo, Icon }) => (
            <li key={key}>
              <Link href={href} className="group flex h-full flex-col bg-surface shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] ring-1 ring-border">
                <span className="relative block h-32 overflow-hidden bg-navy md:h-44">
                  <img src={photoUrl(photo, 800)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none" />
                </span>
                <span className="relative flex flex-1 flex-col px-6 pb-6 pt-10">
                  <span aria-hidden className="absolute -top-8 left-6 grid size-16 place-items-center bg-primary text-white shadow-md">
                    <Icon className="size-8" />
                  </span>
                  <span className="font-display text-2xl font-bold text-fg group-hover:text-primary">{h(`services.${key}.title`)}</span>
                  <span className="mt-2 flex-1 text-[15px] leading-relaxed text-fg-muted">{h(`services.${key}.body`)}</span>
                  <span className="mt-4 font-semibold text-primary">{h('open')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Orange split: why the values can be trusted, beside a real value row on a lab photo. */}
      <section aria-labelledby="trust-h" className={`${bleed} bg-primary text-white`}>
        <div className={`${inner} grid grid-cols-[minmax(0,1fr)] gap-10 py-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-20`}>
          <div>
            <h2 id="trust-h" className="font-display text-4xl font-bold leading-tight lg:text-5xl">{t('trustTitle')}</h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-white">{t('trustLead')}</p>
            <ul className="mt-8 space-y-5">
              {(['sourced', 'noGuess', 'shopfloor'] as const).map((k) => (
                <li key={k} className="flex gap-4">
                  <span aria-hidden className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-white text-primary">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold">{t(`trust.${k}.title`)}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-white">{t(`trust.${k}.body`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden bg-navy p-5 sm:p-10">
            <img src={photoUrl('testLab', 1200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-70" />
            <div className="relative">
              <SampleValueRow labels={{ caption: t('sampleRow'), property: t('sampleProperty'), verified: t('sampleVerified'), source: t('sampleSource') }} />
            </div>
          </div>
        </div>
      </section>

      {/* Defect guide: photo with an orange count box, text with three points. */}
      <section aria-labelledby="fx-h" className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="relative pb-10 pr-10 sm:pb-12 sm:pr-12">
          <img src={photoUrl('moldingLine', 1200)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          <div className="absolute bottom-0 right-0 w-44 bg-primary p-5 text-white sm:w-56 sm:p-7">
            <p className="font-display text-5xl font-bold leading-none tnum sm:text-6xl">{animatedDefects}</p>
            <p className="mt-2 font-display text-lg font-semibold leading-tight sm:text-xl">{h('fixBadge')}</p>
          </div>
        </div>
        <div>
          <h2 id="fx-h" className="font-display text-4xl font-bold leading-tight text-fg lg:text-5xl">{t('featureFix.title')}</h2>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-fg-muted">{t('featureFix.body', { count: counts.defects })}</p>
          <ul className="mt-7 space-y-4">
            {(['symptom', 'cause', 'action'] as const).map((k) => (
              <li key={k} className="flex items-start gap-4">
                <span aria-hidden className="mt-1.5 size-3 shrink-0 bg-orange" />
                <span>
                  <span className="block font-display text-xl font-bold text-fg">{t(`preview${k === 'symptom' ? 'Symptom' : k === 'cause' ? 'Cause' : 'Action'}`)}</span>
                  <span className="block text-[15px] text-fg-muted">{h(`fixPoints.${k}`)}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href="/processes/troubleshooting" className={`${btn} mt-8 bg-primary text-on-primary hover:bg-[#9A3605]`}>{t('featureFix.cta')}</Link>
        </div>
      </section>

      {/* The four jobs in the order they arise, as numbered photo tiles on ink. */}
      <section aria-labelledby="steps-h" className={`${bleed} bg-ink text-white`}>
        <div className={`${inner} py-14 lg:py-20`}>
          <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
            <h2 id="steps-h" className="font-display text-4xl font-bold leading-tight lg:text-5xl">{h('stepsTitle')}</h2>
            <p className="max-w-[52ch] text-[17px] leading-relaxed text-white/75">{h('stepsLead')}</p>
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tasks.map(({ key, href, count, Icon }, i) => (
              <li key={key}>
                <Link href={href} className="group relative flex h-full min-h-[19rem] flex-col overflow-hidden bg-navy p-6">
                  <img src={photoUrl(stepPhotos[i]!, 640)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-40 transition-opacity group-hover:opacity-25" />
                  <span aria-hidden className={`absolute inset-0 transition-colors ${i === 0 ? 'bg-primary/90' : 'bg-[rgb(22_25_29/0.55)] group-hover:bg-primary/85'}`} />
                  <span className="relative font-display text-6xl font-bold leading-none text-white/90 tnum">{String(i + 1).padStart(2, '0')}</span>
                  <span className="relative mt-auto">
                    <Icon className="size-8" />
                    <span className="mt-3 block font-display text-2xl font-bold">{t(`task.${key}.title`)}</span>
                    <span className="mt-1.5 block min-h-[2.75em] text-[15px] leading-snug text-white/85">{t(`task.${key}.body`, { count })}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Applications: photo tiles, one per industry. */}
      <section aria-labelledby="mk-h">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="mk-h" className="font-display text-4xl font-bold text-fg lg:text-5xl">{tm('homeTitle')}</h2>
            <p className="mt-2 max-w-[56ch] text-[17px] text-fg-muted">{tm('homeLead')}</p>
          </div>
          <Link href="/markets" className="font-semibold text-primary hover:underline">{tm('back')}</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {MARKETS.map((m, i) => (
            <li key={m.slug} className={i === 0 ? 'col-span-2 lg:row-span-2' : i === MARKETS.length - 1 ? 'col-span-2' : ''}>
              <MarketTile slug={m.slug} name={pick(m.name, locale)} blurb={i === 0 ? pick(m.blurb, locale) : undefined} count={tm('count', { count: polymersForMarket(m.slug).length })} large={i === 0} />
            </li>
          ))}
        </ul>
      </section>

      {/* Stats: plant photo beside an orange figures box. */}
      <section aria-labelledby="st-h" className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[1.1fr_1fr]">
        <div className="relative min-h-[16rem] bg-navy">
          <img src={photoUrl('plantReflection', 1200)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        </div>
        <div className="bg-primary p-8 text-white sm:p-12">
          <h2 id="st-h" className="font-display text-3xl font-bold leading-tight lg:text-4xl">{h('statsTitle')}</h2>
          <p className="mt-2 text-white">{h('statsLead')}</p>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7">
            {stats.map(({ key, value }, i) => (
              <div key={key} className={i === stats.length - 1 ? 'col-span-2' : ''}>
                <dt className="sr-only">{t(`statLabels.${key}`)}</dt>
                <dd>
                  <span className="block font-display text-5xl font-bold leading-none tnum">{value}</span>
                  <span className="mt-1 block border-t border-white/30 pt-2 text-[15px] font-medium">{t(`statLabels.${key}`)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Learn by watching: three of the animations, each opening its page. */}
      <section aria-labelledby="watch-h" className="space-y-8">
        <div className="max-w-3xl">
          <h2 id="watch-h" className="font-display text-4xl font-bold leading-tight text-fg lg:text-5xl">{t('watch.title')}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-fg-muted">{t('watch.lead')}</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            { href: '/test-methods/tensile', title: t('watch.test'), node: <TestAnimation test="tensile" labels={tensileAnim} /> },
            { href: '/processes/troubleshooting/short-shot', title: t('watch.defect'), node: <MouldingDefectAnimation variant="short-shot" labels={shortAnim} /> },
            { href: '/processes/troubleshooting/melt-fracture', title: t('watch.extrusion'), node: <ExtrusionDefectAnimation variant="melt-fracture" labels={fractureAnim} /> },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="group flex flex-col border-b-4 border-transparent bg-surface p-3 ring-1 ring-border transition hover:border-orange">
              {c.node}
              <span className="mt-auto flex items-center justify-between px-1 pb-1 pt-3">
                <span className="font-display text-xl font-bold text-fg group-hover:text-primary">{c.title}</span>
                <span className="text-sm font-semibold text-primary">{t('watch.open')}</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {[
            { href: '/processes/troubleshooting', text: t('watch.allDefects', { count: animatedDefects }) },
            { href: '/test-methods', text: t('watch.allTests', { count: ANIMATED_TESTS.length }) },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-4 py-2 text-sm font-semibold text-fg hover:border-primary hover:text-primary">
              <span aria-hidden className="grid size-5 place-items-center bg-primary">
                <svg viewBox="0 0 24 24" className="size-2.5 translate-x-px fill-white"><path d="M7 4.5v15l12-7.5z" /></svg>
              </span>
              {x.text}
            </Link>
          ))}
        </div>
      </section>

      {/* Quick recommendation: orange band with a white form card; submits to the recommender. */}
      <section aria-labelledby="qr-h" className={`${bleed} bg-primary text-white`}>
        <div className={`${inner} grid grid-cols-[minmax(0,1fr)] gap-10 py-14 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:py-20`}>
          <div>
            <h2 id="qr-h" className="font-display text-4xl font-bold leading-tight lg:text-5xl">{h('quickTitle')}</h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-white">{h('quickLead')}</p>
            <ul className="mt-7 space-y-3">
              {(['needs', 'reasons', 'values'] as const).map((k) => (
                <li key={k} className="flex items-center gap-3 font-display text-xl font-semibold">
                  <span aria-hidden className="size-2.5 shrink-0 bg-white" />
                  {h(`quickPoints.${k}`, { count: RECOMMENDER_NEEDS.length })}
                </li>
              ))}
            </ul>
          </div>
          <form action={`/${locale}/recommend`} method="get" className="bg-surface p-6 text-fg shadow-[0_24px_60px_-30px_rgb(0_0_0/0.6)] sm:p-9">
            <p className="font-display text-2xl font-bold">{h('quickFormTitle')}</p>
            <span aria-hidden className="mt-2 block h-[3px] w-12 bg-orange" />
            <fieldset className="mt-6">
              <legend className="sr-only">{h('quickFormTitle')}</legend>
              <div className="grid grid-cols-2 gap-2.5">
                {quickNeeds.map((k) => {
                  const n = RECOMMENDER_NEEDS.find((x) => x.key === k);
                  return n ? (
                    <label key={k} className="flex cursor-pointer items-center gap-2.5 rounded-sm border border-border px-3 py-2.5 text-[14.5px] leading-tight has-[:checked]:border-primary has-[:checked]:bg-primary/8 has-[:checked]:text-primary">
                      <input type="checkbox" name="need" value={k} className="size-4 shrink-0 accent-[var(--pw-primary)]" />
                      {pick(n.label, locale)}
                    </label>
                  ) : null;
                })}
              </div>
            </fieldset>
            <label htmlFor="qr-q" className="mt-5 block text-sm font-semibold text-fg-muted">{h('quickTextLabel')}</label>
            <input id="qr-q" name="q" type="text" placeholder={t('searchPlaceholder')} className="mt-1.5 w-full rounded-sm border border-border bg-bg px-3.5 py-3 text-[15px] placeholder:text-fg-muted focus:border-primary focus:outline-none" />
            <button type="submit" className={`${btn} mt-5 w-full bg-ink text-white hover:bg-black`}>{h('quickSubmit')}</button>
          </form>
        </div>
      </section>

      {/* Families: the catalogue's shape, one tap into each part. */}
      <section aria-labelledby="fam-h">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="fam-h" className="font-display text-4xl font-bold text-fg lg:text-5xl">{t('familiesTitle')}</h2>
          <Link href="/polymers" className="font-semibold text-primary hover:underline">{t('allMaterials', { count: counts.materials })}</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
          {families.map((f) => (
            <li key={f.slug}>
              <Link href="/polymers" className="group flex h-full flex-col bg-surface ring-1 ring-border transition-shadow hover:shadow-[0_14px_30px_-20px_rgb(0_0_0/0.5)]">
                <span className="relative block h-28 overflow-hidden bg-navy lg:h-40">
                  <img src={photoUrl(FAMILY_PHOTOS[f.slug] ?? 'granules', 640)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none" />
                  <span className="absolute bottom-0 left-0 bg-primary px-3 py-1 text-sm font-semibold text-white">{t('familyCount', { count: f.count })}</span>
                </span>
                <span className="flex flex-1 flex-col p-4 lg:p-5">
                  <span className="font-display text-lg font-bold leading-tight text-fg group-hover:text-primary lg:text-xl">{pick(f.name, locale)}</span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {f.sample.map((a) => (
                      <span key={a} className="rounded-sm bg-surface-muted px-2 py-0.5 font-mono text-xs text-fg">{a}</span>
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
        <h2 id="tips-h" className="font-display text-4xl font-bold text-fg lg:text-5xl">{t('insightsTitle')}</h2>
        <ul className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {tips.map((tip, i) => (
            <li key={tip.slug} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
              <article className="flex h-full flex-col bg-surface ring-1 ring-border">
                <div className="relative h-44 overflow-hidden bg-navy">
                  <img src={photoUrl(MARKET_PHOTOS[MARKETS[(i + start) % MARKETS.length]!.slug], 640)} alt="" loading="lazy" className="size-full object-cover" />
                  <span className={`absolute left-0 top-4 px-3 py-1 text-sm font-semibold text-white ${tip.kind === 'fact' ? 'bg-ink' : 'bg-primary'}`}>{t(`tipKind.${tip.kind}`)}</span>
                </div>
                <div className="flex flex-1 flex-col p-5 lg:p-6">
                  <h3 className="font-display text-xl font-bold leading-snug text-fg">{pick(tip.title, locale)}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fg-muted">{pick(tip.body, locale)}</p>
                  {tip.link && (
                    <Link href={tipHref(tip.link)} className="mt-4 w-fit font-semibold text-primary hover:underline">
                      {t('readMore')}
                    </Link>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <section aria-labelledby="tools-h">
          <h2 id="tools-h" className="font-display text-3xl font-bold text-fg lg:text-4xl">{t('toolsTitle')}</h2>
          <ul className="mt-5 grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
            {MORE.map(({ key, href, Icon }) => (
              <li key={key} className="border-b border-border">
                <Link href={href} className="group flex items-center gap-3 py-3.5 text-[15px] font-semibold text-fg hover:text-primary">
                  <Icon className="size-5 shrink-0 text-orange" />
                  {t(`tools.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="term-h" className="self-start border-t-4 border-orange bg-surface p-6 ring-1 ring-border">
          <h2 id="term-h" className="text-sm font-semibold text-accent">{t('termTitle')}</h2>
          <p className="mt-3 font-display text-3xl font-bold text-fg">{pick(term.term, locale)}</p>
          <p className="text-sm italic text-fg-muted" lang={locale === 'tr' ? 'en' : 'tr'}>{pick(term.term, locale === 'tr' ? 'en' : 'tr')}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-fg">{pick(term.definition, locale)}</p>
          <Link href={`/glossary/${term.slug}`} className="mt-4 inline-block font-semibold text-primary hover:underline">
            {t('readMore')}
          </Link>
        </section>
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 font-semibold text-[#03664A] dark:text-success">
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

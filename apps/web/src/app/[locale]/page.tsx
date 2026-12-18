import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, MARKETS, polymersForMarket, POLYMER_INDEX, POLYMER_TIPS, PROCESSES, PROCESS_DEFECTS, RECOMMENDER_NEEDS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { dayIndex, tipHref } from '@/lib/content/links';
import { MarketTile } from '@/components/markets/MarketTile';
import { MouldingDefectAnimation } from '@/components/defects/MouldingDefectAnimation';
import { defectAnimLabels } from '@/components/defects/labels';
import { ProcessGlyph } from '@/components/processes/ProcessGlyph';
import { SectionIndex } from '@/components/layout/SectionIndex';
import { pageMeta } from '@/lib/seo';
import { PelletPile } from '@/components/home/PelletPile';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Absolute title: the home page shows the full site title, not "x · Polywa".
  return { ...pageMeta(locale, '', { description: t('description') }), title: { absolute: t('title') } };
}

/** Quick links under the search box: polymers people open most. */
const POPULAR = ['pp', 'pa6', 'abs', 'pc', 'peek'];

/**
 * Home. One idea per band: find (hero search + a real value row), the site's index, processes,
 * defects, the quick recommender, applications, notes. No stat strips, no icon-card rows.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home2');
  const tm = await getTranslations('markets');
  const h = await getTranslations('home3');
  const k = await getTranslations('home4');
  const shortAnim = await defectAnimLabels('short-shot');

  // Rotate the notes so a different one leads each day.
  const start = dayIndex(POLYMER_TIPS.length);
  const tips = [...POLYMER_TIPS.slice(start), ...POLYMER_TIPS.slice(0, start)].slice(0, 4);
  const term = GLOSSARY[dayIndex(GLOSSARY.length)]!;
  const quickNeeds = ['impact', 'heat', 'chemical', 'transparency', 'flexibility', 'weathering', 'food_contact', 'low_cost'];
  const btn = 'inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3.5 font-display text-ui font-semibold transition-colors';
  const bleed = 'mx-[calc(50%-50vw)]';
  const h2 = 'font-display text-4xl font-bold leading-tight lg:text-5xl';
  const inner = 'mx-auto max-w-6xl px-4 lg:px-8';
  const defectsBy = (proc: string) => PROCESS_DEFECTS.filter((d) => d.process === proc);

  return (
    <div className="space-y-20 lg:space-y-28">
      {/* Hero: short headline and search top left, quick entries top right, and the brand word with a
          heap of pellets (granül, the form plastic arrives in) across the bottom. */}
      <section className={`relative -mt-5 ${bleed} overflow-hidden bg-bg lg:-mt-10`}>
        <div className={`relative z-10 ${inner} grid grid-cols-[minmax(0,1fr)] gap-8 pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pt-14`}>
          <div>
            <h1 className="max-w-[20ch] font-display text-4xl font-bold leading-[0.98] text-fg sm:text-5xl lg:text-6xl">{t('heroTitle')}</h1>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-fg-muted">{k('heroLeadShort')}</p>
            <form action={`/${locale}/search`} method="get" role="search" className="mt-7 flex w-full max-w-xl items-center gap-2 rounded-sm bg-surface p-1.5 pl-4 text-fg shadow-[0_14px_34px_-22px_rgb(0_0_0/0.55)] ring-primary focus-within:ring-2">
              <label htmlFor="home-q" className="sr-only">{t('searchLabel')}</label>
              <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-fg-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input id="home-q" name="q" type="search" autoComplete="off" placeholder={t('searchHint')} className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-fg placeholder:text-fg-muted focus:outline-none" />
              <button type="submit" className="rounded-sm bg-primary px-5 py-3 font-display text-base font-semibold text-on-primary hover:bg-accent">{t('searchButton')}</button>
            </form>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-base">
              <span className="text-fg-muted">{t('popular')}:</span>
              {POPULAR.map((slug) => {
                const p = POLYMER_INDEX.find((x) => x.slug === slug);
                return p ? (
                  <Link key={slug} href={`/polymers/${slug}`} className="font-mono text-sm font-medium text-fg underline decoration-fg/30 underline-offset-4 hover:decoration-primary">
                    {p.abbreviation}
                  </Link>
                ) : null;
              })}
            </p>
          </div>
          <nav aria-label={k('quickNav')} className="hidden lg:block">
            <ul className="grid grid-cols-2 gap-x-10 pt-3">
              {([['/polymers', 'qMaterials'], ['/recommend', 'qRecommend'], ['/compare', 'qCompare'], ['/test-methods', 'qTests']] as const).map(([href, key]) => (
                <li key={key}>
                  <Link href={href} className="flex min-h-11 items-center gap-3 text-base font-medium text-fg transition-colors hover:text-primary">
                    <span aria-hidden className="size-2 shrink-0 bg-orange" />
                    {k(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* Brand word with the pellet heap in front of its lower half. */}
        <div aria-hidden className="relative -mt-4 h-[46vw] max-h-[26rem] min-h-[12rem] select-none lg:-mt-6 lg:h-[23vw]">
          <p className="absolute inset-x-0 bottom-[22%] text-center lg:bottom-[16%] font-display text-[31vw] font-extrabold leading-[0.75] tracking-[-0.03em] text-fg lg:text-[22vw] 2xl:text-[20rem]">
            polywa<span className="text-orange">.</span>
          </p>
          <PelletPile className="absolute -bottom-8 left-1/2 h-auto w-[250%] max-w-none -translate-x-[56%] sm:w-[160%] lg:bottom-0 lg:h-[55%] lg:w-full lg:-translate-x-1/2" />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-bg" />
        </div>
      </section>

      {/* Index: every section of the site with what it holds. */}
      <section aria-labelledby="idx-h">
        <div className="max-w-3xl">
          <h2 id="idx-h" className={`${h2} text-fg`}>{k('indexTitle')}</h2>
          <p className="mt-3 text-lead leading-relaxed text-fg-muted">{k('indexLead')}</p>
        </div>
        <div className="mt-10">
          <SectionIndex variant="page" />
        </div>
      </section>

      {/* Processes: every method with its schematic, on ink. */}
      <section aria-labelledby="proc-h" className={`${bleed} bg-ink text-white`}>
        <div className={`${inner} py-16 lg:py-24`}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
            <h2 id="proc-h" className={h2}>{k('procTitle')}</h2>
            <div>
              <p className="max-w-[52ch] text-lead leading-relaxed text-white/80">{k('procLead', { count: PROCESSES.length })}</p>
              <Link href="/processes" className="mt-4 inline-flex font-semibold text-teal hover:underline">{k('procAll')}</Link>
            </div>
          </div>
          <ul className="mt-12 grid grid-cols-[minmax(0,1fr)] border-t border-white/15 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {PROCESSES.map((p) => (
              <li key={p.slug} className="border-b border-white/15">
                <Link href={`/processes/${p.slug}`} className="group/p flex items-center gap-5 py-5">
                  <ProcessGlyph slug={p.slug} className="h-12 w-28 shrink-0 transition-transform duration-200 group-hover/p:translate-x-0.5" />
                  <span className="min-w-0">
                    <span className="block font-display text-xl font-semibold leading-tight transition-colors group-hover/p:text-teal">{pick(p.name, locale)}</span>
                    <span className="mt-1 line-clamp-2 text-sm leading-snug text-white/65">{pick(p.summary, locale)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Defects: the animation of one defect beside the full list, by process. */}
      <section aria-labelledby="fx-h" className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 id="fx-h" className={`${h2} text-fg`}>{t('featureFix.title')}</h2>
          <p className="mt-4 max-w-[56ch] text-lead leading-relaxed text-fg-muted">{t('featureFix.body', { count: PROCESS_DEFECTS.length })}</p>
          <div className="mt-8">
            <MouldingDefectAnimation variant="short-shot" labels={shortAnim} />
          </div>
        </div>
        <div className="grid content-start gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:pt-3">
          {(['injection-molding', 'extrusion'] as const).map((proc) => (
            <div key={proc}>
              <h3 className="border-b-2 border-ink pb-2 font-display text-xl font-bold text-fg dark:border-white">{pick(PROCESSES.find((p) => p.slug === proc)!.name, locale)}</h3>
              <ul className="grid grid-cols-2 gap-x-6">
                {defectsBy(proc).map((d) => (
                  <li key={d.slug} className="border-b border-border">
                    <Link href={`/processes/troubleshooting/${d.slug}`} className="block py-3 text-base font-medium text-fg transition-colors hover:text-primary">{pick(d.name, locale)}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link href="/processes/troubleshooting" className={`${btn} w-fit bg-primary text-on-primary hover:bg-accent`}>{t('featureFix.cta')}</Link>
        </div>
      </section>

      {/* Quick recommendation: orange band with a white form card; submits to the recommender. */}
      <section aria-labelledby="qr-h" className={`${bleed} bg-primary text-white dark:bg-band`}>
        <div className={`${inner} grid grid-cols-[minmax(0,1fr)] gap-10 py-14 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:py-20`}>
          <div>
            <h2 id="qr-h" className={h2}>{h('quickTitle')}</h2>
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
                    <label key={k} className="flex cursor-pointer items-center gap-2.5 rounded-sm border border-border px-3 py-2.5 text-base leading-tight has-[:checked]:border-primary has-[:checked]:bg-primary/8 has-[:checked]:text-primary">
                      <input type="checkbox" name="need" value={k} className="size-4 shrink-0 accent-[var(--pw-primary)]" />
                      {pick(n.label, locale)}
                    </label>
                  ) : null;
                })}
              </div>
            </fieldset>
            <label htmlFor="qr-q" className="mt-5 block text-sm font-semibold text-fg-muted">{h('quickTextLabel')}</label>
            <input id="qr-q" name="q" type="text" placeholder={t('searchPlaceholder')} className="mt-1.5 w-full rounded-sm border border-border bg-bg px-3.5 py-3 text-base placeholder:text-fg-muted focus:border-primary focus:outline-none" />
            <button type="submit" className={`${btn} mt-5 w-full bg-ink text-white hover:bg-black`}>{h('quickSubmit')}</button>
          </form>
        </div>
      </section>

      {/* Applications: photo tiles, one per industry. */}
      <section aria-labelledby="mk-h">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="mk-h" className={`${h2} text-fg`}>{tm('homeTitle')}</h2>
            <p className="mt-3 max-w-[56ch] text-lead text-fg-muted">{tm('homeLead')}</p>
          </div>
          <Link href="/markets" className="font-semibold text-primary hover:underline">{tm('back')}</Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {MARKETS.map((m, i) => (
            <li key={m.slug} className={i === 0 ? 'col-span-2 lg:row-span-2' : i === MARKETS.length - 1 ? 'col-span-2' : ''}>
              <MarketTile slug={m.slug} name={pick(m.name, locale)} blurb={i === 0 ? pick(m.blurb, locale) : undefined} count={tm('count', { count: polymersForMarket(m.slug).length })} large={i === 0} />
            </li>
          ))}
        </ul>
      </section>

      {/* Notes: short facts and tips as a reading list, plus the term of the day. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <section aria-labelledby="tips-h">
          <h2 id="tips-h" className={`${h2} text-fg`}>{t('insightsTitle')}</h2>
          <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] border-t border-border md:grid-cols-2 md:gap-x-10">
            {tips.map((tip) => (
              <li key={tip.slug} className="border-b border-border py-6">
                <p className="text-sm font-semibold text-accent">{t(`tipKind.${tip.kind}`)}</p>
                <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-fg">{pick(tip.title, locale)}</h3>
                <p className="mt-2 text-base leading-relaxed text-fg-muted">{pick(tip.body, locale)}</p>
                {tip.link && (
                  <Link href={tipHref(tip.link)} className="mt-3 inline-block font-semibold text-primary hover:underline">
                    {t('readMore')}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="term-h" className="self-start bg-ink p-8 text-white lg:mt-[4.5rem]">
          <h2 id="term-h" className="text-sm font-semibold text-teal">{t('termTitle')}</h2>
          <p className="mt-3 font-display text-3xl font-bold">{pick(term.term, locale)}</p>
          <p className="text-sm text-white/65" lang={locale === 'tr' ? 'en' : 'tr'}>{pick(term.term, locale === 'tr' ? 'en' : 'tr')}</p>
          <p className="mt-4 text-base leading-relaxed text-white/85">{pick(term.definition, locale)}</p>
          <Link href={`/glossary/${term.slug}`} className="mt-5 inline-block font-semibold text-teal hover:underline">
            {t('readMore')}
          </Link>
        </section>
      </div>
    </div>
  );
}

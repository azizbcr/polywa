import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, POLYMER_INDEX, POLYMER_TIPS, TEST_METHODS } from '@polywa/content';
import { Link, getPathname } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { dayIndex, tipHref } from '@/lib/content/links';
import { IconSearch } from '@/components/layout/Icons';
import { MORE, TABS } from '@/components/layout/nav';
import { Plaque, type PlaqueFinish } from '@/components/polymers/Plaque';
import { pageMeta } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Absolute title: the home page shows the full site title, not "x · Polywa".
  return { ...pageMeta(locale, '', { description: t('description') }), title: { absolute: t('title') } };
}

/** The sample case: the polymers people ask about most, in the order a compounder's case would hold them. */
const CASE = ['pp', 'pe', 'pvc', 'ps', 'abs', 'pet', 'pa6', 'pa66', 'pc', 'pmma', 'pom', 'peek'];
/** How each one looks unfilled and uncoloured: amorphous grades clear, semi-crystalline milky, ABS ivory, PEEK tan. */
const NATURAL: Record<string, PlaqueFinish> = { pp: 'milky', pe: 'milky', pvc: 'clear', ps: 'clear', abs: 'ivory', pet: 'clear', pa6: 'milky', pa66: 'milky', pc: 'clear', pmma: 'clear', pom: 'milky', peek: 'tan' };

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home2');

  // Rotate the tips so a different one leads each day.
  const start = dayIndex(POLYMER_TIPS.length);
  const tips = [...POLYMER_TIPS.slice(start), ...POLYMER_TIPS.slice(0, start)].slice(0, 6);
  const term = GLOSSARY[dayIndex(GLOSSARY.length)]!;
  const counts: Record<string, number> = { materials: POLYMER_INDEX.length, testing: TEST_METHODS.length };
  const quick = TABS.filter((x) => x.key !== 'home');
  const sample = CASE.map((s) => POLYMER_INDEX.find((p) => p.slug === s)).filter((p) => p !== undefined);

  return (
    <div className="space-y-14 lg:space-y-20">
      {/* Hero: full-bleed ink band. Left: what Polywa is + the recommender box. Right: the sample case. */}
      <section className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden bg-navy text-white lg:-mt-10">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-4 pb-10 pt-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:px-8 lg:pb-16 lg:pt-16">
          <div>
            <h1 className="font-display text-[2.35rem] font-bold leading-[1.02] sm:text-5xl lg:text-[4rem]">{t('heroTitle')}</h1>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-white/72">{t('heroLead', { polymers: counts.materials, tests: counts.testing })}</p>
            <form action={getPathname({ href: '/recommend', locale })} className="mt-8 max-w-xl">
              <label htmlFor="home-q" className="text-sm font-medium text-white/80">{t('recommendLabel')}</label>
              <div className="mt-2 flex items-stretch overflow-hidden rounded-md bg-white ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-[var(--pw-brand-teal)]">
                <IconSearch className="my-auto ml-3.5 size-5 shrink-0 text-[#4F5E64]" />
                <input id="home-q" name="q" placeholder={t('searchPlaceholder')} className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[15px] text-[#13242B] placeholder:text-[#4F5E64]/80 focus:outline-none" />
                <button className="shrink-0 bg-[#1F4E9C] px-5 text-sm font-semibold text-white hover:bg-[#193f80]">{t('searchCta')}</button>
              </div>
            </form>
          </div>
          <div aria-labelledby="case-h">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 id="case-h" className="text-sm font-medium text-white/80">{t('sampleCase')}</h2>
              <Link href="/polymers" className="text-sm font-medium text-white/80 underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white">
                {t('allMaterials', { count: counts.materials })}
              </Link>
            </div>
            <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-5">
              {sample.map((p) => (
                <li key={p.slug} className="shrink-0">
                  <Link href={`/polymers/${p.slug}`} className="group block w-[4.25rem] sm:w-auto" title={pick(p.name, locale)}>
                    <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} finish={NATURAL[p.slug]} size="case" className="transition-transform group-hover:-translate-y-1" />
                    <span className="mt-1.5 block w-[4.25rem] truncate text-xs text-white/65 group-hover:text-white sm:w-auto">{pick(p.name, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Main areas as an index, not a card grid */}
      <section aria-labelledby="quick-h">
        <h2 id="quick-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('quickTitle')}</h2>
        <ul className="mt-5 grid border-t border-fg/80 sm:grid-cols-2 lg:grid-cols-4">
          {quick.map(({ key, href, Icon }) => (
            <li key={key} className="border-b border-border sm:[&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0">
              <Link href={href} className="group flex h-full gap-4 py-5 pr-4 sm:px-5 sm:first:pl-0 lg:block lg:px-5 lg:py-6">
                <Icon className="mt-0.5 size-6 shrink-0 text-fg-muted group-hover:text-primary lg:mb-4" />
                <span className="block">
                  <span className="block font-display text-lg font-bold text-fg group-hover:text-primary">{t(`quick.${key}.title`)}</span>
                  <span className="mt-1 block text-sm leading-snug text-fg-muted">{t(`quick.${key}.body`, { count: counts[key] ?? 0 })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Did you know? Short notes set as an editorial column list */}
      <section aria-labelledby="tips-h">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="tips-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('tipsTitle')}</h2>
          <p className="hidden text-xs text-fg-muted sm:block">{t('draftNote')}</p>
        </div>
        <ul className="-mx-4 mt-5 flex snap-x snap-mandatory gap-0 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-y-10 lg:overflow-visible lg:px-0">
          {tips.map((tip) => (
            <li key={tip.slug} className="w-[80%] shrink-0 snap-start border-l border-border pl-4 pr-5 sm:w-[45%] lg:w-auto lg:pl-6 lg:pr-8">
              <article className="flex h-full flex-col">
                <p className={`text-sm font-semibold ${tip.kind === 'fact' ? 'text-primary' : 'text-accent'}`}>{t(`tipKind.${tip.kind}`)}</p>
                <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-fg">{pick(tip.title, locale)}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fg-muted">{pick(tip.body, locale)}</p>
                {tip.link && (
                  <Link href={tipHref(tip.link)} className="mt-3 w-fit text-sm font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
                    {t('readMore')}
                  </Link>
                )}
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-fg-muted sm:hidden">{t('draftNote')}</p>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        <section aria-labelledby="tools-h">
          <h2 id="tools-h" className="font-display text-2xl font-bold text-fg sm:text-3xl">{t('toolsTitle')}</h2>
          <ul className="mt-5 grid border-t border-fg/80 sm:grid-cols-2 sm:gap-x-8">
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
    </div>
  );
}

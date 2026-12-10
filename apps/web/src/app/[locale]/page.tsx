import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, POLYMER_INDEX, POLYMER_TIPS, PROCESS_DEFECTS, TEST_METHODS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { dayIndex, tipHref } from '@/lib/content/links';
import { MORE } from '@/components/layout/nav';
import { IconCompare, IconFactory, IconMaterials, IconRecommend } from '@/components/layout/Icons';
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
  const sample = CASE.map((s) => POLYMER_INDEX.find((p) => p.slug === s)).filter((p) => p !== undefined);

  return (
    <div className="space-y-14 lg:space-y-20">
      {/* Hero: full-bleed ink band. Left: what Polywa is + the recommender box. Right: the sample case. */}
      <section className="relative -mt-5 mx-[calc(50%-50vw)] overflow-hidden border-b border-white/10 bg-navy text-white lg:-mt-10">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.16),transparent)]" />
        <HexChain />
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-4 pb-12 pt-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:px-8 lg:pb-16 lg:pt-16">
          <div>
            <h1 className="relative max-w-[17ch] font-display text-[2.3rem] lg:max-w-[20ch] font-bold leading-[1.06] sm:text-5xl lg:text-[3.25rem]">
              {lead}
              {outcome && (
                <>
                  {' '}
                  <span className="text-gradient">{outcome}</span>
                </>
              )}
            </h1>
            <p className="relative mt-5 max-w-[46ch] text-[17px] leading-relaxed text-[#93A3B5]">{t('heroLead')}</p>
          </div>
          <div aria-labelledby="case-h" className="hidden lg:block">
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

      {/* What you can do here: four jobs, each one tap away. This is the answer to "what is this site for?" */}
      <section aria-labelledby="tasks-h" className="-mt-6 lg:-mt-10">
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
        <p className="mt-4 text-sm text-fg-muted">{t('stats', { polymers: counts.materials, tests: counts.testing, defects: counts.defects })}</p>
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
    </div>
  );
}

/** Hero motif: a short chain of hexagonal rings (a polymer backbone), drawn in hairline blue and cyan. */
function HexChain() {
  const ring = (x: number, y: number) => `M${x} ${y - 26} l22.5 13 v26 l-22.5 13 l-22.5 -13 v-26 z`;
  const rings = [
    [40, 40], [85, 66], [130, 40], [175, 66], [220, 40], [265, 66],
  ];
  return (
    <svg aria-hidden viewBox="0 0 300 110" className="pointer-events-none absolute -right-6 top-2 w-[17rem] opacity-35 lg:hidden">
      <defs>
        <linearGradient id="hx" x1="0" x2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {rings.map(([x, y]) => (
        <path key={`${x}`} d={ring(x!, y!)} fill="none" stroke="url(#hx)" strokeWidth="1.6" />
      ))}
    </svg>
  );
}

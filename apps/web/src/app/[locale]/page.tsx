import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, POLYMER_INDEX, POLYMER_TIPS, TEST_METHODS } from '@polywa/content';
import { Link, getPathname } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { dayIndex, tipHref } from '@/lib/content/links';
import { IconArrow, IconBulb, IconSearch } from '@/components/layout/Icons';
import { MORE, TABS } from '@/components/layout/nav';
import { pageMeta } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  // Absolute title: the home page shows the full site title, not "x · Polywa".
  return { ...pageMeta(locale, '', { description: t('description') }), title: { absolute: t('title') } };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home2');

  // Rotate the tips so a different one leads each day.
  const start = dayIndex(POLYMER_TIPS.length);
  const tips = [...POLYMER_TIPS.slice(start), ...POLYMER_TIPS.slice(0, start)];
  const term = GLOSSARY[dayIndex(GLOSSARY.length)]!;
  const counts: Record<string, number> = { materials: POLYMER_INDEX.length, testing: TEST_METHODS.length };
  const quick = TABS.filter((x) => x.key !== 'home');
  const tones = ['from-primary/15 to-primary/5 text-primary', 'from-teal/20 to-teal/5 text-teal', 'from-navy/15 to-navy/5 text-navy dark:text-white', 'from-[#C98A1B]/20 to-[#C98A1B]/5 text-[#9A6200] dark:text-[#E0A84A]'];

  return (
    <div className="space-y-9">
      {/* Hero with the recommender as the "search box" of the app */}
      <section className="relative overflow-hidden rounded-[28px] bg-navy px-5 pb-6 pt-7 text-white sm:px-8 sm:pb-8 sm:pt-10">
        <svg aria-hidden viewBox="0 0 400 200" className="pointer-events-none absolute -right-24 -top-10 h-56 w-[28rem] opacity-10 sm:-right-10 sm:-top-6 sm:opacity-25">
          <path d="M10 150 L60 60 L110 150 L160 60 L210 150 L260 60 L310 150 L360 60" fill="none" stroke="var(--pw-brand-teal)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          {[60, 160, 260, 360].map((x) => <circle key={x} cx={x} cy="60" r="12" fill="var(--pw-brand-teal)" />)}
        </svg>
        <div className="relative max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.015em] sm:text-4xl lg:text-5xl">{t('greeting')}</h1>
          <p className="mt-3 max-w-[52ch] text-white/75 sm:text-lg">{t('lead')}</p>
          <form action={getPathname({ href: '/recommend', locale })} className="mt-6 flex items-center gap-2 rounded-2xl bg-white p-1.5 pl-4 shadow-lg shadow-black/20">
            <IconSearch className="size-5 shrink-0 text-[#4A5568]" />
            <label className="sr-only" htmlFor="home-q">{t('searchPlaceholder')}</label>
            <input id="home-q" name="q" placeholder={t('searchPlaceholder')} className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-[#101C32] placeholder:text-[#4A5568]/80 focus:outline-none" />
            <button className="shrink-0 rounded-xl bg-[#2463A6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1d5590]">{t('searchCta')}</button>
          </form>
        </div>
      </section>

      {/* Did you know? horizontal cards */}
      <section aria-labelledby="tips-h">
        <div className="mb-3 flex items-center gap-2">
          <IconBulb className="size-5 text-teal" />
          <h2 id="tips-h" className="font-display text-xl font-bold text-fg">{t('tipsTitle')}</h2>
        </div>
        <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          {tips.map((tip, i) => (
            <li key={tip.slug} className={`w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-auto ${i >= 6 ? 'lg:hidden' : ''}`}>
              <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <span className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${tip.kind === 'fact' ? 'bg-primary/10 text-primary' : 'bg-teal/15 text-teal'}`}>{t(`tipKind.${tip.kind}`)}</span>
                <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-fg">{pick(tip.title, locale)}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-fg-muted">{pick(tip.body, locale)}</p>
                {tip.link && (
                  <Link href={tipHref(tip.link)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                    {t('readMore')} <IconArrow className="size-4" />
                  </Link>
                )}
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-fg-muted">{t('draftNote')}</p>
      </section>

      {/* Main areas */}
      <section aria-labelledby="quick-h">
        <h2 id="quick-h" className="mb-3 font-display text-xl font-bold text-fg">{t('quickTitle')}</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quick.map(({ key, href, Icon }, i) => (
            <li key={key}>
              <Link href={href} className={`group flex h-full flex-col rounded-2xl bg-gradient-to-br p-4 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md ${tones[i]}`}>
                <span className="flex size-11 items-center justify-center rounded-xl bg-surface shadow-sm"><Icon className="size-6" /></span>
                <span className="mt-3 font-display text-base font-bold text-fg">{t(`quick.${key}.title`)}</span>
                <span className="mt-0.5 text-sm leading-snug text-fg-muted">{t(`quick.${key}.body`, { count: counts[key] ?? 0 })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="tools-h">
          <h2 id="tools-h" className="mb-3 font-display text-xl font-bold text-fg">{t('toolsTitle')}</h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
            {MORE.map(({ key, href, Icon }) => (
              <li key={key}>
                <Link href={href} className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-3.5 py-3 text-sm font-semibold text-fg hover:border-primary">
                  <Icon className="size-5 shrink-0 text-primary" />
                  {t(`tools.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="term-h" className="rounded-2xl border border-border bg-surface p-4">
          <h2 id="term-h" className="text-xs font-semibold uppercase tracking-wide text-teal">{t('termTitle')}</h2>
          <p className="mt-2 font-display text-lg font-bold text-fg">{pick(term.term, locale)}</p>
          <p className="text-sm text-fg-muted">{pick(term.term, locale === 'tr' ? 'en' : 'tr')}</p>
          <p className="mt-2 text-sm leading-relaxed text-fg">{pick(term.definition, locale)}</p>
          <Link href={`/glossary#${term.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            {t('readMore')} <IconArrow className="size-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}

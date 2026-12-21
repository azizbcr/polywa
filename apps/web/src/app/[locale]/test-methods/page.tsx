import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TEST_METHODS, getTestStandards, type TestCategory } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';
import { ANIMATED_TESTS } from '@/components/testing/TestAnimation';

const ANIMATED = new Set<string>(ANIMATED_TESTS);

const ORDER: TestCategory[] = ['mechanical', 'rheological', 'thermal', 'flammability', 'physical', 'analytical', 'optical'];
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'testing2' });
  return pageMeta(locale, '/test-methods', { title: t('title'), description: t('subtitle') });
}

export default async function TestEquipmentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('testing2');
  const ts = await getTranslations('sections');
  const tm = await getTranslations('testing');
  const groups = ORDER.map((c) => ({ c, items: TEST_METHODS.filter((m) => m.category === c) })).filter((g) => g.items.length);

  return (
    <div className="space-y-10">
      <PageHero photo="labScientist" title={t('title')} lead={t('subtitle')} />
      <nav aria-label={t('title')} className="-mx-4 flex gap-x-6 gap-y-2 overflow-x-auto border-y border-border px-4 py-3 text-sm [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {groups.map(({ c, items }) => (
          <a key={c} href={`#cat-${c}`} className="shrink-0 font-medium text-fg hover:text-primary">
            {t(`categories.${c}`)} <span className="text-fg-muted tnum">{items.length}</span>
          </a>
        ))}
      </nav>
      <Link href="/test-methods/specimen-preparation" className="group flex flex-col gap-1 rounded-md bg-ink p-5 dark:bg-surface text-white transition-colors hover:bg-[#242930] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <span>
          <span className="block font-display text-xl font-bold text-white">{tm('prepGuide')}</span>
          <span className="mt-1 block text-sm leading-snug text-white/80">{tm('prepGuideLead')}</span>
        </span>
        <span aria-hidden className="shrink-0 text-xl text-teal">→</span>
      </Link>
      <Link href="/plastic-id" className="group flex flex-col gap-1 rounded-md border-2 border-primary p-5 transition-colors hover:bg-surface-muted sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <span>
          <span className="block font-display text-xl font-bold text-fg">{ts('items.burnTest.title')} · {ts('items.burnTest.subtitle')}</span>
          <span className="mt-1 block text-sm leading-snug text-fg-muted">{ts('items.burnTest.body')}</span>
        </span>
        <span aria-hidden className="shrink-0 text-xl text-primary">→</span>
      </Link>
      {groups.map(({ c, items }) => (
        <section key={c} id={`cat-${c}`} aria-labelledby={`cat-${c}-h`} className="scroll-mt-24">
          <h2 id={`cat-${c}-h`} className="flex items-baseline justify-between border-b-2 border-ink pb-2 dark:border-fg font-display text-xl font-bold text-fg sm:text-2xl">
            {t(`categories.${c}`)}
            <span className="font-sans text-sm font-normal text-fg-muted tnum">{items.length}</span>
          </h2>
          <ul className="border-b border-border">
            {items.map((m) => {
              const std = getTestStandards(m.slug)?.standards ?? [];
              return (
                <li key={m.slug} className="border-t border-border first:border-t-0">
                  <Link
                    href={`/test-methods/${m.slug}`}
                    className="group/t grid gap-x-6 gap-y-1 py-4 transition-colors hover:bg-surface lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,12rem)_11rem] lg:items-baseline lg:px-2"
                  >
                    <span>
                      <span className="block font-display text-lg font-bold leading-snug text-fg group-hover/t:text-primary">{pick(m.name, locale)}</span>
                      <span className="block text-xs leading-snug text-fg-muted">{pick(m.instrument, locale)}</span>
                    </span>
                    <span className="text-sm leading-snug text-fg">{pick(m.measures, locale)}</span>
                    <span className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs text-fg-muted">
                      {std.map((x) => (
                        <span key={x.code}>{x.code}</span>
                      ))}
                    </span>
                    <span className="whitespace-nowrap text-sm font-medium text-primary lg:text-right">
                      {ANIMATED.has(m.slug) ? (
                        <span className="inline-flex items-center gap-1.5">
                          <svg aria-hidden viewBox="0 0 24 24" className="size-3 fill-current"><path d="M7 4.5v15l12-7.5z" /></svg>
                          {t('watchHow')}
                        </span>
                      ) : (
                        <span aria-hidden className="hidden lg:inline">→</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

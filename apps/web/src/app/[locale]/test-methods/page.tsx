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
  const tm = await getTranslations('testing');
  const groups = ORDER.map((c) => ({ c, items: TEST_METHODS.filter((m) => m.category === c) })).filter((g) => g.items.length);

  return (
    <div className="space-y-10">
      <PageHero photo="testLab" title={t('title')} lead={t('subtitle')} />
      <nav aria-label={t('title')} className="-mx-4 flex gap-x-6 gap-y-2 overflow-x-auto border-y border-border px-4 py-3 text-sm [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {groups.map(({ c, items }) => (
          <a key={c} href={`#cat-${c}`} className="shrink-0 font-medium text-fg hover:text-primary">
            {t(`categories.${c}`)} <span className="text-fg-muted tnum">{items.length}</span>
          </a>
        ))}
      </nav>
      <Link href="/test-methods/specimen-preparation" className="group flex flex-col gap-1 rounded-xl border border-teal/40 bg-teal/5 p-5 transition-colors hover:border-teal sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <span>
          <span className="block font-display text-lg font-bold text-fg group-hover:text-primary">{tm('prepGuide')}</span>
          <span className="mt-1 block text-sm leading-snug text-fg-muted">{tm('prepGuideLead')}</span>
        </span>
        <span aria-hidden className="shrink-0 text-xl text-teal">→</span>
      </Link>
      {groups.map(({ c, items }) => (
        <section key={c} id={`cat-${c}`} aria-labelledby={`cat-${c}-h`} className="scroll-mt-24">
          <h2 id={`cat-${c}-h`} className="flex items-baseline justify-between border-b border-border pb-2 font-display text-xl font-bold text-fg sm:text-2xl">
            {t(`categories.${c}`)}
            <span className="font-sans text-sm font-normal text-fg-muted tnum">{items.length}</span>
          </h2>
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => (
              <li key={m.slug}>
                <Link href={`/test-methods/${m.slug}`} className="group flex h-full flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/60">
                  <span className="font-display text-[17px] font-bold leading-snug text-fg group-hover:text-primary">{pick(m.name, locale)}</span>
                  <span className="mt-1 text-xs leading-snug text-fg-muted">{pick(m.instrument, locale)}</span>
                  <span className="mt-3 text-sm leading-snug text-fg">{pick(m.measures, locale)}</span>
                  {(getTestStandards(m.slug)?.standards.length ?? 0) > 0 && (
                    <span className="mt-3 flex flex-wrap gap-1">
                      {getTestStandards(m.slug)!.standards.map((x) => (
                        <span key={x.code} className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">{x.code}</span>
                      ))}
                    </span>
                  )}
                  {ANIMATED.has(m.slug) && (
                    <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-medium text-teal">
                      <span aria-hidden className="grid size-6 place-items-center rounded-full bg-[linear-gradient(135deg,#5B87AD,#F7782A)]">
                        <svg viewBox="0 0 24 24" className="size-3 translate-x-px fill-[#06111F]"><path d="M7 4.5v15l12-7.5z" /></svg>
                      </span>
                      {t('watchHow')}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

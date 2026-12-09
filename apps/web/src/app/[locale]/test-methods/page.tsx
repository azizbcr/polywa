import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TEST_METHODS, type TestCategory } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

const ORDER: TestCategory[] = ['mechanical', 'rheological', 'thermal', 'physical', 'analytical', 'optical'];
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'testing2' });
  return pageMeta(locale, '/test-methods', { title: t('title'), description: t('subtitle') });
}

export default async function TestEquipmentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('testing2');
  const groups = ORDER.map((c) => ({ c, items: TEST_METHODS.filter((m) => m.category === c) })).filter((g) => g.items.length);

  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-2 text-lg text-fg-muted">{t('subtitle')}</p>
      </header>
      <nav aria-label={t('title')} className="-mx-4 flex gap-x-6 gap-y-2 overflow-x-auto border-y border-border px-4 py-3 text-sm [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {groups.map(({ c, items }) => (
          <a key={c} href={`#cat-${c}`} className="shrink-0 font-medium text-fg hover:text-primary">
            {t(`categories.${c}`)} <span className="text-fg-muted tnum">{items.length}</span>
          </a>
        ))}
      </nav>
      <DraftNote />
      {groups.map(({ c, items }) => (
        <section key={c} id={`cat-${c}`} aria-labelledby={`cat-${c}-h`} className="scroll-mt-24">
          <h2 id={`cat-${c}-h`} className="flex items-baseline justify-between border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg sm:text-2xl">
            {t(`categories.${c}`)}
            <span className="font-sans text-sm font-normal text-fg-muted tnum">{items.length}</span>
          </h2>
          <ul>
            {items.map((m) => (
              <li key={m.slug} className="border-b border-border">
                <Link href={`/test-methods/${m.slug}`} className="group grid gap-x-8 gap-y-1 py-4 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,1fr)]">
                  <span className="font-display text-[17px] font-bold leading-snug text-fg group-hover:text-primary">{pick(m.name, locale)}</span>
                  <span className="text-sm leading-snug text-fg">{pick(m.instrument, locale)}</span>
                  <span className="text-sm leading-snug text-fg-muted">{pick(m.measures, locale)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

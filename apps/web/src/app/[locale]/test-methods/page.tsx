import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TEST_METHODS, type TestCategory } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { IconArrow } from '@/components/layout/Icons';
import { pageMeta } from '@/lib/seo';

const ORDER: TestCategory[] = ['mechanical', 'rheological', 'thermal', 'physical', 'analytical', 'optical'];
const TONE: Record<TestCategory, string> = {
  mechanical: 'bg-primary/10 text-primary',
  rheological: 'bg-teal/15 text-teal',
  thermal: 'bg-[#C98A1B]/15 text-[#9A6200] dark:text-[#E0A84A]',
  physical: 'bg-navy/10 text-navy dark:bg-white/10 dark:text-white',
  analytical: 'bg-[#B5475B]/12 text-[#B5475B] dark:text-[#E8899A]',
  optical: 'bg-[#5B6B82]/15 text-[#5B6B82] dark:text-[#A0AEC0]',
};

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
    <div className="space-y-6">
      <header className="max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.015em] text-fg">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {groups.map(({ c, items }) => (
          <a key={c} href={`#cat-${c}`} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold ${TONE[c]}`}>
            {t(`categories.${c}`)} <span className="opacity-60">{items.length}</span>
          </a>
        ))}
      </nav>
      <DraftNote />
      {groups.map(({ c, items }) => (
        <section key={c} id={`cat-${c}`} className="scroll-mt-32 space-y-3">
          <h2 className="font-display text-xl font-bold text-fg">{t(`categories.${c}`)}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => (
              <li key={m.slug}>
                <Link href={`/test-methods/${m.slug}`} className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-4 transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md">
                  <span className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${TONE[c]}`}>{t('instrument')}</span>
                  <span className="mt-2 font-display text-base font-bold leading-snug text-fg">{pick(m.instrument, locale)}</span>
                  <span className="mt-2 text-sm font-semibold text-primary">{pick(m.name, locale)}</span>
                  <span className="mt-1 flex-1 text-sm leading-snug text-fg-muted">{pick(m.measures, locale)}</span>
                  <IconArrow className="mt-3 size-5 self-end text-fg-muted transition group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

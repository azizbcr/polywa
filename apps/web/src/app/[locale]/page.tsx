import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CALCULATORS } from '@polywa/calc';
import { GLOSSARY, PROCESSES, TEST_METHODS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { listPolymers } from '@/lib/content/polymers';
import { PolymerChart } from '@/components/polymers/PolymerChart';

export const revalidate = 3600;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tc = await getTranslations('common');
  const polymers = await listPolymers(locale);
  const polymerCount = polymers.status === 'ok' ? polymers.data.length : 0;

  const sections = [
    { key: 'polymers', href: '/polymers', count: polymerCount },
    { key: 'calculators', href: '/calculators', count: CALCULATORS.length },
    { key: 'processes', href: '/processes', count: PROCESSES.length },
    { key: 'testing', href: '/test-methods', count: TEST_METHODS.length },
    { key: 'glossary', href: '/glossary', count: GLOSSARY.length },
  ] as const;

  return (
    <div className="space-y-12">
      <section className="max-w-3xl pt-2">
        <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-fg sm:text-5xl lg:text-6xl">{t('heroTitle')}</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-fg-muted">{t('heroBody')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/calculators" className="rounded-sm bg-primary px-4 py-2.5 font-medium text-on-primary hover:opacity-90">
            {t('openCalculators')}
          </Link>
          <Link href="/glossary" className="rounded-sm border border-border bg-surface px-4 py-2.5 font-medium text-fg hover:border-primary">
            {t('sections.glossary.title')}
          </Link>
        </div>
      </section>

      {polymers.status === 'ok' && polymerCount > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-fg">{t('chartTitle', { count: polymerCount })}</h2>
            <p className="text-sm text-fg-muted">{t('chartHint')}</p>
          </div>
          <PolymerChart items={polymers.data} />
          {polymers.data.some((p) => p.isDemo) && <p className="text-xs text-fg-muted">{tc('demoBanner')}</p>}
        </section>
      )}

      <section>
        <h2 className="mb-3 font-display text-2xl font-semibold text-fg">{t('sectionsTitle')}</h2>
        <ul className="divide-y divide-border border-y border-border">
          {sections.map((s) => (
            <li key={s.key}>
              <Link href={s.href} className="group grid items-baseline gap-1 py-4 sm:grid-cols-[14rem_1fr_auto] sm:gap-6">
                <span className="font-display text-xl font-semibold text-fg group-hover:text-primary">{t(`sections.${s.key}.title`)}</span>
                <span className="text-fg-muted">{t(`sections.${s.key}.body`, { count: s.count })}</span>
                <span aria-hidden className="hidden font-display text-3xl font-semibold text-border group-hover:text-primary sm:block tnum">{s.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CALCULATORS, type CalculatorGroup } from '@polywa/calc';
import { Link } from '@/i18n/navigation';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'calc' });
  return pageMeta(locale, '/calculators', { title: t('title'), description: t('subtitle') });
}

const GROUPS: CalculatorGroup[] = ['mixtures', 'color', 'production', 'process_qc', 'units'];

export default async function CalculatorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('calc');
  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-2 text-fg-muted">{t('subtitle')}</p>
      </header>
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {GROUPS.map((g) => (
          <section key={g} aria-labelledby={`g-${g}`}>
            <h2 id={`g-${g}`} className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t(`groups.${g}`)}</h2>
            <ul>
              {CALCULATORS.filter((c) => c.group === g).map((c) => (
                <li key={c.key} className="border-b border-border">
                  <Link href={`/calculators/${c.key}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3">
                    <span className="font-medium text-fg group-hover:text-primary group-hover:underline group-hover:underline-offset-4">{t(`items.${c.key}.title` as 'items.density.title')}</span>
                    <span aria-hidden className="text-fg-muted group-hover:text-primary">›</span>
                    <span className="col-span-2 mt-0.5 text-sm leading-snug text-fg-muted">{t(`items.${c.key}.description` as 'items.density.description')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

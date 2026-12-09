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
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 max-w-3xl text-fg-muted">{t('subtitle')}</p>
      </header>
      {GROUPS.map((g) => (
        <section key={g}>
          <h2 className="mb-3 font-display text-lg font-semibold text-fg">{t(`groups.${g}`)}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CALCULATORS.filter((c) => c.group === g).map((c) => (
              <Link key={c.key} href={`/calculators/${c.key}`} className="group rounded-md border border-border bg-surface p-4 hover:border-primary">
                <h3 className="font-medium text-fg group-hover:text-primary">{t(`items.${c.key}.title` as 'items.density.title')}</h3>
                <p className="mt-1 text-sm text-fg-muted">{t(`items.${c.key}.description` as 'items.density.description')}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

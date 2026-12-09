import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CALCULATORS, getCalculator } from '@polywa/calc';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { CalculatorView } from '@/components/calc/CalculatorView';
import { pageMeta } from '@/lib/seo';

type Params = { params: Promise<{ locale: string; key: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => CALCULATORS.map((c) => ({ locale, key: c.key })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { locale, key } = await params;
  const t = await getTranslations({ locale, namespace: 'calc' });
  if (!getCalculator(key)) return {};
  return pageMeta(locale, `/calculators/${key}`, { title: t(`items.${key}.title` as 'items.density.title'), description: t(`items.${key}.description` as 'items.density.description') });
}

export default async function CalculatorPage({ params }: Params) {
  const { locale, key } = await params;
  setRequestLocale(locale);
  if (!getCalculator(key)) notFound();
  const t = await getTranslations('calc');
  const calc = getCalculator(key)!;
  return (
    <div className="space-y-8">
      <nav aria-label="breadcrumb" className="text-sm text-fg-muted">
        <Link href="/calculators" className="hover:text-primary hover:underline">{t('title')}</Link>
        <span aria-hidden className="mx-2">/</span>
        <span>{t(`groups.${calc.group}`)}</span>
      </nav>
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t(`items.${key}.title` as 'items.density.title')}</h1>
        <p className="mt-2 text-lg leading-relaxed text-fg-muted">{t(`items.${key}.description` as 'items.density.description')}</p>
      </header>
      <CalculatorView calcKey={key} />
    </div>
  );
}

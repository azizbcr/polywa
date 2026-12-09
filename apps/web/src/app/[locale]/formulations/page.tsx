import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FormulationList } from '@/components/formulations/FormulationList';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'formulations' });
  return pageMeta(locale, '/formulations', { title: t('title'), description: t('subtitle') });
}

export default async function FormulationsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('formulations');
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      <FormulationList />
    </div>
  );
}

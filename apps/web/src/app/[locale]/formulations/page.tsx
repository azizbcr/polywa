import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FormulationList } from '@/components/formulations/FormulationList';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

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
      <PageHero photo="resinSacks" title={t('title')} lead={t('subtitle')} />
      <FormulationList />
    </div>
  );
}

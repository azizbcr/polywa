import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listPolymers } from '@/lib/content/polymers';
import { Notice } from '@/components/content/Notice';
import { PolymerChart } from '@/components/polymers/PolymerChart';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'polymers' });
  return { title: t('title') };
}

export default async function PolymersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('polymers');
  const tc = await getTranslations('common');
  const res = await listPolymers(locale);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      {res.status === 'not_configured' && <Notice tone="info">{tc('backendNotConfigured')}</Notice>}
      {res.status === 'error' && <Notice tone="danger">{res.message}</Notice>}
      {res.status === 'ok' && (
        <>
          {res.data.some((p) => p.isDemo) && <Notice>{tc('demoBanner')}</Notice>}
          <PolymerChart items={res.data} />
        </>
      )}
    </div>
  );
}

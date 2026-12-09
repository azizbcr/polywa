import { getTranslations, setRequestLocale } from 'next-intl/server';
import { FormulationEditor } from '@/components/formulations/FormulationEditor';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ id?: string | string[]; src?: string | string[] }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'formulations' });
  return pageMeta(locale, '/formulations/edit', { title: t('title'), noindex: true });
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function FormulationEditPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const id = one(sp.id);
  const validId = id && /^[0-9a-f-]{36}$/i.test(id) ? id : undefined;
  return <FormulationEditor id={validId} src={one(sp.src) === 'local' ? 'local' : undefined} />;
}

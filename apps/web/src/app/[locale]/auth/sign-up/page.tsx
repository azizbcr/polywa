import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isSupabaseConfigured } from '@/lib/env';
import { AuthForm } from '@/components/auth/AuthForm';
import { Notice } from '@/components/content/Notice';

export const metadata = { robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tc = await getTranslations('common');
  if (!isSupabaseConfigured()) return <Notice tone="info">{tc('backendNotConfigured')}</Notice>;
  return <AuthForm mode="sign-up" />;
}

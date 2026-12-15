import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getSession } from '@/lib/auth/session';
import { Link } from '@/i18n/navigation';
import { Notice } from '@/components/content/Notice';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

// Server-side role gate. RLS enforces the same rule in the database for every query.
export default async function AdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('admin');
  const tc = await getTranslations('common');
  const session = await getSession();
  if (!session.configured) return <Notice tone="info">{tc('backendNotConfigured')}</Notice>;
  if (!session.user) return <Notice tone="info">{t('signInRequired')} <Link href="/auth/sign-in" className="underline">→</Link></Notice>;
  if (session.role !== 'editor' && session.role !== 'admin') return <Notice tone="danger">{t('forbidden')}</Notice>;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-4">
        <h1 className="text-2xl font-semibold">{t('title')}</h1>
        <nav className="flex gap-3 text-sm">
          <Link href="/admin" className="text-primary hover:underline">{t('nav.overview')}</Link>
          <Link href="/admin/sources" className="text-primary hover:underline">{t('nav.sources')}</Link>
          <Link href="/admin/cv-downloads" className="text-primary hover:underline">{locale === 'tr' ? 'CV indirenler' : 'CV downloads'}</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}

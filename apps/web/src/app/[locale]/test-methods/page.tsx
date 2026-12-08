import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TEST_METHODS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'testing' });
  return { title: t('title'), description: t('subtitle') };
}

export default async function TestMethodsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('testing');
  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      <DraftNote />
      <ul className="grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {TEST_METHODS.map((m) => (
          <li key={m.slug} className="bg-surface">
            <Link href={`/test-methods/${m.slug}`} className="group block h-full p-4 hover:bg-surface-muted">
              <span className="font-display text-lg font-semibold text-fg group-hover:text-primary">{pick(m.name, locale)}</span>
              <span className="mt-1 block text-sm text-fg-muted">{pick(m.measures, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

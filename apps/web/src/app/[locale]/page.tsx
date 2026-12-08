import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const pillars = ['learn', 'discover', 'calculate', 'engineer'] as const;
  return (
    <div className="space-y-10">
      <section className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-fg lg:text-4xl">{t('tagline')}</h1>
        <p className="mt-3 text-lg text-fg-muted">{t('intro')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/calculators" className="rounded-sm bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:opacity-90">
            {t('openCalculators')}
          </Link>
          <Link href="/polymers" className="rounded-sm border border-border bg-surface px-4 py-2 text-sm font-medium text-fg hover:bg-surface-muted">
            {t('browsePolymers')}
          </Link>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p) => (
          <div key={p} className="rounded-md border border-border bg-surface p-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">{t(`pillars.${p}.title`)}</h2>
            <p className="mt-2 text-sm text-fg-muted">{t(`pillars.${p}.body`)}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

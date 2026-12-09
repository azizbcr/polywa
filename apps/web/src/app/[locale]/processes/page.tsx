import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PROCESSES } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'processes' });
  return pageMeta(locale, '/processes', { title: t('title'), description: t('subtitle') });
}

export default async function ProcessesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('processes');
  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      <DraftNote />
      <Link href="/processes/troubleshooting" className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 hover:border-primary">
        <span className="min-w-0">
          <span className="block font-display text-lg font-semibold text-fg group-hover:text-primary">{t('troubleshootingCta')}</span>
          <span className="block text-sm text-fg-muted">{t('troubleshootingCtaBody')}</span>
        </span>
        <span aria-hidden className="text-xl text-primary">→</span>
      </Link>
      <ul className="divide-y divide-border border-y border-border">
        {PROCESSES.map((p) => (
          <li key={p.slug}>
            <Link href={`/processes/${p.slug}`} className="group grid gap-1 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
              <span className="font-display text-lg font-semibold text-fg group-hover:text-primary">{pick(p.name, locale)}</span>
              <span className="max-w-[70ch] text-fg-muted">{pick(p.summary, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

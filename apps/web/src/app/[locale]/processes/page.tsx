import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PROCESSES } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { RuledLink } from '@/components/ui/RuledLink';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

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
      <PageHero photo="moldingLine" title={t('title')} lead={t('subtitle')} />
      <DraftNote />
      <RuledLink href="/processes/troubleshooting" title={t('troubleshootingCta')} body={t('troubleshootingCtaBody')} className="max-w-3xl" />
      <ul className="divide-y divide-border border-b border-border border-t-2 border-t-fg">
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

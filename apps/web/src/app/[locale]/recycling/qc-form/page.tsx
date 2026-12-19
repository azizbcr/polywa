import { ScopedMessages } from '@/components/i18n/ScopedMessages';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLING_QC, TEST_METHODS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { QcForm, type QcCheckDef } from '@/components/recycling/QcForm';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'qcForm' });
  return pageMeta(locale, '/recycling/qc-form', { title: t('title'), description: t('lead') });
}

export default async function QcFormPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('qcForm');
  const tr = await getTranslations('recycling');
  const checks: QcCheckDef[] = RECYCLING_QC.map((q) => {
    const m = q.testMethod ? TEST_METHODS.find((x) => x.slug === q.testMethod) : undefined;
    return { slug: q.slug, name: pick(q.name, locale), why: pick(q.why, locale), test: m ? { href: `/test-methods/${m.slug}`, name: pick(m.name, locale) } : undefined };
  });
  return (
    <div className="space-y-6">
      <Link href="/recycling/troubleshooting" className="text-sm text-primary hover:underline print:hidden">← {tr('troubleshooting')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-title font-bold text-fg">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('lead')}</p>
      </header>
      <p className="max-w-[60ch] rounded-md border border-warning/40 bg-warning/5 px-3 py-2 text-sm text-fg">{t('limitsNote')}</p>
      <ScopedMessages ns={['qcForm']}><QcForm checks={checks} locale={locale} /></ScopedMessages>
    </div>
  );
}

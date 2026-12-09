import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLING_PROBLEMS, RECYCLING_QC, TEST_METHODS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { MarkList } from '@/components/additives/Lists';
import { OpenHashDetails } from '@/components/content/OpenHashDetails';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'recycling' });
  return pageMeta(locale, '/recycling/troubleshooting', { title: t('troubleshooting'), description: t('troubleshootingLead') });
}

const testName = (slug: string, locale: string) => pick(TEST_METHODS.find((m) => m.slug === slug)!.name, locale);

export default async function RecyclingTroubleshootingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('recycling');
  const tq = await getTranslations('qcForm');
  const tm = await getTranslations('mfiGuide');

  return (
    <div className="space-y-10">
      <Link href="/recycling" className="text-sm text-primary hover:underline">← {t('title')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('troubleshooting')}</h1>
        <p className="mt-1 text-fg-muted">{t('troubleshootingLead')}</p>
      </header>
      <DraftNote />
      <OpenHashDetails />

      <section className="space-y-3">
        {RECYCLING_PROBLEMS.map((p) => (
          <details key={p.slug} id={p.slug} className="group rounded-2xl border border-border bg-surface open:shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-display text-lg font-bold text-fg group-hover:text-primary">{pick(p.name, locale)}</span>
                <span className="mt-0.5 block text-sm text-fg-muted">{pick(p.symptoms, locale).join(' · ')}</span>
              </span>
              <span aria-hidden className="text-xl text-fg-muted transition group-open:rotate-45">+</span>
            </summary>
            <div className="grid gap-5 border-t border-border p-4 text-sm md:grid-cols-3">
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('symptoms')}</h3><MarkList items={pick(p.symptoms, locale)} mark="•" tone="text-primary" /></div>
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('causes')}</h3><MarkList items={pick(p.causes, locale)} mark="?" tone="text-warning" /></div>
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('actions')}</h3><MarkList items={pick(p.actions, locale)} mark="→" tone="text-success" /></div>
              <div className="md:col-span-3">
                <ChipLinks label={t('tests')} items={p.relatedTests.map((s) => ({ href: `/test-methods/${s}`, text: testName(s, locale) }))} />
              </div>
            </div>
          </details>
        ))}
      </section>

      <section aria-labelledby="qc-h" className="max-w-4xl">
        <h2 id="qc-h" className="font-display text-xl font-bold text-fg">{t('qc')}</h2>
        <p className="mb-3 mt-1 text-sm text-fg-muted">{t('qcLead')}</p>
        <Link href="/recycling/qc-form" className="group mb-4 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 hover:border-primary">
          <span className="min-w-0">
            <span className="block font-display text-lg font-semibold text-fg group-hover:text-primary">{tq('cta')}</span>
            <span className="block text-sm text-fg-muted">{tq('ctaBody')}</span>
          </span>
          <span aria-hidden className="text-xl text-primary">→</span>
        </Link>
        <Link href="/recycling/mfi-guide" className="group mb-4 flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 hover:border-primary">
          <span className="min-w-0">
            <span className="block font-display text-lg font-semibold text-fg group-hover:text-primary">{tm('cta')}</span>
            <span className="block text-sm text-fg-muted">{tm('ctaBody')}</span>
          </span>
          <span aria-hidden className="text-xl text-primary">→</span>
        </Link>
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {RECYCLING_QC.map((q) => (
            <li key={q.slug} className="flex items-start gap-3 px-4 py-3">
              <span aria-hidden className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border-2 border-teal text-xs font-bold text-teal">✓</span>
              <span className="flex-1">
                <span className="block font-semibold text-fg">{pick(q.name, locale)}</span>
                <span className="block text-sm text-fg-muted">{pick(q.why, locale)}</span>
              </span>
              {q.testMethod && (
                <Link href={`/test-methods/${q.testMethod}`} className="shrink-0 text-sm text-primary hover:underline">{testName(q.testMethod, locale)}</Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

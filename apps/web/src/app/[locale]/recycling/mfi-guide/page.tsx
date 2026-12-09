import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MFI_SHIFTS, MFI_TESTING_RULES, TEST_METHODS } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { MarkList } from '@/components/additives/Lists';
import { pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'mfiGuide' });
  return pageMeta(locale, '/recycling/mfi-guide', { title: t('title'), description: t('lead') });
}

const testName = (slug: string, locale: string) => pick(TEST_METHODS.find((m) => m.slug === slug)!.name, locale);

export default async function MfiGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('mfiGuide');
  const tr = await getTranslations('recycling');

  return (
    <div className="space-y-8">
      <Link href="/recycling/troubleshooting" className="text-sm text-primary hover:underline">← {tr('troubleshooting')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-[2rem] font-bold leading-tight text-fg sm:text-[2.6rem]">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('lead')}</p>
      </header>
      <DraftNote />
      <p className="max-w-3xl text-sm text-fg-muted">{t('noNumbers')}</p>

      <section aria-labelledby="rules-h" className="max-w-4xl rounded-2xl border border-border bg-surface p-4">
        <h2 id="rules-h" className="mb-2 font-display text-lg font-semibold text-fg">{t('rules')}</h2>
        <MarkList items={pick(MFI_TESTING_RULES, locale)} mark="✓" tone="text-success" />
      </section>

      <nav aria-label={t('family')} className="flex flex-wrap gap-2">
        {MFI_SHIFTS.map((g) => (
          <a key={g.slug} href={`#${g.slug}`} className="inline-block rounded-full border border-border bg-surface px-3 py-1 text-sm text-fg hover:border-primary hover:text-primary">
            {pick(g.name, locale)}
          </a>
        ))}
      </nav>

      <div className="space-y-6">
        {MFI_SHIFTS.map((g) => (
          <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-h`} className="max-w-5xl scroll-mt-20 rounded-2xl border border-border bg-surface p-4">
            <h2 id={`${g.slug}-h`} className="font-display text-xl font-bold text-fg">{pick(g.name, locale)}</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border p-3">
                <h3 className="font-semibold text-fg">↑ {t('up')}</h3>
                <p className="mb-2 text-xs text-fg-muted">{t('upHint')}</p>
                <MarkList items={pick(g.up, locale)} mark="?" tone="text-warning" />
              </div>
              <div className="rounded-xl border border-border p-3">
                <h3 className="font-semibold text-fg">↓ {t('down')}</h3>
                <p className="mb-2 text-xs text-fg-muted">{t('downHint')}</p>
                <MarkList items={pick(g.down, locale)} mark="?" tone="text-warning" />
              </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div><h3 className="mb-1.5 font-semibold text-fg">{t('checks')}</h3><MarkList items={pick(g.checks, locale)} mark="→" tone="text-success" /></div>
              <ChipLinks label={t('tests')} items={g.relatedTests.map((s) => ({ href: `/test-methods/${s}`, text: testName(s, locale) }))} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

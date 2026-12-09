import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RECYCLED_POLYMERS, TEST_METHODS, getRecycledPolymer } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { MarkList } from '@/components/additives/Lists';
import { pick } from '@/lib/content/locale';
import { polymerNames } from '@/lib/content/polymer-names';
import { pageMeta } from '@/lib/seo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => RECYCLED_POLYMERS.map((r) => ({ locale, slug: r.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const r = getRecycledPolymer(slug);
  return r ? pageMeta(locale, `/recycling/${slug}`, { title: pick(r.name, locale), description: pick(r.summary, locale) }) : {};
}

export default async function RecycledPolymerPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const r = getRecycledPolymer(slug);
  if (!r) notFound();
  const t = await getTranslations('recycling');
  const name = await polymerNames(locale);

  const blocks = [
    ['sources', r.sources, '•', 'text-primary'],
    ['challenges', r.challenges, '!', 'text-warning'],
    ['tips', r.processingTips, '+', 'text-success'],
    ['qcFocus', r.qcFocus, '✓', 'text-accent'],
  ] as const;

  return (
    <article className="space-y-8">
      <Link href="/recycling" className="text-sm text-primary hover:underline">← {t('title')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-[2.2rem] font-bold leading-tight text-fg sm:text-5xl">{pick(r.name, locale)}</h1>
        <p className="mt-3 text-lg text-fg-muted">{pick(r.summary, locale)}</p>
      </header>
      <DraftNote />

      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        {blocks.map(([key, list, mark, tone]) => (
          <section key={key} className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="mb-2 font-display text-lg font-semibold text-fg">{t(key)}</h2>
            <MarkList items={pick(list, locale)} mark={mark} tone={tone} />
          </section>
        ))}
      </div>

      <div className="max-w-4xl space-y-5">
        <ChipLinks label={t('appliesTo')} items={r.polymers.map((s) => ({ href: `/polymers/${s}`, text: name(s).abbreviation, title: name(s).name }))} />
        <ChipLinks label={t('tests')} items={r.relatedTests.map((s) => ({ href: `/test-methods/${s}`, text: pick(TEST_METHODS.find((m) => m.slug === s)!.name, locale) }))} />
        <Link href="/recycling/troubleshooting" className="inline-block text-sm font-semibold text-primary hover:underline">{t('troubleshooting')} →</Link>
      </div>
    </article>
  );
}

import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TEST_METHODS, getTestMethod } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';
import { IconTesting } from '@/components/layout/Icons';
import { pageMeta } from '@/lib/seo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TEST_METHODS.map((m) => ({ locale, slug: m.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const m = getTestMethod(slug);
  return m ? pageMeta(locale, `/test-methods/${slug}`, { title: pick(m.name, locale), description: pick(m.measures, locale) }) : {};
}

export default async function TestMethodPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const m = getTestMethod(slug);
  if (!m) notFound();
  const t = await getTranslations('testing');
  const t2 = await getTranslations('testing2');

  return (
    <article className="space-y-8">
      <Link href="/test-methods" className="text-sm text-primary hover:underline">← {t2('title')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.015em] text-fg">{pick(m.name, locale)}</h1>
        <p className="mt-3 text-lg text-fg">
          <span className="font-semibold">{t('measures')}: </span>
          <span className="text-fg-muted">{pick(m.measures, locale)}</span>
        </p>
      </header>
      <section className="flex max-w-3xl items-start gap-4 rounded-2xl bg-navy p-4 text-white sm:p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-teal"><IconTesting className="size-7" /></span>
        <span>
          <span className="block text-xs font-semibold uppercase tracking-wide text-white/60">{t2('instrument')} · {t2(`categories.${m.category}`)}</span>
          <span className="mt-1 block font-display text-lg font-bold">{pick(m.instrument, locale)}</span>
        </span>
      </section>
      <DraftNote />
      <section className="max-w-3xl">
        <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('principle')}</h2>
        <p className="text-fg">{pick(m.principle, locale)}</p>
      </section>
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('useItFor')}</h2>
          <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">{pick(m.useItFor, locale).map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-4">
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('report')}</h2>
          <ul className="space-y-1.5">{pick(m.report, locale).map((s) => <li key={s} className="flex gap-2"><span aria-hidden className="text-primary">☐</span>{s}</li>)}</ul>
        </section>
      </div>
      <p className="max-w-3xl text-sm text-fg-muted">{t('standardsNote')}</p>
    </article>
  );
}

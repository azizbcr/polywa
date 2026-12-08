import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { TEST_METHODS, getTestMethod } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { pick } from '@/lib/content/locale';

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TEST_METHODS.map((m) => ({ locale, slug: m.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const m = getTestMethod(slug);
  return m ? { title: pick(m.name, locale), description: pick(m.measures, locale) } : {};
}

export default async function TestMethodPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const m = getTestMethod(slug);
  if (!m) notFound();
  const t = await getTranslations('testing');

  return (
    <article className="space-y-8">
      <Link href="/test-methods" className="text-sm text-primary hover:underline">← {t('title')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-fg">{pick(m.name, locale)}</h1>
        <p className="mt-3 text-lg text-fg">
          <span className="font-semibold">{t('measures')}: </span>
          <span className="text-fg-muted">{pick(m.measures, locale)}</span>
        </p>
      </header>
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
        <section className="rounded-sm border border-border bg-surface p-4">
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('report')}</h2>
          <ul className="space-y-1.5">{pick(m.report, locale).map((s) => <li key={s} className="flex gap-2"><span aria-hidden className="text-primary">☐</span>{s}</li>)}</ul>
        </section>
      </div>
      <p className="max-w-3xl text-sm text-fg-muted">{t('standardsNote')}</p>
    </article>
  );
}

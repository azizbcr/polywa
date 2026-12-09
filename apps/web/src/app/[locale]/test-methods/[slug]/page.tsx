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
    <article className="space-y-10">
      <nav aria-label="breadcrumb" className="text-sm text-fg-muted">
        <Link href="/test-methods" className="hover:text-primary hover:underline">{t2('title')}</Link>
        <span aria-hidden className="mx-2">/</span>
        <span>{t2(`categories.${m.category}`)}</span>
      </nav>
      <header className="max-w-3xl">
        <h1 className="font-display text-[2.2rem] font-bold leading-[1.05] text-fg sm:text-5xl">{pick(m.name, locale)}</h1>
        <p className="mt-4 text-lg leading-relaxed text-fg sm:text-xl">{pick(m.measures, locale)}</p>
      </header>
      <dl className="grid max-w-4xl border-y border-border sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex gap-3 py-4 sm:pr-6">
          <IconTesting className="mt-0.5 size-6 shrink-0 text-fg-muted" />
          <div>
            <dt className="text-[13px] text-fg-muted">{t2('instrument')}</dt>
            <dd className="mt-0.5 font-medium text-fg">{pick(m.instrument, locale)}</dd>
          </div>
        </div>
        <div className="border-t border-border py-4 sm:border-l sm:border-t-0 sm:pl-6">
          <dt className="text-[13px] text-fg-muted">{t2('category')}</dt>
          <dd className="mt-0.5 font-medium text-fg">{t2(`categories.${m.category}`)}</dd>
        </div>
      </dl>
      <DraftNote />
      <section className="max-w-3xl">
        <h2 className="font-display text-2xl font-bold text-fg">{t('principle')}</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-fg">{pick(m.principle, locale)}</p>
      </section>
      <div className="grid max-w-4xl gap-10 md:grid-cols-2">
        <section>
          <h2 className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t('useItFor')}</h2>
          <ul>{pick(m.useItFor, locale).map((x) => <li key={x} className="border-b border-border py-3 text-[15px] leading-snug">{x}</li>)}</ul>
        </section>
        <section>
          <h2 className="border-b border-fg/80 pb-2 font-display text-xl font-bold text-fg">{t('report')}</h2>
          <ul>
            {pick(m.report, locale).map((x) => (
              <li key={x} className="flex gap-3 border-b border-border py-3 text-[15px] leading-snug">
                <span aria-hidden className="mt-1 size-3.5 shrink-0 rounded-[2px] border-[1.5px] border-fg/60" />
                {x}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="max-w-3xl text-sm text-fg-muted">{t('standardsNote')}</p>
    </article>
  );
}

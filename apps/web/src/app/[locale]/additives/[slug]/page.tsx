import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ADDITIVES, GLOSSARY, TEST_METHODS, getAdditive } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { TrendMark } from '@/components/additives/Trend';
import { pick } from '@/lib/content/locale';
import { polymerNames } from '@/lib/content/polymer-names';
import { pageMeta } from '@/lib/seo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => ADDITIVES.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const a = getAdditive(slug);
  return a ? pageMeta(locale, `/additives/${slug}`, { title: pick(a.name, locale), description: pick(a.summary, locale) }) : {};
}

export default async function AdditivePage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const a = getAdditive(slug);
  if (!a) notFound();
  const t = await getTranslations('additives');
  const tcalc = await getTranslations('calc');
  const name = await polymerNames(locale);

  const list = (items: string[], mark: string, tone: string) => (
    <ul className="space-y-1.5">
      {items.map((s) => <li key={s} className="flex gap-2"><span aria-hidden className={`${tone} w-3 shrink-0 font-semibold`}>{mark}</span>{s}</li>)}
    </ul>
  );

  return (
    <article className="space-y-8">
      <Link href="/additives" className="text-sm text-primary hover:underline">← {t('title')}</Link>
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{t(`groups.${a.group}` as 'groups.filler')}</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-fg">{pick(a.name, locale)}</h1>
        <p className="mt-3 text-lg text-fg-muted">{pick(a.summary, locale)}</p>
      </header>
      <DraftNote />

      <section className="max-w-3xl">
        <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('whyUsed')}</h2>
        {list(pick(a.whyUsed, locale), '•', 'text-primary')}
      </section>

      <section className="max-w-4xl">
        <h2 className="font-display text-xl font-semibold text-fg">{t('effects')}</h2>
        <p className="mb-3 mt-1 text-sm text-fg-muted">{t('caveat')}</p>
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {a.effects.map((e) => (
            <li key={e.area} className="grid grid-cols-[auto_1fr] items-start gap-3 px-4 py-3 sm:grid-cols-[auto_12rem_1fr]">
              <TrendMark trend={e.trend} label={t(`trends.${e.trend}` as 'trends.up')} />
              <span className="pt-0.5">
                <span className="block font-semibold text-fg">{t(`areas.${e.area}` as 'areas.heat')}</span>
                <span className="block text-xs text-fg-muted">{t(`trends.${e.trend}` as 'trends.up')}</span>
              </span>
              <span className="col-span-2 text-sm text-fg sm:col-span-1 sm:pt-0.5">{pick(e.note, locale)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('dependsOn')}</h2>
          {list(pick(a.dependsOn, locale), '?', 'text-accent')}
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('watchOut')}</h2>
          {list(pick(a.watchOut, locale), '!', 'text-warning')}
        </section>
      </div>

      <div className="max-w-4xl space-y-5">
        <ChipLinks label={t('polymers')} items={a.typicalPolymers.map((s) => ({ href: `/polymers/${s}`, text: name(s).abbreviation, title: name(s).name }))} />
        <ChipLinks label={t('tests')} items={(a.relatedTests ?? []).map((s) => ({ href: `/test-methods/${s}`, text: pick(TEST_METHODS.find((m) => m.slug === s)!.name, locale) }))} />
        <ChipLinks label={t('calculators')} items={(a.relatedCalculators ?? []).map((k) => ({ href: `/calculators/${k}`, text: tcalc(`items.${k}.title` as 'items.density.title') }))} />
        <ChipLinks label={t('terms')} items={(a.relatedTerms ?? []).map((s) => ({ href: `/glossary#${s}`, text: pick(GLOSSARY.find((g) => g.slug === s)!.term, locale) }))} />
      </div>
    </article>
  );
}

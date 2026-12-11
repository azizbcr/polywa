import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PROCESSES, PROCESS_DEFECTS, getProcess, getProcessDeepDive } from '@polywa/content';
import { ProcessDeepDivePage } from '@/components/processes/ProcessDeepDivePage';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { pick } from '@/lib/content/locale';
import { polymerNames } from '@/lib/content/polymer-names';
import { pageMeta } from '@/lib/seo';

type Params = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PROCESSES.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const p = getProcess(slug);
  return p ? pageMeta(locale, `/processes/${slug}`, { title: pick(p.name, locale), description: pick(p.summary, locale) }) : {};
}

export default async function ProcessPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = getProcess(slug);
  if (!p) notFound();
  const deep = getProcessDeepDive(slug);
  if (deep) return <ProcessDeepDivePage guide={p} deep={deep} locale={locale} />;
  const t = await getTranslations('processes');
  const tc = await getTranslations('content');
  const tcalc = await getTranslations('calc');
  const name = await polymerNames(locale);
  const defects = PROCESS_DEFECTS.filter((x) => x.process === p.slug);

  return (
    <article className="space-y-8">
      <Link href="/processes" className="text-sm text-primary hover:underline">← {t('title')}</Link>
      <header className="max-w-3xl">
        <h1 className="font-display text-[2.2rem] font-bold leading-tight text-fg sm:text-5xl">{pick(p.name, locale)}</h1>
        <p className="mt-3 text-lg text-fg-muted">{pick(p.summary, locale)}</p>
      </header>
      <DraftNote review={p.review} />

      <section className="max-w-3xl">
        <h2 className="mb-3 font-display text-xl font-semibold text-fg">{t('steps')}</h2>
        <ol className="relative space-y-0 border-l-2 border-primary/30 pl-0">
          {pick(p.steps, locale).map((s, i) => (
            <li key={s} className="relative flex gap-4 py-2 pl-6">
              <span aria-hidden className="absolute -left-[0.8rem] top-2 flex size-6 items-center justify-center rounded-md border-2 border-primary bg-bg font-display text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <span className="text-fg">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('goodFor')}</h2>
          <ul className="space-y-1.5">
            {pick(p.goodFor, locale).map((s) => <li key={s} className="flex gap-2"><span aria-hidden className="text-success">+</span>{s}</li>)}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-fg">{t('watchOut')}</h2>
          <ul className="space-y-1.5">
            {pick(p.watchOut, locale).map((s) => <li key={s} className="flex gap-2"><span aria-hidden className="text-warning">!</span>{s}</li>)}
          </ul>
        </section>
      </div>

      {defects.length > 0 && (
        <ChipLinks
          label={t('troubleshooting')}
          items={defects.map((x) => ({ href: `/processes/troubleshooting/${x.slug}`, text: pick(x.name, locale) }))}
        />
      )}

      <div className="max-w-4xl space-y-5">
        <ChipLinks label={tc('polymersLink')} items={p.typicalPolymers.map((s) => ({ href: `/polymers/${s}`, text: name(s).abbreviation, title: name(s).name }))} />
        <ChipLinks label={tc('calculatorsLink')} items={(p.relatedCalculators ?? []).map((k) => ({ href: `/calculators/${k}`, text: tcalc(`items.${k}.title` as 'items.density.title') }))} />
      </div>
    </article>
  );
}

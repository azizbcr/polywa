import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ADDITIVES, GLOSSARY, PROCESS_DEFECTS } from '@polywa/content';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { DraftNote } from '@/components/content/DraftNote';
import { ChipLinks } from '@/components/content/ChipLinks';
import { asLocale, other, pick } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';

type Params = { params: Promise<{ locale: string; slug: string }> };

const getTerm = (slug: string) => GLOSSARY.find((g) => g.slug === slug);

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => GLOSSARY.map((g) => ({ locale, slug: g.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { locale, slug } = await params;
  const g = getTerm(slug);
  return g ? pageMeta(locale, `/glossary/${slug}`, { title: pick(g.term, locale), description: pick(g.definition, locale) }) : {};
}

export default async function GlossaryTermPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const g = getTerm(slug);
  if (!g) notFound();
  const t = await getTranslations('glossary');
  const l = asLocale(locale);
  const o = other(l);
  const name = (s: string) => pick(getTerm(s)!.term, locale);

  // Everything that points at this term: other terms, additives and defect guides.
  const seeAlso = [...new Set([...(g.related ?? []), ...GLOSSARY.filter((x) => x.related?.includes(slug)).map((x) => x.slug)])].filter((s) => s !== slug);
  const additives = ADDITIVES.filter((a) => a.relatedTerms?.includes(slug));
  const defects = PROCESS_DEFECTS.filter((d) => d.relatedTerms.includes(slug));

  return (
    <article className="space-y-8">
      <Link href="/glossary" className="text-sm text-primary hover:underline">← {t('title')}</Link>
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">{t(`categories.${g.category}` as 'categories.testing')}</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-fg">{g.term[l]}</h1>
        {g.term[o].toLocaleLowerCase(l) !== g.term[l].toLocaleLowerCase(l) && (
          <p className="mt-1 text-fg-muted">
            {t('otherLanguage')}: <span lang={o}>{g.term[o]}</span>
          </p>
        )}
        <p className="mt-4 max-w-[70ch] text-lg text-fg">{g.definition[l]}</p>
      </header>
      <DraftNote />
      <div className="max-w-4xl space-y-5">
        <ChipLinks label={t('related')} items={seeAlso.map((s) => ({ href: `/glossary/${s}`, text: name(s) }))} />
        <ChipLinks label={t('usedInDefects')} items={defects.map((d) => ({ href: `/processes/troubleshooting#${d.slug}`, text: pick(d.name, locale) }))} />
        <ChipLinks label={t('usedInAdditives')} items={additives.map((a) => ({ href: `/additives/${a.slug}`, text: pick(a.name, locale) }))} />
      </div>
    </article>
  );
}

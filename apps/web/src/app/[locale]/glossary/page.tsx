import { ScopedMessages } from '@/components/i18n/ScopedMessages';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { GLOSSARY, foldSearch } from '@polywa/content';
import { GlossaryBrowser, type GlossaryEntry } from '@/components/glossary/GlossaryBrowser';
import { asLocale, other } from '@/lib/content/locale';
import { pageMeta } from '@/lib/seo';
import { PageHero } from '@/components/layout/PageHero';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'glossary' });
  return pageMeta(locale, '/glossary', { title: t('title'), description: t('subtitle') });
}

export default async function GlossaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('glossary');
  const l = asLocale(locale);
  const o = other(l);
  const collator = new Intl.Collator(l);
  const termName = new Map(GLOSSARY.map((g) => [g.slug, g.term[l]]));
  const entries: GlossaryEntry[] = GLOSSARY.map((g) => ({
    slug: g.slug,
    term: g.term[l],
    otherTerm: g.term[o],
    definition: g.definition[l],
    category: g.category,
    categoryLabel: t(`categories.${g.category}` as 'categories.testing'),
    related: (g.related ?? []).map((r) => ({ slug: r, term: termName.get(r) ?? r })),
    // Search both languages so a Turkish user can type the English term and vice versa.
    haystack: foldSearch(`${g.term.en} ${g.term.tr} ${g.definition[l]}`),
  })).sort((a, b) => collator.compare(a.term, b.term));

  return (
    <div className="space-y-6">
      <PageHero photo="molecule" title={t('title')} lead={t('subtitle')} />
      <ScopedMessages ns={['glossary', 'content']}><GlossaryBrowser entries={entries} locale={l} /></ScopedMessages>
    </div>
  );
}

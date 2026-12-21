import { ADDITIVES, CHEMICALS, PROCESS_DEFECTS, GLOSSARY, POLYMER_INDEX, PROCESSES, RECYCLED_POLYMERS, TEST_METHODS, TRADE_NAMES, QUALITY_TOOLS, QMS_STANDARDS, getTestStandards, foldSearch, getPolymerOverview, polymerSearchText } from '@polywa/content';
import { CALCULATORS } from '@polywa/calc';
import { pick } from '@/lib/content/locale';

export type SearchKind = 'polymer' | 'test' | 'process' | 'defect' | 'additive' | 'recycling' | 'term' | 'calculator' | 'tradeName' | 'quality' | 'chemical';

export interface SearchEntry {
  kind: SearchKind;
  title: string;
  /** Short line under the title (summary or definition), already clipped. */
  subtitle: string;
  href: string;
  /** Folded text matched against the query (both languages, aliases). */
  search: string;
}

const clip = (s: string, n = 110) => (s.length > n ? `${s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, '')}…` : s);
const both = (b: { en: string; tr: string }) => foldSearch(`${b.en} ${b.tr}`);

/** Everything the app can open, in one list, for the global search page. Static content only (no DB call). */
export function buildSearchIndex(locale: string, calcTitle: (key: string) => { title: string; description: string }): SearchEntry[] {
  return [
    ...TRADE_NAMES.map((t) => ({
      kind: 'tradeName' as const,
      title: `${t.name} · ${t.owner}`,
      subtitle: clip(pick(t.kind, locale)),
      href: `/trade-names#${t.slug}`,
      search: foldSearch(`${t.name} ${t.owner}`),
    })),
    ...POLYMER_INDEX.map((p) => {
      const ov = getPolymerOverview(p.slug);
      return { kind: 'polymer' as const, title: `${p.abbreviation} · ${pick(p.name, locale)}`, subtitle: ov ? clip(pick(ov.summary, locale)) : '', href: `/polymers/${p.slug}`, search: polymerSearchText(p.slug) };
    }),
    ...TEST_METHODS.map((m) => ({ kind: 'test' as const, title: pick(m.name, locale), subtitle: clip(pick(m.measures, locale)), href: `/test-methods/${m.slug}`, search: foldSearch(`${m.name.en} ${m.name.tr} ${(getTestStandards(m.slug)?.standards ?? []).map((x) => `${x.code} ${x.code.replace(/\s/g, '')}`).join(' ')}`) })),
    ...PROCESSES.map((p) => ({ kind: 'process' as const, title: pick(p.name, locale), subtitle: clip(pick(p.summary, locale)), href: `/processes/${p.slug}`, search: both(p.name) })),
    ...PROCESS_DEFECTS.map((x) => ({ kind: 'defect' as const, title: pick(x.name, locale), subtitle: clip(pick(x.symptoms, locale)[0]), href: `/processes/troubleshooting#${x.slug}`, search: both(x.name) })),
    ...ADDITIVES.map((a) => ({ kind: 'additive' as const, title: pick(a.name, locale), subtitle: clip(pick(a.summary, locale)), href: `/additives/${a.slug}`, search: both(a.name) })),
    ...RECYCLED_POLYMERS.map((r) => ({ kind: 'recycling' as const, title: pick(r.name, locale), subtitle: clip(pick(r.summary, locale)), href: `/recycling/${r.slug}`, search: both(r.name) })),
    ...CALCULATORS.map((c) => {
      const { title, description } = calcTitle(c.key);
      return { kind: 'calculator' as const, title, subtitle: clip(description), href: `/calculators/${c.key}`, search: foldSearch(title) };
    }),
    ...CHEMICALS.map((c) => ({ kind: 'chemical' as const, title: pick(c.name, locale), subtitle: locale === 'tr' ? 'Hangi polimer dayanır, hangisi dayanmaz' : 'Which polymers withstand it and which do not', href: `/chemical-resistance?c=${c.slug}`, search: foldSearch(`${c.name.en} ${c.name.tr} ${(c.aliases ?? []).join(' ')} kimyasal dayanım chemical resistance`) })),
    ...QMS_STANDARDS.map((x) => ({ kind: 'quality' as const, title: pick(x.name, locale), subtitle: clip(pick(x.tagline, locale)), href: `/quality/${x.slug}`, search: foldSearch(`${x.code} ${x.code.replace(/[\s/.]/g, '')} ${x.name.en} ${x.name.tr}`) })),
    ...QUALITY_TOOLS.map((x) => ({ kind: 'quality' as const, title: pick(x.name, locale), subtitle: clip(pick(x.tagline, locale)), href: `/quality/${x.slug}`, search: foldSearch(`${x.abbr} ${x.name.en} ${x.name.tr}`) })),
    ...GLOSSARY.map((g) => ({ kind: 'term' as const, title: pick(g.term, locale), subtitle: clip(pick(g.definition, locale)), href: `/glossary/${g.slug}`, search: both(g.term) })),
  ];
}

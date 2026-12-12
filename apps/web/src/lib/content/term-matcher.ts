import { GLOSSARY } from '@polywa/content';

export type TermHit = { slug: string; start: number; end: number };

/** Builds a case-insensitive, suffix-tolerant pattern for a glossary term name. */
function stemPattern(name: string): { p: string; flags: string } | null {
  const raw = name.replace(/\s*\(.*\)\s*$/, '').trim();
  // Short acronyms (8D, SPC, Cpk): exact, case-sensitive, so "spc" inside a word never matches.
  if (/^[A-Za-z0-9]{2,3}$/.test(raw) && /[A-Z]/.test(raw)) return { p: `(?<![\\p{L}\\d])${raw}(?![\\p{L}\\d])`, flags: 'u' };
  const base = raw.toLocaleLowerCase('tr');
  if (base.length < 4) return null;
  // Turkish suffixes can change the last letter (çapak -> çapağı), so drop it for longer words.
  const stem = base.length >= 6 ? base.slice(0, -1) : base;
  const esc = stem.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  // JS /i does not fold dotted/dotless i, so spell both forms out.
  const folded = esc.replace(/[ıi]/g, (c) => (c === 'ı' ? '[ıI]' : '[iİ]'));
  return { p: `(?<!\\p{L})${folded}\\p{L}*`, flags: 'iu' };
}

const cache = new Map<string, { slug: string; re: RegExp }[]>();

function matchers(locale: 'en' | 'tr') {
  const hit = cache.get(locale);
  if (hit) return hit;
  const list = GLOSSARY.flatMap((g) =>
    [g.term[locale], ...(g.aliases?.[locale] ?? [])].flatMap((name) => {
      const m = stemPattern(name);
      return m ? [{ slug: g.slug, len: name.length, re: new RegExp(m.p, m.flags) }] : [];
    }),
  )
    .sort((a, b) => b.len - a.len)
    .map(({ slug, re }) => ({ slug, re }));
  cache.set(locale, list);
  return list;
}

/**
 * Finds glossary terms in `text`. Longer terms win over shorter ones, hits never overlap,
 * and slugs already in `seen` are skipped (so each term is linked once per page).
 */
export function findTerms(text: string, locale: 'en' | 'tr', seen: Set<string>): TermHit[] {
  const hits: TermHit[] = [];
  for (const { slug, re } of matchers(locale)) {
    if (seen.has(slug)) continue;
    const m = re.exec(text);
    if (!m) continue;
    const start = m.index;
    const end = start + m[0].length;
    if (hits.some((h) => start < h.end && end > h.start)) continue;
    hits.push({ slug, start, end });
    seen.add(slug);
  }
  return hits.sort((a, b) => a.start - b.start);
}

import { POLYMER_INDEX } from './polymer-index';
import { tradeNamesFor } from './trade-names';

/**
 * Everyday and alternative names people type when looking for a polymer family (search aliases only,
 * not identity or property data). Some are trade names that became generic words, e.g. "teflon", "pleksi".
 */
export const POLYMER_ALIASES: Readonly<Record<string, readonly string[]>> = {
  pp: ['propilen', 'propylene'],
  pe: ['polietilen', 'polyethylene', 'poliolefin', 'polyolefin'],
  hdpe: ['pe-hd', 'pehd'],
  ldpe: ['pe-ld', 'peld'],
  lldpe: ['pe-lld'],
  pvc: ['vinil', 'vinyl'],
  ps: ['strafor', 'eps', 'gpps', 'hips', 'styrofoam'],
  pet: ['polyester', 'poliester', 'pete'],
  pa6: ['nylon', 'naylon', 'poliamid', 'polyamide', 'naylon 6', 'nylon 6'],
  pa66: ['nylon', 'naylon', 'poliamid', 'polyamide', 'naylon 66', 'nylon 66', 'nylon 6.6', 'pa 6.6'],
  pom: ['asetal', 'acetal', 'poliasetal', 'polyacetal'],
  pmma: ['akrilik', 'acrylic', 'pleksi', 'pleksiglas', 'plexiglass', 'plexiglas'],
  pbt: ['polyester', 'poliester'],
  ptfe: ['teflon', 'fluoropolymer', 'florlu polimer'],
  epoxy: ['epoksi', 'epoxide'],
  phenolic: ['fenolik', 'bakalit', 'bakelite', 'fenol formaldehit', 'phenol formaldehyde'],
  'unsaturated-polyester': ['polyester', 'poliester', 'reçine', 'resin'],
  epdm: ['kauçuk', 'rubber'],
  nbr: ['nitril', 'nitrile', 'kauçuk', 'rubber'],
  sbr: ['kauçuk', 'rubber'],
  tpu: ['poliüretan', 'polyurethane', 'elastomer'],
  tpe: ['elastomer'],
  pla: ['polilaktik', 'polylactic', 'biyoplastik', 'bioplastic'],
  pha: ['biyoplastik', 'bioplastic'],
  pbs: ['biyoplastik', 'bioplastic'],
};

/** Lower-cases and folds Turkish letters and accents so "Naylon", "naylon" and "NAYLON" match, and "ı" ≈ "i". */
export function foldSearch(s: string): string {
  return s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\s\-_./]+/g, ' ')
    .trim();
}

/** Text searched for one polymer: abbreviation, both language names, aliases and trade names ("Ultramid"), folded. */
export function polymerSearchText(slug: string, extra: string[] = []): string {
  const p = POLYMER_INDEX.find((x) => x.slug === slug);
  const parts = [...extra, ...(p ? [p.abbreviation, p.name.en, p.name.tr] : []), ...(POLYMER_ALIASES[slug] ?? []), ...tradeNamesFor(slug).map((t) => t.name)];
  return parts.map(foldSearch).join(' | ');
}

/** True when every word of the query appears in the search text (spaces ignored, so "pa 66" finds PA66). */
export function matchesSearch(query: string, searchText: string): boolean {
  const q = foldSearch(query);
  if (!q) return true;
  const compact = searchText.replace(/ /g, '');
  return q.split(' ').every((w) => searchText.includes(w) || compact.includes(w)) || compact.includes(q.replace(/ /g, ''));
}

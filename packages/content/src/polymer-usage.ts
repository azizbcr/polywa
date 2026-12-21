/**
 * How common each polymer is in everyday industry, as an editorial ordering for the polymer list.
 * Not a market statistic: it puts the plastics most people work with first and keeps niche grades
 * (expanded PP, PMI foam, gutta-percha...) further down. A test keeps every slug in POLYMER_INDEX.
 */

/** Tier 1: the plastics nearly every engineer meets. Shown first as numbered tiles, in this order. */
export const POLYMER_TOP: string[] = [
  'pp', 'hdpe', 'ldpe', 'lldpe', 'pvc', 'pet', 'ps', 'abs',
  'pa6', 'pa66', 'pc', 'pom', 'pmma', 'pbt', 'pur', 'epoxy',
];

/** Tier 2: widely used families and grades. Listed after the top tier, in this order within each family. */
export const POLYMER_COMMON: string[] = [
  // commodity
  'pe', 'pp-h', 'pp-b', 'pp-r', 'mdpe', 'uhmwpe', 'pe-x', 'eva', 'pvc-u', 'pvc-p', 'cpvc', 'eps', 'hips', 'gpps', 'xps', 'apet', 'rpet', 'pvdc', 'pvoh',
  // engineering
  'petg', 'san', 'asa', 'pc-abs', 'pc-pbt', 'mppe', 'pa12', 'pa11', 'pa46', 'pa610', 'pa612', 'ppa', 'pom-c', 'pom-h', 'evoh', 'pvb', 'ca', 'lft', 'gmt', 'coc',
  // high performance
  'ptfe', 'peek', 'pps', 'pvdf', 'pei', 'psu', 'pesu', 'ppsu', 'lcp', 'pai', 'fep', 'pfa', 'etfe', 'cfrp',
  // thermosets
  'unsaturated-polyester', 'phenolic', 'mf', 'uf', 'vinyl-ester', 'gfrp', 'smc', 'bmc',
  // elastomers
  'epdm', 'nbr', 'sbr', 'nr', 'br', 'cr', 'iir', 'hnbr', 'fkm', 'vmq', 'lsr', 'acm', 'tpu', 'tpe', 'tpv', 'tpo', 'sbs', 'sebs', 'tpc', 'poe',
  // bio
  'pla', 'pbat', 'pha', 'pbs', 'bio-pe', 'thermoplastic-starch',
];

export type UsageTier = 1 | 2 | 3;

const RANK = new Map<string, number>([...POLYMER_TOP, ...POLYMER_COMMON].map((s, i) => [s, i]));
const TOP = new Set(POLYMER_TOP);

/** 1 = most used, 2 = common, 3 = specialist / rarely used (still on the site, listed last). */
export function usageTier(slug: string): UsageTier {
  return TOP.has(slug) ? 1 : RANK.has(slug) ? 2 : 3;
}

/** Sort key: listed polymers by their position, the rest after them (stable for equal keys). */
export function usageRank(slug: string): number {
  return RANK.get(slug) ?? Number.MAX_SAFE_INTEGER;
}

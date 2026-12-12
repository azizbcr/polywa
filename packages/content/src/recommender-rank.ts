import type { Bi, FitLevel, StructureClass } from './types';
import { POLYMER_FITS, RECOMMENDER_NEEDS, parseNeeds } from './recommender';
import { POLYMER_OVERVIEWS } from './polymers';
import { POLYMER_INDEX } from './polymer-index';

/**
 * Recommender, scored edition. Still qualitative: it never uses property numbers.
 *
 * Fit sources, in order of trust:
 *  1. curated  - POLYMER_FITS, hand-written per need (recommender.ts).
 *  2. overview - read from the polymer's own overview: a strength sentence that names the need counts as a
 *                strength, a limitation sentence as a weakness. The sentence itself is shown as the reason,
 *                so every derived fit can be checked by the reader.
 * Needs whose fit is a grade property (melt flow, food contact) never become unconditional from an overview.
 */
export interface FitReason {
  level: FitLevel;
  source: 'curated' | 'overview';
  /** The overview sentence behind the fit (also given for curated fits when one matches). */
  text?: Bi<string>;
}

const GRADE_ONLY = new Set(['high_flow', 'food_contact']);

/** Sentence-level guards: words that make a keyword hit mean something else for that need. */
const GUARD: Record<string, RegExp> = {
  heat: /\b(cold|low[- ]temperature|processing)\b/i,
  electrical: /\b(thermal|heat) insulation\b/i,
  flexibility: /\b(low[- ]temperature|cold)\b/i,
};

function overviewHits(sentences: string[], sentencesTr: string[]) {
  const out = new Map<string, Bi<string>>();
  sentences.forEach((en, i) => {
    for (const k of parseNeeds(en)) {
      if (GUARD[k]?.test(en)) continue;
      if (!out.has(k)) out.set(k, { en, tr: sentencesTr[i] ?? en });
    }
  });
  return out;
}

const reasons: Record<string, Record<string, FitReason>> = {};
for (const o of POLYMER_OVERVIEWS) {
  const strong = overviewHits(o.strengths.en, o.strengths.tr);
  const weak = overviewHits(o.limitations.en, o.limitations.tr);
  const row: Record<string, FitReason> = {};
  for (const n of RECOMMENDER_NEEDS) {
    const curated = POLYMER_FITS[o.slug]?.[n.key];
    const s = strong.get(n.key);
    const w = weak.get(n.key);
    if (curated) {
      const text = curated === 'weak' ? w : s ?? (curated === 'grades' ? w : undefined);
      row[n.key] = { level: curated, source: 'curated', ...(text ? { text } : {}) };
    } else if (s && !w) {
      row[n.key] = { level: GRADE_ONLY.has(n.key) ? 'grades' : 'strong', source: 'overview', text: s };
    } else if (w && !s) {
      row[n.key] = { level: 'weak', source: 'overview', text: w };
    }
  }
  if (Object.keys(row).length) reasons[o.slug] = row;
}
// Curated fits for polymers without an overview still count.
for (const [slug, f] of Object.entries(POLYMER_FITS)) {
  if (reasons[slug]) continue;
  reasons[slug] = Object.fromEntries(Object.entries(f).map(([k, level]) => [k, { level: level!, source: 'curated' as const }]));
}

/** Every polymer's fit and reason per need (curated + read from overviews). */
export const FIT_REASONS: Readonly<Record<string, Readonly<Record<string, FitReason>>>> = reasons;

export interface RankOptions {
  /** Needs that must hold: a known weakness on one of them excludes the polymer. */
  must?: string[];
  /** Only polymers whose overview lists this process (PROCESSES slug). */
  process?: string;
  /** Only these structure classes. */
  classes?: StructureClass[];
}

export interface RankedResult {
  slug: string;
  /** 0..100: share of the best possible qualitative fit (strong = 2, via grade = 1, unknown = 0, weakness = -1). Not a property value. */
  score: number;
  fits: Record<string, FitReason | null>;
  strong: number;
  grades: number;
  weak: number;
  unknown: number;
  /** A must-have need is a known weakness. */
  excluded: boolean;
  /** How many of the fits are hand-curated (trusted more than overview reads when scores tie). */
  curated: number;
}

const POINTS: Record<FitLevel, number> = { strong: 2, grades: 1, weak: -1 };

/**
 * Scores every polymer against the chosen needs and sorts best first. Polymers with no positive fit are left out;
 * excluded ones (weak on a must-have) are returned at the end with excluded = true so the UI can explain why.
 */
export function rankPolymers(needs: string[], opts: RankOptions = {}): RankedResult[] {
  if (needs.length === 0) return [];
  const must = new Set(opts.must ?? []);
  const processOk = (slug: string) => !opts.process || (POLYMER_OVERVIEWS.find((o) => o.slug === slug)?.processes ?? []).includes(opts.process);
  const out: RankedResult[] = [];
  for (const p of POLYMER_INDEX) {
    if (opts.classes?.length && !opts.classes.includes(p.structureClass)) continue;
    if (!processOk(p.slug)) continue;
    const f = FIT_REASONS[p.slug] ?? {};
    const fits: Record<string, FitReason | null> = {};
    let pts = 0, strong = 0, grades = 0, weak = 0, unknown = 0, curated = 0, excluded = false;
    for (const n of needs) {
      const r = f[n] ?? null;
      fits[n] = r;
      if (!r) { unknown++; continue; }
      if (r.source === 'curated') curated++;
      // Must-haves count double, so they dominate the order.
      pts += POINTS[r.level] * (must.has(n) ? 2 : 1);
      if (r.level === 'strong') strong++;
      else if (r.level === 'grades') grades++;
      else { weak++; if (must.has(n)) excluded = true; }
    }
    if (strong + grades === 0) continue;
    const best = needs.reduce((a, n) => a + 2 * (must.has(n) ? 2 : 1), 0);
    out.push({ slug: p.slug, score: Math.max(0, Math.round((100 * pts) / best)), fits, strong, grades, weak, unknown, excluded, curated });
  }
  // Ties: curated fits first, then catalogue order (common polymers come first in POLYMER_INDEX).
  const order = new Map(POLYMER_INDEX.map((p, i) => [p.slug, i]));
  return out.sort((a, b) => Number(a.excluded) - Number(b.excluded) || b.score - a.score || b.strong - a.strong || a.weak - b.weak || b.curated - a.curated || order.get(a.slug)! - order.get(b.slug)!);
}

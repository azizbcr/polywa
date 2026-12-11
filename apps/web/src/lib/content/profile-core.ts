import { representative, type RadarAxis } from '@/lib/compare/compare';
import type { EvidenceItem } from './evidence';

/** Properties that may appear on a polymer's profile radar, in drawing order. */
export const PROFILE_KEYS = [
  'tensile_modulus',
  'tensile_strength_yield',
  'flexural_strength',
  'elongation_at_break',
  'hardness_shore_d',
  'glass_transition_temperature',
  'clte',
  'water_absorption_24h',
  'density',
] as const;

/** An axis needs at least this many polymers (same unit, verified) before a position means anything. */
export const MIN_PEERS = 5;
export const MIN_PROFILE_AXES = 3;

export interface ProfileRow {
  key: string;
  name: string;
  unit: string | null;
  value: number;
  /** Grade the value comes from, or null for a generic value. */
  grade: string | null;
  /** Number of polymers (this one included) with a verified value in the same unit. */
  peers: number;
  /** Share of the other polymers with a lower value, ties counted half: 0..1. */
  position: number;
}

/** The one verified number that stands for a polymer on a property: generic first, else the first unfilled grade. */
function pickOne(items: EvidenceItem[], key: string): { item: EvidenceItem; value: number } | null {
  for (const it of items) {
    if (it.key !== key || it.status !== 'verified' || it.filled) continue;
    const v = representative(it);
    if (v !== null && Number.isFinite(v)) return { item: it, value: v };
  }
  return null;
}

/** Pure part, exported for tests: where one polymer sits among all polymers with verified values. */
export function buildProfile(slug: string, bySlug: Record<string, EvidenceItem[]>, keys: readonly string[] = PROFILE_KEYS): ProfileRow[] {
  const own = bySlug[slug];
  if (!own) return [];
  const rows: ProfileRow[] = [];
  for (const key of keys) {
    const mine = pickOne(own, key);
    if (!mine) continue;
    const peers: number[] = [];
    for (const [s, items] of Object.entries(bySlug)) {
      if (s === slug) continue;
      const p = pickOne(items, key);
      if (p && p.item.unit === mine.item.unit) peers.push(p.value);
    }
    if (peers.length + 1 < MIN_PEERS) continue;
    const below = peers.filter((v) => v < mine.value).length;
    const equal = peers.filter((v) => v === mine.value).length;
    rows.push({
      key,
      name: mine.item.name,
      unit: mine.item.unit,
      value: mine.value,
      grade: mine.item.grade,
      peers: peers.length + 1,
      position: (below + equal / 2) / peers.length,
    });
  }
  return rows;
}

/** Radar axes for one polymer: radius = position among the others, kept off the centre. */
export function profileAxes(rows: ProfileRow[]): RadarAxis[] {
  return rows.map((r) => ({ key: r.key, name: r.name, unit: r.unit, raw: [r.value], scaled: [0.12 + 0.88 * r.position] }));
}

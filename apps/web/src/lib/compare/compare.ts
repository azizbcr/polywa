/**
 * Pure comparison logic for Module 2 (material comparison). No I/O, fully unit-tested.
 *
 * Integrity rules (docs/phase0 data policy):
 *  - Never invent a value: a polymer without a value for a property gets an explicit "missing" cell.
 *  - Never rank. The comparison only lays values side by side; nothing is called "better".
 *  - A row is only plotted (radar) when every selected polymer has a VERIFIED, generic, numeric value
 *    in the same unit under the same test conditions, and the property is marked comparable.
 *    Every other row says why it is not comparable.
 */

export const MIN_SELECTION = 2;
export const MAX_SELECTION = 4;
/** A radar with fewer axes than this is not a meaningful shape; we show a table-only state instead. */
export const MIN_RADAR_AXES = 3;

/** Display order of property groups. Mechanical / thermal / chemical lead, as requested for the module. */
export const GROUP_ORDER = ['mechanical', 'thermal', 'chemical', 'physical', 'electrical', 'optical', 'weathering', 'flammability', 'processing', 'other'] as const;
export type PropertyGroup = (typeof GROUP_ORDER)[number];

export type VerificationStatus = 'unverified' | 'in_review' | 'verified' | 'disputed' | 'deprecated';

export interface PropertyDef {
  key: string;
  group: PropertyGroup;
  name: string;
  valueKind: 'numeric' | 'text' | 'rating';
  unit: string | null;
  comparable: boolean;
  sortOrder: number;
}

/** Shape matches PropertyValue from get_polymer_detail (only the fields we need). */
export interface ValueRecord {
  id: string;
  key: string;
  is_generic: boolean;
  /** Set for manufacturer-grade values. */
  grade_id?: string | null;
  value_min: number | null;
  value_max: number | null;
  value_typical: number | null;
  value_text: string | null;
  unit: string | null;
  test_temperature_c: number | null;
  test_conditions: string | null;
  specimen_conditioning: string | null;
  standard: { body: string; designation: string } | null;
  source?: { title: string; url: string | null } | null;
  verification_status: VerificationStatus;
  is_demo: boolean;
}

export type Cell = { kind: 'missing' } | { kind: 'value'; value: ValueRecord; representative: number | null };

/** Why a row is (not) comparable. Order = precedence when several apply. */
export type RowStatus =
  | 'comparable'
  | 'no_data' // no selected polymer has a value
  | 'incomplete' // some polymers have a value, others do not
  | 'condition_dependent' // property definition flags it as not comparable across sources
  | 'qualitative' // text / rating values
  | 'unit_mismatch'
  | 'conditions_differ'
  | 'unverified'; // at least one value is not verified

export interface Row {
  def: PropertyDef;
  cells: Cell[];
  status: RowStatus;
}

export interface GroupBlock {
  group: PropertyGroup;
  rows: Row[];
  withData: number;
}

const STATUS_RANK: Record<VerificationStatus, number> = { verified: 0, in_review: 1, unverified: 2, disputed: 3, deprecated: 9 };

/** Parse ?p=a,b,c into a clean, de-duplicated, length-capped slug list. */
export function parseSelection(raw: string | string[] | undefined, known?: Set<string>): string[] {
  const joined = Array.isArray(raw) ? raw.join(',') : (raw ?? '');
  const out: string[] = [];
  for (const s of joined.split(',')) {
    const slug = s.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug) || out.includes(slug)) continue;
    if (known && !known.has(slug)) continue;
    out.push(slug);
    if (out.length === MAX_SELECTION) break;
  }
  return out;
}

/** One number that stands for a value: typical, else midpoint of a closed range. Open bounds → null. */
export function representative(v: Pick<ValueRecord, 'value_min' | 'value_max' | 'value_typical'>): number | null {
  if (v.value_typical !== null) return Number(v.value_typical);
  if (v.value_min !== null && v.value_max !== null) return (Number(v.value_min) + Number(v.value_max)) / 2;
  return null;
}

/**
 * The one manufacturer grade whose datasheet values stand in for a polymer when it has no generic value.
 * We take the grade with the most (non-deprecated) values, ties broken by grade id, so a column never mixes
 * two grades. Filled or reinforced grades (e.g. PA 66 GF30) never stand in for the base polymer: pass their ids
 * in `filled`. Returns null when no eligible grade has values.
 */
export function referenceGrade(values: ValueRecord[], filled: ReadonlySet<string> = new Set()): string | null {
  const counts = new Map<string, number>();
  for (const v of values)
    if (!v.is_generic && v.grade_id && !filled.has(v.grade_id) && v.verification_status !== 'deprecated') counts.set(v.grade_id, (counts.get(v.grade_id) ?? 0) + 1);
  let best: string | null = null;
  for (const [id, n] of counts) if (best === null || n > counts.get(best)! || (n === counts.get(best)! && id < best)) best = id;
  return best;
}

/** Ids of grades that carry a filler or reinforcement (filler_summary set), which must not represent the base polymer. */
export function filledGradeIds(grades: { id: string; filler_summary?: string | null }[]): Set<string> {
  return new Set(grades.filter((g) => (g.filler_summary ?? '').trim() !== '').map((g) => g.id));
}

/**
 * Best value for a property: a generic value first (verified before in-review, deprecated never); when the polymer
 * has none, the value of its reference grade (see referenceGrade). Values of other grades are never used.
 */
export function pickValue(values: ValueRecord[], key: string, gradeId: string | null = null): ValueRecord | null {
  const live = values.filter((v) => v.key === key && v.verification_status !== 'deprecated');
  const generic = live.filter((v) => v.is_generic);
  const candidates = generic.length > 0 ? generic : gradeId ? live.filter((v) => !v.is_generic && v.grade_id === gradeId) : [];
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => STATUS_RANK[a.verification_status] - STATUS_RANK[b.verification_status])[0]!;
}

const norm = (s: string | null | undefined) => (s ?? '').trim().toLowerCase();
const conditionsKey = (v: ValueRecord) =>
  [v.standard ? `${v.standard.body} ${v.standard.designation}` : '', v.test_temperature_c ?? '', v.test_conditions, v.specimen_conditioning].map((x) => norm(String(x ?? ''))).join('|');

export function rowStatus(def: PropertyDef, cells: Cell[]): RowStatus {
  const values = cells.flatMap((c) => (c.kind === 'value' ? [c.value] : []));
  if (values.length === 0) return 'no_data';
  if (values.length < cells.length) return 'incomplete';
  if (!def.comparable) return 'condition_dependent';
  if (def.valueKind !== 'numeric') return 'qualitative';
  if (values.some((v) => v.value_text !== null && representative(v) === null)) return 'qualitative';
  if (new Set(values.map((v) => norm(v.unit))).size > 1) return 'unit_mismatch';
  if (new Set(values.map(conditionsKey)).size > 1) return 'conditions_differ';
  if (values.some((v) => v.verification_status !== 'verified')) return 'unverified';
  // Open-ended values (only ≥ or ≤) cannot be placed on an axis.
  if (values.some((v) => representative(v) === null)) return 'qualitative';
  return 'comparable';
}

export function buildComparison(defs: PropertyDef[], perPolymer: ValueRecord[][], filled: ReadonlySet<string>[] = []): GroupBlock[] {
  const grades = perPolymer.map((vals, i) => referenceGrade(vals, filled[i]));
  const rows: Row[] = [...defs]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((def) => {
      const cells: Cell[] = perPolymer.map((vals, i) => {
        const v = pickValue(vals, def.key, grades[i]);
        return v ? { kind: 'value', value: v, representative: representative(v) } : { kind: 'missing' };
      });
      return { def, cells, status: rowStatus(def, cells) };
    });
  return GROUP_ORDER.map((group) => {
    const gr = rows.filter((r) => r.def.group === group);
    return { group, rows: gr, withData: gr.filter((r) => r.status !== 'no_data').length };
  }).filter((g) => g.rows.length > 0);
}

export interface RadarAxis {
  key: string;
  name: string;
  unit: string | null;
  /** Raw representative values, one per selected polymer, in selection order. */
  raw: number[];
  /** 0..1 radius per polymer, relative to this selection only. */
  scaled: number[];
}

/**
 * Scale each axis within the current selection. All-positive axes use value / max (keeps ratios honest,
 * zero at the centre). Axes with zero or negative values (e.g. Tg below 0 °C) fall back to min–max into
 * [0.15, 1] so no polymer disappears into the centre. Identical values sit at the same radius.
 */
export function radarAxes(blocks: GroupBlock[]): RadarAxis[] {
  return blocks
    .flatMap((b) => b.rows)
    .filter((r) => r.status === 'comparable')
    .map((r) => {
      const raw = r.cells.map((c) => (c.kind === 'value' ? c.representative! : 0));
      const max = Math.max(...raw);
      const min = Math.min(...raw);
      let scaled: number[];
      if (min > 0) scaled = raw.map((v) => v / max);
      else if (max === min) scaled = raw.map(() => 0.6);
      else scaled = raw.map((v) => 0.15 + (0.85 * (v - min)) / (max - min));
      return { key: r.def.key, name: r.def.name, unit: r.cells[0]?.kind === 'value' ? r.cells[0].value.unit : r.def.unit, raw, scaled };
    });
}

/** Human-readable value without unit, e.g. "12 – 18", "≥ 40", or the text value. */
export function valueText(v: Pick<ValueRecord, 'value_min' | 'value_max' | 'value_typical' | 'value_text'>, num: (n: number) => string): string {
  if (v.value_text) return v.value_text;
  if (v.value_min !== null && v.value_max !== null) return `${num(v.value_min)} – ${num(v.value_max)}`;
  if (v.value_typical !== null) return num(v.value_typical);
  if (v.value_min !== null) return `≥ ${num(v.value_min)}`;
  if (v.value_max !== null) return `≤ ${num(v.value_max)}`;
  return '';
}

/** True when every selected polymer has the same value (same numbers or text, same unit) for this row. */
export function isSameEverywhere(row: Row): boolean {
  if (row.cells.some((c) => c.kind === 'missing')) return false;
  const keyOf = (c: Cell) => (c.kind === 'value' ? JSON.stringify([c.value.value_min, c.value.value_max, c.value.value_typical, norm(c.value.value_text ?? ''), norm(c.value.unit ?? '')]) : '');
  return new Set(row.cells.map(keyOf)).size === 1;
}

/** "Only differences" view: drops rows nobody has data for and rows where all polymers have the same value. */
export function onlyDifferences(blocks: GroupBlock[]): GroupBlock[] {
  return blocks
    .map((b) => {
      const rows = b.rows.filter((r) => r.status !== 'no_data' && !isSameEverywhere(r));
      return { ...b, rows, withData: rows.length };
    })
    .filter((b) => b.rows.length > 0);
}

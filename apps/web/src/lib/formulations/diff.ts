/**
 * Compares two versions of a formulation. Components are matched by name (case and surrounding
 * spaces ignored). Shares are compared as % of total so versions on different bases still line up.
 */
import { normalizeComposition } from '@polywa/calc';
import type { BatchSettings, FormulationContent } from './model';

export type RowChange = 'added' | 'removed' | 'changed' | 'same';

export interface DiffRow {
  label: string;
  change: RowChange;
  /** % of total in A / B (null when absent or the version's composition is invalid) */
  pctA: number | null;
  pctB: number | null;
  /** amount as entered, on each version's own basis */
  amountA: number | null;
  amountB: number | null;
  resinA: boolean | null;
  resinB: boolean | null;
}

export type FieldKey = 'name' | 'description' | 'basis' | keyof BatchSettings;

export interface FieldChange {
  field: FieldKey;
  a: string | number | null;
  b: string | number | null;
}

export interface VersionDiff {
  fields: FieldChange[];
  rows: DiffRow[];
  /** true when neither field nor component differs */
  identical: boolean;
}

const norm = (s: string) => s.trim().toLocaleLowerCase();
/** Differences below this many percentage points are treated as rounding. */
export const PCT_EPS = 1e-6;

function shares(c: FormulationContent): (number | null)[] {
  const r = normalizeComposition({ basis: c.basis, components: c.components.map((x) => ({ label: x.label, amount: x.amount, isResin: x.isResin })) });
  return r.ok ? r.value.map((x) => x.percentOfTotal) : c.components.map(() => null);
}

export function diffVersions(a: FormulationContent, b: FormulationContent): VersionDiff {
  const fields: FieldChange[] = [];
  const cmp = (field: FieldKey, x: string | number | null, y: string | number | null) => {
    if (x !== y) fields.push({ field, a: x, b: y });
  };
  cmp('name', a.name, b.name);
  cmp('description', a.description, b.description);
  cmp('basis', a.basis, b.basis);
  (['batchMass', 'unit', 'numberOfBatches', 'lossPercent', 'resolution'] as const).forEach((k) => cmp(k, a.batch[k], b.batch[k]));

  const pa = shares(a);
  const pb = shares(b);
  const rows: DiffRow[] = [];
  const usedB = new Set<number>();
  a.components.forEach((ca, i) => {
    const j = b.components.findIndex((cb, k) => !usedB.has(k) && norm(cb.label) === norm(ca.label));
    if (j < 0) {
      rows.push({ label: ca.label, change: 'removed', pctA: pa[i]!, pctB: null, amountA: ca.amount, amountB: null, resinA: ca.isResin, resinB: null });
      return;
    }
    usedB.add(j);
    const cb = b.components[j]!;
    const pctChanged = pa[i] === null || pb[j] === null ? ca.amount !== cb.amount : Math.abs(pa[i]! - pb[j]!) > PCT_EPS;
    const changed = pctChanged || ca.isResin !== cb.isResin || (a.basis === b.basis && ca.amount !== cb.amount);
    rows.push({ label: cb.label, change: changed ? 'changed' : 'same', pctA: pa[i]!, pctB: pb[j]!, amountA: ca.amount, amountB: cb.amount, resinA: ca.isResin, resinB: cb.isResin });
  });
  b.components.forEach((cb, j) => {
    if (!usedB.has(j)) rows.push({ label: cb.label, change: 'added', pctA: null, pctB: pb[j]!, amountA: null, amountB: cb.amount, resinA: null, resinB: cb.isResin });
  });
  return { fields, rows, identical: fields.length === 0 && rows.every((r) => r.change === 'same') };
}

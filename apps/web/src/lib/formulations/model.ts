/**
 * Formulation model: what a recipe is, how the editor's text inputs become numbers, and the
 * mass-balance arithmetic (delegated to @polywa/calc).
 *
 * This is bookkeeping only: component shares, phr, and masses to weigh. Nothing here predicts the
 * properties of the resulting compound.
 */
import {
  batchProduction,
  normalizeComposition,
  type BatchResult,
  type CalcResult,
  type NormalizedComponent,
  type PercentBasis,
} from '@polywa/calc';
import { parseNum } from '@/lib/calculators/forms';

export type MassUnit = 'kg' | 'g' | 'lb';
export const MASS_UNITS: MassUnit[] = ['kg', 'g', 'lb'];
const KG_PER: Record<MassUnit, number> = { kg: 1, g: 0.001, lb: 0.45359237 };

export const NAME_MAX = 120;
export const LABEL_MAX = 120;
export const NOTE_MAX = 200;

/** Stored form: numbers, as saved locally and in the database snapshot. */
export interface Component {
  label: string;
  /** on the formulation's basis: % of total, or parts per hundred resin */
  amount: number;
  isResin: boolean;
  note?: string;
}

export interface BatchSettings {
  unit: MassUnit;
  batchMass: number | null;
  numberOfBatches: number | null;
  lossPercent: number | null;
  resolution: number | null;
}

export interface FormulationContent {
  name: string;
  description: string;
  basis: PercentBasis;
  components: Component[];
  batch: BatchSettings;
}

export interface VersionEntry {
  version: number;
  savedAt: string;
  note: string;
  content: FormulationContent;
}

export interface FormulationRecord {
  id: string;
  content: FormulationContent;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
  duplicatedFrom: string | null;
  /** newest first */
  versions: VersionEntry[];
}

export interface FormulationSummary {
  id: string;
  name: string;
  basis: PercentBasis;
  componentCount: number;
  currentVersion: number;
  updatedAt: string;
}

// ------------------------------------------------------------------ editor drafts (text inputs)
export interface ComponentDraft {
  key: string;
  label: string;
  amount: string;
  isResin: boolean;
  note: string;
}

export interface Draft {
  name: string;
  description: string;
  basis: PercentBasis;
  components: ComponentDraft[];
  batch: { unit: MassUnit; batchMass: string; numberOfBatches: string; lossPercent: string; resolution: string };
}

let keySeq = 0;
export const newKey = () => `c${Date.now().toString(36)}${(keySeq++).toString(36)}`;

export const emptyComponent = (isResin = false): ComponentDraft => ({ key: newKey(), label: '', amount: '', isResin, note: '' });

export const emptyDraft = (): Draft => ({
  name: '',
  description: '',
  basis: 'percent_of_total',
  components: [emptyComponent(true), emptyComponent()],
  batch: { unit: 'kg', batchMass: '', numberOfBatches: '1', lossPercent: '0', resolution: '' },
});

/** Numbers shown back in inputs: plain, dot decimal, up to 10 significant digits. */
export const numText = (n: number | null | undefined, decimal: '.' | ',' = '.') =>
  n === null || n === undefined || !Number.isFinite(n) ? '' : String(Number(n.toPrecision(10))).replace('.', decimal);

/** `decimal` only changes how numbers are shown in inputs; parsing accepts both. */
export function contentToDraft(c: FormulationContent, decimal: '.' | ',' = '.'): Draft {
  const numText_ = (n: number | null | undefined) => numText(n, decimal);
  return {
    name: c.name,
    description: c.description,
    basis: c.basis,
    components: c.components.map((x) => ({ key: newKey(), label: x.label, amount: numText_(x.amount), isResin: x.isResin, note: x.note ?? '' })),
    batch: {
      unit: c.batch.unit,
      batchMass: numText_(c.batch.batchMass),
      numberOfBatches: numText_(c.batch.numberOfBatches),
      lossPercent: numText_(c.batch.lossPercent),
      resolution: numText_(c.batch.resolution),
    },
  };
}

const numOrNull = (s: string) => {
  const n = parseNum(s);
  return n === undefined || Number.isNaN(n) ? null : n;
};

/** Converts editor text to stored numbers. Rows that are completely empty are dropped. */
export function draftToContent(d: Draft): FormulationContent {
  return {
    name: d.name.trim(),
    description: d.description.trim(),
    basis: d.basis,
    components: d.components
      .filter((c) => c.label.trim() !== '' || c.amount.trim() !== '')
      .map((c) => ({ label: c.label.trim(), amount: parseNum(c.amount) ?? Number.NaN, isResin: c.isResin, ...(c.note.trim() ? { note: c.note.trim() } : {}) })),
    batch: {
      unit: d.batch.unit,
      batchMass: numOrNull(d.batch.batchMass),
      numberOfBatches: numOrNull(d.batch.numberOfBatches),
      lossPercent: numOrNull(d.batch.lossPercent),
      resolution: numOrNull(d.batch.resolution),
    },
  };
}

// ------------------------------------------------------------------ arithmetic
export interface Computed {
  composition: CalcResult<NormalizedComponent[]>;
  /** null when no batch mass is entered (the batch panel is optional) */
  batch: CalcResult<BatchResult> | null;
}

export function compute(c: FormulationContent): Computed {
  const components = c.components.map((x) => ({ label: x.label, amount: x.amount, isResin: x.isResin }));
  const composition = normalizeComposition({ basis: c.basis, components });
  const b = c.batch;
  const batch =
    b.batchMass === null
      ? null
      : batchProduction({
          basis: c.basis,
          components,
          batchMass: b.batchMass,
          numberOfBatches: b.numberOfBatches ?? 1,
          lossPercent: b.lossPercent ?? 0,
          ...(b.resolution !== null ? { resolution: b.resolution } : {}),
        });
  return { composition, batch };
}

export type ContentIssue = 'name_required' | 'label_required' | 'composition_invalid';

/** Why a formulation can't be saved yet (empty list = saveable). */
export function contentIssues(c: FormulationContent): ContentIssue[] {
  const out: ContentIssue[] = [];
  if (!c.name) out.push('name_required');
  if (c.components.some((x) => !x.label)) out.push('label_required');
  if (!compute(c).composition.ok) out.push('composition_invalid');
  return out;
}

/**
 * Re-expresses the same recipe on the other basis. The mixture does not change, only the numbers.
 * Fails (returns the engine errors) when the current recipe is invalid, or when switching to phr
 * without any component marked as resin.
 */
export function switchBasis(c: FormulationContent, to: PercentBasis): CalcResult<FormulationContent> {
  if (c.basis === to) return { ok: true, value: c, steps: [] };
  const norm = normalizeComposition({ basis: c.basis, components: c.components.map((x) => ({ label: x.label, amount: x.amount, isResin: x.isResin })) });
  if (!norm.ok) return norm;
  if (to === 'phr' && norm.value.every((x) => x.phr === null)) {
    return { ok: false, errors: [{ field: 'components', code: 'base_resin_required' }] };
  }
  const amounts = norm.value.map((n) => roundTo(to === 'phr' ? n.phr! : n.percentOfTotal, CONVERT_DECIMALS));
  // Rounding must not break the 100 constraint: the largest member of the constrained group
  // (all components for % of total, resin components for phr) absorbs the residual.
  const group = c.components.map((x, i) => (to === 'phr' ? (x.isResin ? i : -1) : i)).filter((i) => i >= 0);
  const largest = group.reduce((m, i) => (amounts[i]! > amounts[m]! ? i : m), group[0]!);
  const residual = 100 - group.reduce((s, i) => s + amounts[i]!, 0);
  amounts[largest] = roundTo(amounts[largest]! + residual, CONVERT_DECIMALS);
  const components = c.components.map((x, i) => ({ ...x, amount: amounts[i]! }));
  return { ok: true, value: { ...c, basis: to, components }, steps: norm.steps };
}

/** Decimals kept when converting between bases (0.0001 % or phr is far below any weighing resolution). */
export const CONVERT_DECIMALS = 4;
const roundTo = (n: number, d: number) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d;

export const toKg = (mass: number, unit: MassUnit) => mass * KG_PER[unit];

/** Payload for the save_formulation RPC (migration 0009). */
export function toSavePayload(c: FormulationContent, opts: { id?: string; note?: string; duplicatedFrom?: string } = {}) {
  const norm = normalizeComposition({ basis: c.basis, components: c.components.map((x) => ({ label: x.label, amount: x.amount, isResin: x.isResin })) });
  if (!norm.ok) throw new Error('composition_invalid');
  return {
    ...(opts.id ? { id: opts.id } : {}),
    name: c.name,
    description: c.description || null,
    basis: c.basis,
    batch_size_kg: c.batch.batchMass !== null && c.batch.batchMass > 0 ? toKg(c.batch.batchMass, c.batch.unit) : null,
    batch_settings: { ...c.batch },
    ...(opts.duplicatedFrom ? { duplicated_from: opts.duplicatedFrom } : {}),
    note: opts.note || null,
    components: c.components.map((x, i) => ({
      label: x.label,
      amount: x.amount,
      is_resin: x.isResin,
      percent_of_total: norm.value[i]!.percentOfTotal,
      ...(x.note ? { note: x.note } : {}),
    })),
  };
}

interface SnapshotLike {
  name?: string;
  description?: string | null;
  basis?: string;
  batch_size_kg?: number | string | null;
  batch_settings?: Partial<BatchSettings> | null;
  components?: { label: string; amount?: number | string | null; percent_of_total: number | string; is_resin?: boolean; note?: string | null }[];
}

const isUnit = (u: unknown): u is MassUnit => u === 'kg' || u === 'g' || u === 'lb';
const nn = (v: unknown) => (v === null || v === undefined || v === '' ? null : Number(v));

/** Reads a database snapshot (or a current row in the same shape). Tolerates rows saved before migration 0009. */
export function fromSnapshot(s: SnapshotLike): FormulationContent {
  const basis: PercentBasis = s.basis === 'phr' ? 'phr' : 'percent_of_total';
  const bs = s.batch_settings ?? {};
  const legacyKg = nn(s.batch_size_kg);
  return {
    name: s.name ?? '',
    description: s.description ?? '',
    basis,
    components: (s.components ?? []).map((c) => ({
      label: c.label,
      amount: nn(c.amount) ?? Number(c.percent_of_total),
      isResin: !!c.is_resin,
      ...(c.note ? { note: c.note } : {}),
    })),
    batch: {
      unit: isUnit(bs.unit) ? bs.unit : 'kg',
      batchMass: bs.batchMass !== undefined ? nn(bs.batchMass) : legacyKg,
      numberOfBatches: nn(bs.numberOfBatches),
      lossPercent: nn(bs.lossPercent),
      resolution: nn(bs.resolution),
    },
  };
}

export function sameContent(a: FormulationContent, b: FormulationContent) {
  return JSON.stringify(a) === JSON.stringify(b);
}

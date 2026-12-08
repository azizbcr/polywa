/**
 * Mixture bookkeeping: composition normalization (% of total ⇄ phr), theoretical density,
 * formulation masses, filler loading, batch production.
 *
 * These are mass-balance calculations. They do NOT predict mechanical/thermal performance
 * of a compound, which depends on grade, dispersion, interfacial adhesion and processing.
 */
import { type CalcResult, type CalcStep, type PercentBasis, SUM_TOLERANCE, Validator, fail, fmt } from './core';

export interface ComponentInput {
  label: string;
  /** Interpreted according to the composition basis: % of total, or parts per hundred resin. */
  amount: number;
  /** Marks polymer (resin) components. Required for phr. Several resins = resin blend (sum = 100 parts). */
  isResin?: boolean;
}

export interface CompositionInput {
  basis: PercentBasis;
  components: ComponentInput[];
}

export interface NormalizedComponent {
  label: string;
  isResin: boolean;
  /** share of the total mixture, 0–100 */
  percentOfTotal: number;
  /** parts per hundred parts of resin; null when no resin is flagged */
  phr: number | null;
}

export function normalizeComposition(input: CompositionInput): CalcResult<NormalizedComponent[]> {
  const v = new Validator();
  const comps = input.components ?? [];
  if (comps.length === 0) {
    v.push('components', 'no_components');
    return fail(v);
  }
  comps.forEach((c, i) => {
    if (input.basis === 'percent_of_total') v.percent(`components[${i}].amount`, c.amount);
    else v.positive(`components[${i}].amount`, c.amount);
  });
  if (!v.ok) return fail(v);

  const steps: CalcStep[] = [];
  const resinIdx = comps.map((c, i) => (c.isResin ? i : -1)).filter((i) => i >= 0);

  if (input.basis === 'percent_of_total') {
    const sum = comps.reduce((s, c) => s + c.amount, 0);
    steps.push({ label: 'calc.mix.step.sum_percent', expression: comps.map((c) => fmt(c.amount)).join(' + '), value: sum, unit: '%' });
    if (Math.abs(sum - 100) > SUM_TOLERANCE) {
      v.push('components', 'sum_not_100');
      return fail(v);
    }
    const resinPct = resinIdx.reduce((s, i) => s + comps[i]!.amount, 0);
    if (resinIdx.length > 0) {
      steps.push({ label: 'calc.mix.step.resin_share', expression: resinIdx.map((i) => fmt(comps[i]!.amount)).join(' + '), value: resinPct, unit: '%' });
    }
    const out = comps.map((c) => ({
      label: c.label,
      isResin: !!c.isResin,
      percentOfTotal: c.amount,
      phr: resinIdx.length > 0 ? (c.amount / resinPct) * 100 : null,
    }));
    return { ok: true, value: out, steps };
  }

  // phr basis
  if (resinIdx.length === 0) {
    v.push('components', 'base_resin_required');
    return fail(v);
  }
  const resinParts = resinIdx.reduce((s, i) => s + comps[i]!.amount, 0);
  if (Math.abs(resinParts - 100) > SUM_TOLERANCE) {
    // by definition resin parts total 100 in phr notation
    v.push('components', 'sum_not_100');
    return fail(v);
  }
  const totalParts = comps.reduce((s, c) => s + c.amount, 0);
  steps.push({ label: 'calc.mix.step.total_parts', expression: comps.map((c) => fmt(c.amount)).join(' + '), value: totalParts, unit: 'parts' });
  const out = comps.map((c) => ({
    label: c.label,
    isResin: !!c.isResin,
    percentOfTotal: (c.amount / totalParts) * 100,
    phr: c.amount,
  }));
  out.forEach((c) =>
    steps.push({ label: 'calc.mix.step.phr_to_percent', expression: `${fmt(c.phr)} / ${fmt(totalParts)} × 100`, value: c.percentOfTotal, unit: '%' }),
  );
  return { ok: true, value: out, steps };
}

// ------------------------------------------------------------------ theoretical density
export interface DensityComponent {
  label: string;
  /** mass share of total mixture, % */
  percentOfTotal: number;
  /** g/cm³ */
  density: number;
}

export interface DensityResult {
  /** g/cm³ — theoretical (void-free, ideal volume additivity) */
  density: number;
  volumePercent: { label: string; value: number }[];
}

/** Inverse rule of mixtures by mass fraction: 1/ρ = Σ wᵢ/ρᵢ. Assumes no voids and additive volumes. */
export function mixtureDensity(input: { components: DensityComponent[] }): CalcResult<DensityResult> {
  const v = new Validator();
  const components = input?.components;
  if (!components?.length) {
    v.push('components', 'no_components');
    return fail(v);
  }
  components.forEach((c, i) => {
    v.percent(`components[${i}].percentOfTotal`, c.percentOfTotal);
    v.positive(`components[${i}].density`, c.density);
  });
  if (!v.ok) return fail(v);
  const sum = components.reduce((s, c) => s + c.percentOfTotal, 0);
  if (Math.abs(sum - 100) > SUM_TOLERANCE) {
    v.push('components', 'sum_not_100');
    return fail(v);
  }
  const specVols = components.map((c) => c.percentOfTotal / 100 / c.density);
  const totalSpecVol = specVols.reduce((s, x) => s + x, 0);
  const density = 1 / totalSpecVol;
  const steps: CalcStep[] = [
    {
      label: 'calc.density.step.specific_volume_sum',
      expression: components.map((c) => `${fmt(c.percentOfTotal / 100)}/${fmt(c.density)}`).join(' + '),
      value: totalSpecVol,
      unit: 'cm³/g',
    },
    { label: 'calc.density.step.invert', expression: `1 / ${fmt(totalSpecVol)}`, value: density, unit: 'g/cm³' },
  ];
  return {
    ok: true,
    value: {
      density,
      volumePercent: components.map((c, i) => ({ label: c.label, value: (specVols[i]! / totalSpecVol) * 100 })),
    },
    steps,
  };
}

// ------------------------------------------------------------------ formulation masses
export interface FormulationInput extends CompositionInput {
  /** total mixture mass, any mass unit; outputs use the same unit */
  batchMass: number;
}

export interface FormulationLine extends NormalizedComponent {
  mass: number;
}

export function formulation(input: FormulationInput): CalcResult<FormulationLine[]> {
  const v = new Validator();
  v.positive('batchMass', input.batchMass);
  if (!v.ok) return fail(v);
  const norm = normalizeComposition(input);
  if (!norm.ok) return norm;
  const lines = norm.value.map((c) => ({ ...c, mass: (input.batchMass * c.percentOfTotal) / 100 }));
  const steps = [
    ...norm.steps,
    ...lines.map((l) => ({
      label: 'calc.formulation.step.component_mass',
      expression: `${fmt(input.batchMass)} × ${fmt(l.percentOfTotal)} / 100`,
      value: l.mass,
    })),
  ];
  return { ok: true, value: lines, steps };
}

// ------------------------------------------------------------------ filler loading (GF, talc, CaCO3, generic)
export type FillerKind = 'generic' | 'glass_fiber' | 'carbon_fiber' | 'talc' | 'calcium_carbonate';

export interface FillerFromMassesInput {
  resinMass: number;
  fillerMass: number;
  /** optional, g/cm³ — enables volume fraction and theoretical density */
  resinDensity?: number;
  fillerDensity?: number;
}

export interface FillerAnalysis {
  percentOfTotal: number;
  phr: number;
  volumePercent: number | null;
  theoreticalDensity: number | null;
}

export function fillerFromMasses(input: FillerFromMassesInput): CalcResult<FillerAnalysis> {
  const v = new Validator();
  v.positive('resinMass', input.resinMass);
  v.nonNegative('fillerMass', input.fillerMass);
  const hasDensities = input.resinDensity !== undefined || input.fillerDensity !== undefined;
  if (hasDensities) {
    v.positive('resinDensity', input.resinDensity);
    v.positive('fillerDensity', input.fillerDensity);
  }
  if (!v.ok) return fail(v);
  const total = input.resinMass + input.fillerMass;
  const pct = (input.fillerMass / total) * 100;
  const phr = (input.fillerMass / input.resinMass) * 100;
  const steps: CalcStep[] = [
    { label: 'calc.filler.step.total_mass', expression: `${fmt(input.resinMass)} + ${fmt(input.fillerMass)}`, value: total },
    { label: 'calc.filler.step.percent_of_total', expression: `${fmt(input.fillerMass)} / ${fmt(total)} × 100`, value: pct, unit: '%' },
    { label: 'calc.filler.step.phr', expression: `${fmt(input.fillerMass)} / ${fmt(input.resinMass)} × 100`, value: phr, unit: 'phr' },
  ];
  let volumePercent: number | null = null;
  let theoreticalDensity: number | null = null;
  if (hasDensities) {
    const vr = input.resinMass / input.resinDensity!;
    const vf = input.fillerMass / input.fillerDensity!;
    volumePercent = (vf / (vr + vf)) * 100;
    theoreticalDensity = total / (vr + vf);
    steps.push(
      { label: 'calc.filler.step.volume_percent', expression: `(${fmt(input.fillerMass)}/${fmt(input.fillerDensity!)}) / (${fmt(input.resinMass)}/${fmt(input.resinDensity!)} + ${fmt(input.fillerMass)}/${fmt(input.fillerDensity!)}) × 100`, value: volumePercent, unit: 'vol %' },
      { label: 'calc.filler.step.theoretical_density', expression: `${fmt(total)} / (${fmt(vr)} + ${fmt(vf)})`, value: theoreticalDensity, unit: 'g/cm³' },
    );
  }
  return { ok: true, value: { percentOfTotal: pct, phr, volumePercent, theoreticalDensity }, steps };
}

export interface FillerTargetInput {
  target: number;
  basis: PercentBasis;
  /** Provide exactly one: the total batch mass or the resin mass you have. */
  known: { kind: 'total'; mass: number } | { kind: 'resin'; mass: number };
}

export interface FillerTargetResult {
  resinMass: number;
  fillerMass: number;
  totalMass: number;
  percentOfTotal: number;
  phr: number;
}

export function fillerForTarget(input: FillerTargetInput): CalcResult<FillerTargetResult> {
  const v = new Validator();
  if (input.basis === 'percent_of_total') v.percent('target', input.target, { allow100: false });
  else v.positive('target', input.target);
  v.positive('known.mass', input.known?.mass);
  if (!v.ok) return fail(v);

  const t = input.target;
  const pct = input.basis === 'percent_of_total' ? t : (t / (100 + t)) * 100;
  const phr = input.basis === 'phr' ? t : (t / (100 - t)) * 100;
  let resin: number;
  let filler: number;
  const steps: CalcStep[] = [];
  if (input.basis === 'phr') steps.push({ label: 'calc.filler.step.phr_to_percent', expression: `${fmt(t)} / (100 + ${fmt(t)}) × 100`, value: pct, unit: '%' });
  else steps.push({ label: 'calc.filler.step.percent_to_phr', expression: `${fmt(t)} / (100 − ${fmt(t)}) × 100`, value: phr, unit: 'phr' });

  if (input.known.kind === 'total') {
    filler = (input.known.mass * pct) / 100;
    resin = input.known.mass - filler;
    steps.push({ label: 'calc.filler.step.filler_from_total', expression: `${fmt(input.known.mass)} × ${fmt(pct)} / 100`, value: filler });
  } else {
    resin = input.known.mass;
    filler = (resin * phr) / 100;
    steps.push({ label: 'calc.filler.step.filler_from_resin', expression: `${fmt(resin)} × ${fmt(phr)} / 100`, value: filler });
  }
  return { ok: true, value: { resinMass: resin, fillerMass: filler, totalMass: resin + filler, percentOfTotal: pct, phr }, steps };
}

// ------------------------------------------------------------------ batch production
export interface BatchInput extends CompositionInput {
  /** desired good output per batch (mass unit of your choice) */
  batchMass: number;
  numberOfBatches: number;
  /** expected process loss as % of material charged (start-up scrap, purge). 0 if none. */
  lossPercent?: number;
  /** weighing resolution, e.g. 0.01 for 10 g on a kg scale. Omit for no rounding. */
  resolution?: number;
}

export interface BatchLine {
  label: string;
  percentOfTotal: number;
  perBatch: number;
  total: number;
}

export interface BatchResult {
  chargePerBatch: number;
  totalCharge: number;
  lines: BatchLine[];
}

export function batchProduction(input: BatchInput): CalcResult<BatchResult> {
  const v = new Validator();
  v.positive('batchMass', input.batchMass);
  if (v.number('numberOfBatches', input.numberOfBatches) && (!Number.isInteger(input.numberOfBatches) || input.numberOfBatches < 1)) {
    v.push('numberOfBatches', 'must_be_positive');
  }
  const loss = input.lossPercent ?? 0;
  v.percent('lossPercent', loss, { allowZero: true, allow100: false });
  if (input.resolution !== undefined) v.positive('resolution', input.resolution);
  if (!v.ok) return fail(v);
  const norm = normalizeComposition(input);
  if (!norm.ok) return norm;

  const charge = input.batchMass / (1 - loss / 100);
  const steps: CalcStep[] = [
    ...norm.steps,
    { label: 'calc.batch.step.charge_with_loss', expression: `${fmt(input.batchMass)} / (1 − ${fmt(loss)}/100)`, value: charge },
  ];
  const q = (x: number) => (input.resolution ? Math.round(x / input.resolution) * input.resolution : x);
  const lines = norm.value.map((c) => {
    const perBatch = q((charge * c.percentOfTotal) / 100);
    return { label: c.label, percentOfTotal: c.percentOfTotal, perBatch, total: perBatch * input.numberOfBatches };
  });
  const chargePerBatch = lines.reduce((s, l) => s + l.perBatch, 0);
  if (input.resolution) {
    steps.push({ label: 'calc.batch.step.rounded_charge', expression: lines.map((l) => fmt(l.perBatch)).join(' + '), value: chargePerBatch });
  }
  return { ok: true, value: { chargePerBatch, totalCharge: chargePerBatch * input.numberOfBatches, lines }, steps };
}

/** Percentage, mass/volume, masterbatch & colour dosing, moisture, shrinkage, MFR/MVR utilities. */
import { type CalcResult, type CalcStep, type PercentBasis, Validator, fail, fmt } from './core';

// ------------------------------------------------------------------ percentage
export type PercentageInput =
  | { mode: 'part_of_whole'; part: number; whole: number }
  | { mode: 'percent_of_value'; percent: number; value: number }
  | { mode: 'change'; from: number; to: number };

export function percentage(input: PercentageInput): CalcResult<number> {
  const v = new Validator();
  switch (input.mode) {
    case 'part_of_whole': {
      v.number('part', input.part);
      v.positive('whole', input.whole);
      if (!v.ok) return fail(v);
      const r = (input.part / input.whole) * 100;
      return { ok: true, value: r, steps: [{ label: 'calc.percentage.step.part_of_whole', expression: `${fmt(input.part)} / ${fmt(input.whole)} × 100`, value: r, unit: '%' }] };
    }
    case 'percent_of_value': {
      v.number('percent', input.percent);
      v.number('value', input.value);
      if (!v.ok) return fail(v);
      const r = (input.percent / 100) * input.value;
      return { ok: true, value: r, steps: [{ label: 'calc.percentage.step.percent_of_value', expression: `${fmt(input.percent)} / 100 × ${fmt(input.value)}`, value: r }] };
    }
    case 'change': {
      v.number('from', input.from);
      v.number('to', input.to);
      if (v.ok && input.from === 0) v.push('from', 'must_be_positive');
      if (!v.ok) return fail(v);
      const r = ((input.to - input.from) / Math.abs(input.from)) * 100;
      return { ok: true, value: r, steps: [{ label: 'calc.percentage.step.change', expression: `(${fmt(input.to)} − ${fmt(input.from)}) / |${fmt(input.from)}| × 100`, value: r, unit: '%' }] };
    }
  }
}

// ------------------------------------------------------------------ mass / volume / density
/** Canonical units: mass g, volume cm³, density g/cm³ (UI converts other units). Provide exactly two. */
export interface MassVolumeInput {
  mass?: number;
  volume?: number;
  density?: number;
}
export interface MassVolumeResult {
  mass: number;
  volume: number;
  density: number;
  solvedFor: 'mass' | 'volume' | 'density';
}

export function massVolume(input: MassVolumeInput): CalcResult<MassVolumeResult> {
  const v = new Validator();
  const given = (['mass', 'volume', 'density'] as const).filter((k) => input[k] !== undefined && input[k] !== null);
  if (given.length !== 2) {
    (['mass', 'volume', 'density'] as const).filter((k) => !given.includes(k)).forEach((k) => v.push(k, 'required'));
    if (given.length === 3) v.push('density', 'unit_mismatch');
    return fail(v);
  }
  given.forEach((k) => v.positive(k, input[k]));
  if (!v.ok) return fail(v);
  let { mass, volume, density } = input as Required<MassVolumeInput>;
  let solvedFor: MassVolumeResult['solvedFor'];
  let step: CalcStep;
  if (!given.includes('mass')) {
    mass = density * volume;
    solvedFor = 'mass';
    step = { label: 'calc.massvolume.step.mass', expression: `${fmt(density)} × ${fmt(volume)}`, value: mass, unit: 'g' };
  } else if (!given.includes('volume')) {
    volume = mass / density;
    solvedFor = 'volume';
    step = { label: 'calc.massvolume.step.volume', expression: `${fmt(mass)} / ${fmt(density)}`, value: volume, unit: 'cm³' };
  } else {
    density = mass / volume;
    solvedFor = 'density';
    step = { label: 'calc.massvolume.step.density', expression: `${fmt(mass)} / ${fmt(volume)}`, value: density, unit: 'g/cm³' };
  }
  return { ok: true, value: { mass, volume, density, solvedFor }, steps: [step] };
}

// ------------------------------------------------------------------ masterbatch
export interface MasterbatchInput {
  /** desired active (pigment/additive) content in the final product, % of total */
  targetActivePercent: number;
  /** active content of the masterbatch, % of masterbatch mass */
  masterbatchActivePercent: number;
  /** optional total batch mass (final mixture), any unit */
  batchMass?: number;
}
export interface DosageResult {
  /** masterbatch share of the final mixture, % of total */
  dosagePercentOfTotal: number;
  /** masterbatch per 100 parts of natural resin (phr-like) */
  dosagePerHundredResin: number;
  /** let-down ratio natural : masterbatch, i.e. "X : 1" */
  letDownRatio: number;
  masterbatchMass: number | null;
  naturalResinMass: number | null;
}

function dosageOutputs(d: number, batchMass: number | undefined, steps: CalcStep[]): DosageResult {
  const perHundred = (d / (100 - d)) * 100;
  const ldr = (100 - d) / d;
  steps.push(
    { label: 'calc.mb.step.per_hundred_resin', expression: `${fmt(d)} / (100 − ${fmt(d)}) × 100`, value: perHundred, unit: 'phr' },
    { label: 'calc.mb.step.let_down_ratio', expression: `(100 − ${fmt(d)}) / ${fmt(d)}`, value: ldr },
  );
  let mb: number | null = null;
  let nat: number | null = null;
  if (batchMass !== undefined) {
    mb = (batchMass * d) / 100;
    nat = batchMass - mb;
    steps.push({ label: 'calc.mb.step.mb_mass', expression: `${fmt(batchMass)} × ${fmt(d)} / 100`, value: mb });
  }
  return { dosagePercentOfTotal: d, dosagePerHundredResin: perHundred, letDownRatio: ldr, masterbatchMass: mb, naturalResinMass: nat };
}

export function masterbatch(input: MasterbatchInput): CalcResult<DosageResult> {
  const v = new Validator();
  v.percent('targetActivePercent', input.targetActivePercent, { allow100: false });
  v.percent('masterbatchActivePercent', input.masterbatchActivePercent);
  if (input.batchMass !== undefined) v.positive('batchMass', input.batchMass);
  if (!v.ok) return fail(v);
  if (input.targetActivePercent >= input.masterbatchActivePercent) {
    // would require ≥ 100 % masterbatch
    v.push('targetActivePercent', 'percent_out_of_range');
    return fail(v);
  }
  const d = (input.targetActivePercent / input.masterbatchActivePercent) * 100;
  const steps: CalcStep[] = [
    { label: 'calc.mb.step.dosage', expression: `${fmt(input.targetActivePercent)} / ${fmt(input.masterbatchActivePercent)} × 100`, value: d, unit: '%' },
  ];
  return { ok: true, value: dosageOutputs(d, input.batchMass, steps), steps };
}

/** Colour / additive dosing when the dosage is known. The basis removes the classic
 *  "2 % colour" ambiguity: 2 % of total ≠ 2 parts per 100 parts natural resin (= 1.96 % of total). */
export interface ColorDosageInput {
  dosage: number;
  basis: PercentBasis;
  batchMass?: number;
}

export function colorDosage(input: ColorDosageInput): CalcResult<DosageResult> {
  const v = new Validator();
  if (input.basis === 'percent_of_total') v.percent('dosage', input.dosage, { allow100: false });
  else v.positive('dosage', input.dosage);
  if (input.batchMass !== undefined) v.positive('batchMass', input.batchMass);
  if (!v.ok) return fail(v);
  const steps: CalcStep[] = [];
  let d = input.dosage;
  if (input.basis === 'phr') {
    d = (input.dosage / (100 + input.dosage)) * 100;
    steps.push({ label: 'calc.mb.step.phr_to_percent', expression: `${fmt(input.dosage)} / (100 + ${fmt(input.dosage)}) × 100`, value: d, unit: '%' });
  }
  return { ok: true, value: dosageOutputs(d, input.batchMass, steps), steps };
}

// ------------------------------------------------------------------ moisture
export interface MoistureInput {
  wetMass: number;
  dryMass: number;
}
export interface MoistureResult {
  wetBasisPercent: number;
  dryBasisPercent: number;
  /** wet basis, mass ppm */
  ppm: number;
  waterMass: number;
}

export function moisture(input: MoistureInput): CalcResult<MoistureResult> {
  const v = new Validator();
  v.positive('wetMass', input.wetMass);
  v.positive('dryMass', input.dryMass);
  if (!v.ok) return fail(v);
  if (input.dryMass > input.wetMass) {
    v.push('dryMass', 'dry_exceeds_wet');
    return fail(v);
  }
  const water = input.wetMass - input.dryMass;
  const wb = (water / input.wetMass) * 100;
  const db = (water / input.dryMass) * 100;
  return {
    ok: true,
    value: { wetBasisPercent: wb, dryBasisPercent: db, ppm: wb * 1e4, waterMass: water },
    steps: [
      { label: 'calc.moisture.step.water', expression: `${fmt(input.wetMass)} − ${fmt(input.dryMass)}`, value: water },
      { label: 'calc.moisture.step.wet_basis', expression: `${fmt(water)} / ${fmt(input.wetMass)} × 100`, value: wb, unit: '%' },
      { label: 'calc.moisture.step.dry_basis', expression: `${fmt(water)} / ${fmt(input.dryMass)} × 100`, value: db, unit: '%' },
    ],
  };
}

export interface DryingInput {
  /** current material mass (wet) */
  mass: number;
  /** initial and target moisture, wet basis % */
  initialPercent: number;
  targetPercent: number;
}

/** Water to remove: W = M × (m₀ − m₁) / (100 − m₁), wet basis. */
export function waterToRemove(input: DryingInput): CalcResult<{ water: number; finalMass: number }> {
  const v = new Validator();
  v.positive('mass', input.mass);
  v.percent('initialPercent', input.initialPercent, { allowZero: true, allow100: false });
  v.percent('targetPercent', input.targetPercent, { allowZero: true, allow100: false });
  if (!v.ok) return fail(v);
  if (input.targetPercent > input.initialPercent) {
    v.push('targetPercent', 'percent_out_of_range');
    return fail(v);
  }
  const w = (input.mass * (input.initialPercent - input.targetPercent)) / (100 - input.targetPercent);
  return {
    ok: true,
    value: { water: w, finalMass: input.mass - w },
    steps: [{ label: 'calc.moisture.step.water_to_remove', expression: `${fmt(input.mass)} × (${fmt(input.initialPercent)} − ${fmt(input.targetPercent)}) / (100 − ${fmt(input.targetPercent)})`, value: w }],
  };
}

// ------------------------------------------------------------------ shrinkage
/** Linear shrinkage relative to the mould cavity dimension. */
export type ShrinkageInput =
  | { mode: 'measure'; moldDimension: number; partDimension: number }
  | { mode: 'mold_size'; partDimension: number; shrinkagePercent: number };

export function shrinkage(input: ShrinkageInput): CalcResult<{ shrinkagePercent: number; moldDimension: number; partDimension: number }> {
  const v = new Validator();
  if (input.mode === 'measure') {
    v.positive('moldDimension', input.moldDimension);
    v.positive('partDimension', input.partDimension);
    if (!v.ok) return fail(v);
    if (input.partDimension > input.moldDimension) {
      // Negative shrinkage (expansion) is physically possible but almost always an input error; flag it.
      v.push('partDimension', 'mold_smaller_than_part');
      return fail(v);
    }
    const s = ((input.moldDimension - input.partDimension) / input.moldDimension) * 100;
    return {
      ok: true,
      value: { shrinkagePercent: s, moldDimension: input.moldDimension, partDimension: input.partDimension },
      steps: [{ label: 'calc.shrinkage.step.percent', expression: `(${fmt(input.moldDimension)} − ${fmt(input.partDimension)}) / ${fmt(input.moldDimension)} × 100`, value: s, unit: '%' }],
    };
  }
  v.positive('partDimension', input.partDimension);
  v.percent('shrinkagePercent', input.shrinkagePercent, { allowZero: true, allow100: false });
  if (!v.ok) return fail(v);
  const m = input.partDimension / (1 - input.shrinkagePercent / 100);
  return {
    ok: true,
    value: { shrinkagePercent: input.shrinkagePercent, moldDimension: m, partDimension: input.partDimension },
    steps: [{ label: 'calc.shrinkage.step.mold', expression: `${fmt(input.partDimension)} / (1 − ${fmt(input.shrinkagePercent)}/100)`, value: m }],
  };
}

// ------------------------------------------------------------------ MFR / MVR
export type MfrInput =
  | { mode: 'mvr_to_mfr'; mvr: number; meltDensity: number }
  | { mode: 'mfr_to_mvr'; mfr: number; meltDensity: number }
  | { mode: 'from_cuts'; cutMasses: number[]; cutIntervalSeconds: number };

/**
 * MFR [g/10 min] = MVR [cm³/10 min] × melt density at test temperature [g/cm³].
 * Cut-off method: MFR = 600 × mean cut mass [g] / cut interval [s].
 * Test temperature and load must always be reported with the result.
 */
export function mfr(input: MfrInput): CalcResult<{ mfr: number; mvr: number | null }> {
  const v = new Validator();
  if (input.mode === 'from_cuts') {
    if (!input.cutMasses?.length) v.push('cutMasses', 'required');
    input.cutMasses?.forEach((m, i) => v.positive(`cutMasses[${i}]`, m));
    v.positive('cutIntervalSeconds', input.cutIntervalSeconds);
    if (!v.ok) return fail(v);
    const mean = input.cutMasses.reduce((s, x) => s + x, 0) / input.cutMasses.length;
    const r = (600 * mean) / input.cutIntervalSeconds;
    return {
      ok: true,
      value: { mfr: r, mvr: null },
      steps: [
        { label: 'calc.mfr.step.mean_cut', expression: `(${input.cutMasses.map(fmt).join(' + ')}) / ${input.cutMasses.length}`, value: mean, unit: 'g' },
        { label: 'calc.mfr.step.mfr_from_cuts', expression: `600 × ${fmt(mean)} / ${fmt(input.cutIntervalSeconds)}`, value: r, unit: 'g/10 min' },
      ],
    };
  }
  v.positive('meltDensity', input.meltDensity);
  if (input.mode === 'mvr_to_mfr') {
    v.positive('mvr', input.mvr);
    if (!v.ok) return fail(v);
    const r = input.mvr * input.meltDensity;
    return { ok: true, value: { mfr: r, mvr: input.mvr }, steps: [{ label: 'calc.mfr.step.mvr_to_mfr', expression: `${fmt(input.mvr)} × ${fmt(input.meltDensity)}`, value: r, unit: 'g/10 min' }] };
  }
  v.positive('mfr', input.mfr);
  if (!v.ok) return fail(v);
  const r = input.mfr / input.meltDensity;
  return { ok: true, value: { mfr: input.mfr, mvr: r }, steps: [{ label: 'calc.mfr.step.mfr_to_mvr', expression: `${fmt(input.mfr)} / ${fmt(input.meltDensity)}`, value: r, unit: 'cm³/10 min' }] };
}

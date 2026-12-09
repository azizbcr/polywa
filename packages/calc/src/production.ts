/** Production planning: scrap rate and injection-moulding part / shot weight. Mass in g, volume in cm³. */
import { type CalcResult, type CalcStep, Validator, fail, fmt } from './core';

// ------------------------------------------------------------------ scrap rate
/**
 * measure: scrap share of everything produced (good + scrap), by count or by mass.
 * required_input: how much must be produced (or fed) to end up with a target good amount at a given scrap rate.
 */
export type ScrapRateInput =
  | { mode: 'measure'; good: number; scrap: number }
  | { mode: 'required_input'; goodTarget: number; scrapPercent: number };

export interface ScrapRateResult {
  scrapPercent: number;
  yieldPercent: number;
  total: number;
  good: number;
  scrap: number;
}

export function scrapRate(input: ScrapRateInput): CalcResult<ScrapRateResult> {
  const v = new Validator();
  if (input.mode === 'measure') {
    v.nonNegative('good', input.good);
    v.nonNegative('scrap', input.scrap);
    if (!v.ok) return fail(v);
    const total = input.good + input.scrap;
    if (total <= 0) {
      v.push('good', 'must_be_positive');
      return fail(v);
    }
    const s = (input.scrap / total) * 100;
    return {
      ok: true,
      value: { scrapPercent: s, yieldPercent: 100 - s, total, good: input.good, scrap: input.scrap },
      steps: [
        { label: 'calc.scrap.step.total', expression: `${fmt(input.good)} + ${fmt(input.scrap)}`, value: total },
        { label: 'calc.scrap.step.percent', expression: `${fmt(input.scrap)} / ${fmt(total)} × 100`, value: s, unit: '%' },
      ],
    };
  }
  v.positive('goodTarget', input.goodTarget);
  v.percent('scrapPercent', input.scrapPercent, { allowZero: true, allow100: false });
  if (!v.ok) return fail(v);
  const total = input.goodTarget / (1 - input.scrapPercent / 100);
  const scrap = total - input.goodTarget;
  return {
    ok: true,
    value: { scrapPercent: input.scrapPercent, yieldPercent: 100 - input.scrapPercent, total, good: input.goodTarget, scrap },
    steps: [
      { label: 'calc.scrap.step.required', expression: `${fmt(input.goodTarget)} / (1 − ${fmt(input.scrapPercent)}/100)`, value: total },
      { label: 'calc.scrap.step.scrap_amount', expression: `${fmt(total)} − ${fmt(input.goodTarget)}`, value: scrap },
    ],
  };
}

// ------------------------------------------------------------------ part / shot weight
/**
 * Injection moulding: shot mass = part mass × cavities + runner (sprue/runner/cold slug) mass.
 * Part mass is given directly, or as part volume × density. Optional order quantity gives the
 * number of shots (rounded up) and the material needed, before scrap.
 */
export type PartWeightInput = {
  cavities: number;
  runnerMass?: number;
  quantity?: number;
} & ({ mode: 'from_mass'; partMass: number } | { mode: 'from_volume'; partVolume: number; density: number });

export interface PartWeightResult {
  partMass: number;
  shotMass: number;
  runnerPercent: number;
  shots: number | null;
  materialMass: number | null;
}

export function partWeight(input: PartWeightInput): CalcResult<PartWeightResult> {
  const v = new Validator();
  if (input.mode === 'from_mass') v.positive('partMass', input.partMass);
  else {
    v.positive('partVolume', input.partVolume);
    v.positive('density', input.density);
  }
  if (v.positive('cavities', input.cavities) && !Number.isInteger(input.cavities)) v.push('cavities', 'must_be_integer');
  const runner = input.runnerMass ?? 0;
  v.nonNegative('runnerMass', runner);
  if (input.quantity !== undefined) v.positive('quantity', input.quantity);
  if (!v.ok) return fail(v);

  const steps: CalcStep[] = [];
  let partMass: number;
  if (input.mode === 'from_mass') partMass = input.partMass;
  else {
    partMass = input.partVolume * input.density;
    steps.push({ label: 'calc.partweight.step.part_mass', expression: `${fmt(input.partVolume)} × ${fmt(input.density)}`, value: partMass, unit: 'g' });
  }
  const shotMass = partMass * input.cavities + runner;
  const runnerPercent = (runner / shotMass) * 100;
  steps.push(
    { label: 'calc.partweight.step.shot_mass', expression: `${fmt(partMass)} × ${fmt(input.cavities)} + ${fmt(runner)}`, value: shotMass, unit: 'g' },
    { label: 'calc.partweight.step.runner_share', expression: `${fmt(runner)} / ${fmt(shotMass)} × 100`, value: runnerPercent, unit: '%' },
  );
  let shots: number | null = null;
  let materialMass: number | null = null;
  if (input.quantity !== undefined) {
    shots = Math.ceil(input.quantity / input.cavities - 1e-9);
    materialMass = shots * shotMass;
    steps.push(
      { label: 'calc.partweight.step.shots', expression: `⌈${fmt(input.quantity)} / ${fmt(input.cavities)}⌉`, value: shots },
      { label: 'calc.partweight.step.material', expression: `${fmt(shots)} × ${fmt(shotMass)}`, value: materialMass, unit: 'g' },
    );
  }
  return { ok: true, value: { partMass, shotMass, runnerPercent, shots, materialMass }, steps };
}

// ------------------------------------------------------------------ semi-finished shape weight
/**
 * Mass of a sheet, rod or tube from its dimensions (mm) and density (g/cm³). Nominal geometry only:
 * no tolerances, no machining allowance. Mass in g per piece; optional piece count gives the total.
 */
export type ShapeMassInput = { density: number; pieces?: number } & (
  | { shape: 'sheet'; length: number; width: number; thickness: number }
  | { shape: 'rod'; diameter: number; length: number }
  | { shape: 'tube'; outerDiameter: number; innerDiameter: number; length: number }
);

export interface ShapeMassResult {
  /** cm³ per piece */
  volume: number;
  /** g per piece */
  mass: number;
  /** g for all pieces, null without a piece count */
  totalMass: number | null;
}

export function shapeMass(input: ShapeMassInput): CalcResult<ShapeMassResult> {
  const v = new Validator();
  v.positive('density', input.density);
  if (input.pieces !== undefined && v.positive('pieces', input.pieces) && !Number.isInteger(input.pieces)) v.push('pieces', 'must_be_integer');
  let volMm3 = 0;
  let expr = '';
  if (input.shape === 'sheet') {
    v.positive('length', input.length);
    v.positive('width', input.width);
    v.positive('thickness', input.thickness);
    if (!v.ok) return fail(v);
    volMm3 = input.length * input.width * input.thickness;
    expr = `${fmt(input.length)} × ${fmt(input.width)} × ${fmt(input.thickness)}`;
  } else if (input.shape === 'rod') {
    v.positive('diameter', input.diameter);
    v.positive('length', input.length);
    if (!v.ok) return fail(v);
    volMm3 = (Math.PI / 4) * input.diameter ** 2 * input.length;
    expr = `π/4 × ${fmt(input.diameter)}² × ${fmt(input.length)}`;
  } else {
    v.positive('outerDiameter', input.outerDiameter);
    v.nonNegative('innerDiameter', input.innerDiameter);
    v.positive('length', input.length);
    if (v.ok && input.innerDiameter >= input.outerDiameter) v.push('innerDiameter', 'inner_exceeds_outer');
    if (!v.ok) return fail(v);
    volMm3 = (Math.PI / 4) * (input.outerDiameter ** 2 - input.innerDiameter ** 2) * input.length;
    expr = `π/4 × (${fmt(input.outerDiameter)}² − ${fmt(input.innerDiameter)}²) × ${fmt(input.length)}`;
  }
  if (!v.ok) return fail(v);
  const volume = volMm3 / 1000;
  const mass = volume * input.density;
  const steps: CalcStep[] = [
    { label: 'calc.shape.step.volume', expression: `${expr} / 1000`, value: volume, unit: 'cm³' },
    { label: 'calc.shape.step.mass', expression: `${fmt(volume)} × ${fmt(input.density)}`, value: mass, unit: 'g' },
  ];
  let totalMass: number | null = null;
  if (input.pieces !== undefined) {
    totalMass = mass * input.pieces;
    steps.push({ label: 'calc.shape.step.total', expression: `${fmt(mass)} × ${fmt(input.pieces)}`, value: totalMass, unit: 'g' });
  }
  return { ok: true, value: { volume, mass, totalMass }, steps };
}

/**
 * Injection moulding planning: clamp force, cooling time and part cost.
 * No material data, machine rates or "typical" pressures are built in: every such value is a user input.
 */
import { type CalcResult, type CalcStep, Validator, fail, fmt } from './core';
import { convertValue } from './units';

// ------------------------------------------------------------------ clamp force
/**
 * F = p × A. Areas in cm² (projected onto the parting plane), pressure in MPa, force in kN.
 * 1 MPa × 1 cm² = 0.1 kN. `marginPercent` is an optional reserve chosen by the user.
 *  required_force: force needed for a mould.  max_area: projected area a given machine can hold closed.
 */
export type ClampForceInput = { cavityPressure: number; runnerArea?: number; marginPercent?: number } & (
  | { mode: 'required_force'; partArea: number; cavities: number }
  | { mode: 'max_area'; clampForce: number; partArea?: number }
);

export interface ClampForceResult {
  /** cm² on the parting plane, all cavities + runner (required_force) or the permitted maximum (max_area) */
  totalArea: number;
  /** kN, before the reserve */
  openingForce: number;
  /** kN, including the reserve */
  clampForce: number;
  /** metric tonne-force, including the reserve */
  clampForceTonnes: number;
  /** max_area with a part area only: whole cavities that fit */
  maxCavities: number | null;
}

export function clampForce(input: ClampForceInput): CalcResult<ClampForceResult> {
  const v = new Validator();
  v.positive('cavityPressure', input.cavityPressure);
  const runner = input.runnerArea ?? 0;
  v.nonNegative('runnerArea', runner);
  const margin = input.marginPercent ?? 0;
  v.nonNegative('marginPercent', margin);
  const p = input.cavityPressure;

  if (input.mode === 'required_force') {
    v.positive('partArea', input.partArea);
    if (v.positive('cavities', input.cavities) && !Number.isInteger(input.cavities)) v.push('cavities', 'must_be_integer');
    if (!v.ok) return fail(v);
    const totalArea = input.partArea * input.cavities + runner;
    const openingForce = (p * totalArea) / 10;
    const force = openingForce * (1 + margin / 100);
    const tonnes = convertValue('force', force, 'kN', 'kgf') / 1000;
    return {
      ok: true,
      value: { totalArea, openingForce, clampForce: force, clampForceTonnes: tonnes, maxCavities: null },
      steps: [
        { label: 'calc.clamp.step.total_area', expression: `${fmt(input.partArea)} × ${fmt(input.cavities)} + ${fmt(runner)}`, value: totalArea, unit: 'cm²' },
        { label: 'calc.clamp.step.opening_force', expression: `${fmt(p)} × ${fmt(totalArea)} / 10`, value: openingForce, unit: 'kN' },
        { label: 'calc.clamp.step.with_margin', expression: `${fmt(openingForce)} × (1 + ${fmt(margin)}/100)`, value: force, unit: 'kN' },
        { label: 'calc.clamp.step.tonnes', expression: `${fmt(force)} / 9.80665`, value: tonnes, unit: 'tf' },
      ],
    };
  }

  v.positive('clampForce', input.clampForce);
  if (input.partArea !== undefined) v.positive('partArea', input.partArea);
  if (!v.ok) return fail(v);
  const usable = input.clampForce / (1 + margin / 100);
  const maxArea = (usable * 10) / p;
  const steps: CalcStep[] = [
    { label: 'calc.clamp.step.usable_force', expression: `${fmt(input.clampForce)} / (1 + ${fmt(margin)}/100)`, value: usable, unit: 'kN' },
    { label: 'calc.clamp.step.max_area', expression: `${fmt(usable)} × 10 / ${fmt(p)}`, value: maxArea, unit: 'cm²' },
  ];
  let maxCavities: number | null = null;
  if (input.partArea !== undefined) {
    maxCavities = Math.max(0, Math.floor((maxArea - runner) / input.partArea + 1e-9));
    steps.push({ label: 'calc.clamp.step.max_cavities', expression: `⌊(${fmt(maxArea)} − ${fmt(runner)}) / ${fmt(input.partArea)}⌋`, value: maxCavities });
  }
  return {
    ok: true,
    value: { totalArea: maxArea, openingForce: usable, clampForce: input.clampForce, clampForceTonnes: convertValue('force', input.clampForce, 'kN', 'kgf') / 1000, maxCavities },
    steps,
  };
}

// ------------------------------------------------------------------ cooling time
/** First zero of the Bessel function J0, and J1 at that zero (cylinder solution). */
const BESSEL_J0_ZERO = 2.404825557695773;
const J1_AT_ZERO = 0.5191474972894669;

/**
 * Highest (Te − Tw)/(Tm − Tw) accepted. The formulas keep only the first term of the Fourier series.
 * Checked against a finite-difference solution: at 0.5 the plate and cylinder-centre results are within
 * 0.5 %, the cylinder average is 11 % short; above that the error grows quickly.
 */
export const COOLING_MAX_RATIO = 0.5;

/**
 * One-dimensional transient conduction, constant wall temperature, uniform start temperature, first series term:
 *   plate     t = s² / (π² α) × ln(C / θ)     C = 4/π (centre), 8/π² (average)
 *   cylinder  t = D² / (4 β² α) × ln(C / θ)   C = 2/(β J1(β)) (centre), 4/β² (average), β = first zero of J0
 * with θ = (Te − Tw)/(Tm − Tw). Lengths in mm, α in mm²/s, temperatures in °C, time in s.
 */
export type CoolingTimeInput = {
  criterion: 'centre' | 'average';
  meltTemp: number;
  mouldTemp: number;
  ejectionTemp: number;
} & ({ shape: 'plate'; thickness: number } | { shape: 'cylinder'; diameter: number }) &
  (
    | { alphaSource: 'direct'; diffusivity: number }
    /** W/(m·K), g/cm³, kJ/(kg·K) → α = k / (ρ cp) comes out directly in mm²/s */
    | { alphaSource: 'from_k'; conductivity: number; meltDensity: number; specificHeat: number }
  );

export interface CoolingTimeResult {
  coolingTime: number;
  diffusivity: number;
  temperatureRatio: number;
}

export function coolingTime(input: CoolingTimeInput): CalcResult<CoolingTimeResult> {
  const v = new Validator();
  if (input.shape === 'plate') v.positive('thickness', input.thickness);
  else v.positive('diameter', input.diameter);
  const temps = [v.number('meltTemp', input.meltTemp), v.number('mouldTemp', input.mouldTemp), v.number('ejectionTemp', input.ejectionTemp)];
  if (input.alphaSource === 'direct') v.positive('diffusivity', input.diffusivity);
  else {
    v.positive('conductivity', input.conductivity);
    v.positive('meltDensity', input.meltDensity);
    v.positive('specificHeat', input.specificHeat);
  }
  const { meltTemp: tm, mouldTemp: tw, ejectionTemp: te } = input;
  if (temps.every(Boolean)) {
    if (!(te > tw && te < tm)) v.push('ejectionTemp', 'ejection_not_between');
    else if ((te - tw) / (tm - tw) > COOLING_MAX_RATIO + 1e-9) v.push('ejectionTemp', 'outside_formula_range');
  }
  if (!v.ok) return fail(v);

  const steps: CalcStep[] = [];
  let alpha: number;
  if (input.alphaSource === 'direct') alpha = input.diffusivity;
  else {
    alpha = input.conductivity / (input.meltDensity * input.specificHeat);
    steps.push({ label: 'calc.cooling.step.diffusivity', expression: `${fmt(input.conductivity)} / (${fmt(input.meltDensity)} × ${fmt(input.specificHeat)})`, value: alpha, unit: 'mm²/s' });
  }
  const theta = (te - tw) / (tm - tw);
  steps.push({ label: 'calc.cooling.step.ratio', expression: `(${fmt(te)} − ${fmt(tw)}) / (${fmt(tm)} − ${fmt(tw)})`, value: theta });

  const centre = input.criterion === 'centre';
  const b = BESSEL_J0_ZERO;
  const plate = input.shape === 'plate';
  const c = plate ? (centre ? 4 / Math.PI : 8 / Math.PI ** 2) : centre ? 2 / (b * J1_AT_ZERO) : 4 / b ** 2;
  const k = plate ? Math.PI ** 2 : 4 * b ** 2;
  const size = plate ? input.thickness : input.diameter;
  const time = (size ** 2 / (k * alpha)) * Math.log(c / theta);
  steps.push({
    label: plate ? 'calc.cooling.step.plate' : 'calc.cooling.step.cylinder',
    expression: `${fmt(size)}² / (${plate ? 'π²' : Number(k.toPrecision(5))} × ${fmt(alpha)}) × ln(${Number(c.toPrecision(5))} / ${fmt(theta)})`,
    value: time,
    unit: 's',
  });
  return { ok: true, value: { coolingTime: time, diffusivity: alpha, temperatureRatio: theta }, steps };
}

// ------------------------------------------------------------------ part cost
/**
 * Direct manufacturing cost per good part. Currency-neutral: all money inputs share one currency.
 * Scrapped parts are assumed to lose both their material and their machine time.
 * Not included: overhead, profit, tax, setup and start-up material (add them through `otherCost` if needed).
 */
export interface PartCostInput {
  /** g */
  partMass: number;
  cavities: number;
  /** g per shot */
  runnerMass?: number;
  /** share of the runner fed back as regrind, 0–100 % */
  runnerReusePercent?: number;
  /** per kg */
  materialPrice: number;
  /** s, full cycle */
  cycleTime: number;
  /** per hour */
  machineRate: number;
  /** per hour, the share charged to this machine */
  labourRate?: number;
  /** scrap share of everything produced, 0–<100 % */
  scrapPercent?: number;
  mouldCost?: number;
  /** good parts over which the mould is written off */
  quantity?: number;
  /** per good part: packaging, inserts, finishing … */
  otherCost?: number;
}

export interface PartCostResult {
  material: number;
  process: number;
  scrap: number;
  mould: number;
  other: number;
  total: number;
  goodPartsPerHour: number;
  /** null without a quantity */
  machineHours: number | null;
  orderTotal: number | null;
}

export function partCost(input: PartCostInput): CalcResult<PartCostResult> {
  const v = new Validator();
  v.positive('partMass', input.partMass);
  if (v.positive('cavities', input.cavities) && !Number.isInteger(input.cavities)) v.push('cavities', 'must_be_integer');
  const runner = input.runnerMass ?? 0;
  v.nonNegative('runnerMass', runner);
  const reuse = input.runnerReusePercent ?? 0;
  v.percent('runnerReusePercent', reuse, { allowZero: true });
  v.nonNegative('materialPrice', input.materialPrice);
  v.positive('cycleTime', input.cycleTime);
  v.nonNegative('machineRate', input.machineRate);
  const labour = input.labourRate ?? 0;
  v.nonNegative('labourRate', labour);
  const scrapPct = input.scrapPercent ?? 0;
  v.percent('scrapPercent', scrapPct, { allowZero: true, allow100: false });
  const mouldCost = input.mouldCost ?? 0;
  v.nonNegative('mouldCost', mouldCost);
  if (input.quantity !== undefined) v.positive('quantity', input.quantity);
  else if (mouldCost > 0) v.push('quantity', 'required');
  const other = input.otherCost ?? 0;
  v.nonNegative('otherCost', other);
  if (!v.ok) return fail(v);

  const steps: CalcStep[] = [];
  const massPerPart = input.partMass + (runner * (1 - reuse / 100)) / input.cavities;
  steps.push({ label: 'calc.cost.step.mass_per_part', expression: `${fmt(input.partMass)} + ${fmt(runner)} × (1 − ${fmt(reuse)}/100) / ${fmt(input.cavities)}`, value: massPerPart, unit: 'g' });
  const material = (massPerPart / 1000) * input.materialPrice;
  steps.push({ label: 'calc.cost.step.material', expression: `${fmt(massPerPart)} / 1000 × ${fmt(input.materialPrice)}`, value: material });
  const process = ((input.machineRate + labour) * input.cycleTime) / 3600 / input.cavities;
  steps.push({ label: 'calc.cost.step.process', expression: `(${fmt(input.machineRate)} + ${fmt(labour)}) × ${fmt(input.cycleTime)} / 3600 / ${fmt(input.cavities)}`, value: process });
  const scrap = (material + process) / (1 - scrapPct / 100) - (material + process);
  steps.push({ label: 'calc.cost.step.scrap', expression: `(${fmt(material)} + ${fmt(process)}) × ${fmt(scrapPct)} / (100 − ${fmt(scrapPct)})`, value: scrap });
  const mould = input.quantity !== undefined ? mouldCost / input.quantity : 0;
  if (mouldCost > 0) steps.push({ label: 'calc.cost.step.mould', expression: `${fmt(mouldCost)} / ${fmt(input.quantity!)}`, value: mould });
  const total = material + process + scrap + mould + other;
  steps.push({ label: 'calc.cost.step.total', expression: [material, process, scrap, mould, other].map(fmt).join(' + '), value: total });
  const goodPartsPerHour = (3600 / input.cycleTime) * input.cavities * (1 - scrapPct / 100);
  steps.push({ label: 'calc.cost.step.parts_per_hour', expression: `3600 / ${fmt(input.cycleTime)} × ${fmt(input.cavities)} × (1 − ${fmt(scrapPct)}/100)`, value: goodPartsPerHour });
  const machineHours = input.quantity !== undefined ? input.quantity / goodPartsPerHour : null;
  const orderTotal = input.quantity !== undefined ? total * input.quantity : null;
  return { ok: true, value: { material, process, scrap, mould, other, total, goodPartsPerHour, machineHours, orderTotal }, steps };
}

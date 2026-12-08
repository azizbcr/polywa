/**
 * Unit conversion. Factors are exact SI definitions where they exist
 * (international inch/foot/pound, standard gravity, conventional kgf).
 * Each quantity converts through its SI base unit.
 */
import { type CalcResult, type CalcStep, Validator, fail, fmt } from './core';

export type Quantity =
  | 'length'
  | 'mass'
  | 'temperature'
  | 'pressure'
  | 'density'
  | 'volume'
  | 'force'
  | 'energy'
  | 'notched_impact'
  | 'viscosity';

interface LinearUnit {
  /** multiply by `toSi` to obtain SI base value */
  toSi: number;
}

const IN = 0.0254; // m, exact
const FT = 0.3048; // m, exact
const LB = 0.45359237; // kg, exact
const G0 = 9.80665; // m/s², exact (standard gravity)
const LBF = LB * G0; // N
const KGF = G0; // N

export const UNITS: Record<Exclude<Quantity, 'temperature'>, Record<string, LinearUnit>> = {
  length: { m: { toSi: 1 }, cm: { toSi: 0.01 }, mm: { toSi: 0.001 }, µm: { toSi: 1e-6 }, in: { toSi: IN }, ft: { toSi: FT } },
  mass: { kg: { toSi: 1 }, g: { toSi: 0.001 }, mg: { toSi: 1e-6 }, t: { toSi: 1000 }, lb: { toSi: LB }, oz: { toSi: LB / 16 } },
  pressure: {
    Pa: { toSi: 1 },
    kPa: { toSi: 1e3 },
    MPa: { toSi: 1e6 },
    GPa: { toSi: 1e9 },
    bar: { toSi: 1e5 },
    psi: { toSi: LBF / (IN * IN) },
    ksi: { toSi: (1000 * LBF) / (IN * IN) },
    'kgf/cm²': { toSi: KGF / 1e-4 },
    'N/mm²': { toSi: 1e6 },
  },
  density: {
    'kg/m³': { toSi: 1 },
    'g/cm³': { toSi: 1000 },
    'g/L': { toSi: 1 },
    'lb/ft³': { toSi: LB / FT ** 3 },
    'lb/in³': { toSi: LB / IN ** 3 },
  },
  volume: { 'm³': { toSi: 1 }, L: { toSi: 1e-3 }, mL: { toSi: 1e-6 }, 'cm³': { toSi: 1e-6 }, 'in³': { toSi: IN ** 3 }, 'ft³': { toSi: FT ** 3 } },
  force: { N: { toSi: 1 }, kN: { toSi: 1e3 }, lbf: { toSi: LBF }, kgf: { toSi: KGF } },
  energy: { J: { toSi: 1 }, kJ: { toSi: 1e3 }, 'ft·lbf': { toSi: FT * LBF }, 'in·lbf': { toSi: IN * LBF } },
  // Notched impact per unit notch width (Izod-style). Not convertible to kJ/m² (per area) — different quantity.
  notched_impact: { 'J/m': { toSi: 1 }, 'ft·lbf/in': { toSi: (FT * LBF) / IN } },
  viscosity: { 'Pa·s': { toSi: 1 }, 'mPa·s': { toSi: 1e-3 }, cP: { toSi: 1e-3 }, P: { toSi: 0.1 } },
};

export const TEMPERATURE_UNITS = ['°C', 'K', '°F'] as const;

export function unitsFor(q: Quantity): string[] {
  return q === 'temperature' ? [...TEMPERATURE_UNITS] : Object.keys(UNITS[q]);
}

function tempToKelvin(v: number, u: string): number {
  if (u === 'K') return v;
  if (u === '°C') return v + 273.15;
  return (v - 32) * (5 / 9) + 273.15; // °F
}
function kelvinTo(v: number, u: string): number {
  if (u === 'K') return v;
  if (u === '°C') return v - 273.15;
  return (v - 273.15) * (9 / 5) + 32;
}

export interface ConvertInput {
  quantity: Quantity;
  value: number;
  from: string;
  to: string;
}

export function convert(input: ConvertInput): CalcResult<number> {
  const v = new Validator();
  v.number('value', input.value);
  const known = unitsFor(input.quantity);
  if (!known.includes(input.from)) v.push('from', 'unknown_unit');
  if (!known.includes(input.to)) v.push('to', 'unknown_unit');
  if (!v.ok) return fail(v);

  const steps: CalcStep[] = [];
  let result: number;
  if (input.quantity === 'temperature') {
    const k = tempToKelvin(input.value, input.from);
    if (k < 0) {
      v.push('value', 'must_be_non_negative');
      return fail(v);
    }
    steps.push({ label: 'calc.unit.step.to_kelvin', expression: `${fmt(input.value)} ${input.from} → K`, value: k, unit: 'K' });
    result = kelvinTo(k, input.to);
  } else {
    const table = UNITS[input.quantity];
    const si = input.value * table[input.from]!.toSi;
    steps.push({ label: 'calc.unit.step.to_si', expression: `${fmt(input.value)} × ${fmt(table[input.from]!.toSi)}`, value: si });
    result = si / table[input.to]!.toSi;
  }
  steps.push({ label: 'calc.unit.step.result', expression: `→ ${input.to}`, value: result, unit: input.to });
  return { ok: true, value: result, steps };
}

/** Convenience for internal use; throws on invalid units. */
export function convertValue(quantity: Exclude<Quantity, 'temperature'>, value: number, from: string, to: string): number {
  const t = UNITS[quantity];
  const f = t[from];
  const g = t[to];
  if (!f || !g) throw new Error(`unknown unit ${from} or ${to} for ${quantity}`);
  return (value * f.toSi) / g.toSi;
}

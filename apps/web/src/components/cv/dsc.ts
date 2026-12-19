/**
 * DSC Analyzer demo (personal site): a representative 2nd-heating curve of recycled PP with a small PE
 * melt, and the integration aziz's in-house tool does. Representative data only: the curve is generated
 * here, not measured, and the UI says so.
 *
 * Units: heat flow q in W/g (endo down), T in °C, heating rate β in K/min.
 * ΔH (J/g) = ∫ (baseline − q) dt = (60 / β) ∫ (baseline − q) dT, with a straight baseline drawn between
 * the curve at the two integration limits (ISO 11357-3 style linear baseline).
 */
export const BETA = 10; // K/min
export const T_MIN = 40;
export const T_MAX = 200;
export const STEP = 0.5;

/** ΔH°m of 100 % crystalline polymer, J/g (ATHAS data bank, Wunderlich 2005): iPP 8.7 kJ/mol, PE 4.11 kJ/mol per repeat unit. */
export const DH0 = { pp: 207, pe: 293 } as const;
export type Ref = keyof typeof DH0;

/** Preset integration windows for the two melts in the demo curve. */
export const PRESETS: Record<Ref, [number, number]> = { pe: [112, 137], pp: [140, 176] };

const asymGauss = (t: number, c: number, a: number, sl: number, sr: number) => {
  const s = t < c ? sl : sr;
  return a * Math.exp(-0.5 * ((t - c) / s) ** 2);
};

export interface Curve {
  t: number[];
  q: number[];
}

/** The demo curve: sloped baseline, a small PE melt near 128 °C and the PP melt near 163 °C. */
export function demoCurve(): Curve {
  const t: number[] = [];
  const q: number[] = [];
  for (let x = T_MIN; x <= T_MAX + 1e-9; x += STEP) {
    const base = -0.12 - 0.0011 * (x - T_MIN) + 0.02 * Math.sin((x - T_MIN) / 37); // gentle drift, never flat
    const pe = asymGauss(x, 128, 0.089, 4, 2);
    const pp = asymGauss(x, 163, 1.33, 6, 2.5);
    t.push(+x.toFixed(2));
    q.push(base - pe - pp);
  }
  return { t, q };
}

export interface Result {
  from: number;
  to: number;
  /** Temperature of the largest endothermic deviation from the baseline. */
  peak: number;
  /** Extrapolated onset: baseline ∩ tangent at the steepest point of the leading edge. */
  onset: number;
  /** Melting enthalpy, J/g (positive for an endotherm). */
  dH: number;
}

const idx = (c: Curve, temp: number) => Math.max(0, Math.min(c.t.length - 1, Math.round((temp - c.t[0]!) / STEP)));

export function integrate(c: Curve, a: number, b: number, beta = BETA): Result {
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const i0 = idx(c, lo);
  const i1 = idx(c, hi);
  const t0 = c.t[i0]!, t1 = c.t[i1]!, q0 = c.q[i0]!, q1 = c.q[i1]!;
  const base = (t: number) => (t1 === t0 ? q0 : q0 + ((q1 - q0) * (t - t0)) / (t1 - t0));
  let area = 0;
  let best = -Infinity;
  let peak = t0;
  for (let i = i0; i < i1; i++) {
    const d0 = base(c.t[i]!) - c.q[i]!;
    const d1 = base(c.t[i + 1]!) - c.q[i + 1]!;
    area += ((d0 + d1) / 2) * (c.t[i + 1]! - c.t[i]!);
    if (d0 > best) { best = d0; peak = c.t[i]!; }
  }
  // onset: steepest descent between the lower limit and the peak
  let slope = 0;
  let si = i0;
  for (let i = i0; i < idx(c, peak); i++) {
    const s = (c.q[i + 1]! - c.q[i]!) / STEP;
    if (s < slope) { slope = s; si = i; }
  }
  const bs = (q1 - q0) / (t1 - t0 || 1);
  // tangent: q = c.q[si] + slope (t − c.t[si]); baseline: q = q0 + bs (t − t0)
  const onset = slope === 0 || slope === bs ? peak : (q0 - bs * t0 - c.q[si]! + slope * c.t[si]!) / (slope - bs);
  return { from: t0, to: t1, peak, onset, dH: (area * 60) / beta };
}

/** Crystallinity in % from a measured melting enthalpy (no filler correction: the demo sample is unfilled). */
export const crystallinity = (dH: number, ref: Ref) => (dH / DH0[ref]) * 100;

/** Which reference fits a peak temperature in the demo (PE melts below ~140 °C, PP above). */
export const refFor = (peak: number): Ref => (peak < 140 ? 'pe' : 'pp');

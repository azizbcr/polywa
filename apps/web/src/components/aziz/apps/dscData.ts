/**
 * Representative DSC curves and the analysis the real DSC Analyzer does, as pure functions (tested).
 *
 * The curves are synthetic and labelled "representative" everywhere they are shown: no plant data,
 * no customer material. Melting peaks are asymmetric Gaussians on a sloping baseline, heating rate
 * 10 °C/min, endotherm down. Their areas are set so the integration below returns sensible numbers;
 * the numbers on screen are always *computed from the curve*, never copied from these parameters.
 *
 * ΔH°m (100% crystalline): PP 207 J/g, PE 293 J/g. Source: TA Instruments TN048 "Polymer Heats of
 * Fusion" (R. L. Blaine), after B. Wunderlich, Thermal Analysis, Academic Press 1990.
 */
export const BETA = 10 / 60; // K/s
export const T0 = 40;
export const T1 = 200;
export const STEP = 0.25;
export const DH0 = { PP: 207, PE: 293 } as const;
export type Polymer = keyof typeof DH0;

interface PeakSpec { tp: number; sl: number; sh: number; dh: number; polymer: Polymer }
export interface Sample { peaks: PeakSpec[]; filler: number; slope: number }

export const SAMPLES: Sample[] = [
  { peaks: [{ tp: 127.5, sl: 4.2, sh: 1.8, dh: 4.2, polymer: 'PE' }, { tp: 163.5, sl: 6.5, sh: 2.4, dh: 86, polymer: 'PP' }], filler: 0, slope: -0.0009 },
  { peaks: [{ tp: 165, sl: 6, sh: 2.2, dh: 97, polymer: 'PP' }], filler: 0, slope: -0.0008 },
  { peaks: [{ tp: 166, sl: 6.2, sh: 2.3, dh: 64, polymer: 'PP' }], filler: 0.3, slope: -0.0007 },
];

/** Representative calibration: melting enthalpy measured on a pure PE reference (J/g). */
export const PE_REF = 190;

export interface Curve { T: Float64Array; q: Float64Array }

export function curve(s: Sample): Curve {
  const n = Math.round((T1 - T0) / STEP) + 1;
  const T = new Float64Array(n);
  const q = new Float64Array(n);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  for (let i = 0; i < n; i++) {
    const t = T0 + i * STEP;
    let v = -0.06 + s.slope * (t - T0);
    for (const p of s.peaks) {
      const sig = t < p.tp ? p.sl : p.sh;
      // Amplitude from the wanted area: ∫ A·exp(-x²/σ²) dT = A·√π/2·(σl+σh), and ΔH = area / β.
      const A = (p.dh * BETA) / ((Math.sqrt(Math.PI) / 2) * (p.sl + p.sh));
      v -= A * Math.exp(-(((t - p.tp) / sig) ** 2));
    }
    T[i] = t;
    q[i] = v + rnd() * 0.0016;
  }
  return { T, q };
}

export const index = (c: Curve, t: number) => Math.max(0, Math.min(c.T.length - 1, Math.round((t - T0) / STEP)));

export interface Result { a: number; b: number; peak: number; onset: number; dh: number; depth: number }

/** Integrates between two temperatures against the straight baseline joining the curve at both ends. */
export function integrate(c: Curve, ta: number, tb: number): Result | null {
  let i = index(c, Math.min(ta, tb));
  let j = index(c, Math.max(ta, tb));
  if (j - i < 4) return null;
  const qa = c.q[i]!, qb = c.q[j]!;
  const base = (k: number) => qa + ((qb - qa) * (k - i)) / (j - i);
  let area = 0, depth = -Infinity, kp = i;
  for (let k = i; k <= j; k++) {
    const d = base(k) - c.q[k]!;
    area += d * STEP;
    if (d > depth) { depth = d; kp = k; }
  }
  // Onset: the leading-edge inflection tangent, extended back to the baseline.
  let slope = 0, ki = kp;
  for (let k = i + 1; k < kp; k++) {
    const s = (base(k) - c.q[k]! - (base(k - 1) - c.q[k - 1]!)) / STEP;
    if (s > slope) { slope = s; ki = k; }
  }
  const di = base(ki) - c.q[ki]!;
  const onset = slope > 0 ? c.T[ki]! - di / slope : c.T[i]!;
  return { a: c.T[i]!, b: c.T[j]!, peak: c.T[kp]!, onset, dh: area / BETA, depth };
}

/** The window the real app uses when you click a peak: wide enough to reach the baseline on both sides. */
export function peakWindow(s: Sample, t: number): [number, number] | null {
  let best: PeakSpec | null = null;
  for (const p of s.peaks) if (!best || Math.abs(p.tp - t) < Math.abs(best.tp - t)) best = p;
  if (!best || Math.abs(best.tp - t) > 18) return null;
  return [best.tp - best.sl * 3.4, best.tp + best.sh * 4];
}

/** Which polymer a melting peak belongs to, by temperature (the real app keeps this table in settings). */
export const polymerAt = (peak: number): Polymer => (peak < 145 ? 'PE' : 'PP');

export const crystallinity = (dh: number, polymer: Polymer, filler: number) => dh / (DH0[polymer] * (1 - filler));

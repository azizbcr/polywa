/**
 * Geometry of the hero's DSC trace: a schematic second-heating curve of PET (exo up).
 *
 * What is sourced and what is not:
 *  - Tg 72 °C and Tm 265 °C for PET are the literature values Polywa already stores (Sigma-Aldrich
 *    "Thermal transitions of homopolymers" compilation, see supabase/data/property_batch_001.py GENERIC).
 *  - Everything else is shape only: step height, peak widths and areas, the cold-crystallisation position,
 *    the baseline slope. The hero labels it "schematic" and gives the cold-crystallisation peak no number.
 * Pure function of the plot size, so the server renders the same path the browser animates.
 */
export const T_MIN = 20;
export const T_MAX = 300;
export const EVENTS = { tg: 72, tcc: 135, tm: 265 } as const;

export interface DscGeometry {
  w: number;
  h: number;
  /** plot box inside the svg */
  box: { x0: number; x1: number; y0: number; y1: number };
  path: string;
  /** x (svg units) of a temperature */
  x: (t: number) => number;
  /** curve y (svg units) at a temperature */
  y: (t: number) => number;
  /** fraction of the plot width (0-1) where each event sits: drives the headline timing */
  at: Record<keyof typeof EVENTS, number>;
  /** fraction of the curve's length (0-1) reached at each event: the trace draws at constant speed along its length */
  len: Record<keyof typeof EVENTS, number>;
  /** total path length in svg units (for stroke-dasharray) */
  total: number;
  ticks: number[];
}

const gauss = (t: number, mu: number, s: number) => Math.exp(-(((t - mu) / s) ** 2));

/** Heat flow in arbitrary units (exo positive). */
function signal(t: number): number {
  const base = -0.0012 * (t - T_MIN);
  const tgStep = -0.16 / (1 + Math.exp(-(t - EVENTS.tg) / 2.2));
  const tcc = 0.42 * gauss(t, EVENTS.tcc, 7.5);
  // Melting: slow onset on the cold side, fast return after the peak.
  const tm = -0.78 * (t < EVENTS.tm ? gauss(t, EVENTS.tm, 15) : gauss(t, EVENTS.tm, 4.2));
  return base + tgStep + tcc + tm;
}

export function dscGeometry(w: number, h: number, pad = { l: 44, r: 12, t: 28, b: 34 }): DscGeometry {
  const box = { x0: pad.l, x1: w - pad.r, y0: pad.t, y1: h - pad.b };
  const x = (t: number) => box.x0 + ((t - T_MIN) / (T_MAX - T_MIN)) * (box.x1 - box.x0);
  // Signal runs from about +0.1 (Tcc top) to -1.27 (Tm bottom); map +0.3 to the top of the box, -1.4 to the bottom.
  const y = (t: number) => box.y0 + ((0.3 - signal(t)) / 1.7) * (box.y1 - box.y0);
  const pts: [number, number][] = [];
  for (let t = T_MIN; t <= T_MAX + 1e-9; t += 1) pts.push([x(t), y(t)]);
  const path = 'M' + pts.map(([a, b]) => `${Math.round(a)} ${b.toFixed(1)}`).join('L');

  // Cumulative length, to map "x moves linearly in time" onto animateMotion's distance-based keyPoints.
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const total = cum[cum.length - 1]!;
  const frac = (t: number) => (t - T_MIN) / (T_MAX - T_MIN);
  const lenAt = (t: number) => cum[Math.round(t - T_MIN)]! / total;
  return {
    w, h, box, path, x, y,
    at: { tg: frac(EVENTS.tg), tcc: frac(EVENTS.tcc), tm: frac(EVENTS.tm) },
    len: { tg: lenAt(EVENTS.tg), tcc: lenAt(EVENTS.tcc), tm: lenAt(EVENTS.tm) },
    total,
    ticks: [40, 80, 120, 160, 200, 240, 280],
  };
}

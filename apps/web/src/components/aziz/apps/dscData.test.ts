import { describe, expect, it } from 'vitest';
import { SAMPLES, crystallinity, curve, integrate, peakWindow, polymerAt } from './dscData';

describe('DSC demo analysis', () => {
  it('integrates back the enthalpy the representative curve was built with', () => {
    const s = SAMPLES[1]!;
    const c = curve(s);
    const w = peakWindow(s, 165)!;
    const r = integrate(c, w[0], w[1])!;
    expect(r.dh).toBeGreaterThan(97 * 0.95);
    expect(r.dh).toBeLessThan(97 * 1.05);
    expect(Math.abs(r.peak - 165)).toBeLessThan(1);
    expect(r.onset).toBeLessThan(r.peak);
  });

  it('finds the small PE trace in the recycled PP sample and classifies both peaks', () => {
    const s = SAMPLES[0]!;
    const c = curve(s);
    const pe = integrate(c, ...peakWindow(s, 127)!)!;
    expect(polymerAt(pe.peak)).toBe('PE');
    expect(pe.dh).toBeGreaterThan(3);
    expect(pe.dh).toBeLessThan(5.5);
    expect(polymerAt(integrate(c, ...peakWindow(s, 163)!)!.peak)).toBe('PP');
  });

  it('corrects crystallinity for filler: Xc = ΔHm / (ΔH°m · (1 − w))', () => {
    expect(crystallinity(64, 'PP', 0.3)).toBeCloseTo(64 / (207 * 0.7), 6);
    expect(crystallinity(97, 'PP', 0)).toBeCloseTo(0.4686, 3);
  });

  it('refuses a range too narrow to integrate', () => {
    expect(integrate(curve(SAMPLES[1]!), 150, 150.5)).toBeNull();
  });
});

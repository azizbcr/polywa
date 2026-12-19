import { describe, expect, it } from 'vitest';
import { DH0, PRESETS, crystallinity, demoCurve, integrate, refFor } from './dsc';

describe('DSC demo integration', () => {
  const c = demoCurve();
  it('finds the PP melt and its enthalpy over the preset window', () => {
    const r = integrate(c, ...PRESETS.pp);
    expect(r.peak).toBeGreaterThan(160);
    expect(r.peak).toBeLessThan(166);
    // generated area: 1.33 W/g × √(2π) × (6 + 2.5)/2 K × 60/10 ≈ 85 J/g
    expect(r.dH).toBeGreaterThan(80);
    expect(r.dH).toBeLessThan(90);
    expect(r.onset).toBeLessThan(r.peak);
    expect(r.onset).toBeGreaterThan(145);
  });
  it('finds the small PE melt', () => {
    const r = integrate(c, ...PRESETS.pe);
    expect(refFor(r.peak)).toBe('pe');
    expect(r.dH).toBeGreaterThan(3);
    expect(r.dH).toBeLessThan(5);
  });
  it('crystallinity uses the reference enthalpy', () => {
    expect(crystallinity(DH0.pp, 'pp')).toBeCloseTo(100);
    expect(crystallinity(103.5, 'pp')).toBeCloseTo(50);
  });
  it('limits can be given in either order', () => {
    expect(integrate(c, 176, 140).dH).toBeCloseTo(integrate(c, 140, 176).dH);
  });
});

import { describe, expect, it } from 'vitest';
import { sig3, usUnitFor } from './convert';

const c = (unit: string, v: number) => sig3(usUnitFor(unit)!.convert(v));

describe('usUnitFor', () => {
  it('converts with exact factors (checked against hand calculations)', () => {
    expect(c('MPa', 69)).toBe(10000); // 69 × 145.038 = 10 007.6
    expect(usUnitFor('MPa')!.unit).toBe('psi');
    expect(c('°C', 0)).toBe(32);
    expect(c('°C', 150)).toBe(302);
    expect(c('°C', -40)).toBe(-40);
    expect(c('J/m', 53.3787)).toBe(1); // 1 ft·lbf/in
    expect(c('kJ/m²', 2.10152)).toBe(1); // 1 ft·lbf/in²
    expect(c('kV/mm', 1)).toBe(25.4);
    expect(c('W/(m·K)', 0.144228)).toBe(1);
    expect(c('10⁻⁵/K', 9)).toBe(5);
    expect(c('g/cm³', 27.6799)).toBe(1); // 1 lb/in³
  });
  it('keeps units without a US counterpart', () => {
    for (const u of ['%', 'Shore D', 'g/10 min', 'Ω·cm', '', null, undefined]) expect(usUnitFor(u)).toBeNull();
  });
});

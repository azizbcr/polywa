import { describe, expect, it } from 'vitest';
import { formatValue } from './format';

describe('formatValue', () => {
  it('writes large values as powers of ten', () => {
    expect(formatValue(1e14, 'en')).toBe('10¹⁴');
    expect(formatValue(1e15, 'tr')).toBe('10¹⁵');
    expect(formatValue(2.5e14, 'en')).toBe('2.5 × 10¹⁴');
    expect(formatValue(2.5e14, 'tr')).toBe('2,5 × 10¹⁴');
    expect(formatValue(9.996e13, 'en')).toBe('10¹⁴');
    expect(formatValue(3e-5, 'en')).toBe('3 × 10⁻⁵');
  });
  it('keeps ordinary values as locale numbers', () => {
    expect(formatValue(2200, 'en')).toBe('2,200');
    expect(formatValue(2200, 'tr')).toBe('2.200');
    expect(formatValue(0.25, 'tr')).toBe('0,25');
    expect(formatValue(0, 'en')).toBe('0');
    expect(formatValue(999999, 'en')).toBe('999,999');
  });
});

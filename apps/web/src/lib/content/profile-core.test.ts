import { describe, expect, it } from 'vitest';
import { buildProfile, profileAxes } from './profile-core';
import type { EvidenceItem } from './evidence';

const ev = (key: string, v: number, extra: Partial<EvidenceItem> = {}): EvidenceItem => ({
  key, name: key, value_min: null, value_max: null, value_typical: v, value_text: null, unit: 'MPa', conditions: null, grade: null, source: null, status: 'verified', ...extra,
});

describe('buildProfile', () => {
  const data: Record<string, EvidenceItem[]> = {
    a: [ev('m', 10)], b: [ev('m', 20)], c: [ev('m', 30)], d: [ev('m', 40)], e: [ev('m', 50)],
    f: [ev('m', 60, { status: 'in_review' })], g: [ev('m', 70, { unit: 'GPa' })],
  };
  it('places a polymer among verified, same-unit peers only', () => {
    const [r] = buildProfile('c', data, ['m']);
    expect(r!.peers).toBe(5);
    expect(r!.position).toBe(0.5);
    expect(buildProfile('e', data, ['m'])[0]!.position).toBe(1);
  });
  it('skips axes with too few peers and unverified own values', () => {
    expect(buildProfile('c', { a: data.a!, b: data.b!, c: data.c! }, ['m'])).toEqual([]);
    expect(buildProfile('f', data, ['m'])).toEqual([]);
  });
  it('prefers the first listed (generic) value and keeps radius off the centre', () => {
    const d2 = { ...data, a: [ev('m', 10), ev('m', 99, { grade: 'X' })] };
    const rows = buildProfile('a', d2, ['m']);
    expect(rows[0]!.value).toBe(10);
    expect(profileAxes(rows)[0]!.scaled[0]).toBeCloseTo(0.12);
  });
});

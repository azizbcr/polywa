import { describe, expect, it } from 'vitest';
import { POLYMER_INDEX, POLYMER_TOP, PROCESSING_DATA, type SheetValue } from '../src';

/** Order and plausibility limits: they catch typing slips (swapped min/max, °F left as °C, fraction left as %). */
function check(v: SheetValue | undefined, lo: number, hi: number, path: string) {
  if (!v) return;
  const nums = [v.min, v.typical, v.max].filter((n): n is number => n !== undefined);
  expect(nums.length, path).toBeGreaterThan(0);
  expect([...nums].sort((a, b) => a - b), path).toEqual(nums);
  for (const n of nums) {
    expect(n, path).toBeGreaterThanOrEqual(lo);
    expect(n, path).toBeLessThanOrEqual(hi);
  }
  if (v.note) {
    expect(v.note.en.trim(), path).not.toBe('');
    expect(v.note.tr.trim(), path).not.toBe('');
  }
}

describe('processing data', () => {
  it('covers the most used polymers, once each, with known slugs', () => {
    const slugs = PROCESSING_DATA.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toEqual(expect.arrayContaining(POLYMER_TOP));
    const known = new Set(POLYMER_INDEX.map((p) => p.slug));
    for (const s of slugs) expect(known.has(s), s).toBe(true);
  });

  it('every sheet names its source and carries at least one value', () => {
    for (const p of PROCESSING_DATA) {
      expect(p.sheets.length, p.slug).toBeGreaterThan(0);
      for (const s of p.sheets) {
        const path = `${p.slug}: ${s.name.en}`;
        expect(s.url, path).toMatch(/^https:\/\//);
        expect(s.publisher.length, path).toBeGreaterThan(2);
        expect(Boolean(s.melt || s.mould || s.shrinkage || s.drying), path).toBe(true);
        check(s.melt, p.route === 'injection' ? 160 : 20, 340, `${path} melt`);
        check(s.mould, 4, 200, `${path} mould`);
        check(s.drying?.temp, 40, 170, `${path} drying temp`);
        check(s.drying?.time, 1, 16, `${path} drying time`);
        check(s.drying?.moisture, 0.001, 0.3, `${path} moisture`);
        check(s.shrinkage, 0.1, 5, `${path} shrinkage`);
        if (s.drying?.need === 'yes') expect(s.drying.temp && s.drying.time, path).toBeTruthy();
      }
    }
  });
});

import { describe, expect, it } from 'vitest';
import { POLYMER_INDEX, POLYMER_TOP, POLYMER_COMMON, usageTier } from '../src';

describe('polymer usage ordering', () => {
  const slugs = new Set(POLYMER_INDEX.map((p) => p.slug));
  it('names only polymers that exist, each once', () => {
    const all = [...POLYMER_TOP, ...POLYMER_COMMON];
    for (const s of all) expect(slugs.has(s), s).toBe(true);
    expect(new Set(all).size).toBe(all.length);
  });
  it('keeps niche grades in the last tier', () => {
    for (const s of ['epp', 'pmi-foam', 'gutta-percha', 'casein-formaldehyde']) expect(usageTier(s), s).toBe(3);
    expect(usageTier('pp')).toBe(1);
  });
});

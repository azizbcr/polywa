import { describe, expect, it } from 'vitest';
import { MARKETS, POLYMER_INDEX, getMarket, polymersForMarket } from '../src';

describe('markets', () => {
  it('has unique slugs and both languages', () => {
    expect(new Set(MARKETS.map((m) => m.slug)).size).toBe(MARKETS.length);
    for (const m of MARKETS) {
      expect(m.name.en && m.name.tr && m.blurb.en && m.blurb.tr).toBeTruthy();
      expect(m.keywords.length).toBeGreaterThan(0);
    }
  });

  it('every market lists real polymers with matching EN/TR application lines', () => {
    const known = new Set(POLYMER_INDEX.map((p) => p.slug));
    for (const m of MARKETS) {
      const list = polymersForMarket(m.slug);
      expect(list.length, m.slug).toBeGreaterThanOrEqual(10);
      for (const p of list) {
        expect(known.has(p.slug), p.slug).toBe(true);
        expect(p.applications.en.length).toBe(p.applications.tr.length);
        expect(p.applications.en.every((l) => getMarket(m.slug)!.keywords.some((k) => l.toLowerCase().includes(k)))).toBe(true);
      }
    }
  });

  it('unknown market returns nothing', () => {
    expect(polymersForMarket('nope')).toEqual([]);
  });
});

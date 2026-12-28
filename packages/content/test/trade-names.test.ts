import { describe, expect, it } from 'vitest';
import { POLYMER_INDEX, TRADE_NAMES, matchesSearch, polymerSearchText, tradeNamesFor } from '../src';

describe('trade names', () => {
  const slugs = new Set(POLYMER_INDEX.map((p) => p.slug));
  it('has unique slugs, both languages and only known polymers', () => {
    expect(new Set(TRADE_NAMES.map((t) => t.slug)).size).toBe(TRADE_NAMES.length);
    for (const t of TRADE_NAMES) {
      expect(t.name && t.owner && t.kind.en && t.kind.tr, t.name).toBeTruthy();
      expect(t.polymers.length, t.name).toBeGreaterThan(0);
      for (const p of t.polymers) expect(slugs.has(p), `${t.name} → ${p}`).toBe(true);
      if (t.note) expect(t.note.en && t.note.tr).toBeTruthy();
      expect(['reviewed', 'draft']).toContain(t.review);
    }
  });
  it('carries no property numbers with units', () => {
    const text = JSON.stringify(TRADE_NAMES);
    expect(text).not.toMatch(/\d\s*(MPa|°C|g\/cm|kJ|%\s*glass)/);
  });
  it('makes polymers findable by brand', () => {
    expect(tradeNamesFor('pa66').map((t) => t.name)).toContain('Ultramid');
    expect(matchesSearch('ultramid', polymerSearchText('pa6'))).toBe(true);
    expect(matchesSearch('makrolon', polymerSearchText('pc'))).toBe(true);
    expect(matchesSearch('delrin', polymerSearchText('pom-c'))).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { POLYMER_PROCESSING, POLYMER_INDEX, PROCESS_DEFECTS, polymerInScenes, polymerInProcesses } from '../src';

const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|bar|rpm|kJ|J\/m|g\/cm|kg\/m|%|g\/10|h\b|hours|saat)/;

describe('polymer processing notes', () => {
  it('known polymers and defects, unique, bilingual, qualitative', () => {
    const known = new Set(POLYMER_INDEX.map((p) => p.slug));
    const defects = new Set(PROCESS_DEFECTS.map((d) => d.slug));
    expect(new Set(POLYMER_PROCESSING.map((p) => p.slug)).size).toBe(POLYMER_PROCESSING.length);
    for (const p of POLYMER_PROCESSING) {
      expect(known.has(p.slug), p.slug).toBe(true);
      expect(p.tips.en.length, p.slug).toBe(p.tips.tr.length);
      expect(p.dryingNote.tr.length).toBeGreaterThan(0);
      for (const x of p.prone) {
        expect(defects.has(x.defect), `${p.slug}:${x.defect}`).toBe(true);
        expect(x.why.tr.length).toBeGreaterThan(0);
      }
    }
    expect(JSON.stringify(POLYMER_PROCESSING)).not.toMatch(NUMERIC_WITH_UNIT);
  });
  it('derives usages for major polymers', () => {
    expect(polymerInScenes('pp').length).toBeGreaterThan(3);
    expect(polymerInProcesses('pp').length).toBeGreaterThan(2);
  });
});

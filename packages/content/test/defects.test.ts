import { describe, expect, it } from 'vitest';
import { GLOSSARY, MFI_SHIFTS, MFI_TESTING_RULES, PROCESSES, PROCESS_DEFECTS, TEST_METHODS } from '../src';
import { CALCULATORS } from '../../calc/src';

const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|bar|kJ|J\/m|g\/cm|kg\/m|%|g\/10|phr|ppm|µm|mm|s\b)/;
const STANDARD = /\b(?:ISO|ASTM|DIN|EN|UL|IEC)\s?-?\d/;
const lists = ['symptoms', 'causes', 'actions'] as const;

describe('process defects (troubleshooting)', () => {
  it('unique slugs, draft-labelled, bilingual lists of equal length', () => {
    const slugs = PROCESS_DEFECTS.map((x) => x.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const x of PROCESS_DEFECTS) {
      expect(['draft', 'reviewed']).toContain(x.review);
      expect(x.name.en.trim() && x.name.tr.trim(), x.slug).toBeTruthy();
      for (const k of lists) {
        expect(x[k].en.length, `${x.slug}.${k}`).toBeGreaterThan(0);
        expect(x[k].tr.length, `${x.slug}.${k}`).toBe(x[k].en.length);
      }
    }
  });
  it('qualitative only: no numbers with units, no standard numbers', () => {
    const s = JSON.stringify(PROCESS_DEFECTS);
    expect(s).not.toMatch(NUMERIC_WITH_UNIT);
    expect(s).not.toMatch(STANDARD);
  });
  it('links resolve and both processes are covered', () => {
    const procs = new Set(PROCESSES.map((p) => p.slug));
    const tests = new Set(TEST_METHODS.map((t) => t.slug));
    const terms = new Set(GLOSSARY.map((t) => t.slug));
    const calcs = new Set(CALCULATORS.map((c) => c.key));
    for (const x of PROCESS_DEFECTS) {
      expect(procs.has(x.process), x.slug).toBe(true);
      for (const t of x.relatedTests) expect(tests.has(t), `${x.slug} -> ${t}`).toBe(true);
      for (const t of x.relatedTerms) expect(terms.has(t), `${x.slug} -> ${t}`).toBe(true);
      for (const c of x.relatedCalculators) expect(calcs.has(c), `${x.slug} -> ${c}`).toBe(true);
    }
    expect(PROCESS_DEFECTS.filter((x) => x.process === 'injection-molding').length).toBeGreaterThanOrEqual(8);
    expect(PROCESS_DEFECTS.filter((x) => x.process === 'extrusion').length).toBeGreaterThanOrEqual(5);
  });
});

describe('MFI shift guide', () => {
  it('bilingual, draft, qualitative, links resolve, each polymer once', () => {
    const tests = new Set(TEST_METHODS.map((t) => t.slug));
    const seen = new Set<string>();
    expect(MFI_TESTING_RULES.tr.length).toBe(MFI_TESTING_RULES.en.length);
    for (const g of MFI_SHIFTS) {
      expect(['draft', 'reviewed']).toContain(g.review);
      for (const k of ['up', 'down', 'checks'] as const) {
        expect(g[k].en.length, `${g.slug}.${k}`).toBeGreaterThan(0);
        expect(g[k].tr.length, `${g.slug}.${k}`).toBe(g[k].en.length);
      }
      for (const p of g.polymers) { expect(seen.has(p), p).toBe(false); seen.add(p); }
      for (const t of g.relatedTests) expect(tests.has(t), `${g.slug} -> ${t}`).toBe(true);
    }
    const s = JSON.stringify([MFI_SHIFTS, MFI_TESTING_RULES]);
    expect(s).not.toMatch(NUMERIC_WITH_UNIT);
    expect(s).not.toMatch(STANDARD);
  });
});

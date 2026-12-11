import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ADDITIVES, ADDITIVE_GROUPS, EFFECT_AREAS, GLOSSARY, RECYCLING_TOPICS, RECYCLED_POLYMERS, RECYCLING_PROBLEMS, RECYCLING_QC, TEST_METHODS } from '../src';
import { CALCULATORS } from '../../calc/src';

const seed = readFileSync(new URL('../../../supabase/seed.sql', import.meta.url), 'utf8');
const polymers = new Set([...seed.matchAll(/\('([a-z0-9-]+)', '[A-Z0-9]+', '(?:commodity-plastics|engineering-plastics|high-performance-polymers|thermosets|elastomers|biopolymers)'/g)].map((m) => m[1]));
const tests = new Set(TEST_METHODS.map((t) => t.slug));
const calcs = new Set(CALCULATORS.map((c) => c.key));
const terms = new Set(GLOSSARY.map((t) => t.slug));

function bilingual(obj: unknown, path: string) {
  if (obj && typeof obj === 'object' && 'en' in obj && 'tr' in obj) {
    const { en, tr } = obj as { en: unknown; tr: unknown };
    if (Array.isArray(en)) {
      expect(Array.isArray(tr) && tr.length === en.length && en.length > 0, path).toBe(true);
      for (const s of [...en, ...(tr as unknown[])]) expect(typeof s === 'string' && s.trim().length > 0, path).toBe(true);
    } else {
      expect(typeof en === 'string' && en.trim() !== '' && typeof tr === 'string' && tr.trim() !== '', path).toBe(true);
    }
    return;
  }
  if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) bilingual(v, `${path}.${k}`);
}

// Qualitative only: no number + unit, no standard numbers (ISO/ASTM/DIN/EN/UL + digits).
const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|kJ|J\/m|g\/cm|kg\/m|%|g\/10|phr|ppm|µm|mm)/;
const STANDARD = /\b(?:ISO|ASTM|DIN|EN|UL|IEC)\s?-?\d/;

describe('Module 7 + 8 content', () => {
  const all = { ADDITIVES, RECYCLING_TOPICS, RECYCLED_POLYMERS, RECYCLING_PROBLEMS, RECYCLING_QC };
  for (const [name, items] of Object.entries(all)) {
    it(`${name}: unique slugs, bilingual, draft-labelled, no numbers or standards`, () => {
      const slugs = items.map((i) => i.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const i of items) {
        bilingual(i, `${name}.${i.slug}`);
        expect(['draft', 'reviewed']).toContain(i.review);
      }
      expect(JSON.stringify(items)).not.toMatch(NUMERIC_WITH_UNIT);
      expect(JSON.stringify(items)).not.toMatch(STANDARD);
    });
  }

  it('additives: every effect area once, valid groups, links resolve', () => {
    for (const a of ADDITIVES) {
      expect(ADDITIVE_GROUPS).toContain(a.group);
      expect(a.effects.map((e) => e.area).sort(), a.slug).toEqual([...EFFECT_AREAS].sort());
      for (const p of a.typicalPolymers) expect(polymers.has(p), `${a.slug} -> ${p}`).toBe(true);
      for (const t of a.relatedTests ?? []) expect(tests.has(t), `${a.slug} -> ${t}`).toBe(true);
      for (const c of a.relatedCalculators ?? []) expect(calcs.has(c), `${a.slug} -> ${c}`).toBe(true);
      for (const t of a.relatedTerms ?? []) expect(terms.has(t), `${a.slug} -> ${t}`).toBe(true);
    }
  });

  it('recycling: links resolve, a polymer is covered by at most one guide', () => {
    const seen = new Set<string>();
    for (const r of RECYCLED_POLYMERS) {
      for (const p of r.polymers) {
        expect(polymers.has(p), `${r.slug} -> ${p}`).toBe(true);
        expect(seen.has(p), p).toBe(false);
        seen.add(p);
      }
      for (const t of r.relatedTests) expect(tests.has(t), `${r.slug} -> ${t}`).toBe(true);
    }
    for (const x of [...RECYCLING_TOPICS, ...RECYCLING_PROBLEMS]) for (const t of x.relatedTests ?? []) expect(tests.has(t), `${x.slug} -> ${t}`).toBe(true);
    for (const q of RECYCLING_QC) if (q.testMethod) expect(tests.has(q.testMethod), q.slug).toBe(true);
  });
});

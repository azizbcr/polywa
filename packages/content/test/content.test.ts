import { describe, expect, it } from 'vitest';
import { GLOSSARY, PROCESSES, TEST_METHODS, POLYMER_OVERVIEWS } from '../src';
import { CALCULATORS } from '../../calc/src';
import { readFileSync } from 'node:fs';

const seed = readFileSync(new URL('../../../supabase/seed.sql', import.meta.url), 'utf8');
const seedPolymers = new Set([...seed.matchAll(/\('([a-z0-9-]+)', '[^']+', '(?:commodity-plastics|engineering-plastics|high-performance-polymers|thermosets|elastomers|biopolymers)'/g)].map((m) => m[1]));
const calcKeys = new Set(CALCULATORS.map((c) => c.key));
const processSlugs = new Set(PROCESSES.map((p) => p.slug));
const termSlugs = new Set(GLOSSARY.map((t) => t.slug));

/** Walk every string; both locales must be present and non-empty, array lengths must match. */
function checkBilingual(obj: unknown, path: string) {
  if (obj && typeof obj === 'object' && 'en' in obj && 'tr' in obj) {
    const { en, tr } = obj as { en: unknown; tr: unknown };
    if (Array.isArray(en)) {
      expect(Array.isArray(tr), path).toBe(true);
      expect((tr as unknown[]).length, `${path} length`).toBe(en.length);
      expect(en.length, path).toBeGreaterThan(0);
    } else {
      expect(typeof en === 'string' && en.trim().length > 0, `${path}.en`).toBe(true);
      expect(typeof tr === 'string' && (tr as string).trim().length > 0, `${path}.tr`).toBe(true);
    }
    return;
  }
  if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) checkBilingual(v, `${path}.${k}`);
}

// Qualitative only: no number followed by a property unit.
const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|kJ|J\/m|g\/cm|kg\/m|%|g\/10)/;

describe('starter content', () => {
  const all = { GLOSSARY, PROCESSES, TEST_METHODS, POLYMER_OVERVIEWS };
  for (const [name, items] of Object.entries(all)) {
    it(`${name}: unique slugs, bilingual, draft-labelled`, () => {
      const slugs = items.map((i) => i.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const i of items) {
        checkBilingual(i, `${name}.${i.slug}`);
        expect(['draft', 'reviewed']).toContain(i.review);
      }
    });
    it(`${name}: contains no numeric property values`, () => {
      expect(JSON.stringify(items)).not.toMatch(NUMERIC_WITH_UNIT);
    });
  }

  it('glossary cross-links resolve', () => {
    for (const t of GLOSSARY) for (const r of t.related ?? []) expect(termSlugs.has(r), `${t.slug} -> ${r}`).toBe(true);
  });

  it('process and polymer references resolve', () => {
    expect(seedPolymers.size).toBe(133);
    for (const p of PROCESSES) {
      for (const s of p.typicalPolymers) expect(seedPolymers.has(s), `${p.slug} -> ${s}`).toBe(true);
      for (const c of p.relatedCalculators ?? []) expect(calcKeys.has(c), `${p.slug} -> ${c}`).toBe(true);
    }
    for (const o of POLYMER_OVERVIEWS) {
      expect(seedPolymers.has(o.slug), o.slug).toBe(true);
      for (const s of o.processes) expect(processSlugs.has(s), `${o.slug} -> ${s}`).toBe(true);
    }
    // Every polymer in the index has an overview.
    expect(POLYMER_OVERVIEWS.length).toBe(133);
    expect(new Set(POLYMER_OVERVIEWS.map((o) => o.slug)).size).toBe(POLYMER_OVERVIEWS.length);
  });
});

import { describe, expect, it } from 'vitest';
import { PROCESS_DEEP_DIVES, PROCESSES, POLYMER_INDEX } from '../src';

const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|bar|rpm|kJ|J\/m|g\/cm|kg\/m|%|g\/10)/;

function bilingual(obj: unknown, path: string) {
  if (obj && typeof obj === 'object' && 'en' in obj && 'tr' in obj) {
    const { en, tr } = obj as { en: unknown; tr: unknown };
    if (Array.isArray(en)) expect((tr as unknown[]).length, path).toBe(en.length);
    else expect(typeof tr === 'string' && tr.length > 0, path).toBe(true);
    return;
  }
  if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) bilingual(v, `${path}.${k}`);
}

describe('process deep dives', () => {
  for (const d of PROCESS_DEEP_DIVES) {
    it(`${d.slug}: known process, bilingual, qualitative, known polymers`, () => {
      expect(PROCESSES.some((p) => p.slug === d.slug)).toBe(true);
      bilingual(d, d.slug);
      expect(JSON.stringify(d)).not.toMatch(NUMERIC_WITH_UNIT);
      expect(d.stages.length).toBeGreaterThanOrEqual(3);
      const known = new Set(POLYMER_INDEX.map((p) => p.slug));
      for (const p of d.products) for (const s of p.polymers) expect(known.has(s), s).toBe(true);
    });
  }
});

import { CAR_PARTS } from '../src';
describe('car parts', () => {
  it('bilingual, qualitative, known polymers, unique keys', () => {
    const known = new Set(POLYMER_INDEX.map((p) => p.slug));
    expect(new Set(CAR_PARTS.map((p) => p.key)).size).toBe(CAR_PARTS.length);
    for (const p of CAR_PARTS) {
      bilingual(p, p.key);
      for (const s of p.polymers) expect(known.has(s), `${p.key}:${s}`).toBe(true);
    }
    expect(JSON.stringify(CAR_PARTS)).not.toMatch(NUMERIC_WITH_UNIT);
  });
});

import { MARKET_SCENES, MARKETS } from '../src';
describe('market scenes', () => {
  for (const [slug, scene] of Object.entries(MARKET_SCENES)) {
    it(`${slug}: known market and polymers, bilingual, areas used`, () => {
      expect(MARKETS.some((m) => m.slug === slug)).toBe(true);
      const known = new Set(POLYMER_INDEX.map((p) => p.slug));
      const areas = new Set(scene.areas.map((a) => a.key));
      expect(new Set(scene.parts.map((p) => p.key)).size).toBe(scene.parts.length);
      bilingual(scene, slug);
      for (const part of scene.parts) {
        expect(areas.has(part.area), `${slug}.${part.key} area`).toBe(true);
        for (const s of part.polymers) expect(known.has(s), `${slug}.${part.key}:${s}`).toBe(true);
      }
      expect(JSON.stringify(scene)).not.toMatch(NUMERIC_WITH_UNIT);
    });
  }
});

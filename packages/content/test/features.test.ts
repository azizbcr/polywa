import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLOSSARY, PROCESSES, TEST_METHODS, POLYMER_INDEX, POLYMER_TIPS, RECOMMENDER_NEEDS, POLYMER_FITS, EXAMPLE_QUERIES, recommend, parseNeeds, POLYMER_ALIASES, matchesSearch, polymerSearchText } from '../src';

const seed = readFileSync(new URL('../../../supabase/seed.sql', import.meta.url), 'utf8');
const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|kJ|J\/m|g\/cm|kg\/m|%|g\/10)/;

describe('polymer index', () => {
  it('mirrors the seed (slug, abbreviation, category, class, names)', () => {
    expect(POLYMER_INDEX.length).toBe(32);
    for (const p of POLYMER_INDEX) {
      expect(seed, p.slug).toContain(`('${p.slug}', '${p.abbreviation}', '${p.category}'`);
      expect(seed, p.slug).toContain(`'${p.structureClass}', `);
      expect(seed).toContain(`('${p.slug}', 'en', '${p.name.en}')`);
      expect(seed).toContain(`('${p.slug}', 'tr', '${p.name.tr}')`);
    }
  });
});

describe('tips', () => {
  it('bilingual, draft, qualitative, links resolve', () => {
    const slugs = new Set<string>();
    for (const t of POLYMER_TIPS) {
      expect(slugs.has(t.slug)).toBe(false);
      slugs.add(t.slug);
      for (const k of ['title', 'body'] as const) for (const l of ['en', 'tr'] as const) expect(t[k][l].trim().length).toBeGreaterThan(0);
      if (t.link) {
        const pool = { polymer: POLYMER_INDEX, process: PROCESSES, test: TEST_METHODS, term: GLOSSARY }[t.link.type];
        expect(pool.some((x) => x.slug === t.link!.slug), `${t.slug} -> ${t.link.slug}`).toBe(true);
      }
    }
    expect(JSON.stringify(POLYMER_TIPS)).not.toMatch(NUMERIC_WITH_UNIT);
  });
});

describe('test instruments', () => {
  it('every method names its instrument in both languages', () => {
    for (const m of TEST_METHODS) {
      expect(m.instrument.en.length).toBeGreaterThan(0);
      expect(m.instrument.tr.length).toBeGreaterThan(0);
    }
  });
});

describe('recommender', () => {
  const slugs = POLYMER_INDEX.map((p) => p.slug);
  const needKeys = new Set(RECOMMENDER_NEEDS.map((n) => n.key));

  it('fits only reference known polymers and needs', () => {
    for (const [slug, f] of Object.entries(POLYMER_FITS)) {
      expect(slugs, slug).toContain(slug);
      for (const k of Object.keys(f)) expect(needKeys.has(k), k).toBe(true);
    }
    expect(JSON.stringify(RECOMMENDER_NEEDS)).not.toMatch(NUMERIC_WITH_UNIT);
  });

  it('parses the motivating Turkish request', () => {
    expect(parseNeeds('Yüksek MFI’lı, darbe değeri iyi bir malzeme istiyorum')).toEqual(['high_flow', 'impact']);
    expect(parseNeeds('ŞEFFAF ve TOK')).toEqual(['impact', 'transparency']);
    expect(parseNeeds('stok durumu')).toEqual([]); // "tok" only at a word start
    for (const q of EXAMPLE_QUERIES) {
      expect(parseNeeds(q.en).length, q.en).toBeGreaterThan(0);
      expect(parseNeeds(q.tr).length, q.tr).toBeGreaterThan(0);
    }
  });

  it('groups full fits first and never lists polymers with no fit', () => {
    const r = recommend(['high_flow', 'impact'], slugs);
    expect(r[0]!.group).toBe('all');
    const all = r.filter((x) => x.group === 'all').map((x) => x.slug);
    expect(all).toEqual(expect.arrayContaining(['pp', 'abs', 'pc', 'ps']));
    expect(all).not.toContain('ptfe');
    expect(r.every((x) => x.met > 0)).toBe(true);
    const order = { all: 0, partial: 1, conflict: 2 };
    for (let i = 1; i < r.length; i++) expect(order[r[i - 1]!.group]).toBeLessThanOrEqual(order[r[i]!.group]);
    expect(recommend([], slugs)).toEqual([]);
  });

  it('does not list PLA as a full match for heat + transparency (clear PLA is not heat resistant)', () => {
    const r = recommend(['heat', 'transparency'], slugs);
    const pla = r.find((x) => x.slug === 'pla');
    expect(pla?.group).not.toBe('all');
    expect(r.filter((x) => x.group === 'all').map((x) => x.slug)).toContain('psu');
  });
});

describe('polymer search', () => {
  const find = (q: string) => POLYMER_INDEX.filter((p) => matchesSearch(q, polymerSearchText(p.slug))).map((p) => p.slug);
  it('finds polymers by everyday names in both languages', () => {
    expect(find('naylon')).toEqual(['pa6', 'pa66']);
    expect(find('Nylon')).toEqual(['pa6', 'pa66']);
    expect(find('pleksi')).toEqual(['pmma']);
    expect(find('teflon')).toEqual(['ptfe']);
    expect(find('polycarbonate')).toEqual(['pc']);
    expect(find('polikarbonat')).toEqual(['pc']);
  });
  it('ignores Turkish letters, case and spaces', () => {
    expect(find('POLİSÜLFON')).toEqual(['psu']);
    expect(find('polisulfon')).toEqual(['psu']);
    expect(find('pa 66')).toContain('pa66');
    expect(find('kaucuk')).toEqual(['epdm', 'nbr', 'sbr']);
  });
  it('every alias key is a known polymer', () => {
    const slugs = new Set(POLYMER_INDEX.map((p) => p.slug));
    for (const k of Object.keys(POLYMER_ALIASES)) expect(slugs.has(k), k).toBe(true);
  });
});

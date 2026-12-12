import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLOSSARY, PROCESSES, TEST_METHODS, POLYMER_INDEX, POLYMER_TIPS, RECOMMENDER_NEEDS, POLYMER_FITS, EXAMPLE_QUERIES, FIT_REASONS, rankPolymers, recommend, parseNeeds, unmatchedWords, POLYMER_ALIASES, matchesSearch, polymerSearchText } from '../src';

const seed = readFileSync(new URL('../../../supabase/seed.sql', import.meta.url), 'utf8');
const NUMERIC_WITH_UNIT = /\d+(?:[.,]\d+)?\s?(?:°C|°F|MPa|GPa|kJ|J\/m|g\/cm|kg\/m|%|g\/10)/;

describe('polymer index', () => {
  it('mirrors the seed (slug, abbreviation, category, class, names)', () => {
    expect(POLYMER_INDEX.length).toBe(257);
    expect(new Set(POLYMER_INDEX.map((p) => p.slug)).size).toBe(POLYMER_INDEX.length);
    for (const p of POLYMER_INDEX) {
      expect(seed, p.slug).toContain(`('${p.slug}', '${p.abbreviation}', '${p.category}'`);
      expect(seed, p.slug).toContain(`'${p.structureClass}', `);
      expect(seed, p.slug).toMatch(new RegExp(`\\('${p.slug}', '${p.abbreviation}', '[a-z-]+', '[^']+', '${p.structureClass}', '${p.morphology}'\\)`));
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
    // MFI is a grade property, so no family is an unconditional match: everything that fits is in 'grades'.
    expect(r[0]!.group).toBe('grades');
    const viaGrades = r.filter((x) => x.group === 'grades').map((x) => x.slug);
    expect(viaGrades).toEqual(expect.arrayContaining(['pp', 'abs', 'pc', 'ps']));
    expect(viaGrades).not.toContain('ptfe');
    expect(r.every((x) => x.met > 0)).toBe(true);
    const all = recommend(['impact', 'transparency'], slugs).filter((x) => x.group === 'all').map((x) => x.slug);
    expect(all).toEqual(expect.arrayContaining(['pc', 'petg']));
    const order = { all: 0, grades: 1, partial: 2, conflict: 3 };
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
    // Teflon is also a trade name for FEP and PFA (trade-names.ts).
    expect(find('teflon')).toEqual(['ptfe', 'fep', 'pfa']);
    // Blends with PC also match, but plain PC comes first.
    expect(find('polycarbonate')[0]).toBe('pc');
    expect(find('polikarbonat')[0]).toBe('pc');
  });
  it('ignores Turkish letters, case and spaces', () => {
    expect(find('POLİSÜLFON')).toEqual(['psu']);
    expect(find('polisulfon')).toEqual(['psu']);
    expect(find('pa 66')).toContain('pa66');
    expect(find('kaucuk')).toEqual(expect.arrayContaining(['epdm', 'nbr', 'sbr', 'nr', 'vmq']));
  });
  it('every alias key is a known polymer', () => {
    const slugs = new Set(POLYMER_INDEX.map((p) => p.slug));
    for (const k of Object.keys(POLYMER_ALIASES)) expect(slugs.has(k), k).toBe(true);
  });
});

describe('recommender: new needs and unmatched words', () => {
  const slugs = POLYMER_INDEX.map((p) => p.slug);
  it('recognises food contact, sterilisation, cost and recycling', () => {
    expect(parseNeeds('gıda temaslı, otoklavlanabilir, ucuz ve geri dönüştürülebilir')).toEqual(['food_contact', 'sterilization', 'low_cost', 'recyclable']);
    expect(parseNeeds('food contact, autoclave, low cost, recyclable')).toEqual(['food_contact', 'sterilization', 'low_cost', 'recyclable']);
  });
  it('never makes food contact an unconditional match', () => {
    const r = recommend(['food_contact'], slugs);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.group === 'grades')).toBe(true);
  });
  it('heat + transparent + food contact puts PSU first via grades and keeps PLA out of full matches', () => {
    const r = recommend(['heat', 'transparency', 'food_contact'], slugs);
    expect(r[0]!.slug).toBe('psu');
    expect(r[0]!.group).toBe('grades');
    expect(r.find((x) => x.slug === 'pla')!.group).toBe('conflict');
  });
  it('reports words it did not understand, ignoring filler words and keyword stems', () => {
    expect(unmatchedWords('Darbeye dayanıklı ve şeffaf bir malzeme')).toEqual([]);
    expect(unmatchedWords('şeffaf ve kokusuz bir parça')).toEqual(['kokusuz']);
    expect(unmatchedWords('gıda temaslı, food contact')).toEqual([]);
    expect(unmatchedWords('geri dönüştürülebilir')).toEqual([]);
    expect(unmatchedWords('')).toEqual([]);
  });
});

describe('recommender: scored ranking', () => {
  it('covers far more polymers than the curated table, each derived fit backed by its overview sentence', () => {
    expect(Object.keys(FIT_REASONS).length).toBeGreaterThan(200);
    for (const row of Object.values(FIT_REASONS))
      for (const r of Object.values(row)) if (r.source === 'overview') expect(r.text?.en.length).toBeGreaterThan(0);
  });
  it('never makes melt flow or food contact unconditional', () => {
    for (const row of Object.values(FIT_REASONS)) {
      expect(row.high_flow?.level).not.toBe('strong');
      expect(row.food_contact?.level).not.toBe('strong');
    }
  });
  it('ranks known full matches first and keeps scores in 0..100', () => {
    const r = rankPolymers(['impact', 'transparency']);
    expect(r.slice(0, 2).map((x) => x.slug)).toEqual(['pc', 'petg']);
    expect(r.every((x) => x.score >= 0 && x.score <= 100)).toBe(true);
  });
  it('excludes a known weakness on a must-have and sorts it last', () => {
    const r = rankPolymers(['heat', 'transparency'], { must: ['heat'] });
    const pla = r.find((x) => x.slug === 'pla');
    expect(pla?.excluded).toBe(true);
    expect(r.findIndex((x) => x.excluded)).toBeGreaterThan(r.findIndex((x) => x.slug === 'psu'));
  });
  it('filters by process and class', () => {
    const r = rankPolymers(['flexibility'], { classes: ['elastomer'] });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => POLYMER_INDEX.find((p) => p.slug === x.slug)!.structureClass === 'elastomer')).toBe(true);
    expect(rankPolymers(['impact'], { process: 'rotational-molding' }).map((x) => x.slug)).toContain('pe');
  });
  it('does not read "low temperature" or "sıcak su" as heat resistance', () => {
    expect(parseNeeds('düşük sıcaklıkta tok')).toEqual(['impact', 'low_temp']);
    expect(parseNeeds('sıcak suya dayanıklı')).toEqual(['hydrolysis']);
  });
});

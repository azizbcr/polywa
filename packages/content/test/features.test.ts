import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLOSSARY, PROCESSES, TEST_METHODS, POLYMER_INDEX, POLYMER_TIPS, RECOMMENDER_NEEDS, POLYMER_FITS, POLYMER_FIT_REASONS, POLYMER_OVERVIEWS, APPLICATION_PRESETS, EXAMPLE_QUERIES, recommend, parseNeeds, parseQuery, tradeOffs, unmatchedWords, POLYMER_ALIASES, matchesSearch, polymerSearchText, chemReasons, fitFor, reasonFor, needLabel } from '../src';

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

describe('recommender: reasons, coverage and free-text priorities', () => {
  const slugs = POLYMER_INDEX.map((p) => p.slug);
  const needKeys = new Set(RECOMMENDER_NEEDS.map((n) => n.key));

  it('covers every polymer in the index (at least the melt-flow statement)', () => {
    for (const s of slugs) expect(POLYMER_FITS[s]?.high_flow, s).toBeDefined();
    const withMore = slugs.filter((s) => Object.keys(POLYMER_FITS[s] ?? {}).length > 1);
    expect(withMore.length).toBeGreaterThan(200);
  });

  it('every reason line is a real overview line, in both languages, with no numbers', () => {
    const lines = new Set(POLYMER_OVERVIEWS.flatMap((o) => [...o.strengths.en, ...o.limitations.en, ...o.strengths.tr, ...o.limitations.tr]));
    for (const [slug, r] of Object.entries(POLYMER_FIT_REASONS)) {
      for (const [need, fr] of Object.entries(r)) {
        expect(needKeys.has(need), need).toBe(true);
        for (const w of fr.why) {
          if (fr.source === 'curated' || fr.source === 'overview') {
            expect(lines.has(w.en), `${slug}.${need}: ${w.en}`).toBe(true);
            expect(lines.has(w.tr), `${slug}.${need}: ${w.tr}`).toBe(true);
          }
        }
        if (fr.hint?.see) expect(slugs, fr.hint.see).toContain(fr.hint.see);
      }
    }
    // Only table reasons (sourced processing sheets) may carry figures; the editorial ones may not.
    const editorial = Object.values(POLYMER_FIT_REASONS).flatMap((r) => Object.values(r).filter((f) => f.source !== 'table'));
    expect(JSON.stringify(editorial)).not.toMatch(NUMERIC_WITH_UNIT);
  });

  it('overview strength and limitation lists are parallel in EN and TR', () => {
    for (const o of POLYMER_OVERVIEWS) {
      expect(o.strengths.tr.length, o.slug).toBe(o.strengths.en.length);
      expect(o.limitations.tr.length, o.slug).toBe(o.limitations.en.length);
    }
  });

  it('curated fits win over overview-derived ones', () => {
    expect(POLYMER_FITS.pc?.impact).toBe('strong');
    expect(POLYMER_FITS.pla?.heat).toBe('weak');
    expect(POLYMER_FIT_REASONS.pp?.impact?.hint?.see).toBe('pp-b');
  });

  it('reads application words, nice-to-have and "not needed" clauses', () => {
    const gear = parseQuery('Dişli için, tercihen ucuz');
    expect(gear.needs).toEqual(expect.arrayContaining(['wear', 'stiffness', 'dimensional', 'low_cost']));
    expect(gear.nice).toEqual(['low_cost']);
    expect(gear.terms.find((t) => t.need === 'wear')?.via).toBe('gear');
    const skip = parseQuery('şeffaf olmasına gerek yok ama ısıya dayanıklı ve tok');
    expect(skip.needs).toEqual(['impact', 'heat']);
    expect(skip.skipped).toEqual(['transparency']);
    expect(parseQuery('food contact').needs).toEqual(['food_contact']); // "contact" is not "conta"
    expect(parseQuery('yağda şişmesin').needs).toEqual(['oil_fuel']); // swelling, not a bottle
    for (const a of APPLICATION_PRESETS) for (const n of a.needs) expect(needKeys.has(n), n).toBe(true);
    expect(unmatchedWords('Dişli için, tercihen ucuz')).toEqual([]);
  });

  it('nice-to-have needs order results but never decide the group', () => {
    const strict = recommend(['transparency', 'low_cost'], slugs);
    const relaxed = recommend(['transparency', 'low_cost'], slugs, ['low_cost']);
    const g = (r: typeof strict, s: string) => r.find((x) => x.slug === s)?.group;
    expect(g(relaxed, 'pc')).toBe('all');
    expect(g(strict, 'pc')).not.toBe('all');
  });

  it('trade-offs list limitations not already given as a reason', () => {
    const t = tradeOffs('pc', ['impact']);
    expect(t.length).toBeGreaterThan(0);
    const shown = POLYMER_FIT_REASONS.pc!.impact!.why.map((w) => w.en);
    for (const x of t) expect(shown).not.toContain(x.en);
  });
});

describe('recommender: chemical and drying needs', () => {
  it('reads named chemicals into chem: needs and keeps the general need out', () => {
    const q = parseQuery('motor altı, asetona dayanıklı, benzin');
    expect(q.needs).toContain('chem:acetone');
    expect(q.needs).toContain('chem:petrol');
    expect(q.terms.find((t) => t.need === 'chem:acetone')?.via).toBe('chemical');
  });
  it('does not split "çamaşır suyu" at "ama"', () => {
    expect(parseQuery('çamaşır suyu').needs).toContain('chem:sodium-hypochlorite');
  });
  it('chemical fits come from the tables with one line per source', () => {
    const r = chemReasons('acetone');
    expect(Object.keys(r).length).toBeGreaterThan(10);
    for (const f of Object.values(r)) {
      expect(f.source).toBe('table');
      expect(f.why.length).toBeGreaterThan(0);
      expect(f.link).toMatch(/^\/chemical-resistance\?p=/);
    }
    expect(fitFor('ptfe', 'chem:acetone')).toBe('strong');
  });
  it('no_drying comes from processing sheets', () => {
    expect(parseQuery('kurutmasız').needs).toEqual(['no_drying']);
    expect(reasonFor('pa6', 'no_drying')?.level).not.toBe('strong');
    expect(needLabel('chem:acetone').tr).toBe('Aseton dayanımı');
  });
});

import { describe, expect, it } from 'vitest';
import { CHEMICALS, CHEMICAL_GROUPS, POLYMER_INDEX, RESISTANCE_RECORDS, RESISTANCE_SOURCES, dropsWithHeat, resistanceFor, resistanceVerdict } from '../src';
import { parseResistanceTable } from '../src/chemical-resistance';

describe('chemical resistance', () => {
  it('every record points at a known polymer, chemical and source', () => {
    const polymers = new Set(POLYMER_INDEX.map((p) => p.slug));
    const chemicals = new Set(CHEMICALS.map((x) => x.slug));
    const sources = new Set(RESISTANCE_SOURCES.map((s) => s.id));
    for (const r of RESISTANCE_RECORDS) {
      expect(polymers.has(r.polymer), r.polymer).toBe(true);
      expect(chemicals.has(r.chemical), r.chemical).toBe(true);
      expect(sources.has(r.source), r.source).toBe(true);
    }
  });
  it('no source rates the same case twice', () => {
    const keys = RESISTANCE_RECORDS.map((r) => [r.source, r.polymer, r.chemical, r.concentration, r.tempC].join('|'));
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });
  it('every chemical has data, a known group and a unique slug', () => {
    const groups = new Set(CHEMICAL_GROUPS.map((g) => g.slug));
    expect(new Set(CHEMICALS.map((x) => x.slug)).size).toBe(CHEMICALS.length);
    for (const x of CHEMICALS) {
      expect(groups.has(x.group)).toBe(true);
      expect(RESISTANCE_RECORDS.some((r) => r.chemical === x.slug), x.slug).toBe(true);
    }
  });
  it('sources link to the published table', () => {
    for (const s of RESISTANCE_SOURCES) expect(s.url).toMatch(/^https:\/\//);
  });
  it('gives no verdict without data and does not average disagreement', () => {
    expect(resistanceVerdict(resistanceFor('pla', 'acetone'))).toBe('none');
    const r = { polymer: 'pp', chemical: 'acetone', concentration: '', tempC: 20, source: 'waters-farr', code: 'S' } as const;
    expect(resistanceVerdict([{ ...r, level: 'resistant' }, { ...r, level: 'not' }])).toBe('depends');
    // A rating published only for a hot liquid says nothing about room temperature.
    expect(resistanceVerdict([{ ...r, tempC: 60, level: 'not' }])).toBe('none');
  });
  it('answers a family with the records of its types', () => {
    expect(new Set(resistanceFor('pvc', 'acetone').map((r) => r.polymer))).toEqual(new Set(['pvc-u', 'pvc-p']));
    expect(new Set(resistanceFor('pom', 'acetone').map((r) => r.polymer))).toEqual(new Set(['pom-c', 'pom-h']));
  });
  it('answers rubbers and epoxy from their sources', () => {
    const v = (p: string, c: string) => resistanceVerdict(resistanceFor(p, c));
    expect(v('nbr', 'petrol')).toBe('resistant');
    expect(v('nbr', 'acetone')).toBe('not');
    expect(v('epdm', 'petrol')).toBe('not');
    expect(v('nr', 'toluene')).toBe('not');
    expect(v('epoxy', 'acetone')).toBe('not');
    expect(v('epoxy', 'sulfuric-acid')).toBe('depends');
    // Listed by Trelleborg only as water at 80 °C.
    expect(v('pur', 'water')).toBe('none');
  });
  it('flags ratings that drop with heat', () => {
    expect(dropsWithHeat(resistanceFor('pp', 'nitric-acid'))).toBe(true);
    expect(dropsWithHeat(resistanceFor('pp', 'water'))).toBe(false);
  });
  it('refuses rows with a missing or unknown cell', () => {
    const t = { source: 'waters-farr', columns: [{ polymer: 'pp', tempC: 20 }, { polymer: 'pp', tempC: 60 }] };
    expect(() => parseResistanceTable({ ...t, rows: 'acetone | | S' })).toThrow();
    expect(() => parseResistanceTable({ ...t, rows: 'acetone | | S Q' })).toThrow();
    expect(parseResistanceTable({ ...t, rows: 'acetone | | S -' })).toHaveLength(1);
  });
});

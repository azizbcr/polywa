import { describe, expect, it } from 'vitest';
import { buildComparison, isSameEverywhere, onlyDifferences, parseSelection, pickValue, radarAxes, referenceGrade, filledGradeIds, representative, type PropertyDef, type ValueRecord } from './compare';

// Synthetic fixtures for logic tests only. These numbers are NOT material data.
const def = (key: string, over: Partial<PropertyDef> = {}): PropertyDef => ({
  key, group: 'mechanical', name: key, valueKind: 'numeric', unit: 'MPa', comparable: true, sortOrder: 0, ...over,
});
let n = 0;
const val = (key: string, over: Partial<ValueRecord> = {}): ValueRecord => ({
  id: `v${n++}`, key, is_generic: true, value_min: null, value_max: null, value_typical: 1, value_text: null, unit: 'MPa',
  test_temperature_c: null, test_conditions: null, specimen_conditioning: null, standard: null,
  verification_status: 'verified', is_demo: false, ...over,
});
const status = (defs: PropertyDef[], vals: ValueRecord[][], key: string) =>
  buildComparison(defs, vals).flatMap((g) => g.rows).find((r) => r.def.key === key)!.status;

describe('parseSelection', () => {
  it('dedupes, lowercases, caps at 4 and drops junk', () => {
    expect(parseSelection('pp, ABS,pp,../x,pc,pa6,pom')).toEqual(['pp', 'abs', 'pc', 'pa6']);
  });
  it('drops unknown slugs when a known set is given', () => {
    expect(parseSelection(['pp,nope', 'abs'], new Set(['pp', 'abs']))).toEqual(['pp', 'abs']);
  });
  it('handles empty input', () => expect(parseSelection(undefined)).toEqual([]));
});

describe('representative / pickValue', () => {
  it('uses typical, else closed-range midpoint, else null', () => {
    expect(representative({ value_typical: 5, value_min: 1, value_max: 2 })).toBe(5);
    expect(representative({ value_typical: null, value_min: 2, value_max: 4 })).toBe(3);
    expect(representative({ value_typical: null, value_min: 2, value_max: null })).toBeNull();
  });
  it('prefers verified, ignores grade-specific and deprecated', () => {
    const vs = [val('a', { verification_status: 'unverified' }), val('a', { verification_status: 'verified', id: 'win' }), val('a', { is_generic: false }), val('a', { verification_status: 'deprecated' })];
    expect(pickValue(vs, 'a')!.id).toBe('win');
    expect(pickValue([val('a', { is_generic: false })], 'a')).toBeNull();
  });
});

describe('grade fallback', () => {
  it('picks the grade with the most values as the reference grade', () => {
    const vs = [val('a', { is_generic: false, grade_id: 'g2' }), val('a', { is_generic: false, grade_id: 'g1' }), val('b', { is_generic: false, grade_id: 'g1' }), val('c')];
    expect(referenceGrade(vs)).toBe('g1');
    expect(referenceGrade([val('a')])).toBeNull();
  });
  it('never lets a filled grade (GF30 etc.) stand in for the base polymer', () => {
    const vs = [val('a', { is_generic: false, grade_id: 'gf' }), val('b', { is_generic: false, grade_id: 'gf' }), val('a', { is_generic: false, grade_id: 'plain' })];
    const filled = filledGradeIds([{ id: 'gf', filler_summary: '30 % glass fibre' }, { id: 'plain', filler_summary: null }, { id: 'x', filler_summary: '  ' }]);
    expect([...filled]).toEqual(['gf']);
    expect(referenceGrade(vs)).toBe('gf');
    expect(referenceGrade(vs, filled)).toBe('plain');
    expect(referenceGrade([vs[0]!, vs[1]!], filled)).toBeNull();
  });
  it('uses the reference grade only when there is no generic value, and never another grade', () => {
    const vs = [val('a', { id: 'gen' }), val('a', { is_generic: false, grade_id: 'g1', id: 'g1a' }), val('b', { is_generic: false, grade_id: 'g1', id: 'g1b' }), val('c', { is_generic: false, grade_id: 'g2', id: 'g2c' })];
    expect(pickValue(vs, 'a', 'g1')!.id).toBe('gen');
    expect(pickValue(vs, 'b', 'g1')!.id).toBe('g1b');
    expect(pickValue(vs, 'c', 'g1')).toBeNull();
    const cells = buildComparison([def('b'), def('c')], [vs]).flatMap((g) => g.rows).map((r) => r.cells[0]);
    expect(cells.map((c) => (c!.kind === 'value' ? c!.value.id : 'missing'))).toEqual(['g1b', 'missing']);
  });
});

describe('row status', () => {
  const d = [def('a')];
  it('no data / incomplete — never filled in', () => {
    expect(status(d, [[], []], 'a')).toBe('no_data');
    const blocks = buildComparison(d, [[val('a')], []]);
    expect(blocks[0]!.rows[0]!.status).toBe('incomplete');
    expect(blocks[0]!.rows[0]!.cells[1]).toEqual({ kind: 'missing' });
  });
  it('condition-dependent definitions are never comparable', () => {
    expect(status([def('a', { comparable: false })], [[val('a')], [val('a')]], 'a')).toBe('condition_dependent');
  });
  it('unit mismatch', () => expect(status(d, [[val('a')], [val('a', { unit: 'GPa' })]], 'a')).toBe('unit_mismatch'));
  it('different test conditions', () => {
    expect(status(d, [[val('a', { test_temperature_c: 23 })], [val('a', { test_temperature_c: 80 })]], 'a')).toBe('conditions_differ');
    expect(status(d, [[val('a', { standard: { body: 'ISO', designation: '527' } })], [val('a', { standard: { body: 'ASTM', designation: 'D638' } })]], 'a')).toBe('conditions_differ');
  });
  it('unverified values are shown but not comparable', () => {
    expect(status(d, [[val('a')], [val('a', { verification_status: 'in_review' })]], 'a')).toBe('unverified');
  });
  it('text and open-ended values are qualitative', () => {
    expect(status([def('a', { valueKind: 'rating' })], [[val('a')], [val('a')]], 'a')).toBe('qualitative');
    expect(status(d, [[val('a', { value_typical: null, value_min: 3 })], [val('a')]], 'a')).toBe('qualitative');
  });
  it('comparable when everything lines up', () => expect(status(d, [[val('a')], [val('a')]], 'a')).toBe('comparable'));
});

describe('grouping and radar', () => {
  it('orders mechanical, thermal, chemical first and counts rows with data', () => {
    const defs = [def('p', { group: 'physical' }), def('c', { group: 'chemical', valueKind: 'rating' }), def('t', { group: 'thermal' }), def('m')];
    const blocks = buildComparison(defs, [[val('m')], []]);
    expect(blocks.map((b) => b.group)).toEqual(['mechanical', 'thermal', 'chemical', 'physical']);
    expect(blocks[0]!.withData).toBe(1);
    expect(blocks[1]!.withData).toBe(0);
  });
  it('plots only comparable rows, scaled within the selection', () => {
    const defs = [def('a'), def('b'), def('c', { unit: '°C' })];
    const vals = [
      [val('a', { value_typical: 10 }), val('b', { value_typical: 4 }), val('c', { value_typical: -20, unit: '°C' })],
      [val('a', { value_typical: 20 }), val('b', { verification_status: 'unverified' }), val('c', { value_typical: 80, unit: '°C' })],
    ];
    const axes = radarAxes(buildComparison(defs, vals));
    expect(axes.map((a) => a.key)).toEqual(['a', 'c']);
    expect(axes[0]!.scaled).toEqual([0.5, 1]);
    expect(axes[1]!.scaled).toEqual([0.15, 1]);
  });
});

describe('only differences', () => {
  const defs = [def('same'), def('diff'), def('empty'), def('partial'), def('flame', { group: 'flammability', valueKind: 'text', unit: null })];
  const a = [val('same', { value_typical: 5 }), val('diff', { value_typical: 5 }), val('partial'), val('flame', { value_typical: null, value_text: 'HB', unit: null })];
  const b = [val('same', { value_typical: 5 }), val('diff', { value_typical: 6 }), val('flame', { value_typical: null, value_text: 'hb', unit: null })];
  const blocks = buildComparison(defs, [a, b]);
  it('detects rows with the same value everywhere (case-insensitive text)', () => {
    const rows = blocks.flatMap((g) => g.rows);
    expect(isSameEverywhere(rows.find((r) => r.def.key === 'same')!)).toBe(true);
    expect(isSameEverywhere(rows.find((r) => r.def.key === 'diff')!)).toBe(false);
    expect(isSameEverywhere(rows.find((r) => r.def.key === 'partial')!)).toBe(false);
    expect(isSameEverywhere(rows.find((r) => r.def.key === 'flame')!)).toBe(true);
  });
  it('keeps differing and partial rows, drops same and empty rows and empty groups', () => {
    const d = onlyDifferences(blocks);
    expect(d.flatMap((g) => g.rows).map((r) => r.def.key)).toEqual(['diff', 'partial']);
    expect(d.map((g) => g.group)).toEqual(['mechanical']);
    expect(d[0]!.withData).toBe(2);
  });
});

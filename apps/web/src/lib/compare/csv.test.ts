import { describe, expect, it } from 'vitest';
import { buildComparison, type PropertyDef, type ValueRecord } from './compare';
import { buildCompareCsv, type CompareCsvLabels } from './csv';

// Synthetic fixtures for logic tests only. These numbers are NOT material data.
const def = (key: string, over: Partial<PropertyDef> = {}): PropertyDef => ({ key, group: 'mechanical', name: key, valueKind: 'numeric', unit: 'MPa', comparable: true, sortOrder: 0, ...over });
const val = (key: string, over: Partial<ValueRecord> = {}): ValueRecord => ({
  id: key + Math.random(), key, is_generic: true, value_min: null, value_max: null, value_typical: 1, value_text: null, unit: 'MPa',
  test_temperature_c: null, test_conditions: null, specimen_conditioning: null, standard: null, verification_status: 'in_review', is_demo: false, ...over,
});
const labels: CompareCsvLabels = {
  groupHeader: 'Group', group: (g) => `G:${g}`, status: (s) => `S:${s}`, property: 'Property', unit: 'Unit', value: 'Value',
  verification: 'Status', conditions: 'Conditions', source: 'Source', missing: 'no data', disclaimer: 'Not verified',
};

describe('compare CSV', () => {
  const blocks = buildComparison([def('a'), def('r', { group: 'electrical', unit: 'Ω·cm' })], [
    [val('a', { value_typical: 1.5, test_conditions: '50 mm/min', source: { title: 'Page', url: 'https://x.test/p' } }), val('r', { value_typical: 1e14, unit: 'Ω·cm' })],
    [val('a', { value_min: 2, value_max: 3, value_typical: null })],
  ]);
  it('writes Turkish dialect: semicolons, decimal commas, plain numbers, BOM', () => {
    const csv = buildCompareCsv(blocks, ['X', 'Y'], { locale: 'tr', labels });
    expect(csv.startsWith('﻿')).toBe(true);
    const lines = csv.slice(1).split('\r\n');
    expect(lines[0]).toBe('Group;Property;Unit;X: Value;X: Status;X: Conditions;X: Source;Y: Value;Y: Status;Y: Conditions;Y: Source');
    expect(lines[1]).toBe('G:mechanical;a;MPa;1,5;S:in_review;50 mm/min;Page https://x.test/p;2 – 3;S:in_review;;');
    expect(lines[2]).toBe('G:electrical;r;Ω·cm;100000000000000;S:in_review;;;no data;;;');
  });
  it('uses commas and decimal points in English', () => {
    const csv = buildCompareCsv(blocks, ['X', 'Y'], { locale: 'en', labels });
    expect(csv.split('\r\n')[1]).toBe('G:mechanical,a,MPa,1.5,S:in_review,50 mm/min,Page https://x.test/p,2 – 3,S:in_review,,');
  });
  it('neutralises spreadsheet formulas', () => {
    const b = buildComparison([def('=cmd')], [[val('=cmd')]]);
    expect(buildCompareCsv(b, ['X'], { locale: 'en', labels }).split('\r\n')[1]!.split(',')[1]).toBe("'=cmd");
  });
});

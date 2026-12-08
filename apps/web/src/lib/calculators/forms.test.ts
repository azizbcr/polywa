import { describe, expect, it } from 'vitest';
import { CALCULATORS } from '@polywa/calc';
import { FORMS, parseNum } from './forms';
import en from '@polywa/i18n/messages/en.json';

const has = (key: string) => key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], en) !== undefined;

describe('calculator forms', () => {
  it('every registered calculator has a form and complete i18n', () => {
    for (const c of CALCULATORS) {
      const f = FORMS[c.key];
      expect(f, c.key).toBeDefined();
      for (const k of ['title', 'description', 'formula']) expect(has(`calc.items.${c.key}.${k}`), `${c.key}.${k}`).toBe(true);
      for (const field of f!.fields) if ('label' in field) expect(has(field.label), field.label).toBe(true);
      for (const m of f!.modes ?? []) expect(has(`calc.modes.${m}`), m).toBe(true);
    }
  });
  it('empty forms do not throw and report required fields', () => {
    for (const f of Object.values(FORMS)) {
      for (const m of f.modes ?? ['']) {
        const r = f.run(f.defaults(), m).result;
        expect(r.ok, `${f.key}/${m}`).toBe(false);
      }
    }
  });
  it('parses comma and dot decimals', () => {
    expect(parseNum('1,5')).toBe(1.5);
    expect(parseNum('1.5')).toBe(1.5);
    expect(parseNum('1,000.5')).toBe(1000.5);
    expect(parseNum('')).toBeUndefined();
    expect(parseNum('abc')).toBeNaN();
  });
  it('talc form: 20 kg talc in 80 kg resin is 20 % of total and 25 phr', () => {
    const r = FORMS.talc!.run({ ...FORMS.talc!.defaults(), resinMass: '80', fillerMass: '20' }, 'analyse');
    expect(r.result.ok).toBe(true);
    if (r.result.ok) expect(r.result.value).toMatchObject({ percentOfTotal: 20, phr: 25 });
  });
  it('step labels and outputs resolve to i18n keys', () => {
    const r = FORMS.formulation!.run({ basis: 'phr', massUnit: 'kg', batchMass: '125', components: [{ label: 'PP', amount: '100', density: '', isResin: true }, { label: 'Talc', amount: '25', density: '', isResin: false }] }, '');
    expect(r.result.ok).toBe(true);
    if (r.result.ok) for (const s of r.result.steps) expect(has(s.label.replace(/^calc\./, 'calc.steps.')), s.label).toBe(true);
  });
});

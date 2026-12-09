import { describe, expect, it } from 'vitest';
import {
  CALCULATORS, batchProduction, colorDosage, convert, fillerForTarget, formulation, massVolume, masterbatch,
  mixtureDensity, moisture, normalizeComposition, percentage, shrinkage, unitsFor, mfr,
} from '../src';

describe('percent basis is never ambiguous', () => {
  it('20 % of total and 20 phr give different filler masses for the same resin mass', () => {
    const a = fillerForTarget({ target: 20, basis: 'percent_of_total', known: { kind: 'resin', mass: 80 } });
    const b = fillerForTarget({ target: 20, basis: 'phr', known: { kind: 'resin', mass: 80 } });
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) {
      expect(a.value.fillerMass).toBeCloseTo(20, 10);
      expect(b.value.fillerMass).toBeCloseTo(16, 10);
    }
  });
  it('phr round-trips through percent of total', () => {
    const phr = normalizeComposition({ basis: 'phr', components: [{ label: 'R', amount: 100, isResin: true }, { label: 'F', amount: 42.5 }] });
    expect(phr.ok).toBe(true);
    if (!phr.ok) return;
    const back = normalizeComposition({ basis: 'percent_of_total', components: phr.value.map((c) => ({ label: c.label, amount: c.percentOfTotal, isResin: c.isResin })) });
    expect(back.ok).toBe(true);
    if (back.ok) expect(back.value[1]!.phr).toBeCloseTo(42.5, 9);
  });
  it('resin blend in phr must total 100 parts', () => {
    const r = normalizeComposition({ basis: 'phr', components: [{ label: 'PP', amount: 60, isResin: true }, { label: 'PE', amount: 30, isResin: true }, { label: 'F', amount: 10 }] });
    expect(r.ok).toBe(false);
  });
});

describe('validation', () => {
  it('rejects negative and non-numeric inputs with field paths', () => {
    const r = mixtureDensity({ components: [{ label: 'A', percentOfTotal: 100, density: -1 }] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toContainEqual({ field: 'components[0].density', code: 'must_be_positive' });
    const n = formulation({ basis: 'percent_of_total', batchMass: Number.NaN, components: [{ label: 'A', amount: 100 }] });
    expect(n.ok).toBe(false);
  });
  it('mass/volume needs exactly two inputs', () => {
    expect(massVolume({ mass: 1 }).ok).toBe(false);
    expect(massVolume({ mass: 1, volume: 1, density: 1 }).ok).toBe(false);
    const r = massVolume({ mass: 120, density: 1.2 });
    expect(r.ok && r.value.volume).toBeCloseTo(100, 10);
  });
  it('moisture: dry mass cannot exceed wet mass', () => {
    const r = moisture({ wetMass: 10, dryMass: 11 });
    expect(r.ok).toBe(false);
  });
  it('shrinkage flags part larger than mould', () => {
    expect(shrinkage({ mode: 'measure', moldDimension: 100, partDimension: 101 }).ok).toBe(false);
  });
  it('temperature below absolute zero rejected', () => {
    expect(convert({ quantity: 'temperature', value: -300, from: '°C', to: 'K' }).ok).toBe(false);
  });
  it('unknown unit rejected', () => {
    expect(convert({ quantity: 'pressure', value: 1, from: 'atm-ish', to: 'MPa' }).ok).toBe(false);
  });
  it('batch count must be a positive integer', () => {
    expect(batchProduction({ basis: 'percent_of_total', batchMass: 10, numberOfBatches: 1.5, components: [{ label: 'A', amount: 100 }] }).ok).toBe(false);
  });
  it('percentage change from zero is undefined', () => {
    expect(percentage({ mode: 'change', from: 0, to: 5 }).ok).toBe(false);
  });
  it('mfr requires cut masses', () => {
    expect(mfr({ mode: 'from_cuts', cutMasses: [], cutIntervalSeconds: 10 }).ok).toBe(false);
  });
});

describe('results expose intermediate steps', () => {
  it('every successful calculation returns at least one step', () => {
    const results = [
      masterbatch({ targetActivePercent: 2, masterbatchActivePercent: 50 }),
      colorDosage({ dosage: 3, basis: 'percent_of_total', batchMass: 25 }),
      mixtureDensity({ components: [{ label: 'A', percentOfTotal: 100, density: 1.1 }] }),
    ];
    for (const r of results) {
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.steps.length).toBeGreaterThan(0);
    }
  });
});

describe('units', () => {
  it('every unit of every quantity round-trips', () => {
    const qs = ['length', 'mass', 'temperature', 'pressure', 'density', 'volume', 'force', 'energy', 'notched_impact', 'viscosity'] as const;
    for (const q of qs) {
      for (const u of unitsFor(q)) {
        const there = convert({ quantity: q, value: 123.456, from: unitsFor(q)[0]!, to: u });
        expect(there.ok).toBe(true);
        if (!there.ok) continue;
        const back = convert({ quantity: q, value: there.value, from: u, to: unitsFor(q)[0]! });
        expect(back.ok && back.value).toBeCloseTo(123.456, 8);
      }
    }
  });
});

describe('registry', () => {
  it('lists the 18 MVP calculators with unique keys', () => {
    expect(CALCULATORS).toHaveLength(18);
    expect(new Set(CALCULATORS.map((c) => c.key)).size).toBe(18);
  });
});

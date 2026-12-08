// Fixture numbers are arbitrary arithmetic examples, not material data.
import { describe, expect, it } from 'vitest';
import { compute, contentIssues, contentToDraft, draftToContent, emptyDraft, fromSnapshot, switchBasis, toSavePayload, type FormulationContent } from './model';
import { diffVersions } from './diff';
import { buildCsv, safeFileName, type CsvLabels } from './csv';
import { duplicate, LOCAL_KEY, localStore } from './store';

const pct: FormulationContent = {
  name: 'Test 80/20',
  description: '',
  basis: 'percent_of_total',
  components: [
    { label: 'Resin A', amount: 80, isResin: true },
    { label: 'Filler B', amount: 20, isResin: false },
  ],
  batch: { unit: 'kg', batchMass: 50, numberOfBatches: 2, lossPercent: 0, resolution: null },
};

describe('model', () => {
  it('computes shares and phr', () => {
    const r = compute(pct);
    expect(r.composition.ok).toBe(true);
    if (!r.composition.ok) return;
    expect(r.composition.value[1]!.phr).toBeCloseTo(25);
    expect(r.batch?.ok && r.batch.value.lines[0]!.perBatch).toBeCloseTo(40);
    expect(r.batch?.ok && r.batch.value.totalCharge).toBeCloseTo(100);
  });

  it('switches basis both ways without changing the mixture', () => {
    const phr = switchBasis(pct, 'phr');
    expect(phr.ok).toBe(true);
    if (!phr.ok) return;
    expect(phr.value.components.map((c) => c.amount)).toEqual([100, 25]);
    const back = switchBasis(phr.value, 'percent_of_total');
    expect(back.ok && back.value.components.map((c) => c.amount)).toEqual([80, 20]);
  });

  it('rounds converted amounts but keeps the 100 constraint exact', () => {
    const three: FormulationContent = { ...pct, components: [{ label: 'R', amount: 78.5, isResin: true }, { label: 'F', amount: 20, isResin: false }, { label: 'A', amount: 1.5, isResin: false }] };
    const phr = switchBasis(three, 'phr');
    expect(phr.ok).toBe(true);
    if (!phr.ok) return;
    phr.value.components.forEach((c) => expect(Math.round(c.amount * 1e4) / 1e4).toBe(c.amount));
    const back = switchBasis({ ...phr.value, components: phr.value.components.map((c, i) => (i === 1 ? { ...c, amount: 30 } : c)) }, 'percent_of_total');
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(compute(back.value).composition.ok).toBe(true);
  });

  it('refuses phr without a resin', () => {
    const r = switchBasis({ ...pct, components: pct.components.map((c) => ({ ...c, isResin: false })) }, 'phr');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]!.code).toBe('base_resin_required');
  });

  it('flags issues before saving', () => {
    expect(contentIssues(pct)).toEqual([]);
    expect(contentIssues({ ...pct, name: '' })).toContain('name_required');
    expect(contentIssues({ ...pct, components: [{ label: 'A', amount: 90, isResin: true }] })).toContain('composition_invalid');
  });

  it('round-trips drafts, accepting decimal commas and dropping empty rows', () => {
    const d = contentToDraft(pct);
    d.components[0]!.amount = '79,5';
    d.components[1]!.amount = '20.5';
    d.components.push({ key: 'x', label: '', amount: '', isResin: false, note: '' });
    const c = draftToContent(d);
    expect(c.components.map((x) => x.amount)).toEqual([79.5, 20.5]);
    expect(draftToContent(emptyDraft()).components).toEqual([]);
  });

  it('builds a save payload with % of total and the typed amount', () => {
    const phr = switchBasis(pct, 'phr');
    if (!phr.ok) throw new Error();
    const p = toSavePayload({ ...phr.value, batch: { ...pct.batch, unit: 'g', batchMass: 500 } }, { note: 'v2' });
    expect(p.basis).toBe('phr');
    expect(p.batch_size_kg).toBeCloseTo(0.5);
    expect(p.components.map((c) => c.percent_of_total)).toEqual([80, 20]);
    expect(p.components.map((c) => c.amount)).toEqual([100, 25]);
    expect(p.components.reduce((s, c) => s + c.percent_of_total, 0)).toBeCloseTo(100, 6);
  });

  it('reads legacy snapshots saved before basis was stored', () => {
    const c = fromSnapshot({ name: 'old', batch_size_kg: 100, components: [{ label: 'A', percent_of_total: '100' }] });
    expect(c.basis).toBe('percent_of_total');
    expect(c.components[0]!.amount).toBe(100);
    expect(c.batch.batchMass).toBe(100);
    expect(c.batch.unit).toBe('kg');
  });
});

describe('diffVersions', () => {
  it('matches by name and compares on % of total across bases', () => {
    const phr = switchBasis(pct, 'phr');
    if (!phr.ok) throw new Error();
    const d = diffVersions(pct, phr.value);
    expect(d.rows.every((r) => r.change === 'same')).toBe(true);
    expect(d.fields.map((f) => f.field)).toEqual(['basis']);
  });

  it('reports added, removed and changed components', () => {
    const b: FormulationContent = {
      ...pct,
      components: [
        { label: 'resin a ', amount: 70, isResin: true },
        { label: 'Additive C', amount: 30, isResin: false },
      ],
    };
    const d = diffVersions(pct, b);
    expect(d.rows.map((r) => [r.label, r.change])).toEqual([
      ['resin a ', 'changed'],
      ['Filler B', 'removed'],
      ['Additive C', 'added'],
    ]);
    expect(d.identical).toBe(false);
    expect(diffVersions(pct, pct).identical).toBe(true);
  });
});

const labels: CsvLabels = {
  name: 'Name', description: 'Description', version: 'Version', basis: 'Basis', basisValue: '% of total', batchMass: 'Batch', numberOfBatches: 'Batches',
  lossPercent: 'Loss %', component: 'Component', resin: 'Resin', yes: 'yes', amount: 'Amount', percentOfTotal: '% of total', phr: 'phr',
  perBatch: 'Per batch', total: 'Total', note: 'Note', disclaimer: 'Mass balance only.',
};

describe('csv', () => {
  it('uses ; and decimal comma for Turkish, with BOM', () => {
    const csv = buildCsv({ ...pct, components: [{ label: 'Reçine', amount: 79.5, isResin: true }, { label: '=cmd', amount: 20.5, isResin: false }] }, { locale: 'tr', labels, version: 3 });
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('Reçine;yes;79,5;79,5;100;');
    expect(csv).toContain("'=cmd");
    expect(csv).toContain('Version;3');
  });

  it('uses , and decimal point for English, quoting commas', () => {
    const csv = buildCsv({ ...pct, name: 'A, B' }, { locale: 'en', labels });
    expect(csv).toContain('Name,"A, B"');
    expect(csv).toContain('Resin A,yes,80,80,100,40,80,');
  });

  it('makes safe file names', () => {
    expect(safeFileName('PP/Talk %20 — ışık', 'csv')).toBe('PP-Talk-20-isik.csv');
  });
});

describe('localStore', () => {
  const mem = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
  };

  it('saves versions, lists, duplicates and removes', async () => {
    const kv = mem();
    let t = 0;
    let n = 0;
    const s = localStore(kv, () => new Date(Date.UTC(2026, 0, 1, 0, 0, t++)), () => `id${n++}`);
    const id = await s.save(undefined, pct, { note: 'first' });
    await s.save(id, { ...pct, name: 'Test v2' }, { note: 'second' });
    const rec = await s.get(id);
    expect(rec?.currentVersion).toBe(2);
    expect(rec?.versions.map((v) => v.version)).toEqual([2, 1]);
    expect(rec?.versions[1]!.content.name).toBe('Test 80/20');
    const copy = await duplicate(s, id, 'Copy');
    expect((await s.get(copy))?.duplicatedFrom).toBe(id);
    expect((await s.get(copy))?.currentVersion).toBe(1);
    expect((await s.list()).map((x) => x.name)).toEqual(['Copy', 'Test v2']);
    await s.remove(id);
    expect((await s.list()).length).toBe(1);
    await expect(s.save('missing', pct)).rejects.toThrow('not_found');
  });

  it('survives corrupt storage', async () => {
    const kv = mem();
    kv.setItem(LOCAL_KEY, '{not json');
    expect(await localStore(kv).list()).toEqual([]);
  });
});

describe('accountStore (fake client)', () => {
  it('maps rows and snapshots, and calls the save RPC with the 0009 payload', async () => {
    const { accountStore } = await import('./store');
    const calls: unknown[] = [];
    const row = {
      id: 'f1', name: 'Rec', description: null, basis: 'phr', batch_size_kg: 10, batch_settings: { unit: 'g', batchMass: 10000, numberOfBatches: 2, lossPercent: 1, resolution: null },
      current_version: 2, created_at: '2026-12-08T10:00:00Z', updated_at: '2026-12-08T11:00:00Z', duplicated_from: null,
      formulation_components: [
        { sort_order: 1, label: 'F', percent_of_total: 20, amount: 25, is_resin: false, note: null },
        { sort_order: 0, label: 'R', percent_of_total: 80, amount: 100, is_resin: true, note: 'lot 7' },
      ],
    };
    const versions = [
      { version: 2, created_at: '2026-12-08T11:00:00Z', note: 'v2', snapshot: { name: 'Rec', basis: 'phr', components: [{ label: 'R', amount: 100, is_resin: true, percent_of_total: 80 }, { label: 'F', amount: 25, percent_of_total: 20 }] } },
      { version: 1, created_at: '2026-12-08T10:00:00Z', note: null, snapshot: { name: 'Rec', batch_size_kg: 5, components: [{ label: 'R', percent_of_total: 100 }] } },
    ];
    const chain = (result: unknown) => {
      const q: Record<string, unknown> = {};
      for (const m of ['select', 'eq', 'order']) q[m] = () => q;
      q.maybeSingle = async () => ({ data: result, error: null });
      q.then = (res: (v: unknown) => void) => res({ data: result, error: null });
      return q;
    };
    const db = {
      from: (t: string) => chain(t === 'user_formulations' ? row : versions),
      rpc: async (fn: string, args: unknown) => (calls.push([fn, args]), { data: 'f1', error: null }),
    };
    const s = accountStore(db as never);
    const rec = await s.get('f1');
    expect(rec?.content.components.map((c) => c.label)).toEqual(['R', 'F']);
    expect(rec?.content.components[0]!.note).toBe('lot 7');
    expect(rec?.content.batch.unit).toBe('g');
    expect(rec?.versions[1]!.content.basis).toBe('percent_of_total');
    expect(rec?.versions[1]!.content.batch.batchMass).toBe(5);
    await s.save('f1', rec!.content, { note: 'x' });
    const [fn, args] = calls[0] as [string, { p: ReturnType<typeof toSavePayload> }];
    expect(fn).toBe('save_formulation');
    expect(args.p.id).toBe('f1');
    expect(args.p.batch_size_kg).toBeCloseTo(10);
    expect(args.p.components.map((c) => c.percent_of_total)).toEqual([80, 20]);
  });
});

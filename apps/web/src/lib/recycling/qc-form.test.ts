import { describe, expect, it } from 'vitest';
import { buildQcCsv, emptyForm, restoreForm, summarize } from './qc-form';

const slugs = ['qc-mfi', 'qc-moisture'];
const labels = {
  header: [['Tedarikçi', 'ACME; Ltd'], ['Parti', '=1+1']] as [string, string][],
  check: 'Kontrol', result: 'Sonuç', verdict: 'Karar', note: 'Not',
  verdictText: (v: string) => ({ ok: 'Uygun', nok: 'Uygun değil', na: 'Yapılmadı', '': '' })[v] ?? '',
  checkName: (s: string) => s.toUpperCase(),
  decision: 'Parti kararı', decisionText: 'Kabul', notes: 'Notlar', disclaimer: 'Polywa',
};

describe('QC form', () => {
  it('restores safely and fills new checks', () => {
    const f = restoreForm({ supplier: 'X', checks: { 'qc-mfi': { result: '7,2', verdict: 'ok' }, junk: {} }, decision: 'bogus' }, slugs, '2026-12-09');
    expect(f.supplier).toBe('X');
    expect(f.checks['qc-mfi']).toEqual({ result: '7,2', verdict: 'ok', note: '' });
    expect(f.checks['qc-moisture']).toEqual({ result: '', verdict: '', note: '' });
    expect(f.checks).not.toHaveProperty('junk');
    expect(f.decision).toBe('');
    expect(restoreForm(null, slugs, 'd').date).toBe('d');
  });
  it('summarizes verdicts', () => {
    const f = emptyForm(slugs, 'd');
    f.checks['qc-mfi']!.verdict = 'nok';
    expect(summarize(f)).toEqual({ ok: 0, nok: 1, na: 0, open: 1 });
  });
  it('writes Turkish CSV with quoting and formula guard', () => {
    const f = emptyForm(slugs, 'd');
    f.checks['qc-mfi'] = { result: '7,2 g/10 min', verdict: 'ok', note: '' };
    const csv = buildQcCsv(f, slugs, 'tr', labels);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('Tedarikçi;"ACME; Ltd"');
    expect(csv).toContain("Parti;'=1+1");
    expect(csv).toContain('QC-MFI;7,2 g/10 min;Uygun;');
  });
});

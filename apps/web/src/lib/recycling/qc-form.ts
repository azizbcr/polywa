/**
 * Incoming-lot quality check form for recycled material. The user types their own measured results;
 * Polywa supplies only the list of checks (RECYCLING_QC) and never fills in limits or "good" values.
 */
import { csvDialect } from '@/lib/formulations/csv';

export type Verdict = '' | 'ok' | 'nok' | 'na';
export type Decision = '' | 'accept' | 'hold' | 'reject';

export interface QcCheckEntry {
  result: string;
  verdict: Verdict;
  note: string;
}

export interface QcFormState {
  supplier: string;
  lot: string;
  date: string;
  material: string;
  quantity: string;
  inspector: string;
  checks: Record<string, QcCheckEntry>;
  decision: Decision;
  notes: string;
}

export const emptyEntry = (): QcCheckEntry => ({ result: '', verdict: '', note: '' });

export function emptyForm(slugs: string[], today: string): QcFormState {
  return {
    supplier: '', lot: '', date: today, material: '', quantity: '', inspector: '',
    checks: Object.fromEntries(slugs.map((s) => [s, emptyEntry()])),
    decision: '', notes: '',
  };
}

/** Restores a saved form, keeping only known checks and filling in any new ones. */
export function restoreForm(raw: unknown, slugs: string[], today: string): QcFormState {
  const base = emptyForm(slugs, today);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<QcFormState>;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const checks: Record<string, QcCheckEntry> = {};
  for (const s of slugs) {
    const c = (r.checks as Record<string, Partial<QcCheckEntry>> | undefined)?.[s];
    const verdict = (['', 'ok', 'nok', 'na'] as const).find((v) => v === c?.verdict) ?? '';
    checks[s] = { result: str(c?.result), verdict, note: str(c?.note) };
  }
  const decision = (['', 'accept', 'hold', 'reject'] as const).find((v) => v === r.decision) ?? '';
  return {
    supplier: str(r.supplier), lot: str(r.lot), date: str(r.date) || today, material: str(r.material),
    quantity: str(r.quantity), inspector: str(r.inspector), checks, decision, notes: str(r.notes),
  };
}

export function summarize(f: QcFormState) {
  const v = Object.values(f.checks).map((c) => c.verdict);
  return { ok: v.filter((x) => x === 'ok').length, nok: v.filter((x) => x === 'nok').length, na: v.filter((x) => x === 'na').length, open: v.filter((x) => x === '').length };
}

export interface QcCsvLabels {
  header: [string, string][]; // field label → value pairs already resolved by the caller
  check: string;
  result: string;
  verdict: string;
  note: string;
  verdictText: (v: Verdict) => string;
  checkName: (slug: string) => string;
  decision: string;
  decisionText: string;
  notes: string;
  disclaimer: string;
}

export function buildQcCsv(f: QcFormState, order: string[], locale: string, L: QcCsvLabels): string {
  const { sep } = csvDialect(locale);
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return safe.includes(sep) || /["\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const row = (...c: string[]) => c.map(cell).join(sep);
  const lines = [
    ...L.header.map(([k, v]) => row(k, v)),
    '',
    row(L.check, L.result, L.verdict, L.note),
    ...order.map((s) => {
      const c = f.checks[s] ?? emptyEntry();
      return row(L.checkName(s), c.result, L.verdictText(c.verdict), c.note);
    }),
    '',
    row(L.decision, L.decisionText),
    row(L.notes, f.notes),
    '',
    row(L.disclaimer),
  ];
  return '﻿' + lines.join('\r\n') + '\r\n';
}

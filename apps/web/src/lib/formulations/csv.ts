/**
 * CSV export of a formulation. Turkish spreadsheets expect ";" separators and decimal commas,
 * English ones "," and decimal points. A UTF-8 BOM keeps Turkish letters intact in Excel.
 */
import type { FormulationContent } from './model';
import { compute } from './model';

export interface CsvLabels {
  name: string;
  description: string;
  version: string;
  basis: string;
  basisValue: string;
  batchMass: string;
  numberOfBatches: string;
  lossPercent: string;
  component: string;
  resin: string;
  yes: string;
  amount: string;
  percentOfTotal: string;
  phr: string;
  perBatch: string;
  total: string;
  note: string;
  disclaimer: string;
}

export function csvDialect(locale: string) {
  return locale === 'tr' ? { sep: ';', decimal: ',' } : { sep: ',', decimal: '.' };
}

export function buildCsv(c: FormulationContent, opts: { locale: string; labels: CsvLabels; version?: number }): string {
  const { sep, decimal } = csvDialect(opts.locale);
  const L = opts.labels;
  const num = (n: number | null | undefined) =>
    n === null || n === undefined || !Number.isFinite(n) ? '' : String(Number(n.toPrecision(10))).replace('.', decimal);
  const cell = (v: string) => (/[",;\n\r]/.test(v) || v.startsWith(' ') ? `"${v.replace(/"/g, '""')}"` : v);
  // Guard against spreadsheet formula injection from user-typed names.
  const text = (v: string) => cell(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
  const row = (...cells: string[]) => cells.join(sep);

  const { composition, batch } = compute(c);
  const lines: string[] = [];
  lines.push(row(text(L.name), text(c.name)));
  if (c.description) lines.push(row(text(L.description), text(c.description)));
  if (opts.version) lines.push(row(text(L.version), String(opts.version)));
  lines.push(row(text(L.basis), text(L.basisValue)));
  const batchOk = batch?.ok ? batch.value : null;
  if (batchOk && c.batch.batchMass !== null) {
    lines.push(row(text(`${L.batchMass} (${c.batch.unit})`), num(c.batch.batchMass)));
    lines.push(row(text(L.numberOfBatches), num(c.batch.numberOfBatches ?? 1)));
    lines.push(row(text(L.lossPercent), num(c.batch.lossPercent ?? 0)));
  }
  lines.push('');

  const unit = c.batch.unit;
  const header = [L.component, L.resin, `${L.amount} (${c.basis === 'phr' ? 'phr' : '%'})`, L.percentOfTotal, L.phr];
  if (batchOk) header.push(`${L.perBatch} (${unit})`, `${L.total} (${unit})`);
  header.push(L.note);
  lines.push(row(...header.map(text)));
  c.components.forEach((x, i) => {
    const n = composition.ok ? composition.value[i] : undefined;
    const cells = [text(x.label), x.isResin ? text(L.yes) : '', num(x.amount), num(n?.percentOfTotal), num(n?.phr)];
    if (batchOk) cells.push(num(batchOk.lines[i]?.perBatch), num(batchOk.lines[i]?.total));
    cells.push(text(x.note ?? ''));
    lines.push(row(...cells));
  });
  if (batchOk) {
    const sumRow = [text(L.total), '', '', num(100), ''];
    sumRow.push(num(batchOk.chargePerBatch), num(batchOk.totalCharge), '');
    lines.push(row(...sumRow));
  }
  lines.push('', text(L.disclaimer));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

export function safeFileName(name: string, ext: string) {
  const base = name.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return `${base || 'formulation'}.${ext}`;
}

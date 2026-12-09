/**
 * CSV export of a comparison table. Same dialect rules as formulations (";" + decimal comma for Turkish,
 * "," + decimal point otherwise, UTF-8 BOM). Values are written as numbers, never as "10¹⁴", so a
 * spreadsheet can use them; provenance (status, conditions, source) travels with every value.
 */
import { csvDialect } from '@/lib/formulations/csv';
import { valueText, type GroupBlock } from './compare';

export interface CompareCsvLabels {
  groupHeader: string;
  group: (g: string) => string;
  status: (s: string) => string;
  property: string;
  unit: string;
  value: string;
  verification: string;
  conditions: string;
  source: string;
  missing: string;
  disclaimer: string;
}

export function buildCompareCsv(blocks: GroupBlock[], names: string[], opts: { locale: string; labels: CompareCsvLabels }): string {
  const { sep, decimal } = csvDialect(opts.locale);
  const L = opts.labels;
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return safe.includes(sep) || /["\n\r]/.test(safe) || safe.startsWith(' ') ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const num = (n: number) => String(Number(n.toPrecision(10))).replace('.', decimal);
  const row = (cells: string[]) => cells.map(cell).join(sep);

  const header = [L.groupHeader, L.property, L.unit, ...names.flatMap((n) => [`${n}: ${L.value}`, `${n}: ${L.verification}`, `${n}: ${L.conditions}`, `${n}: ${L.source}`])];
  const lines = [row(header)];
  for (const b of blocks) {
    for (const r of b.rows) {
      const cells = [L.group(b.group), r.def.name, r.def.unit ?? ''];
      for (const c of r.cells) {
        if (c.kind === 'missing') cells.push(L.missing, '', '', '');
        else {
          const v = c.value;
          const unitNote = v.unit && v.unit !== r.def.unit ? ` ${v.unit}` : '';
          cells.push(
            valueText(v, num) + unitNote,
            L.status(v.verification_status),
            [v.test_conditions, v.test_temperature_c !== null ? `${num(v.test_temperature_c)} °C` : ''].filter(Boolean).join(', '),
            v.source ? [v.source.title, v.source.url].filter(Boolean).join(' ') : '',
          );
        }
      }
      lines.push(row(cells));
    }
  }
  lines.push('', row([L.disclaimer]));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

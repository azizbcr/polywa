'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { FAMILIES, LIBRARY, type Family, type LibRow, type Val } from './library';

export interface LibCopy {
  all: string;
  families: Record<Family, string>;
  search: string;
  searchPh: string;
  only: string;
  cols: { material: string; filler: string; mfr: string; tm: string; tg: string; rho: string; source: string };
  form: { shape: string; resin: string; lit: string; todo: string };
  fill: { gf: string; talc: string; caco3: string; mineral: string; none: string };
  todo: string;
  open: string;
  count: string;
  empty: string;
  litGrade: string;
}

/**
 * Filterable library table. Desktop: one table, grouped by family, columns MFR / Tm / Tg / ρ with units
 * in the header and the printed condition under each value. Phones: each grade becomes a specimen tag
 * (abbreviation, grade, four values in a 2×2 grid). Missing values print the [TO BE FILLED] marker, never
 * a guess; an empty cell for a property the source does not state prints an en dash.
 */
export function LibraryTable({ copy, locale }: { copy: LibCopy; locale: string }) {
  const [fam, setFam] = useState<Family | 'all'>('all');
  const [q, setQ] = useState('');
  const [onlyGrades, setOnlyGrades] = useState(false);
  const nf = (v: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(v);

  const rows = useMemo(() => {
    const s = q.trim().toLocaleLowerCase(locale);
    return LIBRARY.filter((r) => (fam === 'all' || r.family === fam)
      && (!onlyGrades || r.form === 'shape' || r.form === 'resin')
      && (!s || `${r.abbr} ${r.grade} ${r.maker}`.toLocaleLowerCase(locale).includes(s)));
  }, [fam, q, onlyGrades, locale]);

  const cell = (r: LibRow, v: Val | null, digits = 0) => {
    if (r.form === 'todo') return <span className="inline-block border border-dashed border-primary/60 px-1.5 py-0.5 font-mono text-xs text-primary">{copy.todo}</span>;
    if (!v) return <span className="text-fg-muted" aria-label="—">–</span>;
    return (
      <span>
        <span className="font-mono text-[0.9375rem] text-fg">{digits ? new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: 3 }).format(v.v) : nf(v.v)}</span>
        {v.c && <span className="block max-w-[16ch] font-mono text-[0.6875rem] leading-tight text-fg-muted">{v.c}</span>}
      </span>
    );
  };
  const gradeName = (r: LibRow) => (r.form === 'lit' ? copy.litGrade : r.form === 'todo' ? '' : r.grade);
  const fillText = (r: LibRow) => (r.filler ? `${copy.fill[r.filler.kind]}${r.filler.pct ? ` ${r.filler.pct} %` : ''}` : copy.fill.none);
  const source = (r: LibRow) => r.url ? (
    <a href={r.url} target="_blank" rel="noopener noreferrer" className="link-rule text-sm text-steel">{r.maker.replace(/ (GmbH|SE|AG)$/, '')}<span className="sr-only"> ({copy.open})</span> ↗</a>
  ) : <span className="text-sm text-fg-muted">–</span>;

  const groups = FAMILIES.filter((f) => rows.some((r) => r.family === f));
  const chip = (active: boolean) => `min-h-11 border px-4 text-[0.9375rem] font-medium transition-colors ${active ? 'border-fg bg-fg text-bg' : 'border-border bg-surface text-fg hover:border-fg'}`;

  return (
    <div>
      {/* filters */}
      <div className="flex flex-col gap-4 border-y border-border py-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={copy.cols.material} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={fam === 'all'} onClick={() => setFam('all')} className={chip(fam === 'all')}>{copy.all}</button>
          {FAMILIES.map((f) => (
            <button key={f} type="button" aria-pressed={fam === f} onClick={() => setFam(f)} className={chip(fam === f)}>{copy.families[f]}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-fg">
            <input type="checkbox" checked={onlyGrades} onChange={(e) => setOnlyGrades(e.target.checked)} className="size-4 accent-[var(--pw-primary)]" />
            {copy.only}
          </label>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">{copy.search}</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={copy.searchPh} className="h-11 w-full border border-border bg-surface px-3 text-base text-fg placeholder:text-fg-muted focus:border-primary focus:outline-none" />
          </label>
        </div>
      </div>
      <p className="mt-3 font-mono text-xs text-fg-muted" aria-live="polite">{copy.count.replace('{n}', String(rows.length))}</p>

      {rows.length === 0 && <p className="mt-8 text-fg-muted">{copy.empty}</p>}

      {/* desktop table */}
      {rows.length > 0 && (
        <table className="mt-4 hidden w-full border-collapse text-left lg:table">
          <thead>
            <tr className="border-b-2 border-fg align-bottom">
              <th scope="col" className="py-3 pr-4 font-display text-base font-bold">{copy.cols.material}</th>
              <th scope="col" className="py-3 pr-4 font-display text-base font-bold">{copy.cols.filler}</th>
              <th scope="col" className="py-3 pr-4 font-display text-base font-bold">{copy.cols.mfr}<span className="block font-mono text-xs font-normal text-fg-muted">g/10 min · ISO 1133</span></th>
              <th scope="col" className="py-3 pr-4 font-display text-base font-bold">{copy.cols.tm}<span className="block font-mono text-xs font-normal text-fg-muted">°C · ISO 11357</span></th>
              <th scope="col" className="py-3 pr-4 font-display text-base font-bold">{copy.cols.tg}<span className="block font-mono text-xs font-normal text-fg-muted">°C · ISO 11357</span></th>
              <th scope="col" className="py-3 pr-4 font-display text-base font-bold">{copy.cols.rho}<span className="block font-mono text-xs font-normal text-fg-muted">g/cm³ · ISO 1183</span></th>
              <th scope="col" className="py-3 font-display text-base font-bold">{copy.cols.source}</th>
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g}>
              <tr><th colSpan={7} scope="colgroup" className="pb-2 pt-8 text-left font-mono text-sm font-medium text-primary">{copy.families[g]}</th></tr>
              {rows.filter((r) => r.family === g).map((r, i) => (
                <tr key={`${r.abbr}-${r.grade}-${i}`} className="border-t border-border align-top transition-colors hover:bg-surface">
                  <td className="py-3 pr-4">
                    <Link href={`/polymers/${r.slug}`} className="font-display text-lg font-bold text-fg hover:text-primary">{r.abbr}</Link>
                    <span className="block text-sm text-fg-muted">{gradeName(r)}{r.form !== 'todo' && <span className="ml-2 font-mono text-[0.6875rem]">{copy.form[r.form]}</span>}</span>
                  </td>
                  <td className="py-3 pr-4 text-sm text-fg">{fillText(r)}</td>
                  <td className="py-3 pr-4">{cell(r, r.mfr)}</td>
                  <td className="py-3 pr-4">{cell(r, r.tm)}</td>
                  <td className="py-3 pr-4">{cell(r, r.tg)}</td>
                  <td className="py-3 pr-4">{cell(r, r.rho, 2)}</td>
                  <td className="py-3">{source(r)}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      )}

      {/* phones: specimen tags */}
      <div className="mt-4 space-y-8 lg:hidden">
        {groups.map((g) => (
          <section key={g} aria-label={copy.families[g]}>
            <h3 className="font-mono text-sm text-primary">{copy.families[g]}</h3>
            <ul className="mt-2 space-y-3">
              {rows.filter((r) => r.family === g).map((r, i) => (
                <li key={`${r.abbr}-${r.grade}-${i}`} className="border border-border bg-surface">
                  <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
                    <div>
                      <Link href={`/polymers/${r.slug}`} className="font-display text-xl font-bold text-fg">{r.abbr}</Link>
                      <p className="text-sm text-fg-muted">{gradeName(r)}{r.form !== 'todo' && ` · ${copy.form[r.form]}`}</p>
                    </div>
                    <span className="pt-1 text-right text-xs text-fg-muted">{fillText(r)}</span>
                  </div>
                  <dl className="grid grid-cols-2">
                    {([['mfr', copy.cols.mfr, 'g/10 min', r.mfr], ['tm', copy.cols.tm, '°C', r.tm], ['tg', copy.cols.tg, '°C', r.tg], ['rho', copy.cols.rho, 'g/cm³', r.rho]] as const).map(([k, l, u, v], j) => (
                      <div key={k} className={`px-4 py-2.5 ${j % 2 ? 'border-l border-border' : ''} ${j > 1 ? 'border-t border-border' : ''}`}>
                        <dt className="text-xs text-fg-muted">{l} <span className="font-mono">{u}</span></dt>
                        <dd className="mt-0.5">{cell(r, v, k === 'rho' ? 2 : 0)}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="border-t border-border px-4 py-2">{source(r)}</div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

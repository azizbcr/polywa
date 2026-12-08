'use client';
import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { diffVersions, type FieldChange, type RowChange } from '@/lib/formulations/diff';
import type { FormulationContent, FormulationRecord, VersionEntry } from '@/lib/formulations/model';

const TONE: Record<RowChange, string> = {
  added: 'border-success/40 text-success',
  removed: 'border-danger/40 text-danger',
  changed: 'border-warning/40 text-warning',
  same: 'border-border text-fg-muted',
};

const DRAFT = 'draft';

export function VersionHistory({ record, draft, onLoad }: { record: FormulationRecord; draft: FormulationContent | null; onLoad: (v: VersionEntry) => void }) {
  const t = useTranslations('formulations');
  const tb = useTranslations('basis');
  const format = useFormatter();
  const versions = record.versions;
  const [from, setFrom] = useState<string>(String(versions[1]?.version ?? versions[0]?.version ?? ''));
  const [to, setTo] = useState<string>(String(versions[0]?.version ?? ''));

  const num = (n: number | null) => (n === null || !Number.isFinite(n) ? '—' : format.number(n, { maximumSignificantDigits: 6 }));
  const pick = (v: string): FormulationContent | null => (v === DRAFT ? draft : (versions.find((x) => String(x.version) === v)?.content ?? null));
  const a = pick(from);
  const b = pick(to);
  const diff = a && b ? diffVersions(a, b) : null;

  const options = [
    ...(draft ? [{ value: DRAFT, label: t('unsaved') }] : []),
    ...versions.map((v) => ({ value: String(v.version), label: `${t('history.version', { version: v.version })} · ${format.dateTime(new Date(v.savedAt), { dateStyle: 'short', timeStyle: 'short' })}` })),
  ];

  const fieldValue = (f: FieldChange, v: string | number | null) => {
    if (v === null || v === '') return '—';
    if (f.field === 'basis') return tb(v as 'phr');
    return typeof v === 'number' ? num(v) : v;
  };

  return (
    <section className="space-y-4 rounded-md border border-border bg-surface p-4">
      <h2 className="font-display text-lg font-semibold">{t('history.title')}</h2>
      {versions.length === 0 ? (
        <p className="text-sm text-fg-muted">{t('history.empty')}</p>
      ) : (
        <ol className="divide-y divide-border text-sm">
          {versions.map((v) => (
            <li key={v.version} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <span className="tnum font-medium">{t('history.version', { version: v.version })}</span>
              {v.version === record.currentVersion && <span className="rounded-sm border border-border px-1.5 text-[11px] text-fg-muted">{t('history.current')}</span>}
              <span className="text-fg-muted">{format.dateTime(new Date(v.savedAt), { dateStyle: 'medium', timeStyle: 'short' })}</span>
              {v.note && <span className="min-w-0 flex-1 truncate">{v.note}</span>}
              <button type="button" onClick={() => onLoad(v)} className="ml-auto rounded-sm border border-border px-2 py-1 text-xs text-fg hover:bg-surface-muted">
                {t('history.load')}
              </button>
            </li>
          ))}
        </ol>
      )}

      {options.length >= 2 && (
        <div className="space-y-3 border-t border-border pt-4">
          <h3 className="font-display font-semibold">{t('history.compare')}</h3>
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="flex items-center gap-2">
              <span className="text-fg-muted">{t('history.from')}</span>
              <select value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-sm border border-border bg-surface px-2 py-1 text-fg">
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="text-fg-muted">{t('history.to')}</span>
              <select value={to} onChange={(e) => setTo(e.target.value)} className="rounded-sm border border-border bg-surface px-2 py-1 text-fg">
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          </div>

          {diff && diff.identical && <p className="text-sm text-fg-muted">{t('history.identical')}</p>}
          {diff && !diff.identical && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[32rem] text-sm">
                  <thead className="text-left text-fg-muted">
                    <tr>
                      <th className="py-1 pr-2 font-medium">{t('componentName')}</th>
                      <th className="py-1 pr-2 text-right font-medium">{t('history.from')} %</th>
                      <th className="py-1 pr-2 text-right font-medium">{t('history.to')} %</th>
                      <th className="py-1 pr-2 text-right font-medium">Δ</th>
                      <th className="py-1 font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {diff.rows.map((r, i) => (
                      <tr key={i} className="border-t border-border">
                        <td className="py-1 pr-2">{r.label}</td>
                        <td className="tnum py-1 pr-2 text-right">{num(r.pctA)}</td>
                        <td className="tnum py-1 pr-2 text-right">{num(r.pctB)}</td>
                        <td className="tnum py-1 pr-2 text-right">
                          {r.pctA !== null && r.pctB !== null && r.change === 'changed' ? `${r.pctB - r.pctA > 0 ? '+' : ''}${num(r.pctB - r.pctA)}` : ''}
                        </td>
                        <td className="py-1">
                          <span className={`inline-block rounded-sm border px-1.5 py-0.5 text-[11px] ${TONE[r.change]}`}>{t(`history.${r.change}`)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-fg-muted">{t('history.pctNote')}</p>
              {diff.fields.length > 0 && (
                <div className="text-sm">
                  <h4 className="font-medium">{t('history.fieldsChanged')}</h4>
                  <ul className="mt-1 space-y-0.5">
                    {diff.fields.map((f) => (
                      <li key={f.field}>
                        <span className="text-fg-muted">{t(`field.${f.field}`)}:</span> {fieldValue(f, f.a)} → {fieldValue(f, f.b)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

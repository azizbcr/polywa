'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { buildQcCsv, emptyForm, restoreForm, summarize, type Decision, type QcFormState, type Verdict } from '@/lib/recycling/qc-form';

export interface QcCheckDef {
  slug: string;
  name: string;
  why: string;
  test?: { href: string; name: string };
}

const KEY = 'polywa.qcForm';
const today = () => new Date().toISOString().slice(0, 10);

/** Incoming-lot QC form for recycled material: kept in this browser, printable, exportable as CSV. */
export function QcForm({ checks, locale }: { checks: QcCheckDef[]; locale: string }) {
  const t = useTranslations('qcForm');
  const slugs = useMemo(() => checks.map((c) => c.slug), [checks]);
  const [form, setForm] = useState<QcFormState>(() => emptyForm(slugs, ''));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let raw: unknown = null;
    try {
      raw = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    } catch {
      /* ignore broken storage */
    }
    setForm(restoreForm(raw, slugs, today()));
    setLoaded(true);
  }, [slugs]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(form));
    } catch {
      /* private mode */
    }
  }, [form, loaded]);

  const set = <K extends keyof QcFormState>(k: K, v: QcFormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setCheck = (slug: string, patch: Partial<QcFormState['checks'][string]>) =>
    setForm((f) => ({ ...f, checks: { ...f.checks, [slug]: { ...f.checks[slug]!, ...patch } } }));
  const sum = summarize(form);
  const name = new Map(checks.map((c) => [c.slug, c.name]));
  const verdictText = (v: Verdict) => (v ? t(`verdicts.${v}`) : '');

  const fields: [keyof QcFormState, string, string][] = [
    ['supplier', t('supplier'), 'text'],
    ['lot', t('lot'), 'text'],
    ['date', t('date'), 'date'],
    ['material', t('material'), 'text'],
    ['quantity', t('quantity'), 'text'],
    ['inspector', t('inspector'), 'text'],
  ];

  const downloadCsv = () => {
    const csv = buildQcCsv(form, slugs, locale, {
      header: fields.map(([k, label]) => [label, String(form[k] ?? '')]),
      check: t('check'), result: t('result'), verdict: t('verdict'), note: t('note'),
      verdictText, checkName: (s) => name.get(s) ?? s,
      decision: t('decision'), decisionText: form.decision ? t(`decisions.${form.decision}`) : '',
      notes: t('notes'), disclaimer: t('csvDisclaimer'),
    });
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `polywa-qc-${(form.lot || form.date || 'lot').replace(/[^\p{L}\p{N}_-]+/gu, '-')}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const reset = () => setForm(emptyForm(slugs, today()));

  const input = 'w-full min-w-0 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-fg placeholder:text-fg-muted/70 focus:border-primary print:border-0 print:border-b print:px-0';
  const btn = 'rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-semibold text-fg hover:border-primary hover:text-primary';
  const verdicts: Verdict[] = ['ok', 'nok', 'na'];
  const tone: Record<Exclude<Verdict, ''>, string> = { ok: 'border-success bg-success text-white', nok: 'border-danger bg-danger text-white', na: 'border-fg-muted bg-fg-muted text-white' };

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(([k, label, type]) => (
          <label key={k} className="block text-sm">
            <span className="mb-1 block font-medium text-fg">{label}</span>
            <input type={type} value={String(form[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} className={input} />
          </label>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-fg">{t('checks')}</h2>
          <p className="text-sm text-fg-muted" aria-live="polite">{t('summary', sum)}</p>
        </div>
        <ul className="space-y-3">
          {checks.map((c) => {
            const e = form.checks[c.slug]!;
            return (
              <li key={c.slug} className="break-inside-avoid rounded-2xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="font-semibold text-fg">{c.name}</h3>
                  {c.test && <Link href={c.test.href} className="text-sm text-primary hover:underline print:hidden">{c.test.name}</Link>}
                </div>
                <p className="mt-0.5 text-sm text-fg-muted">{c.why}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <label className="block text-sm">
                    <span className="sr-only">{t('result')}</span>
                    <input value={e.result} onChange={(ev) => setCheck(c.slug, { result: ev.target.value })} placeholder={t('resultPlaceholder')} className={input} />
                  </label>
                  <div role="radiogroup" aria-label={t('verdict')} className="flex gap-1.5">
                    {verdicts.map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={e.verdict === v}
                        onClick={() => setCheck(c.slug, { verdict: e.verdict === v ? '' : v })}
                        className={`rounded-full border px-3 py-1 text-sm font-semibold ${e.verdict === v ? tone[v as Exclude<Verdict, ''>] : 'border-border bg-surface text-fg hover:border-primary'}`}
                      >
                        {t(`verdicts.${v}`)}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="mt-2 block text-sm">
                  <span className="sr-only">{t('note')}</span>
                  <input value={e.note} onChange={(ev) => setCheck(c.slug, { note: ev.target.value })} placeholder={t('notePlaceholder')} className={input} />
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-4">
        <h2 className="font-display text-lg font-bold text-fg">{t('decision')}</h2>
        <div role="radiogroup" aria-label={t('decision')} className="flex flex-wrap gap-2">
          {(['accept', 'hold', 'reject'] as Exclude<Decision, ''>[]).map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={form.decision === d}
              onClick={() => set('decision', form.decision === d ? '' : d)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${form.decision === d ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg hover:border-primary'}`}
            >
              {t(`decisions.${d}`)}
            </button>
          ))}
        </div>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-fg">{t('notes')}</span>
          <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={3} className={input} />
        </label>
      </section>

      <div className="flex flex-wrap gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className={btn}>{t('print')}</button>
        <button type="button" onClick={downloadCsv} className={btn}>{t('csv')}</button>
        <button type="button" onClick={reset} className={`${btn} text-fg-muted`}>{t('reset')}</button>
      </div>
      <p className="text-xs text-fg-muted">{t('storageNote')}</p>
    </div>
  );
}

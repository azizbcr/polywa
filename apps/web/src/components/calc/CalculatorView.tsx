'use client';
import { useMemo, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import type { CalcError } from '@polywa/calc';
import { type ComponentRow, type FieldDef, type FormValues, type Outputs, FORMS } from '@/lib/calculators/forms';

const inputCls = 'w-full rounded-sm border border-border bg-surface px-2.5 py-1.5 text-sm text-fg tnum placeholder:text-fg-muted/60 aria-[invalid=true]:border-danger';
const labelCls = 'mb-1 block text-xs font-medium text-fg-muted';

/** Maps engine error paths (e.g. "components[1].density", "known.mass") onto form field ids. */
function fieldIdFor(path: string): string {
  const m = /^components\[(\d+)\]\.(\w+)$/.exec(path);
  if (m) return `components.${m[1]}.${m[2] === 'density' ? 'density' : 'amount'}`;
  if (path === 'known.mass') return 'knownMass';
  if (/^cutMasses/.test(path)) return 'cutMasses';
  return path;
}

export function CalculatorView({ calcKey }: { calcKey: string }) {
  const form = FORMS[calcKey]!;
  const t = useTranslations();
  const format = useFormatter();
  const [mode, setMode] = useState(form.modes?.[0] ?? '');
  const [values, setValues] = useState<FormValues>(form.defaults);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const { result, outputs } = useMemo(() => {
    try {
      const r = form.run(values, mode);
      return { result: r.result, outputs: r.result.ok && r.outputs ? (r.outputs as (v: unknown) => Outputs)(r.result.value) : null };
    } catch {
      return { result: { ok: false as const, errors: [{ field: '_', code: 'not_a_number' as const }] }, outputs: null };
    }
  }, [form, values, mode]);

  const errors = new Map<string, CalcError['code']>();
  const general: CalcError[] = [];
  if (!result.ok && submitted) {
    for (const e of result.errors) {
      const id = fieldIdFor(e.field);
      if (id === 'components' || id === '_') general.push(e);
      else if (!errors.has(id)) errors.set(id, e.code);
    }
  }

  const visible = (f: FieldDef) => (!f.modes || f.modes.includes(mode)) && !(f.kind === 'number' && f.when && values[f.when.field] !== f.when.is);
  const set = (name: string, value: FormValues[string]) => setValues((v) => {
    const next = { ...v, [name]: value };
    // keep unit selections valid when the converter's quantity changes
    if (calcKey === 'units' && name === 'quantity') {
      const units = form.fields.find((f) => f.name === 'from');
      const opts = units && units.kind === 'select' ? units.options(next) : [];
      next.from = opts[0]?.value ?? '';
      next.to = opts[1]?.value ?? opts[0]?.value ?? '';
    }
    return next;
  });
  const fmt = (n: number | null) => (n === null || !Number.isFinite(n) ? '—' : format.number(n, { maximumSignificantDigits: 6 }));
  const tl = (key: string) => t(key as 'calc.title');
  const stepLabel = (key: string) => tl(key.replace(/^calc\./, 'calc.steps.'));

  const reset = () => {
    setValues(form.defaults());
    setSubmitted(false);
  };

  const copy = async () => {
    if (!result.ok || !outputs) return;
    const lines = [tl(`calc.items.${calcKey}.title`)];
    outputs.rows.forEach((r) => lines.push(`${tl(r.label)}: ${fmt(r.value)} ${r.unit ?? ''}`.trim()));
    if (outputs.table) {
      lines.push(['', ...outputs.table.columns.map((c) => `${tl(c.label)}${c.unit ? ` (${c.unit})` : ''}`)].join('\t'));
      outputs.table.rows.forEach((r) => lines.push([r.label, ...r.values.map(fmt)].join('\t')));
    }
    lines.push('', `${t('common.steps')}:`);
    result.steps.forEach((s) => lines.push(`${stepLabel(s.label)}: ${s.expression} = ${fmt(s.value)} ${s.unit ?? ''}`.trim()));
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const unitOf = (f: FieldDef) => (f.kind === 'number' ? f.unit ?? (f.unitFrom ? `${String(values[f.unitFrom] ?? '')}${f.unitSuffix ?? ''}` : '') : '');
  const errText = (id: string) => (errors.has(id) ? t(`errors.${errors.get(id)}` as 'errors.required') : null);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
      <form
        className="space-y-5 border-t-2 border-fg pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') reset();
        }}
        noValidate
      >
        {form.modes && (
          <fieldset>
            <legend className={labelCls}>{t('calc.fields.mode')}</legend>
            <div role="radiogroup" className="flex flex-wrap gap-1">
              {form.modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className={`rounded-sm border px-3 py-1 text-sm ${mode === m ? 'border-fg bg-fg text-bg' : 'border-border bg-surface text-fg hover:border-fg'}`}
                >
                  {tl(`calc.modes.${m}`)}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {form.fields.filter(visible).map((f) => {
          switch (f.kind) {
            case 'basis':
              return (
                <fieldset key={f.name}>
                  <legend className={labelCls}>{t('basis.label')}</legend>
                  <div role="radiogroup" className="inline-flex rounded-sm border border-border p-0.5">
                    {(['percent_of_total', 'phr'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        role="radio"
                        aria-checked={values[f.name] === b}
                        onClick={() => set(f.name, b)}
                        className={`rounded-sm px-3 py-1 text-sm ${values[f.name] === b ? 'bg-fg text-bg' : 'text-fg hover:bg-surface-muted'}`}
                      >
                        {t(`basis.${b}`)}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-fg-muted">{t('basis.help')}</p>
                </fieldset>
              );
            case 'select': {
              const opts = f.options(values);
              return (
                <div key={f.name}>
                  <label htmlFor={f.name} className={labelCls}>{tl(f.label)}</label>
                  <select id={f.name} value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} className={inputCls}>
                    {opts.map((o) => (
                      <option key={o.value} value={o.value}>{o.raw ? o.label : tl(o.label)}</option>
                    ))}
                  </select>
                </div>
              );
            }
            case 'number':
            case 'text': {
              const unit = unitOf(f);
              const err = errText(f.name);
              return (
                <div key={f.name}>
                  <label htmlFor={f.name} className={labelCls}>
                    {tl(f.label)}
                    {f.kind === 'number' && f.optional && <span className="font-normal"> ({t('common.optional')})</span>}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={f.name}
                      inputMode={f.kind === 'number' ? 'decimal' : 'text'}
                      autoComplete="off"
                      value={String(values[f.name] ?? '')}
                      onChange={(e) => set(f.name, e.target.value)}
                      aria-invalid={!!err}
                      aria-describedby={err ? `${f.name}-err` : undefined}
                      className={inputCls}
                    />
                    {unit && <span className="min-w-12 text-sm text-fg-muted">{unit}</span>}
                  </div>
                  {err && <p id={`${f.name}-err`} className="mt-1 text-xs text-danger">{err}</p>}
                </div>
              );
            }
            case 'components': {
              const list = (values[f.name] as ComponentRow[]) ?? [];
              const update = (i: number, patch: Partial<ComponentRow>) => set(f.name, list.map((r, j) => (j === i ? { ...r, ...patch } : r)));
              const densityUnit = String(values.densityUnit ?? 'g/cm³');
              return (
                <fieldset key={f.name} className="space-y-2">
                  <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] gap-2 text-xs font-medium text-fg-muted" aria-hidden>
                    <span>{t('common.label')}</span>
                    <span>{tl(f.amountLabel(values))}</span>
                    <span className="w-16" />
                  </div>
                  {list.map((row, i) => {
                    const aErr = errText(`components.${i}.amount`);
                    const dErr = errText(`components.${i}.density`);
                    return (
                      <div key={i} className="space-y-1 rounded-sm border border-border/70 p-2">
                        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] items-center gap-2">
                          <input aria-label={`${t('common.label')} ${i + 1}`} value={row.label} onChange={(e) => update(i, { label: e.target.value })} className={inputCls} />
                          <input aria-label={`${tl(f.amountLabel(values))} ${i + 1}`} inputMode="decimal" value={row.amount} onChange={(e) => update(i, { amount: e.target.value })} aria-invalid={!!aErr} className={inputCls} />
                          <button type="button" onClick={() => set(f.name, list.filter((_, j) => j !== i))} disabled={list.length <= 1} className="w-16 rounded-sm px-2 py-1 text-xs text-fg-muted hover:bg-surface-muted disabled:opacity-40">
                            {t('common.remove')}
                          </button>
                        </div>
                        {(f.withDensity || f.withResin) && (
                          <div className="flex flex-wrap items-center gap-3">
                            {f.withDensity && (
                              <label className="flex items-center gap-2 text-xs text-fg-muted">
                                {t('calc.fields.density')}
                                <input inputMode="decimal" value={row.density} onChange={(e) => update(i, { density: e.target.value })} aria-invalid={!!dErr} className={`${inputCls} w-28`} />
                                {densityUnit}
                              </label>
                            )}
                            {f.withResin && (
                              <label className="flex items-center gap-1.5 text-xs text-fg-muted">
                                <input type="checkbox" checked={row.isResin} onChange={(e) => update(i, { isResin: e.target.checked })} />
                                {t('common.resin')}
                              </label>
                            )}
                          </div>
                        )}
                        {(aErr || dErr) && <p className="text-xs text-danger">{aErr ?? dErr}</p>}
                      </div>
                    );
                  })}
                  <button type="button" onClick={() => set(f.name, [...list, { label: '', amount: '', density: '', isResin: false }])} className="rounded-sm border border-dashed border-border px-3 py-1 text-sm text-primary hover:bg-surface-muted">
                    + {t('common.add')}
                  </button>
                </fieldset>
              );
            }
          }
        })}

        {general.length > 0 && (
          <ul role="alert" className="space-y-1 text-sm text-danger">
            {general.map((e, i) => <li key={i}>{t(`errors.${e.code}` as 'errors.required')}</li>)}
          </ul>
        )}

        <div className="flex gap-2 pt-2">
          <button type="submit" className="rounded-sm bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:opacity-90">{t('calc.fields.calculate')}</button>
          <button type="button" onClick={reset} className="rounded-sm border border-border px-4 py-2 text-sm text-fg hover:bg-surface-muted">{t('common.reset')}</button>
        </div>
      </form>

      <section aria-live="polite" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl bg-navy p-5 text-white ring-1 ring-inset ring-teal/30">
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <h2 className="font-display text-lg font-semibold">{t('common.result')}</h2>
            <button type="button" onClick={copy} disabled={!result.ok} className="rounded-sm border border-white/30 px-3 py-1 text-xs text-white hover:bg-white/10 disabled:opacity-40">
              {copied ? t('common.copied') : t('common.copy')}
            </button>
          </div>
          {result.ok && outputs ? (
            <div className="mt-3 space-y-3">
              {outputs.rows.length > 0 && (
                <dl className="space-y-2">
                  {outputs.rows.map((r) => (
                    <div key={r.label} className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2 last:border-0">
                      <dt className="text-sm text-white/70">{tl(r.label)}</dt>
                      <dd className="tnum font-display text-2xl font-semibold">{fmt(r.value)} <span className="font-sans text-sm font-normal text-white/70">{r.unit}</span></dd>
                    </div>
                  ))}
                </dl>
              )}
              {outputs.table && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-white/70">
                      <tr>
                        <th className="py-1 pr-3 font-medium">{t('calc.outputs.component')}</th>
                        {outputs.table.columns.map((c) => (
                          <th key={c.label} className="py-1 pl-3 text-right font-medium">{tl(c.label)}{c.unit ? ` (${c.unit})` : ''}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {outputs.table.rows.map((r, i) => (
                        <tr key={i} className="border-t border-white/10">
                          <td className="py-1 pr-3">{r.label || `#${i + 1}`}</td>
                          {r.values.map((v, j) => <td key={j} className="tnum py-1 pl-3 text-right">{fmt(v)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-white/60">—</p>
          )}
        </div>

        {result.ok && result.steps.length > 0 && (
          <details open className="border-t border-fg/80 pt-3">
            <summary className="cursor-pointer font-display text-lg font-semibold text-fg">{t('common.steps')}</summary>
            <ol className="mt-2 text-sm">
              {result.steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] border-b border-border py-2">
                  <span className="tnum text-fg-muted">{i + 1}.</span>
                  <div>
                  <div className="text-fg-muted">{stepLabel(s.label)}</div>
                  <div className="font-mono text-xs text-fg">{s.expression} = <span className="font-semibold">{fmt(s.value)}</span> {s.unit}</div>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        )}

        <div className="border-t border-border pt-5 text-sm">
          <h2 className="font-display text-lg font-semibold text-fg">{t('common.formula')}</h2>
          <p className="mt-2 text-fg">{tl(`calc.items.${calcKey}.formula`)}</p>
          {t.has(`calc.items.${calcKey}.note` as 'calc.title') && <p className="mt-3 leading-relaxed text-fg-muted">{tl(`calc.items.${calcKey}.note`)}</p>}
        </div>
      </section>
    </div>
  );
}

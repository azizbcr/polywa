'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ProgressButton } from '@/components/motion/ProgressButton';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import type { CalcError, CalcStep, PercentBasis } from '@polywa/calc';
import { Link, useRouter } from '@/i18n/navigation';
import { Notice } from '@/components/content/Notice';
import {
  compute,
  contentIssues,
  contentToDraft,
  draftToContent,
  emptyComponent,
  emptyDraft,
  LABEL_MAX,
  MASS_UNITS,
  NAME_MAX,
  NOTE_MAX,
  sameContent,
  switchBasis,
  type Draft,
  type FormulationContent,
  type FormulationRecord,
  type MassUnit,
} from '@/lib/formulations/model';
import type { FormulationStore } from '@/lib/formulations/store';
import { buildCsv, safeFileName } from '@/lib/formulations/csv';
import { useStores } from './useStores';
import { VersionHistory } from './VersionHistory';
import { PrintSheet } from './PrintSheet';

const inputCls = 'w-full rounded-sm border border-border bg-surface px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-muted/60 aria-[invalid=true]:border-danger';
const labelCls = 'mb-1 block text-xs font-medium text-fg-muted';
const btn = 'rounded-sm border border-border px-3 py-1.5 text-sm text-fg hover:bg-surface-muted disabled:opacity-50';
const iconBtn = 'rounded-sm border border-border px-2 py-1 text-xs text-fg hover:bg-surface-muted disabled:opacity-40';

type Load = { status: 'loading' } | { status: 'not_found' } | { status: 'error'; message: string } | { status: 'ready'; record: FormulationRecord | null };

export function FormulationEditor({ id, src }: { id?: string; src?: 'local' }) {
  const stores = useStores();
  const t = useTranslations('formulations');
  if (stores.status !== 'ready') return <p className="text-sm text-fg-muted">{t('loading')}</p>;
  const store = src === 'local' ? stores.local : (stores.account ?? stores.local);
  return <Editor key={`${store.kind}:${id ?? 'new'}`} id={id} store={store} signedIn={stores.signedIn} />;
}

function Editor({ id, store, signedIn }: { id?: string; store: FormulationStore; signedIn: boolean }) {
  const t = useTranslations('formulations');
  const tAll = useTranslations();
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const dec = locale === 'tr' ? ',' : '.';

  const [load, setLoad] = useState<Load>(id ? { status: 'loading' } : { status: 'ready', record: null });
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saved, setSaved] = useState<FormulationContent | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<{ tone: 'info' | 'danger'; text: string } | null>(null);

  const reload = useCallback(
    async (targetId: string) => {
      try {
        const rec = await store.get(targetId);
        if (!rec) return setLoad({ status: 'not_found' });
        setLoad({ status: 'ready', record: rec });
        setDraft(contentToDraft(rec.content, dec));
        setSaved(rec.content);
      } catch (e) {
        setLoad({ status: 'error', message: (e as Error).message });
      }
    },
    [store, dec],
  );

  useEffect(() => {
    if (id) void reload(id);
  }, [id, reload]);

  const content = useMemo(() => draftToContent(draft), [draft]);
  const computed = useMemo(() => compute(content), [content]);
  const issues = contentIssues(content);
  const dirty = saved ? !sameContent(saved, content) : content.components.length > 0 || content.name !== '';

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const num = (n: number | null | undefined) => (n === null || n === undefined || !Number.isFinite(n) ? '—' : format.number(n, { maximumSignificantDigits: 6 }));
  const errText = (e: CalcError) => tAll(`errors.${e.code}` as 'errors.required');
  const stepLabel = (s: CalcStep) => tAll(s.label.replace(/^calc\./, 'calc.steps.') as 'calc.title');

  if (load.status === 'loading') return <p className="text-sm text-fg-muted">{t('loading')}</p>;
  if (load.status === 'not_found') return <Notice tone="warning">{t('notFound')}</Notice>;
  if (load.status === 'error')
    return (
      <Notice tone="danger">
        {t('loadFailed', { message: load.message })} {store.kind === 'account' && t('migrationHint')}
      </Notice>
    );
  const record = load.record;

  // ------------------------------------------------------------------ draft updates
  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const patchBatch = (p: Partial<Draft['batch']>) => setDraft((d) => ({ ...d, batch: { ...d.batch, ...p } }));
  const patchRow = (i: number, p: Partial<Draft['components'][number]>) =>
    setDraft((d) => ({ ...d, components: d.components.map((c, j) => (j === i ? { ...c, ...p } : c)) }));
  const move = (i: number, by: -1 | 1) =>
    setDraft((d) => {
      const list = [...d.components];
      const j = i + by;
      if (j < 0 || j >= list.length) return d;
      [list[i], list[j]] = [list[j]!, list[i]!];
      return { ...d, components: list };
    });

  const setBasis = (to: PercentBasis) => {
    if (to === draft.basis) return;
    const hasAmounts = draft.components.some((c) => c.amount.trim() !== '');
    if (!hasAmounts) return patch({ basis: to });
    const r = switchBasis(content, to);
    if (!r.ok) {
      setFlash({ tone: 'danger', text: t('basisSwitchFailed', { reason: errText(r.errors[0]!) }) });
      return;
    }
    // keep empty editor rows the user has added but not filled
    const next = contentToDraft(r.value, dec);
    setDraft((d) => ({ ...d, basis: to, components: next.components }));
    setFlash({ tone: 'info', text: t('basisSwitched', { basis: tAll(`basis.${to}`) }) });
  };

  const save = async () => {
    setSaving(true);
    setFlash(null);
    try {
      const newId = await store.save(record?.id, content, { note: note.trim() });
      setNote('');
      if (!record) {
        router.replace(store.kind === 'local' ? `/formulations/edit?id=${newId}&src=local` : `/formulations/edit?id=${newId}`);
        return;
      }
      await reload(newId);
      setFlash({ tone: 'info', text: t('saved', { version: record.currentVersion + 1 }) });
    } catch (e) {
      setFlash({ tone: 'danger', text: t('saveFailed', { message: (e as Error).message }) });
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    const csv = buildCsv(content, {
      locale,
      version: dirty ? undefined : record?.currentVersion,
      labels: {
        name: t('field.name'),
        description: t('field.description'),
        version: t('csv.version'),
        basis: t('field.basis'),
        basisValue: tAll(`basis.${content.basis}`),
        batchMass: t('field.batchMass'),
        numberOfBatches: t('field.numberOfBatches'),
        lossPercent: t('field.lossPercent'),
        component: t('componentName'),
        resin: tAll('common.resin'),
        yes: t('csv.yes'),
        amount: t('csv.amount'),
        percentOfTotal: t('amount_percent_of_total'),
        phr: 'phr',
        perBatch: t('batch.perBatch'),
        total: t('csv.total'),
        note: t('note'),
        disclaimer: t('disclaimer'),
      },
    });
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = safeFileName(content.name || t('title'), 'csv');
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // ------------------------------------------------------------------ derived display
  const comp = computed.composition;
  const amountErrors = new Map<number, CalcError>();
  const generalErrors: CalcError[] = [];
  const anyAmount = content.components.length > 0;
  if (!comp.ok && anyAmount) {
    for (const e of comp.errors) {
      const m = /^components\[(\d+)\]/.exec(e.field);
      if (m) amountErrors.set(Number(m[1]), e);
      else generalErrors.push(e);
    }
  }
  // map content index → draft index (empty draft rows are skipped in content)
  const contentIndex: number[] = [];
  let ci = 0;
  draft.components.forEach((c) => contentIndex.push(c.label.trim() !== '' || c.amount.trim() !== '' ? ci++ : -1));

  const sumAmounts = content.components.reduce((s, c) => s + (Number.isFinite(c.amount) ? c.amount : 0), 0);
  const resinParts = content.components.reduce((s, c) => s + (c.isResin && Number.isFinite(c.amount) ? c.amount : 0), 0);
  const batch = computed.batch;
  const unit = draft.batch.unit;
  const steps = batch?.ok ? batch.steps : comp.ok ? comp.steps : [];

  return (
    <div className="space-y-6">
      <div className="space-y-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/formulations" className="text-sm text-primary hover:underline">← {t('backToList')}</Link>
          <p className="text-sm text-fg-muted">
            {store.kind === 'account' ? t('storageAccount') : t('storageLocal')}
            {store.kind === 'local' && signedIn && ` ${t('localHint')}`}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <label htmlFor="f-name" className={labelCls}>{t('name')}</label>
            <input id="f-name" value={draft.name} maxLength={NAME_MAX} onChange={(e) => patch({ name: e.target.value })} className={`${inputCls} text-base font-medium`} />
          </div>
          <div>
            <label htmlFor="f-desc" className={labelCls}>{t('description')}</label>
            <input id="f-desc" value={draft.description} placeholder={t('descriptionPlaceholder')} onChange={(e) => patch({ description: e.target.value })} className={inputCls} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* ------------------------------------------------ composition */}
          <section className="space-y-3 rounded-md border border-border bg-surface p-4">
            <h2 className="font-display text-lg font-semibold">{t('components')}</h2>
            <fieldset>
              <legend className={labelCls}>{tAll('basis.label')}</legend>
              <div role="radiogroup" className="inline-flex rounded-sm border border-border p-0.5">
                {(['percent_of_total', 'phr'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={draft.basis === b}
                    onClick={() => setBasis(b)}
                    className={`rounded-sm px-3 py-1 text-sm ${draft.basis === b ? 'bg-primary text-on-primary' : 'text-fg hover:bg-surface-muted'}`}
                  >
                    {tAll(`basis.${b}`)}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-fg-muted">{tAll('basis.help')}</p>
            </fieldset>

            <div className="space-y-2">
              <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] gap-2 text-xs font-medium text-fg-muted" aria-hidden>
                <span>{t('componentName')}</span>
                <span>{t(`amount_${draft.basis}`)}</span>
                <span>{tAll('common.resin')}</span>
                <span className="w-[6.5rem]" />
              </div>
              {draft.components.map((row, i) => {
                const k = contentIndex[i]!;
                const err = k >= 0 ? amountErrors.get(k) : undefined;
                const n = comp.ok && k >= 0 ? comp.value[k] : undefined;
                const other = draft.basis === 'phr' ? (n ? `${num(n.percentOfTotal)} %` : null) : n?.phr !== null && n ? `${num(n.phr)} phr` : null;
                return (
                  <div key={row.key} className="space-y-1 rounded-sm border border-border/70 p-2">
                    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] items-center gap-2">
                      <input aria-label={`${t('componentName')} ${i + 1}`} value={row.label} maxLength={LABEL_MAX} onChange={(e) => patchRow(i, { label: e.target.value })} className={inputCls} />
                      <input
                        aria-label={`${t(`amount_${draft.basis}`)} ${i + 1}`}
                        inputMode="decimal"
                        autoComplete="off"
                        value={row.amount}
                        onChange={(e) => patchRow(i, { amount: e.target.value })}
                        aria-invalid={!!err}
                        className={`${inputCls} tnum`}
                      />
                      <label className="flex items-center justify-center px-2">
                        <input type="checkbox" checked={row.isResin} onChange={(e) => patchRow(i, { isResin: e.target.checked })} aria-label={`${tAll('common.resin')} ${i + 1}`} />
                      </label>
                      <div className="flex w-[6.5rem] justify-end gap-1">
                        <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('moveUp')} title={t('moveUp')}>↑</button>
                        <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === draft.components.length - 1} aria-label={t('moveDown')} title={t('moveDown')}>↓</button>
                        <button
                          type="button"
                          className={iconBtn}
                          onClick={() => setDraft((d) => ({ ...d, components: d.components.filter((_, j) => j !== i) }))}
                          aria-label={tAll('common.remove')}
                          title={tAll('common.remove')}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto_auto] items-center gap-2">
                      <input aria-label={`${t('note')} ${i + 1}`} value={row.note} maxLength={NOTE_MAX} placeholder={t('notePlaceholder')} onChange={(e) => patchRow(i, { note: e.target.value })} className={`${inputCls} py-1 text-xs`} />
                      <span className="tnum text-xs text-fg-muted">{other && `= ${other}`}</span>
                    </div>
                    {err && <p className="text-xs text-danger">{errText(err)}</p>}
                  </div>
                );
              })}
              <button type="button" className={btn} onClick={() => patch({ components: [...draft.components, emptyComponent()] })}>
                + {tAll('common.add')}
              </button>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {draft.basis === 'percent_of_total' ? (
                <span className={`tnum ${Math.abs(sumAmounts - 100) > 1e-6 ? 'text-warning' : 'text-success'}`}>{t('sumPercent', { sum: num(sumAmounts) })}</span>
              ) : (
                <span className={`tnum ${Math.abs(resinParts - 100) > 1e-6 ? 'text-warning' : 'text-success'}`}>{t('resinParts', { sum: num(resinParts) })}</span>
              )}
            </div>
            {generalErrors.length > 0 && (
              <ul className="space-y-0.5 text-sm text-danger">
                {[...new Set(generalErrors.map(errText))].map((m) => <li key={m}>{m}</li>)}
              </ul>
            )}
          </section>

          {/* ------------------------------------------------ results */}
          <section className="space-y-4 rounded-md border border-border bg-surface p-4">
            <h2 className="font-display text-lg font-semibold">{t('batch.title')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="b-mass" className={labelCls}>{t('batch.mass')}</label>
                <div className="flex gap-2">
                  <input id="b-mass" inputMode="decimal" autoComplete="off" value={draft.batch.batchMass} onChange={(e) => patchBatch({ batchMass: e.target.value })} className={`${inputCls} tnum`} />
                  <select aria-label={t('batch.unit')} value={unit} onChange={(e) => patchBatch({ unit: e.target.value as MassUnit })} className="rounded-sm border border-border bg-surface px-2 text-sm text-fg">
                    {MASS_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="b-count" className={labelCls}>{t('batch.count')}</label>
                <input id="b-count" inputMode="numeric" autoComplete="off" value={draft.batch.numberOfBatches} onChange={(e) => patchBatch({ numberOfBatches: e.target.value })} className={`${inputCls} tnum`} />
              </div>
              <div>
                <label htmlFor="b-loss" className={labelCls}>{t('batch.loss')} (%)</label>
                <input id="b-loss" inputMode="decimal" autoComplete="off" value={draft.batch.lossPercent} onChange={(e) => patchBatch({ lossPercent: e.target.value })} aria-describedby="b-loss-help" className={`${inputCls} tnum`} />
                <p id="b-loss-help" className="mt-1 text-xs text-fg-muted">{t('batch.lossHelp')}</p>
              </div>
              <div>
                <label htmlFor="b-res" className={labelCls}>{t('batch.resolution')} ({unit})</label>
                <input id="b-res" inputMode="decimal" autoComplete="off" value={draft.batch.resolution} onChange={(e) => patchBatch({ resolution: e.target.value })} aria-describedby="b-res-help" className={`${inputCls} tnum`} />
                <p id="b-res-help" className="mt-1 text-xs text-fg-muted">{t('batch.resolutionHelp')}</p>
              </div>
            </div>

            {batch && !batch.ok && comp.ok && (
              <ul className="space-y-0.5 text-sm text-danger">
                {batch.errors.map((e) => <li key={e.field}>{t(`field.${e.field}` as 'field.name')}: {errText(e)}</li>)}
              </ul>
            )}

            {comp.ok && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-fg-muted">
                    <tr>
                      <th className="py-1 pr-2 font-medium">{t('componentName')}</th>
                      <th className="py-1 pr-2 text-right font-medium">%</th>
                      <th className="py-1 pr-2 text-right font-medium">phr</th>
                      {batch?.ok && <th className="py-1 pr-2 text-right font-medium">{t('batch.perBatch')} ({unit})</th>}
                      {batch?.ok && <th className="py-1 text-right font-medium">{t('batch.total')} ({unit})</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {comp.value.map((c, i) => (
                      <tr key={i} className="border-t border-border">
                        <td className="py-1 pr-2">{c.label}{c.isResin && <span className="text-fg-muted"> · {tAll('common.resin')}</span>}</td>
                        <td className="tnum py-1 pr-2 text-right">{num(c.percentOfTotal)}</td>
                        <td className="tnum py-1 pr-2 text-right">{num(c.phr)}</td>
                        {batch?.ok && <td className="tnum py-1 pr-2 text-right">{num(batch.value.lines[i]?.perBatch)}</td>}
                        {batch?.ok && <td className="tnum py-1 text-right">{num(batch.value.lines[i]?.total)}</td>}
                      </tr>
                    ))}
                  </tbody>
                  {batch?.ok && (
                    <tfoot>
                      <tr className="border-t-2 border-border font-medium">
                        <td className="py-1 pr-2" colSpan={3}>{t('batch.charge')} / {t('batch.totalCharge')}</td>
                        <td className="tnum py-1 pr-2 text-right">{num(batch.value.chargePerBatch)}</td>
                        <td className="tnum py-1 text-right">{num(batch.value.totalCharge)}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
            {comp.ok && !batch && <p className="text-sm text-fg-muted">{t('batch.empty')}</p>}

            {steps.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-primary">{t('steps')}</summary>
                <ol className="mt-2 space-y-1">
                  {steps.map((s, i) => (
                    <li key={i} className="text-xs">
                      <span className="text-fg-muted">{stepLabel(s)}:</span> <span className="tnum">{s.expression} = {num(s.value)} {s.unit ?? ''}</span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <p className="text-xs text-fg-muted">{t('disclaimer')}</p>
          </section>
        </div>

        {/* ------------------------------------------------ save / export */}
        <section className="space-y-3 rounded-md border border-border bg-surface p-4">
          {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[16rem] flex-1">
              <label htmlFor="v-note" className={labelCls}>{t('versionNote')}</label>
              <input id="v-note" value={note} maxLength={200} placeholder={t('versionNotePlaceholder')} onChange={(e) => setNote(e.target.value)} className={inputCls} />
            </div>
            <ProgressButton type="button" onClick={save} busy={saving} disabled={issues.length > 0 || (!!record && !dirty)} className="rounded-sm bg-primary px-4 py-1.5 text-sm font-medium text-on-primary disabled:opacity-50">
              {saving ? t('saving') : t('save')}
            </ProgressButton>
            <button type="button" className={btn} onClick={exportCsv} disabled={!comp.ok}>{t('exportCsv')}</button>
            <button type="button" className={btn} onClick={() => window.print()} disabled={!comp.ok} title={t('printHint')}>{t('printPdf')}</button>
          </div>
          {dirty && record && <p className="text-xs text-warning">{t('unsaved')}</p>}
          {issues.length > 0 && anyAmount && (
            <ul className="space-y-0.5 text-xs text-fg-muted">
              {issues.map((i) => <li key={i}>{t(`issues.${i}`)}</li>)}
            </ul>
          )}
        </section>

        {record && (
          <VersionHistory
            key={record.currentVersion}
            record={record}
            draft={dirty ? content : null}
            onLoad={(v) => {
              setDraft(contentToDraft(v.content, dec));
              setFlash({ tone: 'info', text: t('history.loaded', { version: v.version }) });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      <PrintSheet content={content} version={dirty ? null : (record?.currentVersion ?? null)} />
    </div>
  );
}

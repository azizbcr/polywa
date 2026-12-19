'use client';
import { useState } from 'react';
import { useDesk } from '../context';

/** The ash tracker's core in miniature: the formula and the furnace-time warning, with representative numbers. */
export function AshDemo() {
  const { c, lang } = useDesk();
  const a = c.ash;
  const [cr, setCr] = useState(28.412);
  const [sm, setSm] = useState(2.006);
  const [af, setAf] = useState(29.012);
  const [min, setMin] = useState(32);
  const ash = sm > 0 ? ((af - cr) / sm) * 100 : NaN;
  const state = min > 40 ? 'late' : min >= 35 ? 'warn' : 'ok';
  const n = (v: number, d = 3) => (Number.isFinite(v) ? v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—');
  const num = (label: string, v: number, set: (n: number) => void, step = 0.001) => (
    <label className="ab-field">
      <span>{label}</span>
      <input type="number" inputMode="decimal" step={step} value={v} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
  return (
    <section className="ab-ash" aria-label={a.title}>
      <h4>{a.title}</h4>
      <div className="ab-ash-grid">
        {num(a.crucible, cr, setCr)}
        {num(a.sample, sm, setSm)}
        {num(a.after, af, setAf)}
        {num(a.minutes, min, setMin, 1)}
      </div>
      <p className="ab-ash-out">
        <span>{a.ash} = ({n(af)} − {n(cr)}) / {n(sm)} × 100 =</span> <b>{n(ash, 2)} %</b>
        <span className="ab-oven" data-state={state}>{a[state]}</span>
      </p>
      <p className="ab-sub">{a.note}</p>
    </section>
  );
}

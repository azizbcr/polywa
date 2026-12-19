'use client';

import { useId, useState } from 'react';
import { fillerFromMasses, mfr } from '@polywa/calc';

type Mode = 'ash' | 'mfr';

export interface DemoCopy {
  title: string;
  lead: string;
  modes: Record<Mode, string>;
  fields: { m0: string; mr: string; cuts: string; cutsHint: string; t: string };
  out: { ash: string; phr: string; mfr: string; mean: string };
  bad: string;
  note: string;
}

/**
 * The working demo on /tools: two calculations a lab runs every day, on the same engine as the app.
 * Styled as an instrument: inputs on the bench, the result on a dark readout with the formula filled
 * in with your numbers. Example values are illustrative measurements, not material data.
 */
export function ToolDemo({ copy, locale }: { copy: DemoCopy; locale: string }) {
  const [mode, setMode] = useState<Mode>('ash');
  const [m0, setM0] = useState('3.000');
  const [mr, setMr] = useState('0.612');
  const [cuts, setCuts] = useState('0.412 0.405 0.418');
  const [t, setT] = useState('30');
  const id = useId();
  const num = (s: string) => Number(s.replace(',', '.'));
  const f = (x: number, d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);

  let main = '—';
  let unit = '';
  let rows: [string, string][] = [];
  let expr = '';
  if (mode === 'ash') {
    const a = num(m0);
    const b = num(mr);
    const r = a > b ? fillerFromMasses({ resinMass: a - b, fillerMass: b }) : null;
    if (r?.ok) {
      main = f(r.value.percentOfTotal, 2);
      unit = '%';
      rows = [[copy.out.phr, `${f(r.value.phr, 1)} phr`]];
      expr = `w = ${f(b, 3)} / ${f(a, 3)} · 100`;
    }
  } else {
    const list = cuts.split(/[\s;]+/).filter(Boolean).map(num);
    const r = mfr({ mode: 'from_cuts', cutMasses: list, cutIntervalSeconds: num(t) });
    if (r.ok) {
      const mean = list.reduce((s, x) => s + x, 0) / list.length;
      main = f(r.value.mfr, 2);
      unit = 'g/10 min';
      rows = [[copy.out.mean, `${f(mean, 4)} g`]];
      expr = `MFR = 600 · ${f(mean, 4)} / ${f(num(t), 0)}`;
    }
  }

  const field = 'mt-1 block w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-mono text-xl text-fg focus:border-primary focus:outline-none focus:ring-0';
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] border border-border bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="p-6 lg:p-10">
        <div role="tablist" aria-label={copy.title} className="flex border-b border-border">
          {(['ash', 'mfr'] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`-mb-px min-h-11 border-b-2 px-1 pr-6 text-left font-display text-lg font-bold transition-colors ${mode === m ? 'border-primary text-fg' : 'border-transparent text-fg-muted hover:text-fg'}`}
            >
              {copy.modes[m]}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6">
          {mode === 'ash' ? (
            <>
              <label className="block text-sm text-fg-muted" htmlFor={`${id}-m0`}>{copy.fields.m0}
                <span className="relative block"><input id={`${id}-m0`} inputMode="decimal" value={m0} onChange={(e) => setM0(e.target.value)} className={field} /><span className="absolute bottom-2.5 right-0 font-mono text-sm">g</span></span>
              </label>
              <label className="block text-sm text-fg-muted" htmlFor={`${id}-mr`}>{copy.fields.mr}
                <span className="relative block"><input id={`${id}-mr`} inputMode="decimal" value={mr} onChange={(e) => setMr(e.target.value)} className={field} /><span className="absolute bottom-2.5 right-0 font-mono text-sm">g</span></span>
              </label>
            </>
          ) : (
            <>
              <label className="block text-sm text-fg-muted" htmlFor={`${id}-c`}>{copy.fields.cuts}
                <span className="relative block"><input id={`${id}-c`} value={cuts} onChange={(e) => setCuts(e.target.value)} className={field} aria-describedby={`${id}-ch`} /><span className="absolute bottom-2.5 right-0 font-mono text-sm">g</span></span>
                <span id={`${id}-ch`} className="mt-1 block text-xs">{copy.fields.cutsHint}</span>
              </label>
              <label className="block text-sm text-fg-muted" htmlFor={`${id}-t`}>{copy.fields.t}
                <span className="relative block"><input id={`${id}-t`} inputMode="decimal" value={t} onChange={(e) => setT(e.target.value)} className={field} /><span className="absolute bottom-2.5 right-0 font-mono text-sm">s</span></span>
              </label>
            </>
          )}
        </div>
        <p className="mt-8 text-sm leading-relaxed text-fg-muted">{copy.note}</p>
      </div>
      {/* readout */}
      <div className="relative flex flex-col justify-between bg-[#14171A] p-6 text-white lg:p-10" aria-live="polite">
        <div aria-hidden className="graticule-ink absolute inset-0" />
        <p className="relative font-mono text-xs text-white/60">{mode === 'ash' ? copy.out.ash : copy.out.mfr}</p>
        <p className="relative mt-6 flex items-baseline gap-3 font-mono">
          <span className="text-[clamp(3.5rem,9vw,6rem)] font-medium leading-none text-[#F7782A]">{main}</span>
          <span className="text-xl text-white/80">{unit}</span>
        </p>
        <div className="relative mt-8 space-y-2 border-t border-white/15 pt-4 font-mono text-sm">
          {main === '—' ? <p className="text-white/70">{copy.bad}</p> : (
            <>
              <p className="text-white/85">{expr}</p>
              {rows.map(([k, v]) => <p key={k} className="flex justify-between gap-4 text-white/70"><span>{k}</span><span className="text-white">{v}</span></p>)}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

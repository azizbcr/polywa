'use client';
import { useMemo, useRef, useState } from 'react';
import { DH0, PRESETS, T_MAX, T_MIN, crystallinity, demoCurve, integrate, refFor, type Ref } from '../dsc';
import type { AppProps } from '../types';

const W = 640;
const H = 360;
const PAD = { l: 52, r: 14, t: 18, b: 40 };

/**
 * Web demo of aziz's DSC peak/enthalpy tool. A representative recycled-PP curve (labelled as such);
 * pick a peak or drag the two integration limits, and the linear baseline, ΔHm, onset, peak and
 * crystallinity update live. Keyboard: focus a handle, ←/→ moves it 0.5 °C (Shift: 5 °C).
 */
export default function DscAnalyzer({ c, lang, compact }: AppProps) {
  /** On a phone the 640-wide chart is drawn at ~360 px: scale type and handles up so they stay readable and grabbable. */
  const sc = compact ? 1.7 : 1;
  const d = c.dsc;
  const curve = useMemo(demoCurve, []);
  const [range, setRange] = useState<[number, number]>(PRESETS.pp);
  const [drag, setDrag] = useState<0 | 1 | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const qMin = Math.min(...curve.q);
  const qMax = Math.max(...curve.q);
  const x = (t: number) => PAD.l + ((t - T_MIN) / (T_MAX - T_MIN)) * (W - PAD.l - PAD.r);
  const y = (q: number) => PAD.t + ((qMax + 0.05 - q) / (qMax + 0.05 - (qMin - 0.05))) * (H - PAD.t - PAD.b);
  const tFromX = (px: number) => T_MIN + ((px - PAD.l) / (W - PAD.l - PAD.r)) * (T_MAX - T_MIN);

  const path = useMemo(() => 'M' + curve.t.map((t, i) => `${x(t).toFixed(1)} ${y(curve.q[i]!).toFixed(1)}`).join('L'), [curve]); // eslint-disable-line react-hooks/exhaustive-deps

  const r = integrate(curve, range[0], range[1]);
  const ref: Ref = refFor(r.peak);
  const xc = crystallinity(r.dH, ref);
  const at = (t: number) => curve.q[Math.round((t - T_MIN) / 0.5)]!;
  const lo = Math.min(range[0], range[1]);
  const hi = Math.max(range[0], range[1]);
  // shaded area between curve and baseline
  const i0 = Math.round((lo - T_MIN) / 0.5);
  const i1 = Math.round((hi - T_MIN) / 0.5);
  const area =
    'M' + curve.t.slice(i0, i1 + 1).map((t, k) => `${x(t).toFixed(1)} ${y(curve.q[i0 + k]!).toFixed(1)}`).join('L') +
    `L${x(hi).toFixed(1)} ${y(at(hi)).toFixed(1)}L${x(lo).toFixed(1)} ${y(at(lo)).toFixed(1)}Z`;
  const fmt = (n: number, dg = 1) => n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { minimumFractionDigits: dg, maximumFractionDigits: dg });
  const peFound = integrate(curve, ...PRESETS.pe).dH > 1;

  const move = (e: React.PointerEvent) => {
    if (drag === null || !svg.current) return;
    const p = svg.current.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const loc = p.matrixTransform(svg.current.getScreenCTM()!.inverse());
    const t = Math.round(Math.max(T_MIN + 2, Math.min(T_MAX - 2, tFromX(loc.x))) * 2) / 2;
    setRange((rg) => (drag === 0 ? [t, rg[1]] : [rg[0], t]));
  };
  const key = (k: 0 | 1) => (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 0.5;
    const dlt = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? step : 0;
    if (!dlt) return;
    e.preventDefault();
    setRange((rg) => { const n: [number, number] = [...rg]; n[k] = Math.max(T_MIN + 2, Math.min(T_MAX - 2, n[k] + dlt)); return n; });
  };

  const csv = () => {
    const rows = [
      ['sample', 'representative recycled PP (demo)'], ['from_C', r.from], ['to_C', r.to], ['onset_C', r.onset.toFixed(1)], ['peak_C', r.peak.toFixed(1)],
      ['dHm_J_per_g', r.dH.toFixed(2)], ['dH0_J_per_g', DH0[ref]], ['reference', ref.toUpperCase()], ['Xc_percent', xc.toFixed(1)], ['heating_K_per_min', 10],
    ];
    const blob = new Blob([rows.map((r2) => r2.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dsc-demo.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const ticks = [40, 60, 80, 100, 120, 140, 160, 180, 200];
  return (
    <div className="ab-dsc">
      <div className="ab-dsc-plot">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
          <span className="ab-dsc-demo">● {d.demo}</span>
        </div>
        <p className="ab-small" style={{ margin: '0 0 6px' }}>{d.sample}</p>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={`${d.title}: ${d.peak} ${fmt(r.peak)} °C, ${d.enthalpy} ${fmt(r.dH, 2)} J/g, ${d.cryst} ${fmt(xc)} %`}
          onPointerMove={move}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
        >
          {/* graticule */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={PAD.t} y2={H - PAD.b} stroke="#ebe8e2" />
              <text x={x(t)} y={H - PAD.b + 16} textAnchor="middle" fontSize={11 * sc} fill="#5f5b55" fontFamily="var(--ab-mono)">{t}</text>
            </g>
          ))}
          <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="#17191c" />
          <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="#17191c" />
          <text x={(W + PAD.l) / 2} y={H - 6} textAnchor="middle" fontSize={11 * sc} fill="#5f5b55">{d.axisX}</text>
          <text transform={`translate(14 ${(H - PAD.b + PAD.t) / 2}) rotate(-90)`} textAnchor="middle" fontSize={11 * sc} fill="#5f5b55">{d.axisY}</text>

          {/* integration */}
          <path d={area} fill="#f26b1d" opacity="0.18" />
          <line x1={x(lo)} y1={y(at(lo))} x2={x(hi)} y2={y(at(hi))} stroke="#2f5d7c" strokeWidth="1.5" strokeDasharray="5 4" />
          <path d={path} fill="none" stroke="#17191c" strokeWidth="1.8" className="ab-dsc-trace" style={{ strokeDasharray: 4000, strokeDashoffset: 4000, animation: 'ab-draw 1.6s cubic-bezier(0.4,0,0.2,1) 0.15s forwards' }} />

          {/* onset + peak marks */}
          <line x1={x(r.onset)} x2={x(r.onset)} y1={y(at(r.onset)) - 18} y2={y(at(r.onset)) + 18} stroke="#2f5d7c" strokeWidth="1" />
          <text x={x(r.onset) - 4} y={y(at(r.onset)) - 22} textAnchor="end" fontSize={10.5 * sc} fill="#2f5d7c" fontFamily="var(--ab-mono)" paintOrder="stroke" stroke="#fbfaf8" strokeWidth="3">onset {fmt(r.onset)}</text>
          <circle cx={x(r.peak)} cy={y(at(r.peak))} r="4" fill="#f26b1d" stroke="#fff" strokeWidth="1.5" />
          <text x={x(r.peak) - 9} y={y(at(r.peak)) + 4} textAnchor="end" fontSize={11 * sc} fill="#17191c" fontFamily="var(--ab-mono)" paintOrder="stroke" stroke="#fbfaf8" strokeWidth="3">{fmt(r.peak)} °C</text>

          {/* handles */}
          {([0, 1] as const).map((k) => (
            <g
              key={k}
              className="ab-handle"
              role="slider"
              tabIndex={0}
              aria-label={`${d.range} ${k + 1}`}
              aria-valuemin={T_MIN}
              aria-valuemax={T_MAX}
              aria-valuenow={range[k]}
              aria-valuetext={`${fmt(range[k])} °C`}
              onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); setDrag(k); }}
              onKeyDown={key(k)}
            >
              <line x1={x(range[k])} x2={x(range[k])} y1={PAD.t} y2={H - PAD.b} stroke="#f26b1d" strokeWidth="1" strokeDasharray="2 3" />
              <rect x={x(range[k]) - 9 * sc} y={H - PAD.b - 22 * sc} width={18 * sc} height={22 * sc} rx="3" fill="#f26b1d" />
              <path d={`M${x(range[k]) - 3 * sc} ${H - PAD.b - 15 * sc}v${8 * sc}M${x(range[k]) + 3 * sc} ${H - PAD.b - 15 * sc}v${8 * sc}`} stroke="#fff" strokeWidth="1.4" />
              <rect x={x(range[k]) - 16} y={PAD.t} width="32" height={H - PAD.t - PAD.b} fill="transparent" />
            </g>
          ))}
        </svg>
        <p className="ab-small" style={{ margin: '6px 0 0' }}>{d.drag}</p>
        <style>{'@keyframes ab-draw{to{stroke-dashoffset:0}}@media (prefers-reduced-motion: reduce){.ab-dsc-trace{animation-duration:.4s!important}}'}</style>
      </div>

      <aside className="ab-dsc-side" aria-label={d.title}>
        <p className="ab-kicker">{d.pick}</p>
        <div className="ab-seg" role="group" aria-label={d.pick}>
          {(['pe', 'pp'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={range[0] === PRESETS[k][0] && range[1] === PRESETS[k][1]} onClick={() => setRange(PRESETS[k])}>{d.peaks[k]}</button>
          ))}
        </div>
        <dl className="ab-read">
          <div><dt>{d.range}</dt><dd>{fmt(lo)}–{fmt(hi)} °C</dd></div>
          <div><dt>{d.onset}</dt><dd>{fmt(r.onset)} °C</dd></div>
          <div><dt>{d.peak}</dt><dd>{fmt(r.peak)} °C</dd></div>
          <div className="is-big"><dt>{d.enthalpy}</dt><dd>{fmt(r.dH, 2)} J/g</dd></div>
          <div><dt>{d.ref} · {ref.toUpperCase()}</dt><dd>{DH0[ref]} J/g</dd></div>
          <div className="is-big"><dt>{d.cryst}</dt><dd>{fmt(xc)} %</dd></div>
        </dl>
        <p className="ab-small" style={{ marginTop: 8 }}><span className="ab-mono">{d.formula}</span><br />{d.refSrc}</p>
        {peFound && ref === 'pp' && <p className="ab-flag">{d.flag}</p>}
        <button type="button" className="ab-btn is-ghost" style={{ marginTop: 12, width: '100%', justifyContent: 'center' }} onClick={csv}>{d.export}</button>
      </aside>
    </div>
  );
}

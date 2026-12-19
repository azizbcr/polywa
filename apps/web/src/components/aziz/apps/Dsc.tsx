'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDesk } from '../context';
import { calm } from '../motion';
import { DH0, PE_REF, type Polymer, SAMPLES, T0, T1, crystallinity, curve, integrate, peakWindow, polymerAt } from './dscData';

const PAD = { l: 52, r: 16, t: 18, b: 40 };
const fmt = (v: number, d = 1) => v.toFixed(d);

/**
 * The site's "wow" moment: a working web version of the DSC tool aziz wrote for the plant.
 * Click a peak (or drag a range), the area is integrated against a straight baseline, and the
 * enthalpy, onset, peak and crystallinity are computed live from the curve.
 */
export default function Dsc() {
  const { c, lang } = useDesk();
  const t = c.dsc;
  const [si, setSi] = useState(0);
  const sample = SAMPLES[si]!;
  const data = useMemo(() => curve(sample), [sample]);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [filler, setFiller] = useState(sample.filler);
  const [poly, setPoly] = useState<Polymer | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  const plot = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 340 });

  useEffect(() => {
    const el = plot.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const r = e!.contentRect;
      setSize({ w: Math.max(280, Math.round(r.width)), h: Math.max(220, Math.round(r.height)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Opening: the trace draws itself, then the main peak is picked and its area sweeps in.
  useEffect(() => {
    setFiller(sample.filler);
    setPoly(null);
    setDrawn(false);
    const main = sample.peaks[sample.peaks.length - 1]!;
    const win = peakWindow(sample, main.tp)!;
    if (calm()) { setDrawn(true); setRange(win); return; }
    setRange(null);
    let raf = 0;
    const t1 = window.setTimeout(() => {
      setDrawn(true);
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / 700);
        const e = 1 - (1 - p) ** 3;
        setRange([win[0], win[0] + (win[1] - win[0]) * e]);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, 950);
    return () => { clearTimeout(t1); cancelAnimationFrame(raf); };
  }, [sample]);

  const { w, h } = size;
  const iw = w - PAD.l - PAD.r;
  const ih = h - PAD.t - PAD.b;
  const [qmin, qmax] = useMemo(() => {
    let lo = Infinity, hi = -Infinity;
    for (const v of data.q) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const pad = (hi - lo) * 0.08;
    return [lo - pad, hi + pad];
  }, [data]);
  const x = (T: number) => PAD.l + ((T - T0) / (T1 - T0)) * iw;
  const y = (q: number) => PAD.t + ((qmax - q) / (qmax - qmin)) * ih;
  const tAt = (px: number) => T0 + ((px - PAD.l) / iw) * (T1 - T0);

  const path = useMemo(() => {
    let d = '';
    for (let i = 0; i < data.T.length; i += 2) d += `${i ? 'L' : 'M'}${x(data.T[i]!).toFixed(1)} ${y(data.q[i]!).toFixed(1)}`;
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, w, h, qmin, qmax]);

  const res = range ? integrate(data, range[0], range[1]) : null;
  const polymer: Polymer = poly ?? (res ? polymerAt(res.peak) : 'PP');
  const xc = res ? crystallinity(res.dh, polymer, filler) : null;

  let area = '';
  if (res) {
    const i = Math.round((res.a - T0) / 0.25), j = Math.round((res.b - T0) / 0.25);
    const qa = data.q[i]!, qb = data.q[j]!;
    let top = '', bot = '';
    for (let k = i; k <= j; k++) {
      top += `${k === i ? 'M' : 'L'}${x(data.T[k]!).toFixed(1)} ${y(data.q[k]!).toFixed(1)}`;
    }
    bot = `L${x(res.b).toFixed(1)} ${y(qb).toFixed(1)}L${x(res.a).toFixed(1)} ${y(qa).toFixed(1)}Z`;
    area = top + bot;
  }

  const pointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(T0, Math.min(T1, tAt(e.clientX - r.left)));
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    const start = pointer(e);
    const sx = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    const svg = e.currentTarget;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - sx) > 4) moved = true;
      if (!moved) return;
      const r = svg.getBoundingClientRect();
      const now = Math.max(T0, Math.min(T1, tAt(ev.clientX - r.left)));
      setRange([Math.min(start, now), Math.max(start, now)]);
      setPoly(null);
    };
    const up = () => {
      svg.removeEventListener('pointermove', move);
      if (!moved) {
        const win = peakWindow(sample, start);
        if (win) { setRange(win); setPoly(null); }
      }
    };
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', up, { once: true });
  };

  const keys = (e: React.KeyboardEvent) => {
    // Keyboard: ← → move between peaks.
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const peaks = sample.peaks.map((p) => p.tp);
    const cur = res?.peak ?? peaks[peaks.length - 1]!;
    const idx = peaks.findIndex((p) => Math.abs(p - cur) < 6);
    const next = peaks[(idx + (e.key === 'ArrowRight' ? 1 : peaks.length - 1)) % peaks.length]!;
    setRange(peakWindow(sample, next));
    setPoly(null);
  };

  const ticksT = [40, 60, 80, 100, 120, 140, 160, 180, 200];
  const hoverI = hover == null ? null : Math.round((hover - T0) / 0.25);

  const csv = () => {
    const rows = [`# ${t.title} — ${t.samples[si]}`, `# ${t.rep}`];
    if (res && xc != null) rows.push(`# range_C=${fmt(res.a)}-${fmt(res.b)}; peak_C=${fmt(res.peak)}; onset_C=${fmt(res.onset)}; dH_J_g=${fmt(res.dh, 2)}; dH0_J_g=${DH0[polymer]}; filler=${filler}; Xc=${fmt(xc * 100)}%`);
    rows.push('T_C,heat_flow_W_g');
    for (let i = 0; i < data.T.length; i++) rows.push(`${data.T[i]!.toFixed(2)},${data.q[i]!.toFixed(5)}`);
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dsc-demo-${si + 1}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const pe = res && polymerAt(res.peak) === 'PE' ? res.dh / PE_REF : null;
  const n = (v: number, d = 1) => v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });

  return (
    <div className="ab-app ab-dsc">
      <div className="ab-dsc-bar">
        <label className="ab-field">
          <span>{t.sample}</span>
          <select value={si} onChange={(e) => setSi(Number(e.target.value))}>
            {t.samples.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
        </label>
        <span className="ab-tag">{t.rep}</span>
      </div>
      <div className="ab-dsc-main">
        <div className="ab-dsc-plot" ref={plot}>
          <svg
            width={w}
            height={h}
            role="img"
            aria-label={`${t.title}. ${t.hint}`}
            tabIndex={0}
            data-autofocus
            onKeyDown={keys}
            onPointerDown={down}
            onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const tt = tAt(e.clientX - r.left); setHover(tt >= T0 && tt <= T1 ? tt : null); }}
            onPointerLeave={() => setHover(null)}
          >
            <g className="ab-grid">
              {ticksT.map((T) => <line key={T} x1={x(T)} x2={x(T)} y1={PAD.t} y2={PAD.t + ih} />)}
            </g>
            <g className="ab-axis">
              <line x1={PAD.l} x2={PAD.l + iw} y1={PAD.t + ih} y2={PAD.t + ih} />
              {ticksT.map((T) => <text key={T} x={x(T)} y={PAD.t + ih + 16} textAnchor="middle">{T}</text>)}
              <text x={PAD.l + iw} y={h - 6} textAnchor="end">{t.xAxis}</text>
              <text transform={`translate(14 ${PAD.t + ih / 2}) rotate(-90)`} textAnchor="middle">{t.yAxis}</text>
              <text x={PAD.l - 10} y={PAD.t + 6} textAnchor="end" className="ab-endo">↓ endo</text>
            </g>
            {res && (
              <g className="ab-sel">
                <path d={area} className="ab-area" />
                <line x1={x(res.a)} x2={x(res.b)} y1={y(data.q[Math.round((res.a - T0) / 0.25)]!)} y2={y(data.q[Math.round((res.b - T0) / 0.25)]!)} className="ab-base" />
                <line x1={x(res.peak)} x2={x(res.peak)} y1={PAD.t} y2={PAD.t + ih} className="ab-mark-line" />
                <text x={x(res.peak) + 6} y={PAD.t + 12} className="ab-mark-text">{n(res.peak)} °C</text>
              </g>
            )}
            <path d={path} className="ab-trace" data-drawn={drawn || undefined} pathLength={1} />
            {hoverI != null && data.q[hoverI] != null && (
              <g className="ab-hover" pointerEvents="none">
                <line x1={x(data.T[hoverI]!)} x2={x(data.T[hoverI]!)} y1={PAD.t} y2={PAD.t + ih} />
                <circle cx={x(data.T[hoverI]!)} cy={y(data.q[hoverI]!)} r={3.5} />
                <text x={Math.min(x(data.T[hoverI]!) + 8, w - 120)} y={PAD.t + ih - 8}>{n(data.T[hoverI]!)} °C · {n(data.q[hoverI]!, 3)} W/g</text>
              </g>
            )}
          </svg>
          <p className="ab-hint">{t.hint}</p>
        </div>
        <aside className="ab-dsc-out" aria-live="polite">
          <dl>
            <div className="is-big"><dt>{t.xc}</dt><dd>{xc != null ? <>{n(xc * 100)}<small> %</small></> : '—'}</dd></div>
            <div><dt>{t.area}</dt><dd>{res ? <>{n(res.dh, 1)}<small> J/g</small></> : '—'}</dd></div>
            <div><dt>{t.peak}</dt><dd>{res ? <>{n(res.peak)}<small> °C</small></> : '—'}</dd></div>
            <div><dt>{t.onset}</dt><dd>{res ? <>{n(res.onset)}<small> °C</small></> : '—'}</dd></div>
            {pe != null && <div><dt>{t.comp}</dt><dd>≈ {n(pe * 100)}<small> % PE</small></dd><dd className="ab-sub">{t.compHint}: {PE_REF} J/g</dd></div>}
          </dl>
          <div className="ab-dsc-ctl">
            <label className="ab-field">
              <span>{t.dh0}</span>
              <select value={polymer} onChange={(e) => setPoly(e.target.value as Polymer)}>
                {(Object.keys(DH0) as Polymer[]).map((p) => <option key={p} value={p}>{p} · {DH0[p]} J/g</option>)}
              </select>
            </label>
            <label className="ab-field">
              <span>{t.filler} <em>({t.fillerHint})</em></span>
              <span className="ab-range">
                <input type="range" min={0} max={0.5} step={0.01} value={filler} onChange={(e) => setFiller(Number(e.target.value))} />
                <output>{n(filler * 100, 0)} %</output>
              </span>
            </label>
          </div>
          <p className="ab-formula">{t.formula}</p>
          <p className="ab-source">{t.source}</p>
          <div className="ab-row">
            <button type="button" className="ab-btn" onClick={csv}>{t.csv}</button>
            <button type="button" className="ab-btn is-quiet" onClick={() => { const m = sample.peaks[sample.peaks.length - 1]!; setRange(peakWindow(sample, m.tp)); setPoly(null); setFiller(sample.filler); }}>{t.reset}</button>
          </div>
        </aside>
      </div>
    </div>
  );
}

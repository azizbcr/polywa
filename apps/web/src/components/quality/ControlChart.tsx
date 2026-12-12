'use client';

import { useEffect, useRef, useState } from 'react';

export type ControlChartLabels = { title: string; lead: string; ucl: string; lcl: string; cl: string; signal: string; run: string; common: string; replay: string; caption: string };

/**
 * Illustrative individuals chart. Points appear one by one: random common-cause noise first, then a
 * run on one side of the centre line (e.g. cold mould after a stop), then one point beyond the UCL.
 */
const DATA = [
  0.3, -0.6, 0.9, -0.2, 0.5, -1.1, 0.2, 0.8, -0.4, 1.2, -0.7, 0.1,
  -0.5, -0.9, -0.3, -1.2, -0.6, -0.8, -0.4, -1.0,
  0.6, -0.2, 0.4, 3.6, 0.7, -0.3, 0.2, 0.5, -0.6, 0.1,
];
const RUN = [12, 19];
const OUT = 23;
const LIMIT = 3;

export function ControlChart({ labels }: { labels: ControlChartLabels }) {
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !timer) {
        timer = setInterval(() => setShown((n) => (n >= DATA.length ? n : n + 1)), 260);
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); if (timer) clearInterval(timer); };
  }, [run]);

  const W0 = 60, W1 = 625, TOP = 30, BOT = 230;
  const sx = (i: number) => W0 + (i / (DATA.length - 1)) * (W1 - W0);
  const sy = (v: number) => TOP + ((4.2 - v) / 8.4) * (BOT - TOP);
  const vis = DATA.slice(0, shown);
  const path = vis.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join('');
  const runDone = shown > RUN[1];
  const outDone = shown > OUT;
  const status = outDone ? labels.signal : runDone ? labels.run : labels.common;
  const statusColor = outDone ? '#F87171' : runDone ? '#FBBF24' : '#34D399';

  return (
    <figure ref={ref} className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      <figcaption className="flex flex-wrap items-start justify-between gap-3">
        <span>
          <span className="block font-display text-xl font-bold">{labels.title}</span>
          <span className="mt-1 block text-sm text-[#93A3B5]">{labels.lead}</span>
        </span>
        <button
          type="button"
          onClick={() => { setShown(0); setRun((r) => r + 1); }}
          className="rounded-lg border border-[#F7782A]/50 px-3 py-1.5 text-sm font-semibold text-[#F7782A] hover:bg-[#F7782A]/10"
        >
          ↻ {labels.replay}
        </button>
      </figcaption>
      <svg viewBox="0 0 640 250" className="mt-4 block w-full" role="img" aria-label={`${labels.title}. ${labels.signal}. ${labels.run}.`}>
        <rect x={W0} y={sy(LIMIT)} width={W1 - W0} height={sy(-LIMIT) - sy(LIMIT)} fill="#F7782A" fillOpacity="0.05" />
        {[
          { v: LIMIT, t: labels.ucl, c: '#F87171', dash: '6 5' },
          { v: 0, t: labels.cl, c: '#93A3B5', dash: undefined },
          { v: -LIMIT, t: labels.lcl, c: '#F87171', dash: '6 5' },
        ].map((l) => (
          <g key={l.t}>
            <line x1={W0} x2={W1} y1={sy(l.v)} y2={sy(l.v)} stroke={l.c} strokeOpacity="0.8" strokeDasharray={l.dash} />
            <text x={W0 - 8} y={sy(l.v) + 4} textAnchor="end" fill={l.c} fontSize="15" fontWeight="700">{l.t}</text>
          </g>
        ))}
        {runDone && (
          <rect x={sx(RUN[0]) - 8} y={sy(0)} width={sx(RUN[1]) - sx(RUN[0]) + 16} height={sy(-1.6) - sy(0)} rx="8" fill="#FBBF24" fillOpacity="0.12" stroke="#FBBF24" strokeDasharray="4 3" />
        )}
        <path d={path} fill="none" stroke="#8FB3D1" strokeWidth="2" />
        {vis.map((v, i) => {
          const isOut = i === OUT;
          const inRun = i >= RUN[0] && i <= RUN[1] && runDone;
          return (
            <circle key={`${run}-${i}`} cx={sx(i)} cy={sy(v)} r={isOut ? 7 : 4.5} fill={isOut ? '#F87171' : inRun ? '#FBBF24' : '#E8EEF5'} stroke="#0A0F16" strokeWidth="1.5" className="cc-pop" />
          );
        })}
        {outDone && <circle cx={sx(OUT)} cy={sy(DATA[OUT])} r="14" fill="none" stroke="#F87171" strokeWidth="2" className="cc-ping" />}
      </svg>
      <p className="mt-2 flex items-center gap-2 text-sm font-semibold" style={{ color: statusColor }} aria-live="polite">
        <span aria-hidden className="inline-block size-2.5 rounded-full" style={{ background: statusColor }} />
        {status}
      </p>
      <p className="mt-2 text-xs text-[#93A3B5]">{labels.caption}</p>
      <style>{`.cc-pop{transform-box:fill-box;transform-origin:center;animation:cc-pop .35s ease-out}@keyframes cc-pop{from{transform:scale(0)}to{transform:scale(1)}}.cc-ping{transform-box:fill-box;transform-origin:center;animation:cc-ping 1.4s ease-out infinite}@keyframes cc-ping{from{transform:scale(.6);opacity:1}to{transform:scale(1.8);opacity:0}}`}</style>
    </figure>
  );
}

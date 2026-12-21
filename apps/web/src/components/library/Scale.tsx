'use client';

import { useEffect, useRef, useState } from 'react';
import { Reveal } from '@/components/brand/Reveal';

/**
 * A measuring scale with every sourced grade marked on it: the library's values read as positions, the
 * way a technician reads a density column or a hot-stage thermometer. Labels are stacked on up to three
 * rows so neighbours never overlap. Filled grades in orange, unfilled in ink. The axis draws itself on view.
 *
 * Reading cursor (same idea as the home DSC hairline): moving the mouse along the scale shows a hairline
 * and the value under it; near a mark it snaps to that grade and shows its exact value. On touch a tap
 * shows the reading (a drag still scrolls) and a tap outside clears it. Keyboard: focus the scale, then
 * ←/→ step through the grades, Esc clears.
 */
export function Scale({ title, unit, min, max, step, label, marks, note }: {
  title: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  label: number;
  marks: { v: number; text: string; filled: boolean }[];
  note?: string;
}) {
  const W = 1000;
  const x = (v: number) => 20 + ((v - min) / (max - min)) * (W - 40);
  // Grades at the same value share one mark ("PP-H · PP-B · PP-R").
  const merged: { v: number; text: string; filled: boolean }[] = [];
  for (const m of [...marks].sort((a, b) => a.v - b.v)) {
    const same = merged.find((g) => g.v === m.v && g.filled === m.filled);
    if (same) same.text += ` · ${m.text}`;
    else merged.push({ ...m });
  }
  const sorted = merged;
  // Labels run right from their mark; each goes on the lowest row where it clears the previous label.
  const rowEnd = [-1e9, -1e9, -1e9, -1e9];
  const placed = sorted.map((m) => {
    const px = x(m.v);
    const w = m.text.length * 7.8 + 12;
    let row = rowEnd.findIndex((end) => px > end);
    if (row < 0) row = rowEnd.length - 1;
    rowEnd[row] = px + w;
    return { ...m, px, row };
  });
  const ticks: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(Number(v.toFixed(4)));
  const decimals = Number.isInteger(label) ? 0 : 2;
  const fmtTick = (v: number) => v.toFixed(decimals);
  const unitShort = unit.split(' · ')[0];

  // Reading: hairline position in SVG units, the value read there, and the grade it snapped to (if any).
  const [read, setRead] = useState<{ px: number; v: number; mark: number | null } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  function readAt(clientX: number) {
    const el = svgRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const xs = ((clientX - r.left) / r.width) * W;
    if (xs < 10 || xs > W - 10) return null;
    const cx = Math.min(W - 20, Math.max(20, xs));
    // Snap to the nearest mark within ~14 SVG units (≈ a fingertip at the minimum 720 px width).
    let best = -1;
    let dist = 14;
    placed.forEach((m, i) => { const d = Math.abs(m.px - cx); if (d <= dist) { dist = d; best = i; } });
    if (best >= 0) return { px: placed[best].px, v: placed[best].v, mark: best };
    return { px: cx, v: min + ((cx - 20) / (W - 40)) * (max - min), mark: null };
  }

  function onMove(e: React.PointerEvent) {
    if (e.pointerType === 'touch') return;
    const cx = e.clientX;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setRead(readAt(cx)));
  }

  // A touch reading stays until the next tap outside the scale.
  useEffect(() => {
    if (!read) return;
    const off = (e: PointerEvent) => { if (!boxRef.current?.contains(e.target as Node)) setRead(null); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [read]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') return setRead(null);
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const cur = read?.mark ?? (e.key === 'ArrowRight' ? -1 : placed.length);
    const next = Math.min(placed.length - 1, Math.max(0, cur + (e.key === 'ArrowRight' ? 1 : -1)));
    setRead({ px: placed[next].px, v: placed[next].v, mark: next });
  }

  const snapped = read && read.mark !== null ? placed[read.mark] : null;
  // A grade's value keeps its own precision (0.905) but never shows fewer decimals than the axis (0.90).
  const value = read ? read.v.toFixed(snapped ? Math.max(decimals, (String(read.v).split('.')[1] ?? '').length) : decimals) : '';
  // Keep the read-out inside the plot: flip it to the left of the hairline past the middle.
  const flip = read ? read.px > W * 0.62 : false;

  return (
    <Reveal as="figure" className="min-w-0">
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="font-display text-lg font-bold text-fg">{title}</span>
        <span className="font-mono text-xs text-fg-muted">{unit}</span>
      </figcaption>
      <div className="mt-2 overflow-x-auto">
        <div ref={boxRef} className="relative min-w-[720px]">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} 176`}
            className="block h-auto w-full cursor-crosshair outline-none focus-visible:ring-2 focus-visible:ring-primary"
            role="img"
            tabIndex={0}
            aria-label={`${title}: ${sorted.map((m) => `${m.text} ${m.v}`).join(', ')} ${unit}`}
            onPointerMove={onMove}
            onPointerLeave={(e) => { if (e.pointerType !== 'touch') { cancelAnimationFrame(raf.current); setRead(null); } }}
            onClick={(e) => setRead(readAt(e.clientX))}
            onKeyDown={onKey}
            onBlur={() => setRead(null)}
          >
            <line x1="20" x2={W - 20} y1="130" y2="130" stroke="currentColor" className="plot-line text-fg" pathLength={1} style={{ ['--len' as string]: 1 }} strokeWidth="1.5" />
            {ticks.map((v) => {
              const major = Math.abs(v / label - Math.round(v / label)) < 1e-6;
              return (
                <g key={v}>
                  <line x1={x(v)} x2={x(v)} y1="130" y2={major ? 140 : 135} stroke="currentColor" className="text-fg-muted" strokeWidth="1" />
                  {major && <text x={x(v)} y="158" textAnchor="middle" className="fill-fg-muted font-mono" fontSize="13">{fmtTick(v)}</text>}
                </g>
              );
            })}
            {placed.map((m, i) => {
              const y = 112 - m.row * 26;
              const on = read?.mark === i;
              const dim = read?.mark != null && !on;
              return (
                <g key={i} className={`${m.filled ? 'text-primary' : 'text-fg'} transition-opacity duration-150`} opacity={dim ? 0.35 : 1}>
                  <line x1={m.px} x2={m.px} y1={y + 4} y2="130" stroke="currentColor" strokeWidth={on ? 2 : 1} strokeDasharray={m.row && !on ? '2 3' : undefined} />
                  <circle cx={m.px} cy="130" r={on ? 5.5 : 3.5} fill="currentColor" />
                  <text x={m.px + 4} y={y} fill="currentColor" className="font-mono" fontSize="13" fontWeight={on ? 700 : 400}>{m.text}</text>
                </g>
              );
            })}
            {read && !snapped && (
              <g className="pointer-events-none text-fg-muted">
                <line x1={read.px} x2={read.px} y1="20" y2="130" stroke="currentColor" strokeWidth="1" />
                <circle cx={read.px} cy="130" r="4.5" className="fill-bg" stroke="currentColor" strokeWidth="1.5" />
              </g>
            )}
          </svg>
          {read && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute top-0 whitespace-nowrap border border-white/15 bg-ink px-2 py-1 font-mono text-xs text-white shadow-sm"
              style={{ left: `${(read.px / W) * 100}%`, transform: flip ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)' }}
            >
              <span className="font-semibold text-[#F7782A]">{value} {unitShort}</span>
              {snapped && <span className="text-white/80"> · {snapped.text}</span>}
            </div>
          )}
        </div>
      </div>
      {note && <p className="mt-1 font-mono text-xs text-fg-muted">{note}</p>}
    </Reveal>
  );
}

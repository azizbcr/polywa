'use client';

import { useState, type ReactNode } from 'react';
import { Glide } from '@/components/motion/Glide';

export type MachinePart = { key: string; name: string; does: string; watch: string; points?: string[] };
export type MachineSpot = { box: [number, number, number, number]; dot: [number, number] };
export type MachineExplorerLabels = { title: string; does: string; watch: string; hint: string };

/**
 * Interactive machine drawing: `art` is the animated SVG content, `spots` place a numbered button and a
 * highlight box per part. Picking a part (on the drawing or in the tab row) outlines it and explains it below.
 */
export function MachineExplorer({
  parts,
  labels,
  spots,
  viewBox,
  art,
  className = '',
}: {
  parts: MachinePart[];
  labels: MachineExplorerLabels;
  spots: Record<string, MachineSpot>;
  viewBox: string;
  art: ReactNode;
  className?: string;
}) {
  const [active, setActive] = useState(parts[0]?.key ?? '');
  const part = parts.find((p) => p.key === active) ?? parts[0];
  const idx = parts.findIndex((p) => p.key === active);
  const hl = spots[active];

  return (
    <figure className={`mx overflow-hidden rounded-2xl border border-white/10 bg-[#16191D] ${className}`}>
      <style>{CSS}</style>
      <svg viewBox={viewBox} role="group" aria-label={`${labels.title}: ${parts.map((p) => p.name).join(', ')}`} className="block w-full">
        {art}
        {hl && (
          <rect key={active} className="mx-hl" x={hl.box[0]} y={hl.box[1]} width={hl.box[2]} height={hl.box[3]} rx="8" fill="#F7782A" fillOpacity="0.06" stroke="#F7782A" strokeWidth="2" strokeDasharray="6 4" />
        )}
        {parts.map((p, i) => {
          const s = spots[p.key];
          if (!s) return null;
          const on = p.key === active;
          return (
            <g
              key={p.key}
              role="button"
              tabIndex={0}
              aria-label={p.name}
              aria-pressed={on}
              onClick={() => setActive(p.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActive(p.key);
                }
              }}
              className="mx-dot cursor-pointer outline-none"
            >
              {!on && <circle cx={s.dot[0]} cy={s.dot[1]} r="15" className="mx-ping" fill="#F7782A" opacity="0" />}
              <circle cx={s.dot[0]} cy={s.dot[1]} r="11" fill={on ? '#F7782A' : '#16191D'} stroke="#F7782A" strokeWidth="1.6" />
              <text x={s.dot[0]} y={s.dot[1] + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill={on ? '#06111F' : '#F7782A'} fontFamily="var(--font-mono), monospace">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className="border-t border-white/10 bg-[#16191D]/80 p-4 sm:p-5">
        <Glide className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-3" role="tablist" aria-label={labels.title} indicator="rounded-sm border border-teal bg-teal/15">
          {parts.map((p, i) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={p.key === active}
              onClick={() => setActive(p.key)}
              className={`glide-bg shrink-0 rounded-sm border px-3 py-1 text-sm transition ${p.key === active ? 'border-teal bg-teal/15 text-teal' : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'}`}
            >
              <span className="mr-1.5 font-mono text-xs opacity-70">{i + 1}</span>
              {p.name}
            </button>
          ))}
        </Glide>
        {part && (
          <div key={part.key} className="mx-card grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" role="tabpanel">
            <div>
              <p className="font-display text-xl font-bold text-white">
                <span className="mr-2 font-mono text-base text-teal">{idx + 1}</span>
                {part.name}
              </p>
              <p className="mt-1 text-xs font-semibold text-teal">{labels.does}</p>
              <p className="mt-1 text-base leading-relaxed text-white/85">{part.does}</p>
              {part.points && part.points.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-sm leading-snug text-white/80">
                  {part.points.map((x) => (
                    <li key={x} className="flex gap-2"><span aria-hidden className="font-bold text-[#34D399]">+</span>{x}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-lg border border-[#F0A030]/30 bg-[#F0A030]/[0.07] p-3.5">
              <p className="text-xs font-semibold text-[#F5B544]">{labels.watch}</p>
              <p className="mt-1 text-base leading-relaxed text-white/85">{part.watch}</p>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-white/45">{labels.hint}</p>
      </figcaption>
    </figure>
  );
}

const CSS = `
.mx .mx-hl{animation:mx-hl .35s ease-out;transform-box:fill-box;transform-origin:center}
@keyframes mx-hl{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}
.mx .mx-ping{animation:mx-ping 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mx-ping{0%{opacity:.35;transform:scale(.7)}70%,100%{opacity:0;transform:scale(1.5)}}
.mx .mx-dot:focus-visible circle:last-of-type{stroke:#fff;stroke-width:3}
.mx .mx-card{animation:mx-card .3s ease-out}
@keyframes mx-card{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
html.calm-motion{.mx *{animation:none!important}}
`;

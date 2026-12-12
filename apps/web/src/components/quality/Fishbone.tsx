'use client';

import { useState } from 'react';

export type FishboneView = {
  problem: string;
  bones: { cat: string; label: string; causes: { text: string; status: 'root' | 'contributor' | 'ruled-out'; evidence: string }[] }[];
};
export type FishboneLabels = { title: string; pick: string; evidence: string; status: Record<'root' | 'contributor' | 'ruled-out', string> };

const STATUS = { root: '#F87171', contributor: '#FBBF24', 'ruled-out': '#64748B' } as const;

/**
 * Interactive Ishikawa diagram. The skeleton draws itself in; each bone is a button that shows its
 * causes below, coloured by status (verified root cause, contributor, ruled out) with the evidence.
 */
export function Fishbone({ data, labels }: { data: FishboneView; labels: FishboneLabels }) {
  const firstRoot = data.bones.findIndex((b) => b.causes.some((c) => c.status === 'root'));
  const [sel, setSel] = useState(firstRoot >= 0 ? firstRoot : 0);
  const [open, setOpen] = useState<number | null>(null);
  const top = data.bones.slice(0, 3);
  const bottom = data.bones.slice(3);
  const SPINE_Y = 170, X0 = 30, X1 = 760;
  const boneX = (i: number) => 150 + i * 210;
  const bone = data.bones[sel];

  const boneEl = (b: FishboneView['bones'][number], idx: number, i: number, up: boolean) => {
    const x = boneX(i);
    const yEnd = up ? 40 : 300;
    const on = idx === sel;
    const counts = (['root', 'contributor', 'ruled-out'] as const).map((s) => b.causes.filter((c) => c.status === s).length);
    return (
      <g
        key={b.cat}
        role="button"
        tabIndex={0}
        aria-pressed={on}
        aria-label={`${b.label}: ${b.causes.length}`}
        onClick={() => { setSel(idx); setOpen(null); }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(idx); setOpen(null); } }}
        className="fb-bone cursor-pointer outline-none"
        style={{ animationDelay: `${0.3 + idx * 0.15}s` }}
      >
        <line x1={x - 70} y1={yEnd} x2={x + 40} y2={SPINE_Y} stroke={on ? '#22D3EE' : '#93A3B5'} strokeWidth={on ? 4 : 2.5} className="fb-draw" pathLength={1} />
        <rect x={x - 150} y={up ? yEnd - 34 : yEnd + 2} width="160" height="32" rx="16" fill={on ? '#22D3EE' : '#151C26'} stroke={on ? '#22D3EE' : '#263244'} />
        <text x={x - 70} y={up ? yEnd - 13 : yEnd + 23} textAnchor="middle" fontSize="15" fontWeight="700" fill={on ? '#0E131A' : '#E8EEF5'}>{b.label}</text>
        {counts.map((n, k) =>
          Array.from({ length: n }).map((_, j) => {
            const s = (['root', 'contributor', 'ruled-out'] as const)[k];
            const t = 0.25 + (k * 2 + j) * 0.12;
            const px = x - 70 + (110 * t);
            const py = yEnd + (SPINE_Y - yEnd) * t;
            return <circle key={`${k}-${j}`} cx={px} cy={py} r="6" fill={STATUS[s]} stroke="#0A0F16" strokeWidth="1.5" />;
          }),
        )}
      </g>
    );
  };

  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      <style>{CSS}</style>
      <figcaption className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#93A3B5]">
        <span className="font-display text-base font-bold text-white">{labels.title}</span>
        {(['root', 'contributor', 'ruled-out'] as const).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-full" style={{ background: STATUS[s] }} />{labels.status[s]}</span>
        ))}
      </figcaption>
      <div className="-mx-2 overflow-x-auto px-2">
        <svg viewBox="0 0 1000 340" className="block w-full min-w-[40rem]" role="group" aria-label={data.problem}>
          <line x1={X0} y1={SPINE_Y} x2={X1} y2={SPINE_Y} stroke="#E8EEF5" strokeWidth="4" className="fb-draw" pathLength={1} />
          {/* tail */}
          <path d={`M${X0},${SPINE_Y} L${X0 - 20},${SPINE_Y - 30} M${X0},${SPINE_Y} L${X0 - 20},${SPINE_Y + 30}`} stroke="#E8EEF5" strokeWidth="3" />
          {top.map((b, i) => boneEl(b, i, i, true))}
          {bottom.map((b, i) => boneEl(b, i + 3, i, false))}
          {/* head */}
          <path d={`M${X1},${SPINE_Y - 70} Q${X1 + 230},${SPINE_Y} ${X1},${SPINE_Y + 70} Z`} fill="#F87171" fillOpacity="0.14" stroke="#F87171" strokeWidth="2" className="fb-head" />
          <foreignObject x={X1 + 8} y={SPINE_Y - 56} width="190" height="112">
            <div className="flex h-full items-center pr-6 text-[15px] font-bold leading-snug text-[#FCA5A5]">{data.problem}</div>
          </foreignObject>
        </svg>
      </div>

      <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4">
        <p className="mb-2 text-sm font-semibold text-[#22D3EE]">{bone.label}</p>
        <ul className="space-y-2">
          {bone.causes.map((c, i) => {
            const isOpen = open === i;
            return (
              <li key={c.text}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-start gap-3 rounded-lg border border-white/10 bg-[#0E131A] px-3 py-2.5 text-left hover:border-white/30"
                >
                  <span className="mt-1.5 inline-block size-2.5 shrink-0 rounded-full" style={{ background: STATUS[c.status] }} />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[15px] ${c.status === 'ruled-out' ? 'text-[#93A3B5] line-through decoration-[#64748B]' : 'text-white'}`}>{c.text}</span>
                    <span className="mt-0.5 block text-xs font-semibold" style={{ color: STATUS[c.status] }}>{labels.status[c.status]}</span>
                  </span>
                  <span aria-hidden className="text-[#93A3B5]">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <p className="fb-ev mx-3 mt-1 border-l-2 pl-3 text-sm leading-relaxed text-[#C9D3DF]" style={{ borderColor: STATUS[c.status] }}>
                    <span className="font-semibold text-white">{labels.evidence}: </span>{c.evidence}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-[#93A3B5]">{labels.pick}</p>
      </div>
    </figure>
  );
}

const CSS = `
.fb-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:fb-draw .9s ease-out forwards}
.fb-bone .fb-draw{animation-delay:inherit}
.fb-bone{opacity:0;animation:fb-in .5s ease-out forwards}
@keyframes fb-in{to{opacity:1}}
@keyframes fb-draw{to{stroke-dashoffset:0}}
.fb-head{transform-box:fill-box;transform-origin:left center;animation:fb-head 2.4s ease-in-out infinite}
@keyframes fb-head{0%,100%{fill-opacity:.12}50%{fill-opacity:.26}}
.fb-bone:focus-visible rect{stroke:#22D3EE;stroke-width:3}
.fb-ev{animation:fb-in .3s ease-out}
`;

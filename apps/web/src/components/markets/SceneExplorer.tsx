'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

export type ScenePart = { key: string; area: string; name: string; why: string; polymers: { slug: string; abbr: string; name: string }[] };
export type SceneLabels = { title: string; all: string; areas: Record<string, string>; why: string; polymers: string; hint: string };

/**
 * Clickable scene (a car, a house, a shelf...) with numbered buttons on its plastic parts. Areas filter the
 * buttons; areas listed in `xrayAreas` fade the elements marked `sx-body` and reveal those marked `sx-ghost`.
 * Picking a part shows why those polymers are used there and links to each polymer.
 */


/**
 * Side view of a car with numbered buttons on its plastic parts. The area filter turns the body into an
 * x-ray view for interior and under-the-hood parts; picking a part shows why those polymers are used there
 * and links to each polymer.
 */
export function SceneExplorer({
  parts,
  labels,
  art,
  dots,
  viewBox,
  xrayAreas = [],
}: {
  parts: ScenePart[];
  labels: SceneLabels;
  art: ReactNode;
  dots: Record<string, [number, number]>;
  viewBox: string;
  xrayAreas?: string[];
}) {
  const [area, setArea] = useState<string>('all');
  const visible = parts.filter((p) => area === 'all' || p.area === area);
  const [active, setActive] = useState(parts[0]?.key ?? '');
  const ref = useRef<HTMLElement>(null);
  // A link like /markets/automotive#p-bumper opens the scene with that part picked.
  useEffect(() => {
    const key = window.location.hash.startsWith('#p-') ? decodeURIComponent(window.location.hash.slice(3)) : '';
    if (key && parts.some((p) => p.key === key)) {
      setActive(key);
      ref.current?.scrollIntoView({ block: 'start' });
    }
  }, [parts]);
  const part = parts.find((p) => p.key === active) ?? visible[0];
  const xray = xrayAreas.includes(area);
  const pick = (key: string) => setActive(key);
  const chooseArea = (a: string) => {
    setArea(a);
    const first = parts.find((p) => a === 'all' || p.area === a);
    if (first && !(a === 'all' || parts.find((p) => p.key === active)?.area === a)) setActive(first.key);
  };

  return (
    <figure ref={ref} className={`sx scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(120%_100%_at_50%_20%,#15243A_0%,#0A0F16_75%)] ${xray ? 'sx-xray' : ''}`}>
      <style>{CSS}</style>
      <div className="flex flex-wrap gap-1.5 border-b border-white/10 px-4 py-3 sm:px-5" role="group" aria-label={labels.title}>
        {[['all', labels.all], ...Object.entries(labels.areas)].map(([k, v]) => (
          <button
            key={k}
            type="button"
            aria-pressed={area === k}
            onClick={() => chooseArea(k)}
            className={`rounded-full border px-3 py-1 text-sm transition ${area === k ? 'border-teal bg-teal/15 text-teal' : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'}`}
          >
            {v}
          </button>
        ))}
      </div>

      <svg viewBox={viewBox} role="img" aria-label={`${labels.title}: ${visible.map((p) => p.name).join(', ')}`} className="block w-full">

        {art}
        {/* numbered buttons */}
        {visible.map((p) => {
          const pos = dots[p.key];
          if (!pos) return null;
          const n = parts.indexOf(p) + 1;
          const on = p.key === part?.key;
          return (
            <g
              key={p.key}
              role="button"
              tabIndex={0}
              aria-label={p.name}
              aria-pressed={on}
              onClick={() => pick(p.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  pick(p.key);
                }
              }}
              className="sx-dot cursor-pointer outline-none"
            >
              {on ? (
                <circle cx={pos[0]} cy={pos[1]} r="19" className="sx-ring" fill="none" stroke="#22D3EE" strokeWidth="2" />
              ) : (
                <circle cx={pos[0]} cy={pos[1]} r="14" className="sx-ping" fill="#22D3EE" opacity="0" />
              )}
              <circle cx={pos[0]} cy={pos[1]} r="11" fill={on ? '#22D3EE' : '#0E131A'} stroke="#22D3EE" strokeWidth="1.6" />
              <text x={pos[0]} y={pos[1] + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill={on ? '#06111F' : '#22D3EE'} fontFamily="var(--font-mono), monospace">
                {n}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className="border-t border-white/10 bg-[#0E131A]/80 p-4 sm:p-5">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-3" role="tablist" aria-label={labels.title}>
          {visible.map((p) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={p.key === part?.key}
              onClick={() => pick(p.key)}
              className={`shrink-0 rounded-full border px-3 py-1 text-sm transition ${p.key === part?.key ? 'border-teal bg-teal/15 text-teal' : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'}`}
            >
              <span className="mr-1.5 font-mono text-xs opacity-70">{parts.indexOf(p) + 1}</span>
              {p.name}
            </button>
          ))}
        </div>
        {part && (
          <div key={part.key} className="sx-card grid gap-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" role="tabpanel">
            <div>
              <p className="text-xs font-semibold text-white/50">{labels.areas[part.area]}</p>
              <p className="mt-0.5 font-display text-xl font-bold text-white">
                <span className="mr-2 font-mono text-base text-teal">{parts.indexOf(part) + 1}</span>
                {part.name}
              </p>
              <p className="mt-2 text-xs font-semibold text-teal">{labels.why}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-white/85">{part.why}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-white/60">{labels.polymers}</p>
              <ul className="mt-2 space-y-1.5">
                {part.polymers.map((pl) => (
                  <li key={pl.slug}>
                    <Link href={`/polymers/${pl.slug}`} className="group flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 hover:border-teal/60">
                      <span className="min-w-14 rounded bg-teal/15 px-2 py-0.5 text-center font-mono text-xs font-semibold text-teal">{pl.abbr}</span>
                      <span className="text-sm text-white/85 group-hover:text-white">{pl.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-white/45">{labels.hint}</p>
      </figcaption>
    </figure>
  );
}

const CSS = `
.sx .sx-body{transition:opacity .5s ease}
.sx .sx-ghost{opacity:.16;transition:opacity .5s ease}
.sx.sx-xray .sx-body{opacity:.3}
.sx.sx-xray .sx-ghost{opacity:.9}
.sx.sx-xray .sx-scan{animation:sx-scan 3.2s ease-in-out infinite}
@keyframes sx-scan{0%{transform:translateX(0);opacity:0}10%{opacity:.7}90%{opacity:.7}100%{transform:translateX(850px);opacity:0}}
@keyframes sx-beam{0%,100%{opacity:.5}50%{opacity:.95}}
.sx .sx-ping{animation:sx-ping 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes sx-ping{0%{opacity:.35;transform:scale(.7)}70%,100%{opacity:0;transform:scale(1.6)}}
.sx .sx-ring{animation:sx-ring 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes sx-ring{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.15);opacity:.6}}
.sx .sx-dot:focus-visible circle:last-of-type{stroke-width:3}
.sx .sx-card{animation:sx-card .3s ease-out}
@keyframes sx-card{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.sx *{animation:none!important;transition:none!important}}
`;

'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';

export type CarExplorerPart = { key: string; area: string; name: string; why: string; polymers: { slug: string; abbr: string; name: string }[] };
export type CarExplorerLabels = { title: string; all: string; areas: Record<string, string>; why: string; polymers: string; hint: string };

/** Where each part's numbered button sits on the drawing (viewBox units). */
const DOTS: Record<string, [number, number]> = {
  bumper: [906, 314],
  headlamp: [896, 246],
  'tail-lamp': [104, 246],
  mirror: [612, 196],
  'door-handle': [588, 246],
  seals: [520, 136],
  dashboard: [620, 226],
  seats: [486, 196],
  'door-panel': [360, 262],
  carpet: [520, 304],
  intake: [748, 250],
  'engine-cover': [852, 288],
  connectors: [700, 296],
  fuel: [372, 316],
  'wheel-arch': [250, 276],
  cables: [158, 302],
};

const BODY = 'M95 330L88 300L92 262L112 238L215 226L330 152Q345 140 365 138L520 132Q548 132 565 145L665 218L840 236Q905 244 918 262L928 300L918 330L822 330A62 62 0 0 0 698 330L312 330A62 62 0 0 0 188 330Z';

/**
 * Side view of a car with numbered buttons on its plastic parts. The area filter turns the body into an
 * x-ray view for interior and under-the-hood parts; picking a part shows why those polymers are used there
 * and links to each polymer.
 */
export function CarExplorer({ parts, labels }: { parts: CarExplorerPart[]; labels: CarExplorerLabels }) {
  const [area, setArea] = useState<string>('all');
  const visible = parts.filter((p) => area === 'all' || p.area === area);
  const [active, setActive] = useState(parts[0]?.key ?? '');
  const part = parts.find((p) => p.key === active) ?? visible[0];
  const xray = area === 'interior' || area === 'under-hood';
  const pick = (key: string) => setActive(key);
  const chooseArea = (a: string) => {
    setArea(a);
    const first = parts.find((p) => a === 'all' || p.area === a);
    if (first && !(a === 'all' || parts.find((p) => p.key === active)?.area === a)) setActive(first.key);
  };

  return (
    <figure className={`cx overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(120%_100%_at_50%_20%,#15243A_0%,#0A0F16_75%)] ${xray ? 'cx-xray' : ''}`}>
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

      <svg viewBox="40 100 940 290" role="img" aria-label={`${labels.title}: ${visible.map((p) => p.name).join(', ')}`} className="block w-full">
        <defs>
          <linearGradient id="cx-paint" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B5677" />
            <stop offset="0.55" stopColor="#22344B" />
            <stop offset="1" stopColor="#141F2D" />
          </linearGradient>
          <linearGradient id="cx-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7DD3FC" stopOpacity="0.35" />
            <stop offset="1" stopColor="#0E131A" stopOpacity="0.6" />
          </linearGradient>
          <radialGradient id="cx-beam" cx="0" cy="0.5" r="1">
            <stop offset="0" stopColor="#FFF4C2" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFF4C2" stopOpacity="0" />
          </radialGradient>
          <clipPath id="cx-body">
            <path d={BODY} />
          </clipPath>
        </defs>

        {/* ground and shadow */}
        <ellipse cx="510" cy="384" rx="440" ry="10" fill="#000" opacity="0.45" />
        <path d="M40 386H980" stroke="#263244" />

        {/* headlight beam */}
        <path className="cx-beam" d="M918 256L1000 226V300Z" fill="url(#cx-beam)" />

        {/* body */}
        <path className="cx-paint" d={BODY} fill="url(#cx-paint)" stroke="#6B8CB3" strokeWidth="1.5" />
        <path className="cx-shine" d="M120 244L215 234L330 160" fill="none" stroke="#9CC3EE" strokeOpacity="0.35" strokeWidth="2" />
        <path className="cx-shine" d="M565 150L665 222L840 242Q895 248 910 262" fill="none" stroke="#9CC3EE" strokeOpacity="0.3" strokeWidth="2" />
        {/* greenhouse */}
        <path className="cx-glassp" d="M300 214L342 160Q352 150 372 149L512 145Q535 145 548 156L618 214Z" fill="url(#cx-glass)" stroke="#6B8CB3" />
        <path d="M440 146V214" stroke="#22344B" strokeWidth="7" />
        {/* doors, handles */}
        <g className="cx-lines" stroke="#0E131A" strokeOpacity="0.7" strokeWidth="1.6" fill="none">
          <path d="M300 214V318Q300 326 308 326H432" />
          <path d="M440 214V326" />
          <path d="M618 214Q632 260 626 326H448" />
        </g>
        <rect x="402" y="236" width="22" height="5" rx="2.5" fill="#8FA9C8" />
        <rect x="580" y="236" width="22" height="5" rx="2.5" fill="#8FA9C8" />
        {/* mirror */}
        <path d="M604 204Q610 194 626 196L630 210Q616 212 604 204Z" fill="#2C4361" stroke="#6B8CB3" />
        {/* lamps, grille, bumpers */}
        <path d="M872 250Q900 248 914 258L912 268Q890 266 870 262Z" fill="#E8F4FF" opacity="0.9" />
        <path d="M90 244L116 240L118 258L92 262Z" fill="#E5484D" />
        <path d="M904 276H926L928 294H906Z" fill="#0E131A" stroke="#6B8CB3" />
        <path className="cx-bumper" d="M860 300H926L918 330H840Q848 312 860 300Z" fill="#1A2738" stroke="#6B8CB3" />
        <path className="cx-bumper" d="M88 300H150Q162 314 170 330H95Z" fill="#1A2738" stroke="#6B8CB3" />

        {/* x-ray contents: only clearly visible in the interior / under-hood views */}
        <g className="cx-ghost" clipPath="url(#cx-body)" fill="none" stroke="#7DD3FC" strokeWidth="1.5">
          {/* seats */}
          <path d="M470 300V236Q470 226 480 226H500L512 168Q516 160 524 162L530 166L516 232V300Z" />
          <path d="M332 300V238Q332 228 342 228H362L374 172Q378 164 386 166L392 170L378 234V300Z" />
          {/* dashboard and steering wheel */}
          <path d="M552 214H640Q652 220 650 240H560Z" />
          <circle cx="572" cy="206" r="16" />
          {/* floor/carpet */}
          <path d="M320 304H650" strokeDasharray="5 4" />
          {/* engine, intake, radiator */}
          <rect x="712" y="258" width="112" height="56" rx="6" />
          <path d="M716 258Q722 238 748 240H800Q818 242 822 258" />
          <path d="M732 240V258M756 240V258M780 240V258M804 242V258" />
          <rect x="874" y="262" width="10" height="56" rx="2" />
          {/* fuel tank */}
          <rect x="316" y="306" width="110" height="20" rx="6" />
          {/* wiring harness */}
          <path d="M700 300Q640 316 560 316T300 318Q200 318 150 300Q120 290 108 262" strokeDasharray="2 4" />
          {/* wheel arch liners */}
          <path d="M194 330A56 56 0 0 1 306 330M704 330A56 56 0 0 1 816 330" strokeWidth="3" />
        </g>
        <rect className="cx-scan" x="80" y="120" width="3" height="214" fill="#22D3EE" opacity="0" clipPath="url(#cx-body)" />

        {/* wheels */}
        {[250, 760].map((x) => (
          <g key={x}>
            <circle cx={x} cy="330" r="50" fill="#0B1016" stroke="#2B3747" strokeWidth="3" />
            <circle cx={x} cy="330" r="30" fill="#1F2A38" stroke="#8DA0B6" strokeWidth="2" />
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} d={`M${x} 330L${x + 28 * Math.cos((a * Math.PI) / 180)} ${330 + 28 * Math.sin((a * Math.PI) / 180)}`} stroke="#8DA0B6" strokeWidth="4" strokeLinecap="round" />
            ))}
            <circle cx={x} cy="330" r="6" fill="#8DA0B6" />
          </g>
        ))}

        {/* numbered buttons */}
        {visible.map((p) => {
          const pos = DOTS[p.key];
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
              className="cx-dot cursor-pointer outline-none"
            >
              {on ? (
                <circle cx={pos[0]} cy={pos[1]} r="19" className="cx-ring" fill="none" stroke="#22D3EE" strokeWidth="2" />
              ) : (
                <circle cx={pos[0]} cy={pos[1]} r="14" className="cx-ping" fill="#22D3EE" opacity="0" />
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
          <div key={part.key} className="cx-card grid gap-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" role="tabpanel">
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
.cx .cx-paint,.cx .cx-glassp,.cx .cx-bumper,.cx .cx-lines,.cx .cx-shine{transition:opacity .5s ease}
.cx .cx-ghost{opacity:.16;transition:opacity .5s ease}
.cx.cx-xray .cx-paint{opacity:.28}
.cx.cx-xray .cx-glassp,.cx.cx-xray .cx-bumper{opacity:.35}
.cx.cx-xray .cx-shine{opacity:0}
.cx.cx-xray .cx-ghost{opacity:.9}
.cx.cx-xray .cx-scan{animation:cx-scan 3.2s ease-in-out infinite}
@keyframes cx-scan{0%{transform:translateX(0);opacity:0}10%{opacity:.7}90%{opacity:.7}100%{transform:translateX(850px);opacity:0}}
.cx .cx-beam{animation:cx-beam 3s ease-in-out infinite}
@keyframes cx-beam{0%,100%{opacity:.5}50%{opacity:.95}}
.cx .cx-ping{animation:cx-ping 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes cx-ping{0%{opacity:.35;transform:scale(.7)}70%,100%{opacity:0;transform:scale(1.6)}}
.cx .cx-ring{animation:cx-ring 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes cx-ring{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.15);opacity:.6}}
.cx .cx-dot:focus-visible circle:last-of-type{stroke-width:3}
.cx .cx-card{animation:cx-card .3s ease-out}
@keyframes cx-card{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.cx *{animation:none!important;transition:none!important}}
`;

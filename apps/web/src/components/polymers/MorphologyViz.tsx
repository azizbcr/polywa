'use client';

import { useState } from 'react';

export type MorphKind = 'semi' | 'amorph' | 'thermoset' | 'elastomer' | 'tpe';
export type MorphLabels = { title: string; lead: string; a: string; b: string; captionA: string; captionB: string };

/** Small deterministic random generator so server and client draw the same chains. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A smooth chain drawn as a random walk that turns gently, starting near (cx, cy) and kept inside the frame. */
function walk(cx: number, cy: number, r: number, seed: number, n = 20) {
  const rnd = rng(seed);
  let x = cx;
  let y = cy;
  let a = rnd() * Math.PI * 2;
  const step = r / 3.2;
  const pts: [number, number][] = [[x, y]];
  for (let i = 0; i < n; i++) {
    a += (rnd() - 0.5) * 1.9;
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
    if (x < 20 || x > 580) a = Math.PI - a;
    if (y < 20 || y > 240) a = -a;
    x = Math.min(580, Math.max(20, x));
    y = Math.min(240, Math.max(20, y));
    pts.push([x, y]);
  }
  return pts;
}

function coil(cx: number, cy: number, r: number, seed: number, n = 20) {
  return smooth(walk(cx, cy, r, seed, n));
}

/** Closest pair of points between two chains: where a crosslink would tie them. */
function closest(a: [number, number][], b: [number, number][]) {
  let best: [[number, number], [number, number], number] = [a[0]!, b[0]!, Infinity];
  for (const p of a) for (const q of b) {
    const dd = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    if (dd < best[2]) best = [p, q, dd];
  }
  return best;
}

function smooth(pts: [number, number][]) {
  let d = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]!;
    const [nx, ny] = pts[i + 1]!;
    d += `Q${px.toFixed(1)} ${py.toFixed(1)} ${((px + nx) / 2).toFixed(1)} ${((py + ny) / 2).toFixed(1)}`;
  }
  return d;
}

/** A folded-chain crystal layer: parallel stems joined by tight folds, rotated by `a` degrees. */
function lamella(cx: number, cy: number, a: number, stems = 7, h = 46, gap = 7) {
  const x0 = -((stems - 1) * gap) / 2;
  let d = `M${x0} ${-h / 2}`;
  for (let i = 0; i < stems; i++) {
    const x = x0 + i * gap;
    const down = i % 2 === 0;
    d += `L${x} ${down ? h / 2 : -h / 2}`;
    if (i < stems - 1) d += `Q${x + gap / 2} ${down ? h / 2 + 5 : -h / 2 - 5} ${x + gap} ${down ? h / 2 : -h / 2}`;
  }
  return { d, transform: `translate(${cx} ${cy}) rotate(${a})` };
}

const COLORS = ['#5B9BFF', '#22D3EE', '#F0A030', '#A78BFA', '#34D399', '#F472B6'];
const LAMELLAE: [number, number, number][] = [[120, 90, -12], [250, 160, 18], [400, 84, 6], [500, 180, -20], [170, 200, 34]];
const COILS: [number, number, number][] = [[90, 80, 1], [200, 70, 2], [320, 110, 3], [450, 70, 4], [530, 130, 5], [130, 180, 6], [260, 200, 7], [380, 190, 8], [500, 210, 9], [300, 50, 10]];
const CHAINS = COILS.slice(0, 8).map(([x, y, s]) => walk(x, y, 40, s * 13));
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [0, 5], [2, 6], [4, 7]].map(([a, b]) => closest(CHAINS[a]!, CHAINS[b]!)).filter((l) => l[2] < 2500);
const NODES: [number, number][] = [[80, 60], [190, 90], [300, 50], [420, 100], [530, 60], [110, 170], [240, 190], [360, 160], [480, 200], [560, 170], [300, 120]];
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [1, 10], [2, 10], [10, 7], [3, 7], [7, 8], [4, 9], [8, 9], [5, 6], [6, 7], [3, 9]];

/**
 * How the chains of this polymer sit, and what heating (or, for rubbers, stretching) does to them. Semi-crystalline:
 * folded lamellae with tie chains melt into coils. Amorphous: frozen coils start to wriggle. Thermoset: a network
 * that only vibrates. Elastomer and TPE: tied coils that stretch out and spring back.
 */
export function MorphologyViz({ kind, labels }: { kind: MorphKind; labels: MorphLabels }) {
  const [on, setOn] = useState(false);
  const stretchy = kind === 'elastomer' || kind === 'tpe';

  return (
    <figure className={`mv overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_30%,#142235_0%,#0A0F16_75%)] ${on ? 'mv-on' : ''}`}>
      <style>{CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <p className="font-display text-lg font-bold text-white">{labels.title}</p>
        <div className="flex gap-1.5" role="group" aria-label={labels.title}>
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={on === v}
              onClick={() => setOn(v)}
              className={`rounded-full border px-3 py-1 text-sm transition ${on === v ? (v ? 'border-[#F0A030] bg-[#F0A030]/15 text-[#F5B544]' : 'border-teal bg-teal/15 text-teal') : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'}`}
            >
              {v ? labels.b : labels.a}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 600 260" role="img" aria-label={`${labels.title}: ${on ? labels.captionB : labels.captionA}`} className="block w-full">
        <rect className="mv-heat" x="0" y="0" width="600" height="260" fill="#FF6A1A" />

        {kind === 'semi' && (
          <>
            <g className="mv-crystal">
              {LAMELLAE.map(([x, y, a], i) => {
                const l = lamella(x, y, a);
                return (
                  <g key={i} transform={l.transform}>
                    <rect x="-27" y="-28" width="54" height="56" rx="6" fill="#22D3EE" fillOpacity="0.07" />
                    <path d={l.d} fill="none" stroke="#22D3EE" strokeWidth="2.2" strokeLinejoin="round" />
                  </g>
                );
              })}
              {[[147, 96, 222, 150], [277, 150, 372, 94], [428, 90, 475, 170], [195, 205, 224, 168], [96, 100, 150, 190]].map(([x1, y1, x2, y2], i) => (
                <path key={i} d={`M${x1} ${y1}C${x1 + 30} ${y1 + 40} ${x2 - 30} ${y2 - 40} ${x2} ${y2}`} fill="none" stroke="#93A3B5" strokeWidth="1.6" />
              ))}
            </g>
            <g className="mv-melt">
              {COILS.map(([x, y, s], i) => (
                <path key={s} className="mv-wiggle" style={{ animationDelay: `${-i * 0.37}s` }} d={coil(x, y, 46, s * 31)} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2" strokeLinecap="round" />
              ))}
            </g>
          </>
        )}

        {kind === 'amorph' && (
          <g>
            {COILS.map(([x, y, s], i) => (
              <path key={s} className="mv-wiggle mv-wiggle-on" style={{ animationDelay: `${-i * 0.37}s` }} d={coil(x, y, 46, s * 31)} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2" strokeLinecap="round" />
            ))}
          </g>
        )}

        {kind === 'thermoset' && (
          <g className="mv-net">
            {EDGES.map(([a, b], i) => {
              const [x1, y1] = NODES[a]!;
              const [x2, y2] = NODES[b]!;
              const mx = (x1 + x2) / 2 + (i % 2 ? 14 : -14);
              const my = (y1 + y2) / 2 + (i % 3 ? -10 : 10);
              return <path key={i} d={`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2" />;
            })}
            {NODES.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5" fill="#F0A030" stroke="#0E131A" strokeWidth="1.5" />
            ))}
          </g>
        )}

        {stretchy && (
          <g className="mv-stretch">
            {CHAINS.map((pts, i) => (
              <path key={i} d={smooth(pts)} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2" strokeLinecap="round" />
            ))}
            {LINKS.map(([p, q], i) =>
              kind === 'tpe' ? (
                <rect key={i} x={(p[0] + q[0]) / 2 - 13} y={(p[1] + q[1]) / 2 - 9} width="26" height="18" rx="4" fill="#F0A030" fillOpacity="0.3" stroke="#F0A030" />
              ) : (
                <g key={i}>
                  <path d={`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`} stroke="#F0A030" strokeWidth="3" strokeLinecap="round" />
                  <circle cx={(p[0] + q[0]) / 2} cy={(p[1] + q[1]) / 2} r="4" fill="#F0A030" />
                </g>
              ),
            )}
          </g>
        )}
      </svg>
      <figcaption className="border-t border-white/10 bg-[#0E131A]/80 p-4 sm:p-5">
        <p key={String(on)} className="mv-cap max-w-[70ch] text-[15px] leading-relaxed text-white/85">
          {on ? labels.captionB : labels.captionA}
        </p>
        <p className="mt-2 text-xs text-white/45">{labels.lead}</p>
      </figcaption>
    </figure>
  );
}

const CSS = `
.mv .mv-heat{opacity:0;transition:opacity .8s}
.mv.mv-on .mv-heat{opacity:.06}
.mv .mv-crystal{transition:opacity .9s}
.mv .mv-melt{opacity:0;transition:opacity .9s}
.mv.mv-on .mv-crystal{opacity:0}
.mv.mv-on .mv-melt{opacity:1}
.mv .mv-wiggle{transform-box:fill-box;transform-origin:center}
.mv.mv-on .mv-wiggle{animation:mv-wiggle 1.6s ease-in-out infinite alternate}
.mv .mv-wiggle-on{animation:mv-wiggle 6s ease-in-out infinite alternate}
.mv.mv-on .mv-wiggle-on{animation-duration:1.2s}
@keyframes mv-wiggle{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(6px,-4px) rotate(4deg)}100%{transform:translate(-5px,5px) rotate(-5deg)}}
.mv .mv-net{transform-box:fill-box;transform-origin:center}
.mv.mv-on .mv-net{animation:mv-vib .18s linear infinite alternate}
@keyframes mv-vib{from{transform:translate(-1px,0)}to{transform:translate(1px,1px)}}
.mv .mv-stretch{transform-box:fill-box;transform-origin:center;transition:transform 1s cubic-bezier(.3,1.4,.5,1)}
.mv.mv-on .mv-stretch{transform:scale(1.45,.62)}
.mv .mv-cap{animation:mv-cap .35s ease-out}
@keyframes mv-cap{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.mv *{animation:none!important;transition:none!important}}
`;

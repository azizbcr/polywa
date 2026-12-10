import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';
import { PhaseCaption, phaseCss } from './PhaseCaption';

export type InfusionSetupLabels = { title: string; does: string; watch: string; hint: string; stages: string[] };

const SPOTS: Record<string, MachineSpot> = {
  mould: { box: [196, 207, 608, 30], dot: [500, 248] },
  fibre: { box: [216, 167, 568, 42], dot: [330, 189] },
  peel: { box: [216, 156, 568, 12], dot: [420, 128] },
  bag: { box: [200, 126, 600, 86], dot: [580, 128] },
  inlet: { box: [30, 110, 214, 150], dot: [86, 152] },
  outlet: { box: [758, 96, 234, 164], dot: [964, 108] },
  cure: { box: [366, 82, 268, 30], dot: [652, 92] },
};

/** Cycle windows (percent): lay up, bag and test, infuse, cure, demould. */
const WINDOWS: [number, number][] = [[0, 20], [20, 34], [34, 64], [64, 84], [84, 100]];
const CYCLE = 12;
const WET = '#F0A030';
const CURED = '#5B9BFF';
const LAYERS = [199, 189, 179, 169];
const MESH = `M218 162${Array.from({ length: 47 }, () => 'l6 -4l6 4').join('')}`;

/**
 * Vacuum infusion seen in section: fibre layers drop onto the gelcoated mould, peel ply and flow mesh follow, the
 * bag goes on and is pulled tight by the pump, then resin leaves the bucket through the inlet hose and a flow front
 * (leading at the top, where the mesh is) wets the stack from left to right. The heater warms the bag while the
 * laminate cures (amber to blue), then bag, mesh and ply peel away and the part lifts off. CSS keyframes only.
 */
export function InfusionSetup({ parts, labels }: { parts: MachinePart[]; labels: InfusionSetupLabels }) {
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 280"
      className="vi"
      art={
        <>
          <style>{CSS + phaseCss('vi', WINDOWS, CYCLE)}</style>
          <defs>
            <linearGradient id="vi-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6A7B91" />
              <stop offset="1" stopColor="#2A3545" />
            </linearGradient>
            <clipPath id="vi-lam">
              <rect x="218" y="156" width="564" height="53" />
            </clipPath>
            <pattern id="vi-weave" width="8" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 3H8M2 0V6M6 0V6" stroke="#E8EEF5" strokeOpacity="0.35" strokeWidth="1" />
            </pattern>
          </defs>

          <PhaseCaption prefix="vi" stages={labels.stages} x={30} y={30} />
          <path d="M14 264H990" stroke="#263244" />

          {/* heater above the bag (used during cure) */}
          <rect x="370" y="86" width="260" height="20" rx="4" fill="#1A2330" stroke="#6B7C92" />
          <rect className="vi-lamp" x="378" y="94" width="244" height="5" rx="2" fill="#FF6A1A" />
          <path d="M500 60V86" stroke="#3A4859" strokeWidth="4" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} className="vi-heat" style={{ animationDelay: `${k * 0.3}s` }} d={`M${410 + k * 60} 112q5 8 0 16q-5 8 0 14`} fill="none" stroke="#FFB020" strokeWidth="2" />
          ))}

          {/* mould table and gelcoat */}
          <path d="M240 234V262M760 234V262" stroke="#3A4859" strokeWidth="6" />
          <rect x="200" y="213" width="600" height="21" rx="3" fill="url(#vi-steel)" stroke="#6B7C92" />

          {/* everything that lifts off with the part at the end */}
          <g className="vi-part">
            <rect x="218" y="208" width="564" height="5" fill="#E8EEF5" fillOpacity="0.85" />
            {LAYERS.map((y, i) => (
              <g key={y} className="vi-layer" style={{ animationName: `vi-layer${i}` }}>
                <rect x="218" y={y} width="564" height="9" fill="#64748B" fillOpacity="0.45" />
                <rect x="218" y={y} width="564" height="9" fill="url(#vi-weave)" />
              </g>
            ))}
            {/* resin: a front that leads at the top, then cures */}
            <g clipPath="url(#vi-lam)">
              <path className="vi-resin" d="M-400 158H770L726 209H-400Z" fill={WET} fillOpacity="0.8" />
            </g>
          </g>

          {/* peel ply, flow mesh, bag: stripped at the end */}
          <g className="vi-consum">
            <path className="vi-ply" d="M218 165H782" stroke="#F5F5F4" strokeWidth="3" strokeDasharray="10 4" />
            <path className="vi-mesh" d={MESH} fill="none" stroke="#86EFAC" strokeOpacity="0.8" strokeWidth="1.2" />
            {[[232, 'in'], [768, 'out']].map(([x, k]) => (
              <g key={k as string}>
                <circle cx={x as number} cy="150" r="7" fill="#0E131A" stroke="#C9D3DF" strokeWidth="1.5" />
                <path d={`M${(x as number) - 4} 150a4 4 0 1 1 8 0a2.5 2.5 0 1 1 -5 0`} fill="none" stroke="#C9D3DF" />
              </g>
            ))}
            <g className="vi-bag">
              <path d="M206 209L214 152Q500 136 786 152L794 209" fill="#7DD3FC" fillOpacity="0.07" stroke="#7DD3FC" strokeOpacity="0.85" strokeWidth="2" />
            </g>
            <rect x="200" y="203" width="12" height="8" rx="3" fill="#FCD34D" />
            <rect x="788" y="203" width="12" height="8" rx="3" fill="#FCD34D" />
          </g>

          {/* resin bucket and inlet hose */}
          <path d="M44 178H132L124 254H52Z" fill="#1A2330" stroke="#6B7C92" strokeWidth="1.5" />
          <g clipPath="url(#vi-bucket)">
            <rect className="vi-level" x="48" y="196" width="80" height="58" fill={WET} fillOpacity="0.85" />
          </g>
          <clipPath id="vi-bucket">
            <path d="M46 180H130L123 253H53Z" />
          </clipPath>
          <path d="M88 200V120Q88 104 104 104H210Q232 104 232 126V143" fill="none" stroke="#3A4859" strokeWidth="6" strokeLinecap="round" />
          <path className="vi-feed" d="M88 200V120Q88 104 104 104H210Q232 104 232 126V143" fill="none" stroke={WET} strokeWidth="3" strokeDasharray="6 6" />
          <g className="vi-clamp" style={{ transformOrigin: '160px 104px' }}>
            <rect x="152" y="94" width="16" height="20" rx="3" fill="#22D3EE" />
          </g>

          {/* vacuum line, resin trap and pump */}
          <path d="M768 143V126Q768 110 784 110H858" fill="none" stroke="#3A4859" strokeWidth="6" strokeLinecap="round" />
          <path className="vi-air" d="M768 143V126Q768 110 784 110H858" fill="none" stroke="#7DD3FC" strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" />
          <rect x="858" y="98" width="52" height="78" rx="8" fill="#1A2330" stroke="#6B7C92" strokeWidth="1.5" />
          <rect className="vi-trap" x="862" y="156" width="44" height="16" rx="4" fill={WET} fillOpacity="0.8" />
          <circle cx="884" cy="88" r="12" fill="#0E131A" stroke="#6B7C92" />
          <path className="vi-needle" style={{ transformOrigin: '884px 88px' }} d="M884 88L876 94" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
          <path d="M910 136H946V206" fill="none" stroke="#3A4859" strokeWidth="6" strokeLinecap="round" />
          <path className="vi-air" d="M910 136H946V206" fill="none" stroke="#7DD3FC" strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" />
          <rect x="908" y="206" width="76" height="46" rx="6" fill="url(#vi-steel)" stroke="#6B7C92" />
          <circle cx="946" cy="229" r="14" fill="#0E131A" stroke="#8DA0B6" />
          <g className="vi-fan" style={{ transformOrigin: '946px 229px' }}>
            <path d="M946 217V241M934 229H958" stroke="#8DA0B6" strokeWidth="2.5" />
          </g>
        </>
      }
    />
  );
}

const T = `${CYCLE}s`;
const layer = (i: number) => {
  const a = 2 + i * 3.5;
  return `@keyframes vi-layer${i}{0%,${a}%{opacity:0;transform:translateY(-40px)}${a + 3}%,100%{opacity:1;transform:translateY(0)}}`;
};
const CSS = `
.vi .vi-layer{animation-duration:${T};animation-timing-function:ease-out;animation-iteration-count:infinite}
${[0, 1, 2, 3].map(layer).join('\n')}
.vi .vi-ply{animation:vi-ply ${T} ease-out infinite}
@keyframes vi-ply{0%,16%{opacity:0;transform:translateY(-30px)}19%,100%{opacity:1;transform:none}}
.vi .vi-mesh{animation:vi-mesh ${T} ease-out infinite}
@keyframes vi-mesh{0%,18%{opacity:0;transform:translateY(-30px)}21%,100%{opacity:1;transform:none}}
.vi .vi-bag{transform-box:fill-box;transform-origin:50% 100%;animation:vi-bag ${T} ease-in-out infinite}
@keyframes vi-bag{0%,20%{opacity:0;transform:scaleY(1.7)}23%{opacity:1;transform:scaleY(1.7)}30%,100%{opacity:1;transform:scaleY(1)}}
.vi .vi-consum{animation:vi-consum ${T} ease-in infinite}
@keyframes vi-consum{0%,86%{opacity:1;transform:none}93%,100%{opacity:0;transform:translateY(-46px)}}
.vi .vi-part{animation:vi-part ${T} ease-in-out infinite}
@keyframes vi-part{0%,92%{opacity:1;transform:none}97%{opacity:1;transform:translateY(-22px)}100%{opacity:0;transform:translateY(-22px)}}
.vi .vi-resin{animation:vi-resin ${T} linear infinite}
@keyframes vi-resin{0%,35%{transform:translateX(-560px);fill:${WET}}62%{transform:translateX(70px)}66%{transform:translateX(70px);fill:${WET}}80%,100%{transform:translateX(70px);fill:${CURED}}}
.vi .vi-level{animation:vi-level ${T} linear infinite}
@keyframes vi-level{0%,34%{transform:translateY(0)}62%,96%{transform:translateY(34px)}100%{transform:translateY(0)}}
.vi .vi-feed{animation:vi-feed ${T} linear infinite}
@keyframes vi-feed{0%,34%{opacity:0;stroke-dashoffset:0}35%{opacity:1}62%{opacity:1;stroke-dashoffset:-240}64%,100%{opacity:0;stroke-dashoffset:-240}}
.vi .vi-clamp{animation:vi-clamp ${T} linear infinite}
@keyframes vi-clamp{0%,33%{transform:none}35%,62%{transform:rotate(90deg)}64%,100%{transform:none}}
.vi .vi-air{animation:vi-air ${T} linear infinite}
@keyframes vi-air{0%,22%{opacity:0;stroke-dashoffset:0}24%{opacity:1}84%{opacity:1;stroke-dashoffset:-300}86%,100%{opacity:0;stroke-dashoffset:-300}}
.vi .vi-needle{animation:vi-needle ${T} ease-in-out infinite}
@keyframes vi-needle{0%,22%{transform:none}30%,84%{transform:rotate(200deg)}90%,100%{transform:none}}
.vi .vi-fan{animation:vi-fan .5s linear infinite}
@keyframes vi-fan{to{transform:rotate(360deg)}}
.vi .vi-trap{transform-box:fill-box;transform-origin:50% 100%;animation:vi-trap ${T} linear infinite}
@keyframes vi-trap{0%,60%{transform:scaleY(0)}64%,96%{transform:scaleY(.5)}100%{transform:scaleY(0)}}
.vi .vi-lamp{animation:vi-lamp ${T} linear infinite}
@keyframes vi-lamp{0%,64%{fill:#3A2418}68%,82%{fill:#FFB020}86%,100%{fill:#3A2418}}
.vi .vi-heat{animation:vi-heat ${T} linear infinite}
@keyframes vi-heat{0%,64%{opacity:0}68%,82%{opacity:.6}86%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.vi *{animation:none!important}}
`;

import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';
import { PhaseCaption, phaseCss } from './PhaseCaption';

export type ThermoformLineLabels = { title: string; does: string; watch: string; hint: string; stages: string[] };

const SPOTS: Record<string, MachineSpot> = {
  roll: { box: [24, 84, 92, 80], dot: [70, 70] },
  oven: { box: [146, 92, 220, 116], dot: [256, 80] },
  plug: { box: [404, 70, 156, 76], dot: [578, 84] },
  mould: { box: [404, 150, 156, 96], dot: [578, 214] },
  trim: { box: [612, 70, 176, 176], dot: [700, 56] },
  stacker: { box: [818, 160, 96, 92], dot: [912, 200] },
  skeleton: { box: [920, 100, 70, 80], dot: [956, 84] },
};

/** Cycle windows (percent): index, close + plug, form, cool, release, trim. */
const WINDOWS: [number, number][] = [[0, 16], [16, 28], [28, 42], [42, 62], [62, 72], [72, 100]];
const CYCLE = 7;
const SHEET_Y = 150;
const CUPS = [436, 482, 528];
const cup = (x: number) => `M${x - 20} ${SHEET_Y}L${x - 15} ${SHEET_Y + 54}Q${x - 14} ${SHEET_Y + 60} ${x - 8} ${SHEET_Y + 60}H${x + 8}Q${x + 14} ${SHEET_Y + 60} ${x + 15} ${SHEET_Y + 54}L${x + 20} ${SHEET_Y}`;
const SHIFT = 238; // forming station -> trim station

/**
 * Inline thin-gauge thermoforming: sheet unwinds from a roll, passes top and bottom heaters and turns soft,
 * the mould rises while plugs push the sheet into three cavities, vacuum forms cups that cool, the set indexes
 * to the trim press, is punched out and drops onto a stack while the skeleton winds up. CSS keyframes only.
 */
export function ThermoformLine({ parts, labels }: { parts: MachinePart[]; labels: ThermoformLineLabels }) {
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 270"
      className="tf"
      art={
        <>
          <style>{CSS + phaseCss('tf', WINDOWS, CYCLE)}</style>
          <defs>
            <linearGradient id="tf-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5A6B81" />
              <stop offset="0.5" stopColor="#3A4859" />
              <stop offset="1" stopColor="#222D3B" />
            </linearGradient>
            <linearGradient id="tf-sheet" x1="40" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#9CB6D3" />
              <stop offset="0.14" stopColor="#B7A089" />
              <stop offset="0.36" stopColor="#FF8A2A" />
              <stop offset="0.42" stopColor="#F59A4A" />
              <stop offset="0.56" stopColor="#9CB6D3" />
              <stop offset="1" stopColor="#9CB6D3" />
            </linearGradient>
          </defs>

          <PhaseCaption prefix="tf" stages={labels.stages} x={30} y={30} />
          <path d="M14 256H990" stroke="#263244" />

          {/* sheet roll */}
          <g className="tf-roll" style={{ transformOrigin: '70px 120px' }}>
            <circle cx="70" cy="120" r="32" fill="#22344B" stroke="#6B8CB3" strokeWidth="1.5" />
            <circle cx="70" cy="120" r="22" fill="none" stroke="#6B8CB3" strokeOpacity="0.5" strokeDasharray="4 5" />
            <circle cx="70" cy="120" r="6" fill="#8DA0B6" />
          </g>

          {/* sheet line (sags a little in the oven) */}
          <path d={`M70 ${SHEET_Y + 2}H150Q256 ${SHEET_Y + 14} 362 ${SHEET_Y}H990`} fill="none" stroke="url(#tf-sheet)" strokeWidth="4" />
          <path className="tf-chain" d={`M70 ${SHEET_Y + 6}H990`} stroke="#5B6B80" strokeWidth="1.5" strokeDasharray="3 7" />

          {/* oven */}
          {[96, 184].map((y) => (
            <g key={y}>
              <rect x="150" y={y} width="212" height="22" rx="4" fill="#2B3747" stroke="#6B7C92" />
              {Array.from({ length: 9 }, (_, i) => 160 + i * 22).map((x, i) => (
                <rect key={x} className="tf-heater" style={{ animationDelay: `${(i % 3) * 0.3}s` }} x={x} y={y === 96 ? y + 14 : y + 2} width="16" height="6" rx="2" fill="#FF6A1A" />
              ))}
            </g>
          ))}
          {[0, 1, 2, 3].map((k) => (
            <path key={k} className="tf-glow" style={{ animationDelay: `${k * 0.4}s` }} d={`M${190 + k * 44} 124v14`} stroke="#FFB020" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="2 4" />
          ))}

          {/* forming station: plugs from above */}
          <rect x="404" y="58" width="156" height="14" rx="3" fill="url(#tf-steel)" stroke="#6B7C92" />
          <path d="M412 72V150M552 72V150" stroke="#3A4859" strokeWidth="3" />
          <g className="tf-plugs">
            {CUPS.map((x) => (
              <g key={x}>
                <rect x={x - 3} y="72" width="6" height="40" fill="#8DA0B6" />
                <rect x={x - 12} y="110" width="24" height="26" rx="5" fill="#C9D3DF" stroke="#6B7C92" />
              </g>
            ))}
          </g>

          {/* forming station: mould from below with cavities and cooling */}
          <g className="tf-mould">
            <rect x="404" y={SHEET_Y + 4} width="156" height="74" rx="4" fill="url(#tf-steel)" stroke="#6B7C92" />
            {CUPS.map((x) => (
              <path key={x} d={`${cup(x)}Z`} transform="translate(0 4)" fill="#0A0F16" />
            ))}
            {[418, 459, 505, 546].map((x) => (
              <circle key={x} className="tf-cool" cx={x} cy={SHEET_Y + 56} r="4" fill="#1C3A52" stroke="#3B82F6" />
            ))}
            {CUPS.map((x) => (
              <path key={`v${x}`} className="tf-vac" d={`M${x} ${SHEET_Y + 66}v10`} stroke="#7DD3FC" strokeWidth="1.5" strokeDasharray="2 3" />
            ))}
          </g>

          {/* cups formed at the forming station */}
          <g className="tf-formed">
            {CUPS.map((x) => (
              <path key={x} className="tf-cupfill" d={cup(x)} fill="none" stroke="#FF8A2A" strokeWidth="3.5" strokeLinejoin="round" />
            ))}
          </g>

          {/* cups waiting in the trim press, punched and dropped */}
          <g className="tf-trimcups">
            {CUPS.map((x) => (
              <path key={x} d={cup(x + SHIFT)} fill="none" stroke="#9CB6D3" strokeWidth="3.5" strokeLinejoin="round" />
            ))}
          </g>

          {/* trim press */}
          <rect x="616" y="58" width="168" height="14" rx="3" fill="url(#tf-steel)" stroke="#6B7C92" />
          <path d="M624 72V246M776 72V246" stroke="#3A4859" strokeWidth="3" />
          <g className="tf-punch">
            <rect x="644" y="72" width="112" height="8" fill="#8DA0B6" />
            {CUPS.map((x) => (
              <path key={x} d={`M${x + SHIFT - 24} 80V${SHEET_Y - 6}M${x + SHIFT + 24} 80V${SHEET_Y - 6}`} stroke="#E8EEF5" strokeWidth="2.5" />
            ))}
          </g>

          {/* stack of nested cups */}
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M846 ${190 + i * 8}L850 ${236 + i * 3}H882L886 ${190 + i * 8}`} fill="none" stroke="#9CB6D3" strokeOpacity={0.4 + i * 0.1} strokeWidth="2.5" />
            ))}
            <rect x="830" y="248" width="72" height="6" rx="3" fill="#2B3747" />
          </g>

          {/* skeleton winder */}
          <g className="tf-roll" style={{ transformOrigin: '956px 130px' }}>
            <circle cx="956" cy="130" r="22" fill="#22344B" stroke="#6B8CB3" strokeWidth="1.5" />
            <circle cx="956" cy="130" r="5" fill="#8DA0B6" />
            <path d="M956 112V148M938 130H974" stroke="#6B8CB3" strokeOpacity="0.5" />
          </g>
        </>
      }
    />
  );
}

const T = `${CYCLE}s`;
const CSS = `
.tf .tf-roll{animation:tf-spin 4s linear infinite}
@keyframes tf-spin{to{transform:rotate(360deg)}}
.tf .tf-chain{animation:tf-chain ${T} linear infinite}
@keyframes tf-chain{0%{stroke-dashoffset:0}16%,100%{stroke-dashoffset:-40}}
.tf .tf-heater{animation:tf-heater 1.6s ease-in-out infinite alternate}
@keyframes tf-heater{from{fill:#B4461A}to{fill:#FFB020}}
.tf .tf-glow{animation:tf-glow 1.2s linear infinite}
@keyframes tf-glow{to{stroke-dashoffset:-12}}
.tf .tf-plugs{animation:tf-plugs ${T} linear infinite}
@keyframes tf-plugs{0%,16%{transform:translateY(-34px)}26%,62%{transform:translateY(16px)}70%,100%{transform:translateY(-34px)}}
.tf .tf-mould{animation:tf-mould ${T} linear infinite}
@keyframes tf-mould{0%,16%{transform:translateY(40px)}24%,62%{transform:translateY(0)}72%,100%{transform:translateY(40px)}}
.tf .tf-formed{transform-box:fill-box;transform-origin:top center;animation:tf-formed ${T} linear infinite}
@keyframes tf-formed{0%{transform:translate(0,0) scaleY(1);opacity:1}16%{transform:translate(${SHIFT}px,0) scaleY(1);opacity:1}16.01%,26%{transform:translate(0,0) scaleY(0);opacity:0}28%{opacity:1;transform:scaleY(.4)}40%,100%{transform:translate(0,0) scaleY(1);opacity:1}}
.tf .tf-cupfill{animation:tf-cupfill ${T} linear infinite}
@keyframes tf-cupfill{0%,16%{stroke:#9CB6D3}16.01%,40%{stroke:#FF8A2A}62%,100%{stroke:#9CB6D3}}
.tf .tf-trimcups{animation:tf-trimcups ${T} linear infinite}
@keyframes tf-trimcups{0%,16%{opacity:0;transform:translateY(0)}16.01%,80%{opacity:1;transform:translateY(0)}92%{opacity:0;transform:translateY(46px)}100%{opacity:0}}
.tf .tf-punch{animation:tf-punch ${T} linear infinite}
@keyframes tf-punch{0%,72%{transform:translateY(0)}77%{transform:translateY(12px)}82%,100%{transform:translateY(0)}}
.tf .tf-cool{animation:tf-cool ${T} linear infinite}
@keyframes tf-cool{0%,40%{fill:#1C3A52}46%,62%{fill:#38BDF8}68%,100%{fill:#1C3A52}}
.tf .tf-vac{animation:tf-vac ${T} linear infinite}
@keyframes tf-vac{0%,28%{opacity:0}30%,44%{opacity:1;stroke-dashoffset:-10}46%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.tf *{animation:none!important}}
`;

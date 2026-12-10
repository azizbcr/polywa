import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';
import { PhaseCaption, phaseCss } from './PhaseCaption';

export type BlowMachineLabels = { title: string; does: string; watch: string; hint: string; stages: string[] };

const SPOTS: Record<string, MachineSpot> = {
  extruder: { box: [40, 30, 330, 74], dot: [200, 24] },
  head: { box: [362, 26, 78, 104], dot: [456, 46] },
  blowpin: { box: [384, 96, 32, 56], dot: [356, 112] },
  mould: { box: [292, 128, 216, 148], dot: [524, 150] },
  cooling: { box: [300, 136, 200, 132], dot: [524, 246] },
  deflash: { box: [604, 132, 92, 140], dot: [650, 120] },
  leaktest: { box: [774, 132, 92, 140], dot: [820, 120] },
};

/** Cycle windows (percent): parison, close and cut, blow, cool, open, trim and test. */
const WINDOWS: [number, number][] = [[0, 25], [25, 34], [34, 46], [46, 66], [66, 76], [76, 100]];
const CYCLE = 10;

const BOTTLE = 'M390 140H410V158Q410 166 420 170L430 176Q436 180 436 190V252Q436 262 426 262H374Q364 262 364 252V190Q364 180 370 176L380 170Q390 166 390 158Z';

/**
 * One cycle of an extrusion blow moulder: the extruder feeds a die head, the parison grows down between
 * the open mould, the halves close and pinch, a knife cuts the parison, the blow pin enters and the parison
 * inflates into a bottle, the cooling channels glow, the mould opens, the bottle moves to a trimming station
 * (the tail drops off) and then to a leak tester that shows a tick. CSS keyframes on a shared loop.
 */
export function BlowMachine({ parts, labels }: { parts: MachinePart[]; labels: BlowMachineLabels }) {
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 290"
      className="bm"
      art={
        <>
          <style>{CSS + phaseCss('bm', WINDOWS, CYCLE)}</style>
          <defs>
            <linearGradient id="bm-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5A6B81" />
              <stop offset="0.5" stopColor="#3A4859" />
              <stop offset="1" stopColor="#222D3B" />
            </linearGradient>
            <linearGradient id="bm-steel-h" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2B3747" />
              <stop offset="0.5" stopColor="#4D5E73" />
              <stop offset="1" stopColor="#2B3747" />
            </linearGradient>
            <linearGradient id="bm-melt" x1="60" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3B4757" />
              <stop offset="0.45" stopColor="#D9612A" />
              <stop offset="1" stopColor="#FF9A3C" />
            </linearGradient>
            <clipPath id="bm-bore">
              <rect x="64" y="56" width="296" height="28" />
            </clipPath>
            <clipPath id="bm-left">
              <rect x="300" y="130" width="100" height="146" />
            </clipPath>
            <clipPath id="bm-right">
              <rect x="400" y="130" width="100" height="146" />
            </clipPath>
          </defs>

          <PhaseCaption prefix="bm" stages={labels.stages} x={560} y={34} />

          {/* conveyor */}
          <rect x="300" y="272" width="660" height="8" rx="4" fill="#1C2532" stroke="#263244" />
          <path className="bm-belt" d="M304 276H956" stroke="#5B6B80" strokeWidth="2" strokeDasharray="4 6" />

          {/* extruder */}
          <path d="M96 12H140L128 46H108Z" fill="url(#bm-steel)" stroke="#6B7C92" />
          <rect x="44" y="46" width="320" height="48" rx="5" fill="url(#bm-steel)" stroke="#6B7C92" />
          {[120, 190, 260].map((x, i) => (
            <rect key={x} className="bm-heat" style={{ animationDelay: `${i * 0.4}s` }} x={x} y="40" width="30" height="60" rx="4" fill="#4A2F24" stroke="#8A4A2E" />
          ))}
          <rect x="64" y="56" width="296" height="28" fill="url(#bm-melt)" />
          <g clipPath="url(#bm-bore)">
            <rect x="64" y="66" width="296" height="8" fill="url(#bm-steel)" />
            <g className="bm-flights">
              {Array.from({ length: 16 }, (_, i) => 44 + i * 22).map((x) => (
                <path key={x} d={`M${x} 56L${x + 9} 84`} stroke="#9FB2C8" strokeWidth="3.5" strokeLinecap="round" />
              ))}
            </g>
          </g>

          {/* die head */}
          <rect x="364" y="30" width="72" height="84" rx="6" fill="url(#bm-steel-h)" stroke="#6B7C92" />
          <path d="M360 70H392V112" stroke="#FF8A2A" strokeWidth="5" fill="none" opacity="0.85" />
          <path d="M384 114H416L410 124H390Z" fill="#2B3747" stroke="#6B7C92" />

          {/* mould halves */}
          <g className="bm-ml">
            <rect x="300" y="130" width="100" height="146" rx="4" fill="url(#bm-steel)" stroke="#6B7C92" />
            <path d={BOTTLE} fill="#0A0F16" clipPath="url(#bm-left)" />
            {[[322, 160], [322, 214], [340, 250]].map(([x, y]) => (
              <circle key={`${x}-${y}`} className="bm-cool" cx={x} cy={y} r="5" fill="#1C3A52" stroke="#3B82F6" />
            ))}
          </g>
          <g className="bm-mr">
            <rect x="400" y="130" width="100" height="146" rx="4" fill="url(#bm-steel)" stroke="#6B7C92" />
            <path d={BOTTLE} fill="#0A0F16" clipPath="url(#bm-right)" />
            {[[478, 160], [478, 214], [460, 250]].map(([x, y]) => (
              <circle key={`${x}-${y}`} className="bm-cool" cx={x} cy={y} r="5" fill="#1C3A52" stroke="#3B82F6" />
            ))}
          </g>

          {/* knife */}
          <rect className="bm-knife" x="330" y="124" width="40" height="4" rx="2" fill="#E8EEF5" />

          {/* parison */}
          <rect className="bm-parison" x="389" y="124" width="22" height="140" rx="6" fill="#FF8A2A" opacity="0.92" />

          {/* bottle (inflates inside the closed mould, then travels) */}
          <g className="bm-bottle-move">
            <g className="bm-bottle">
              <path className="bm-bottle-fill" d={BOTTLE} fill="#FF8A2A" />
              <path d="M394 146V158M372 196V250" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
            </g>
            <rect className="bm-tail" x="394" y="262" width="12" height="8" rx="2" fill="#C9D3DF" />
            <rect className="bm-neckflash" x="392" y="132" width="16" height="8" rx="2" fill="#C9D3DF" />
          </g>

          {/* blow pin */}
          <g className="bm-pin">
            <rect x="394" y="96" width="12" height="34" rx="3" fill="#C9D3DF" stroke="#6B7C92" />
            <path className="bm-air" d="M400 132V150" stroke="#7DD3FC" strokeWidth="2" strokeDasharray="3 3" />
          </g>

          {/* trimming station */}
          <rect x="612" y="136" width="76" height="12" rx="3" fill="url(#bm-steel)" stroke="#6B7C92" />
          <path d="M620 148V268M680 148V268" stroke="#3A4859" strokeWidth="3" />
          <rect className="bm-punch" x="638" y="148" width="24" height="10" rx="2" fill="#93A3B5" />

          {/* leak tester */}
          <rect x="782" y="136" width="76" height="12" rx="3" fill="url(#bm-steel)" stroke="#6B7C92" />
          <path d="M790 148V268M850 148V268" stroke="#3A4859" strokeWidth="3" />
          <circle cx="820" cy="118" r="9" fill="#0E131A" stroke="#6B7C92" />
          <path className="bm-needle" d="M820 118L826 112" stroke="#F0A030" strokeWidth="2" strokeLinecap="round" style={{ transformOrigin: '820px 118px' }} />
          <g className="bm-ok">
            <circle cx="880" cy="160" r="12" fill="#34D399" fillOpacity="0.15" stroke="#34D399" />
            <path d="M874 160L878 164L886 155" stroke="#34D399" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      }
    />
  );
}

const T = `${CYCLE}s`;
const CSS = `
.bm .bm-flights{animation:bm-flights .6s linear infinite}
@keyframes bm-flights{to{transform:translateX(22px)}}
.bm .bm-heat{animation:bm-heat 2.4s ease-in-out infinite}
@keyframes bm-heat{0%,100%{fill:#4A2F24}50%{fill:#7A3A22}}
.bm .bm-belt{animation:bm-belt .9s linear infinite}
@keyframes bm-belt{to{stroke-dashoffset:-10}}
.bm .bm-parison{transform-box:fill-box;transform-origin:top center;animation:bm-parison ${T} linear infinite}
@keyframes bm-parison{0%{transform:scaleY(.05);opacity:.92}25%,34%{transform:scaleY(1);opacity:.92}40%,100%{transform:scaleY(1);opacity:0}}
.bm .bm-knife{animation:bm-knife ${T} linear infinite}
@keyframes bm-knife{0%,28%{transform:translateX(0)}31%{transform:translateX(70px)}34%,100%{transform:translateX(0)}}
.bm .bm-ml{animation:bm-ml ${T} linear infinite}
@keyframes bm-ml{0%,25%{transform:translateX(-64px)}32%,66%{transform:translateX(0)}74%,100%{transform:translateX(-64px)}}
.bm .bm-mr{animation:bm-mr ${T} linear infinite}
@keyframes bm-mr{0%,25%{transform:translateX(64px)}32%,66%{transform:translateX(0)}74%,100%{transform:translateX(64px)}}
.bm .bm-pin{animation:bm-pin ${T} linear infinite}
@keyframes bm-pin{0%,32%{transform:translateY(-34px)}36%,62%{transform:translateY(0)}66%,100%{transform:translateY(-34px)}}
.bm .bm-air{animation:bm-air ${T} linear infinite}
@keyframes bm-air{0%,36%{opacity:0}38%,62%{opacity:1}64%,100%{opacity:0}}
.bm .bm-bottle{transform-box:fill-box;transform-origin:center;animation:bm-bottle ${T} linear infinite}
@keyframes bm-bottle{0%,35%{transform:scaleX(.3);opacity:0}37%{opacity:1}46%,100%{transform:scaleX(1);opacity:1}}
.bm .bm-bottle-fill{animation:bm-fill ${T} linear infinite}
@keyframes bm-fill{0%,46%{fill:#FF8A2A}58%{fill:#C9875E}66%,100%{fill:#DCE6F1}}
.bm .bm-bottle-move{animation:bm-move ${T} linear infinite}
@keyframes bm-move{0%,74%{transform:translateX(0);opacity:1}80%,86%{transform:translateX(250px);opacity:1}92%,98%{transform:translateX(420px);opacity:1}99.5%,100%{transform:translateX(420px);opacity:0}}
.bm .bm-tail,.bm .bm-neckflash{animation:bm-tail ${T} linear infinite}
@keyframes bm-tail{0%,35%{opacity:0;transform:translateY(0)}40%,83%{opacity:1;transform:translateY(0)}86%{opacity:0;transform:translateY(16px)}100%{opacity:0}}
.bm .bm-punch{animation:bm-punch ${T} linear infinite}
@keyframes bm-punch{0%,81%{transform:translateY(0)}83%{transform:translateY(8px)}85%,100%{transform:translateY(0)}}
.bm .bm-needle{animation:bm-needle ${T} linear infinite}
@keyframes bm-needle{0%,91%{transform:rotate(0)}94%,97%{transform:rotate(80deg)}100%{transform:rotate(0)}}
.bm .bm-ok{animation:bm-ok ${T} linear infinite}
@keyframes bm-ok{0%,94%{opacity:0}96%,99%{opacity:1}100%{opacity:0}}
.bm .bm-cool{animation:bm-cool ${T} linear infinite}
@keyframes bm-cool{0%,46%{fill:#1C3A52}52%,64%{fill:#38BDF8}70%,100%{fill:#1C3A52}}
@media (prefers-reduced-motion: reduce){.bm *{animation:none!important}.bm .bm-parison{opacity:0}}
`;

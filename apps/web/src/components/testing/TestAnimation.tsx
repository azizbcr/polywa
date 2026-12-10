import { Ash, CSS2, Density, Flexural, Shore, Tga } from './TestAnimation2';
import { Colour, CSS3, Defs3, Ftir, Rheo, Sem } from './TestAnimation3';

export type AnimatedTest = 'mfi-mfr' | 'tensile' | 'dsc' | 'charpy' | 'izod' | 'flexural' | 'shore-a' | 'shore-d' | 'density' | 'tga' | 'ash-content' | 'ftir' | 'rheology' | 'color-measurement' | 'sem';
export const ANIMATED_TESTS: readonly AnimatedTest[] = ['mfi-mfr', 'tensile', 'dsc', 'charpy', 'izod', 'flexural', 'shore-a', 'shore-d', 'density', 'tga', 'ash-content', 'ftir', 'rheology', 'color-measurement', 'sem'];

/** Four captions plus the small labels drawn inside the picture (keys depend on the test). */
export type TestAnimationLabels = { title: string; steps: [string, string, string, string]; text: Record<string, string> };

/** Caption windows as % of the loop, one pair per step. */
const WINDOWS: Record<AnimatedTest, [number, number][]> = {
  'mfi-mfr': [[0, 20], [20, 45], [45, 75], [75, 98]],
  tensile: [[0, 12], [12, 32], [32, 70], [70, 98]],
  dsc: [[0, 14], [14, 38], [38, 62], [62, 98]],
  charpy: [[0, 16], [16, 34], [34, 50], [50, 98]],
  izod: [[0, 16], [16, 34], [34, 50], [50, 98]],
  flexural: [[0, 15], [15, 40], [40, 70], [70, 98]],
  'shore-a': [[0, 15], [15, 40], [40, 70], [70, 98]],
  'shore-d': [[0, 15], [15, 40], [40, 70], [70, 98]],
  density: [[0, 40], [40, 56], [56, 72], [72, 98]],
  tga: [[0, 15], [15, 40], [40, 70], [70, 98]],
  'ash-content': [[0, 15], [15, 40], [40, 70], [70, 98]],
  ftir: [[0, 16], [16, 36], [36, 66], [66, 98]],
  rheology: [[0, 14], [14, 40], [40, 66], [66, 98]],
  'color-measurement': [[0, 20], [20, 44], [44, 66], [66, 98]],
  sem: [[0, 16], [16, 40], [40, 66], [66, 98]],
};

/**
 * Looping schematic of a lab test: the instrument on the left, what you read from it on the right.
 * Pure SVG + CSS keyframes. Drawings are schematic and carry no values.
 */
export function TestAnimation({ test, labels, className = '' }: { test: AnimatedTest; labels: TestAnimationLabels; className?: string }) {
  const L = labels.text;
  return (
    <figure className={`ta t-${test} overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(120%_90%_at_40%_40%,#132033_0%,#0A0F16_70%)] ${className}`}>
      <style>{CSS + CSS2 + CSS3 + captionCss(WINDOWS[test])}</style>
      <svg viewBox="0 0 640 300" role="img" aria-label={`${labels.title}: ${labels.steps.join(', ')}`} className="block w-full">
        <defs>
          <linearGradient id="ta-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#56677D" />
            <stop offset="0.5" stopColor="#3A4859" />
            <stop offset="1" stopColor="#263241" />
          </linearGradient>
          <linearGradient id="ta-steel-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2B3747" />
            <stop offset="0.5" stopColor="#4A5A6E" />
            <stop offset="1" stopColor="#2B3747" />
          </linearGradient>
          <linearGradient id="ta-hot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF6A1A" />
            <stop offset="1" stopColor="#FFB020" />
          </linearGradient>
          <linearGradient id="ta-cold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5B9BFF" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <filter id="ta-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <Defs3 />
        </defs>
        <path d="M0 284H640" stroke="#FFFFFF" strokeOpacity="0.06" />
        {test === 'mfi-mfr' && <Mfi L={L} />}
        {test === 'tensile' && <Tensile L={L} />}
        {test === 'dsc' && <Dsc L={L} />}
        {(test === 'charpy' || test === 'izod') && <Pendulum izod={test === 'izod'} L={L} />}
        {test === 'flexural' && <Flexural L={L} />}
        {(test === 'shore-a' || test === 'shore-d') && <Shore sharp={test === 'shore-d'} L={L} />}
        {test === 'density' && <Density L={L} />}
        {test === 'tga' && <Tga L={L} />}
        {test === 'ash-content' && <Ash L={L} />}
        {test === 'ftir' && <Ftir L={L} />}
        {test === 'rheology' && <Rheo L={L} />}
        {test === 'color-measurement' && <Colour L={L} />}
        {test === 'sem' && <Sem L={L} />}
      </svg>
      <figcaption className="relative grid min-h-12 border-t border-white/10 px-4 py-2.5 text-sm leading-snug text-white/85">
        {labels.steps.map((s, i) => (
          <span key={s} className={`ta-cap ta-cap${i} col-start-1 row-start-1 flex items-center gap-2.5`}>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#3B82F6,#22D3EE)] text-[11px] font-bold text-[#06111F]">{i + 1}</span>
            {s}
          </span>
        ))}
        <span aria-hidden className="ta-progress absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[linear-gradient(90deg,#3B82F6,#22D3EE)]" />
      </figcaption>
    </figure>
  );
}

const label = { fill: '#93A3B5', fontSize: 12, fontFamily: 'var(--font-sans, sans-serif)' } as const;
const tag = { fill: '#FBBF24', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display, sans-serif)' } as const;

function Chart({ x, y, w, h, xLabel, yLabel }: { x: number; y: number; w: number; h: number; xLabel: string; yLabel: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#0A0F16" stroke="#263244" />
      {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${x + 24} ${y + 14 + (h - 44) * f}H${x + w - 12}`} stroke="#FFFFFF" strokeOpacity="0.05" />)}
      <path d={`M${x + 24} ${y + 12}V${y + h - 30}H${x + w - 12}`} fill="none" stroke="#4B5B70" strokeWidth="1.5" />
      <text x={x + w - 12} y={y + h - 12} textAnchor="end" {...label}>{xLabel}</text>
      <text transform={`translate(${x + 14} ${y + 14}) rotate(-90)`} textAnchor="end" {...label}>{yLabel}</text>
    </g>
  );
}

/* ── Melt flow index: weighted piston pushes melt through a die, the strand is cut and weighed. ── */
function Mfi({ L }: { L: Record<string, string> }) {
  return (
    <g>
      {/* Barrel with heater bands and a bore. */}
      <rect x="250" y="70" width="100" height="168" rx="6" fill="url(#ta-steel)" stroke="#6B7C92" />
      {[86, 122, 158, 194].map((y, i) => <rect key={y} className="ta-heat" style={{ animationDelay: `${i * 0.3}s` }} x="244" y={y} width="112" height="14" rx="3" fill="#C2410C" />)}
      <rect x="286" y="62" width="28" height="176" fill="#070B10" />
      <rect className="ta-melt" x="288" y="118" width="24" height="120" fill="url(#ta-hot)" filter="url(#ta-glow)" />
      {/* Piston with the weight on top. */}
      <g className="ta-piston">
        <rect x="292" y="26" width="16" height="92" fill="#8FA3BA" />
        <rect x="288" y="110" width="24" height="8" fill="#B8C4D3" />
        <rect x="246" y="6" width="108" height="34" rx="5" fill="url(#ta-steel-h)" stroke="#6B7C92" />
        <text x="300" y="28" textAnchor="middle" {...label} fill="#E8EEF5">{L.weight}</text>
      </g>
      {/* Die and the strand that grows and is cut. */}
      <rect x="290" y="238" width="20" height="10" fill="#B8C4D3" />
      <rect className="ta-strand" x="297" y="248" width="6" height="22" rx="2" fill="url(#ta-hot)" />
      <g className="ta-knife">
        <path d="M232 266h46l8 4-8 4h-46z" fill="#E8EEF5" />
      </g>
      {[0, 1].map((i) => <rect key={i} className={`ta-piece ta-piece${i}`} x="297" y="250" width="6" height="18" rx="2" fill="#FFB020" />)}
      {/* Scale with cut pieces. */}
      <g transform="translate(450 170)">
        <rect x="0" y="62" width="120" height="44" rx="6" fill="url(#ta-steel)" stroke="#6B7C92" />
        <rect x="14" y="74" width="70" height="20" rx="3" fill="#0A0F16" />
        <rect className="ta-readout" x="18" y="80" width="62" height="8" rx="2" fill="#22D3EE" />
        <path d="M10 58h100" stroke="#B8C4D3" strokeWidth="4" strokeLinecap="round" />
        {[[26, 50], [48, 50], [70, 50], [38, 43]].map(([x, y], i) => <rect key={i} className={`ta-weighed ta-w${i}`} x={x} y={y} width="18" height="6" rx="2" fill="#FFB020" />)}
        <text x="60" y="-6" textAnchor="middle" {...tag}>{L.weigh}</text>
        <path d="M60 2V30" stroke="#FBBF24" strokeDasharray="3 3" />
      </g>
      <path d="M330 270C380 270 400 230 446 226" fill="none" stroke="#93A3B5" strokeOpacity="0.4" strokeDasharray="3 4" />
    </g>
  );
}

/* ── Tensile test: crosshead pulls a dog-bone apart while the stress-strain curve is drawn. ── */
function Tensile({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="150" y="30" width="16" height="250" fill="url(#ta-steel-h)" />
      <rect x="334" y="30" width="16" height="250" fill="url(#ta-steel-h)" />
      <rect x="140" y="262" width="220" height="20" rx="3" fill="url(#ta-steel)" />
      {/* Lower grip and lower tab, fixed. */}
      <rect x="228" y="214" width="44" height="34" rx="3" fill="url(#ta-steel)" stroke="#6B7C92" />
      <rect x="236" y="206" width="28" height="30" fill="url(#ta-cold)" />
      {/* Gauge section stretches from the bottom up, then splits. */}
      <rect className="ta-gauge" x="243" y="104" width="14" height="104" fill="url(#ta-cold)" />
      <path className="ta-neck" d="M243 150q5 6 0 12zM257 150q-5 6 0 12z" fill="#0A0F16" />
      <path className="ta-stub" d="M243 170h14v38h-14l2-6-2-6 3-6-3-5 2-5z" fill="url(#ta-cold)" transform="translate(0 0)" />
      <g className="ta-cross">
        <rect x="160" y="40" width="180" height="20" rx="3" fill="url(#ta-steel)" stroke="#6B7C92" />
        <rect x="228" y="60" width="44" height="34" rx="3" fill="url(#ta-steel)" stroke="#6B7C92" />
        <rect x="236" y="76" width="28" height="30" fill="url(#ta-cold)" />
        <path className="ta-stub" d="M243 104h14v34l-2 5 3 6-2 6 2 6h-15z" fill="url(#ta-cold)" />
      </g>
      <g className="ta-snap" filter="url(#ta-glow)">
        <path d="M236 160l-12-6M264 160l12-6M238 168l-12 4M262 168l12 4" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Stress-strain chart. */}
      <Chart x={392} y={30} w={232} h={230} xLabel={L.strain} yLabel={L.stress} />
      <path className="ta-curve" d="M416 230L452 108Q460 92 470 104Q480 118 498 120L586 112L590 230" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round" pathLength="100" />
      <g className="ta-l1">
        <path d="M430 196l-14-6" stroke="#FBBF24" />
        <text x="438" y="206" {...tag}>{L.modulus}</text>
      </g>
      <g className="ta-l2">
        <circle cx="461" cy="98" r="4" fill="#FBBF24" />
        <text x="472" y="86" {...tag}>{L.yield}</text>
      </g>
      <g className="ta-l3">
        <circle cx="586" cy="112" r="4" fill="#FBBF24" />
        <text x="580" y="98" textAnchor="end" {...tag}>{L.break}</text>
      </g>
    </g>
  );
}

/* ── DSC: sample and reference pans heat up together; the heat-flow difference is plotted. ── */
function Dsc({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="40" y="80" width="280" height="180" rx="12" fill="url(#ta-steel)" stroke="#6B7C92" />
      <rect className="ta-oven" x="56" y="96" width="248" height="148" rx="8" fill="#0E1C2E" />
      {[0, 1, 2].map((i) => <path key={i} className={`ta-wave ta-wave${i}`} d={`M${100 + i * 80} 236c-6-8 6-14 0-22s6-14 0-22`} fill="none" stroke="#FF8A2A" strokeWidth="2" strokeLinecap="round" />)}
      {[[110, L.sample, true], [250, L.reference, false]].map(([x, name, full]) => (
        <g key={String(name)}>
          <rect x={Number(x) - 30} y="186" width="60" height="8" rx="2" fill="#8FA3BA" />
          <path d={`M${Number(x) - 22} 160h44l-4 24h-36z`} fill="#B8C4D3" stroke="#E8EEF5" strokeWidth="1" />
          {full && <rect className="ta-sample" x={Number(x) - 14} y="170" width="28" height="10" rx="2" fill="url(#ta-cold)" />}
          <text x={Number(x)} y="148" textAnchor="middle" {...label} fill="#E8EEF5">{String(name)}</text>
        </g>
      ))}
      {/* Thermometer bar that fills as the furnace heats at a steady rate. */}
      <rect x="40" y="38" width="280" height="10" rx="5" fill="#0A0F16" stroke="#263244" />
      <rect className="ta-temp" x="42" y="40" width="276" height="6" rx="3" fill="url(#ta-hot)" />
      <text x="40" y="30" {...label}>{L.temperature}</text>
      <Chart x={360} y={30} w={264} h={230} xLabel={L.temperature} yLabel={L.heatFlow} />
      <path className="ta-curve" d="M388 110H446C456 110 458 134 470 134H520C532 134 538 136 544 160Q552 214 560 160C564 140 570 136 580 136H612" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round" pathLength="100" />
      <g className="ta-l1">
        <path d="M458 122h-16" stroke="#FBBF24" />
        <text x="438" y="126" textAnchor="end" {...tag}>{L.tg}</text>
      </g>
      <g className="ta-l2">
        <circle cx="552" cy="200" r="4" fill="#FBBF24" />
        <text x="566" y="214" {...tag}>{L.tm}</text>
      </g>
      <text x="612" y="54" textAnchor="end" {...label} fontSize="11">↓ {L.endo}</text>
    </g>
  );
}

/* ── Charpy / Izod: the pendulum breaks a notched bar and swings on less high; the loss is the energy. ── */
function Pendulum({ izod, L }: { izod: boolean; L: Record<string, string> }) {
  const px = 220;
  const py = 40;
  return (
    <g>
      <rect x="120" y="22" width="200" height="12" rx="4" fill="url(#ta-steel-h)" />
      <rect x="130" y="34" width="12" height="250" fill="url(#ta-steel-h)" />
      {/* Start and end heights. */}
      <path d="M20 70H200" stroke="#93A3B5" strokeDasharray="4 4" strokeOpacity="0.6" />
      <text x="200" y="86" textAnchor="end" {...label}>{L.start}</text>
      <g className="ta-endline">
        <path d="M250 138H420" stroke="#FBBF24" strokeDasharray="4 4" />
        <text x="420" y="156" textAnchor="end" {...tag}>{L.end}</text>
      </g>
      {/* Anvil and specimen. */}
      {izod ? (
        <g>
          <rect x="196" y="236" width="48" height="40" rx="3" fill="url(#ta-steel)" stroke="#6B7C92" />
          <rect x="214" y="236" width="12" height="40" fill="url(#ta-cold)" />
          <g className="ta-bar-r">
            <rect x="214" y="200" width="12" height="36" fill="url(#ta-cold)" />
          </g>
          <path d="M226 236l-4 0 4-5z" fill="#0A0F16" />
        </g>
      ) : (
        <g>
          <rect x="180" y="238" width="14" height="38" fill="url(#ta-steel)" stroke="#6B7C92" />
          <rect x="246" y="238" width="14" height="38" fill="url(#ta-steel)" stroke="#6B7C92" />
          <g className="ta-bar-l"><rect x="176" y="226" width="44" height="12" fill="url(#ta-cold)" /></g>
          <g className="ta-bar-r"><rect x="220" y="226" width="44" height="12" fill="url(#ta-cold)" /></g>
          <path d="M216 238l4-5 4 5z" fill="#0A0F16" />
        </g>
      )}
      <g className="ta-spark" filter="url(#ta-glow)">
        <path d={izod ? 'M232 212l14-6M232 220l16 2M208 214l-12-6' : 'M220 220l-6-14M220 220l6-14M220 220l-14-4M220 220l14-4'} stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Pendulum: arm and striker, rotating about the pivot. */}
      <g className="ta-arm" style={{ transformOrigin: `${px}px ${py}px`, transformBox: 'view-box' }}>
        <rect x={px - 3} y={py} width="6" height="160" fill="#8FA3BA" />
        <rect x={px - 22} y={py + 156} width="44" height="30" rx="5" fill="url(#ta-steel)" stroke="#B8C4D3" />
      </g>
      <circle cx={px} cy={py} r="7" fill="#E8EEF5" />
      {/* Energy gauge with a drag pointer. */}
      <g transform="translate(520 120)">
        <circle r="62" fill="#0A0F16" stroke="#263244" />
        <path d="M-50 36A62 62 0 1 1 50 36" fill="none" stroke="#4B5B70" strokeWidth="2" transform="scale(.85)" />
        <path className="ta-energy" d="M-42 -30A52 52 0 0 1 42 -30" fill="none" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" pathLength="100" />
        <text y="30" textAnchor="middle" {...tag}>{L.absorbed}</text>
      </g>
    </g>
  );
}

function captionCss(win: [number, number][]) {
  return win
    .map(([a, b], i) => {
      const fadeIn = i === 0 ? '0%' : `0%,${a}%{opacity:0}${a + 2}%`;
      return `.ta .ta-cap${i}{animation-name:ta-c${i}}@keyframes ta-c${i}{${i === 0 ? `0%,${b}%{opacity:1}${b + 2}%,100%{opacity:0}` : `${fadeIn},${b}%{opacity:1}${Math.min(b + 2, 100)}%,100%{opacity:0}`}}`;
    })
    .join('\n');
}

const CYCLE = [
  'ta-cap', 'ta-progress', 'ta-piston', 'ta-melt', 'ta-readout', 'ta-gauge', 'ta-neck', 'ta-stub', 'ta-cross', 'ta-snap', 'ta-curve',
  'ta-l1', 'ta-l2', 'ta-l3', 'ta-oven', 'ta-temp', 'ta-sample', 'ta-arm', 'ta-bar-l', 'ta-bar-r', 'ta-spark', 'ta-endline', 'ta-energy', 'ta-weighed',
];
const CSS = `
${[...CYCLE, 'ta-strand', 'ta-knife', 'ta-piece', 'ta-wave'].map((c) => `.ta .${c}`).join(',')}{transform-box:fill-box}
${CYCLE.map((c) => `.ta .${c}`).join(',')}{animation-duration:8s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.45,0,.25,1)}
.ta .ta-cap{opacity:0}
.ta .ta-progress{animation-name:ta-prog;animation-timing-function:linear}
@keyframes ta-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.ta .ta-heat{animation:ta-heat 2s ease-in-out infinite alternate}
@keyframes ta-heat{from{fill:#9A3412}to{fill:#F97316;filter:drop-shadow(0 0 4px #F97316)}}

/* MFI */
.ta .ta-piston{animation-name:ta-piston;animation-timing-function:linear}
@keyframes ta-piston{0%,18%{transform:translateY(0)}92%{transform:translateY(44px)}100%{transform:translateY(0)}}
.ta .ta-melt{transform-origin:bottom;animation-name:ta-melt;animation-timing-function:linear}
@keyframes ta-melt{0%,18%{transform:scaleY(1)}92%{transform:scaleY(.633)}100%{transform:scaleY(1)}}
.ta .ta-strand{transform-origin:top;animation:ta-strand 1.6s linear infinite}
@keyframes ta-strand{0%{transform:scaleY(0)}80%{transform:scaleY(1)}81%,100%{transform:scaleY(0)}}
.ta .ta-knife{animation:ta-knife 1.6s ease-in-out infinite}
@keyframes ta-knife{0%,70%{transform:translateX(-30px)}80%{transform:translateX(22px)}100%{transform:translateX(-30px)}}
.ta .ta-piece{opacity:0;animation:ta-piece 1.6s ease-in infinite}
.ta .ta-piece1{animation-delay:.8s;animation-duration:3.2s}
@keyframes ta-piece{0%,80%{opacity:0;transform:translate(0,0)}82%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(60px,24px) rotate(80deg)}}
.ta .ta-weighed{opacity:0;animation-name:ta-weighed}
.ta .ta-w1{animation-name:ta-weighed1}.ta .ta-w2{animation-name:ta-weighed2}.ta .ta-w3{animation-name:ta-weighed3}
@keyframes ta-weighed{0%,48%{opacity:0}52%,97%{opacity:1}100%{opacity:0}}
@keyframes ta-weighed1{0%,58%{opacity:0}62%,97%{opacity:1}100%{opacity:0}}
@keyframes ta-weighed2{0%,68%{opacity:0}72%,97%{opacity:1}100%{opacity:0}}
@keyframes ta-weighed3{0%,78%{opacity:0}82%,97%{opacity:1}100%{opacity:0}}
.ta .ta-readout{transform-origin:left;animation-name:ta-readout}
@keyframes ta-readout{0%,48%{transform:scaleX(.05)}90%,97%{transform:scaleX(1)}100%{transform:scaleX(.05)}}

/* Tensile */
.ta .ta-cross{animation-name:ta-cross}
@keyframes ta-cross{0%,12%{transform:translateY(0)}72%{transform:translateY(-40px)}74%,94%{transform:translateY(-52px)}100%{transform:translateY(0)}}
.ta .ta-gauge{transform-origin:bottom;animation-name:ta-gauge}
@keyframes ta-gauge{0%,12%{transform:scaleY(1)}72%{transform:scaleY(1.385);opacity:1}73%,96%{transform:scaleY(1.385);opacity:0}100%{transform:scaleY(1);opacity:1}}
.ta .ta-neck{transform-origin:center;opacity:0;animation-name:ta-neck}
@keyframes ta-neck{0%,32%{opacity:0;transform:translateY(0) scaleY(.4)}42%{opacity:1}72%{opacity:1;transform:translateY(-22px) scaleY(1.4)}73%,100%{opacity:0}}
.ta .ta-stub{opacity:0;animation-name:ta-stub}
@keyframes ta-stub{0%,72%{opacity:0}73%,96%{opacity:1}100%{opacity:0}}
.ta .ta-snap{opacity:0;animation-name:ta-snap}
@keyframes ta-snap{0%,72%{opacity:0}73%{opacity:1}80%,100%{opacity:0}}
.ta.t-tensile .ta-snap{transform:translateY(-14px)}
.ta .ta-curve{stroke-dasharray:100 100;animation-name:ta-curve;animation-timing-function:linear}
@keyframes ta-curve{0%,12%{stroke-dashoffset:100}73%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.ta.t-tensile .ta-curve{animation-name:ta-curve-t}
@keyframes ta-curve-t{0%,12%{stroke-dashoffset:100}72%{stroke-dashoffset:13}74%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.ta .ta-l1,.ta .ta-l2,.ta .ta-l3{opacity:0}
.ta.t-tensile .ta-l1{animation-name:ta-l1t}.ta.t-tensile .ta-l2{animation-name:ta-l2t}.ta.t-tensile .ta-l3{animation-name:ta-l3t}
@keyframes ta-l1t{0%,22%{opacity:0}26%,96%{opacity:1}100%{opacity:0}}
@keyframes ta-l2t{0%,32%{opacity:0}36%,96%{opacity:1}100%{opacity:0}}
@keyframes ta-l3t{0%,72%{opacity:0}76%,96%{opacity:1}100%{opacity:0}}

/* DSC */
.ta .ta-temp{transform-origin:left;animation-name:ta-temp;animation-timing-function:linear}
@keyframes ta-temp{0%,14%{transform:scaleX(.04)}92%{transform:scaleX(1)}96%{transform:scaleX(1)}100%{transform:scaleX(.04)}}
.ta .ta-oven{animation-name:ta-oven;animation-timing-function:linear}
@keyframes ta-oven{0%,14%{fill:#0E1C2E}92%{fill:#3A1A0C}100%{fill:#0E1C2E}}
.ta .ta-wave{opacity:0;animation:ta-wave 1.4s ease-out infinite}
.ta .ta-wave1{animation-delay:.45s}.ta .ta-wave2{animation-delay:.9s}
@keyframes ta-wave{0%{opacity:0;transform:translateY(8px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-16px)}}
.ta .ta-sample{animation-name:ta-sample}
@keyframes ta-sample{0%,62%{fill:#22D3EE;transform:scaleY(1)}76%,96%{fill:#FFB020;transform:scaleY(.7)}100%{fill:#22D3EE;transform:scaleY(1)}}
.ta.t-dsc .ta-curve{animation-name:ta-curve-d}
@keyframes ta-curve-d{0%,14%{stroke-dashoffset:100}92%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.ta.t-dsc .ta-l1{animation-name:ta-l1d}.ta.t-dsc .ta-l2{animation-name:ta-l2d}
@keyframes ta-l1d{0%,40%{opacity:0}44%,96%{opacity:1}100%{opacity:0}}
@keyframes ta-l2d{0%,66%{opacity:0}70%,96%{opacity:1}100%{opacity:0}}

/* Pendulum */
.ta .ta-arm{animation-name:ta-arm}
@keyframes ta-arm{0%,16%{transform:rotate(80deg);animation-timing-function:cubic-bezier(.5,0,1,1)}34%{transform:rotate(0deg);animation-timing-function:cubic-bezier(0,0,.4,1)}50%,80%{transform:rotate(-55deg)}96%,100%{transform:rotate(80deg)}}
.ta .ta-bar-l{animation-name:ta-bar-l}
@keyframes ta-bar-l{0%,34%{transform:translate(0,0) rotate(0);opacity:1}48%,94%{transform:translate(-40px,34px) rotate(-50deg);opacity:1}96%{opacity:0}100%{transform:translate(0,0);opacity:1}}
.ta .ta-bar-r{animation-name:ta-bar-r}
@keyframes ta-bar-r{0%,34%{transform:translate(0,0) rotate(0);opacity:1}48%,94%{transform:translate(56px,30px) rotate(60deg);opacity:1}96%{opacity:0}100%{transform:translate(0,0);opacity:1}}
.ta.t-izod .ta-bar-r{animation-name:ta-bar-i}
@keyframes ta-bar-i{0%,34%{transform:translate(0,0) rotate(0);opacity:1}48%,94%{transform:translate(70px,-30px) rotate(110deg);opacity:1}96%{opacity:0}100%{transform:translate(0,0);opacity:1}}
.ta .ta-spark{opacity:0;animation-name:ta-snap}
.ta.t-charpy .ta-spark,.ta.t-izod .ta-spark{animation-name:ta-spark}
@keyframes ta-spark{0%,33%{opacity:0}34%{opacity:1}42%,100%{opacity:0}}
.ta .ta-endline{opacity:0;animation-name:ta-endline}
@keyframes ta-endline{0%,52%{opacity:0}56%,94%{opacity:1}97%,100%{opacity:0}}
.ta .ta-energy{stroke-dasharray:100 100;animation-name:ta-energy}
@keyframes ta-energy{0%,48%{stroke-dashoffset:100}60%,94%{stroke-dashoffset:45}98%,100%{stroke-dashoffset:100}}

@media (prefers-reduced-motion: reduce){
.ta *{animation:none!important}
.ta .ta-cap{opacity:0}.ta .ta-cap3{opacity:1}
.ta .ta-curve{stroke-dashoffset:0}
.ta .ta-l1,.ta .ta-l2,.ta .ta-l3,.ta .ta-endline,.ta .ta-weighed,.ta .ta-stub{opacity:1}
.ta .ta-gauge,.ta .ta-neck{opacity:0}
.ta .ta-cross{transform:translateY(-52px)}
.ta .ta-arm{transform:rotate(-55deg)}
.ta .ta-energy{stroke-dashoffset:45}
}
`;

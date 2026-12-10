import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  'roof-membrane': [880, 196],
  'insulation-roof': [330, 108],
  perimeter: [232, 356],
  window: [300, 196],
  skylight: [560, 70],
  gutter: [180, 150],
  drain: [664, 372],
  'hot-water': [610, 200],
  underfloor: [430, 318],
  mains: [880, 384],
  cables: [500, 196],
  floor: [400, 238],
  dpm: [540, 334],
};

/**
 * Cut through a two-storey house with a flat-roofed garage: insulated pitched roof with a skylight, gutter
 * and downpipe, insulated walls and windows, an upper floor with vinyl, a ground floor with underfloor
 * heating over a damp-proof membrane, hot and cold pipes and cables in the walls, a drain to the sewer and
 * a buried water main. Water flows, heating pipes glow and rain falls into the gutter.
 */
export function HouseScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
  return (
    <SceneExplorer
      parts={parts}
      labels={labels}
      dots={DOTS}
      viewBox="0 0 1000 410"
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <pattern id="hs-ins" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill="#E8C547" fillOpacity="0.55" />
              <path d="M0 10L10 0" stroke="#A88A1E" strokeWidth="1" />
            </pattern>
            <pattern id="hs-xps" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#60A5FA" fillOpacity="0.6" />
              <circle cx="4" cy="4" r="1.2" fill="#1E3A8A" fillOpacity="0.6" />
            </pattern>
            <linearGradient id="hs-soil" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3B2F25" />
              <stop offset="1" stopColor="#1E1814" />
            </linearGradient>
            <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7DD3FC" stopOpacity="0.5" />
              <stop offset="1" stopColor="#7DD3FC" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* ground */}
          <rect x="0" y="330" width="1000" height="80" fill="url(#hs-soil)" />
          <path d="M0 330H1000" stroke="#4A7A3A" strokeWidth="3" />

          {/* foundation + perimeter insulation */}
          <rect x="196" y="330" width="560" height="22" fill="#4B5563" />
          <rect x="182" y="318" width="14" height="44" fill="url(#hs-xps)" />
          <rect x="756" y="318" width="14" height="44" fill="url(#hs-xps)" />

          {/* walls with insulation layer */}
          <rect x="196" y="150" width="560" height="180" fill="#151C26" stroke="#3A4859" />
          <rect x="196" y="150" width="12" height="180" fill="url(#hs-ins)" />
          <rect x="744" y="150" width="12" height="180" fill="url(#hs-ins)" />
          <rect x="208" y="150" width="8" height="180" fill="#4B5563" />
          <rect x="736" y="150" width="8" height="180" fill="#4B5563" />

          {/* pitched roof with insulation and skylight */}
          <path d="M172 154L476 40L780 154Z" fill="#5B3A2E" stroke="#3A2A22" />
          <path d="M214 150L476 56L738 150Z" fill="url(#hs-ins)" />
          <path d="M240 150L476 66L712 150Z" fill="#151C26" />
          <path d="M520 72L588 96L582 108L516 84Z" fill="url(#hs-sky)" stroke="#7DD3FC" strokeOpacity="0.7" />
          <path className="hs-ray" d="M550 92L520 150M566 98L548 150" stroke="#FDE68A" strokeOpacity="0.3" strokeWidth="6" />

          {/* gutter + downpipe + rain */}
          <path d="M160 152H200V160Q196 166 180 166Q164 166 160 160Z" fill="#9CA3AF" />
          <rect x="172" y="164" width="8" height="166" fill="#9CA3AF" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} className="hs-rain" style={{ animationDelay: `${k * 0.3}s` }} d={`M${150 + k * 14} 100l-3 10`} stroke="#7DD3FC" strokeOpacity="0.6" strokeWidth="1.5" />
          ))}

          {/* windows */}
          {[[250, 178], [610, 178], [250, 262]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width="70" height="46" rx="2" fill="#E8EEF5" />
              <rect x={x + 5} y={y + 5} width="27" height="36" fill="url(#hs-sky)" />
              <rect x={x + 38} y={y + 5} width="27" height="36" fill="url(#hs-sky)" />
            </g>
          ))}

          {/* upper floor slab with vinyl */}
          <rect x="216" y="236" width="520" height="8" fill="#4B5563" />
          <rect x="216" y="230" width="520" height="6" fill="#B08560" />
          {Array.from({ length: 13 }, (_, i) => 236 + i * 40).map((x) => (
            <path key={x} d={`M${x} 230V236`} stroke="#7A5A3A" />
          ))}

          {/* ground floor: underfloor heating over damp-proof membrane */}
          <rect x="216" y="326" width="520" height="2" fill="#93A3B5" />
          <path className="hs-heat" d="M360 320Q370 312 380 320T400 320T420 320T440 320T460 320T480 320T500 320T520 320T540 320T560 320" fill="none" stroke="#F97316" strokeWidth="3" />

          {/* hot and cold pipes, bathroom */}
          <rect x="640" y="198" width="44" height="28" rx="4" fill="#E8EEF5" />
          <path className="hs-flow-hot" d="M690 326V210H660" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="6 6" />
          <path className="hs-flow-cold" d="M700 326V214H670" fill="none" stroke="#3B82F6" strokeWidth="3" strokeDasharray="6 6" />

          {/* drain to sewer */}
          <path d="M664 226V376H990" fill="none" stroke="#F97316" strokeOpacity="0.9" strokeWidth="9" strokeLinejoin="round" />
          <path className="hs-drain" d="M664 230V376H990" fill="none" stroke="#FED7AA" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="3 10" />

          {/* water main */}
          <path d="M0 392H1000" stroke="#1D4ED8" strokeWidth="10" />
          <path className="hs-main" d="M0 392H1000" stroke="#93C5FD" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="8 14" />
          <path d="M700 392V326" stroke="#1D4ED8" strokeWidth="5" />

          {/* cables in the walls */}
          <path className="hs-cable" d="M480 326V160H560M480 244V200H520" fill="none" stroke="#FACC15" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="514" y="194" width="12" height="12" rx="2" fill="#E8EEF5" />

          {/* garage with flat roof membrane */}
          <rect x="770" y="214" width="200" height="116" fill="#151C26" stroke="#3A4859" />
          <rect x="770" y="206" width="208" height="8" fill="#9CA3AF" />
          <rect x="770" y="200" width="208" height="6" fill="#111827" />
          <rect x="800" y="250" width="140" height="80" fill="#22344B" stroke="#3A4859" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M800 ${266 + k * 16}H940`} stroke="#3A4859" />
          ))}
        </>
      }
    />
  );
}

const CSS = `
.sx .hs-flow-hot,.sx .hs-flow-cold{animation:hs-flow 1.2s linear infinite}
@keyframes hs-flow{to{stroke-dashoffset:-12}}
.sx .hs-drain{animation:hs-drain 1.4s linear infinite}
@keyframes hs-drain{to{stroke-dashoffset:-13}}
.sx .hs-main{animation:hs-main 2s linear infinite}
@keyframes hs-main{to{stroke-dashoffset:-22}}
.sx .hs-heat{animation:hs-heat 2.4s ease-in-out infinite}
@keyframes hs-heat{0%,100%{stroke:#B4461A}50%{stroke:#FB923C}}
.sx .hs-rain{animation:hs-rain .9s linear infinite}
@keyframes hs-rain{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(-8px,46px);opacity:0}}
.sx .hs-cable{animation:hs-cable 1s linear infinite}
@keyframes hs-cable{to{stroke-dashoffset:-8}}
.sx .hs-ray{animation:hs-ray 3s ease-in-out infinite}
@keyframes hs-ray{0%,100%{opacity:.5}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.sx [class^="hs-"]{animation:none}}
`;

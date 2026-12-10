import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  gear: [468, 296],
  bushing: [40, 262],
  'wear-strip': [300, 200],
  chain: [180, 250],
  'drag-chain': [300, 6],
  pump: [868, 342],
  tank: [736, 112],
  pipe: [946, 236],
  seal: [916, 150],
  guard: [108, 120],
  pallet: [604, 256],
};

/**
 * A robot cell behind polycarbonate guards (gantry carriage with a cable carrier that rolls along the beam), a
 * modular conveyor belt carrying crates between UHMWPE wear strips, a gear drive at its end, a pallet of crates,
 * and a chemical skid: tank, pump with a spinning impeller, pipes with a valve and a sealed flange.
 */
export function IndustrialScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
  return (
    <SceneExplorer
      parts={parts}
      labels={labels}
      dots={DOTS}
      viewBox="0 -22 1000 402"
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <linearGradient id="in-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#94A3B8" />
              <stop offset="1" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="in-tank" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#CBD5E1" />
              <stop offset="0.5" stopColor="#F1F5F9" />
              <stop offset="1" stopColor="#94A3B8" />
            </linearGradient>
            <pattern id="in-links" width="9" height="12" patternUnits="userSpaceOnUse">
              <rect width="9" height="12" fill="#1F2937" />
              <rect x="1" y="1.5" width="7" height="9" rx="1.5" fill="#F59E0B" />
            </pattern>
            <clipPath id="in-tankclip">
              <rect x="684" y="96" width="102" height="172" rx="6" />
            </clipPath>
          </defs>

          {/* floor and safety marking */}
          <rect x="0" y="344" width="1000" height="36" fill="#1C232D" />
          <path d="M0 350H1000" stroke="#FACC15" strokeWidth="4" strokeDasharray="18 12" strokeOpacity="0.6" />

          {/* gantry beam, carriage and cable carrier */}
          <rect x="88" y="40" width="262" height="12" rx="2" fill="url(#in-steel)" />
          <g className="in-move in-lower">
            <rect x="100" y="30" width="175" height="10" fill="url(#in-links)" />
          </g>
          <g className="in-move in-bend">
            <path d="M275 30A10 10 0 0 1 275 10" fill="none" stroke="#F59E0B" strokeWidth="10" />
          </g>
          <g className="in-move in-upper">
            <rect x="150" y="0" width="125" height="10" fill="url(#in-links)" />
          </g>
          <g className="in-move in-car">
            <rect x="136" y="38" width="30" height="20" rx="3" fill="#1E293B" stroke="#94A3B8" />
            <rect x="148" y="58" width="6" height="96" fill="#CBD5E1" />
            <g className="in-grip">
              <path d="M140 154H162M142 154V170M160 154V170" stroke="#22D3EE" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>

          {/* conveyor: legs, side frame, modular belt, wear strips, crates */}
          <path d="M70 250V344M280 250V344M470 250V344" stroke="#475569" strokeWidth="6" />
          <rect x="30" y="238" width="482" height="14" rx="3" fill="url(#in-steel)" />
          <rect x="38" y="224" width="466" height="12" fill="#F59E0B" />
          <path className="in-belt" d="M38 230H504" stroke="#1F2937" strokeWidth="12" strokeDasharray="2 7" />
          <circle cx="40" cy="236" r="12" fill="#334155" stroke="#94A3B8" />
          <circle cx="40" cy="236" r="5" fill="#0E131A" stroke="#22D3EE" strokeWidth="2.5" />
          <circle cx="502" cy="236" r="12" fill="#334155" stroke="#94A3B8" />
          <circle cx="502" cy="236" r="5" fill="#0E131A" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M40 206H504" stroke="#64748B" strokeWidth="4" />
          <path d="M40 212H504" stroke="#F8FAFC" strokeWidth="5" />
          {[80, 200, 320, 440].map((x) => (
            <path key={x} d={`M${x} 204V224`} stroke="#64748B" strokeWidth="3" />
          ))}
          {[0, 1, 2].map((k) => (
            <g key={k} className="in-crate" style={{ animationDelay: `${-k * 2.4}s` }}>
              <rect x="40" y="194" width="44" height="30" rx="3" fill="#2563EB" />
              <path d="M44 204H80M44 214H80" stroke="#1D4ED8" strokeWidth="3" />
            </g>
          ))}

          {/* gear drive at the end of the conveyor */}
          <rect x="482" y="252" width="84" height="64" rx="6" fill="#1E293B" stroke="#475569" />
          <g className="in-gear-a" style={{ transformOrigin: '508px 284px' }}>
            <circle cx="508" cy="284" r="20" fill="none" stroke="#E8EEF5" strokeWidth="7" strokeDasharray="4.5 3.4" />
            <circle cx="508" cy="284" r="15" fill="#E8EEF5" />
            <circle cx="508" cy="284" r="4" fill="#1E293B" />
            <path d="M508 272V296M496 284H520" stroke="#94A3B8" strokeWidth="2" />
          </g>
          <g className="in-gear-b" style={{ transformOrigin: '543px 272px' }}>
            <circle cx="543" cy="272" r="11" fill="none" stroke="#38BDF8" strokeWidth="6" strokeDasharray="3.6 3.2" />
            <circle cx="543" cy="272" r="8" fill="#38BDF8" />
            <circle cx="543" cy="272" r="2.5" fill="#1E293B" />
          </g>

          {/* pallet with stacked crates */}
          <rect x="548" y="326" width="116" height="8" rx="2" fill="#1F2937" />
          <rect x="548" y="336" width="116" height="8" rx="2" fill="#1F2937" />
          {[556, 598, 640].map((x) => (
            <rect key={x} x={x} y="332" width="16" height="6" fill="#111827" />
          ))}
          {[[552, 296], [608, 296], [580, 266]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width="52" height="30" rx="3" fill="#2563EB" />
              <path d={`M${x + 4} ${y + 10}H${x + 48}M${x + 4} ${y + 20}H${x + 48}`} stroke="#1D4ED8" strokeWidth="3" />
            </g>
          ))}

          {/* polycarbonate machine guard (in front of the robot cell) */}
          <path d="M86 18V344M352 18V344M86 18H352" stroke="#FACC15" strokeWidth="5" />
          <rect x="88" y="20" width="262" height="176" fill="#7DD3FC" fillOpacity="0.06" />
          <path d="M110 180L180 30M130 180L200 30" stroke="#E0F2FE" strokeOpacity="0.12" strokeWidth="6" />

          {/* chemical tank */}
          <path d="M690 270V344M780 270V344" stroke="#475569" strokeWidth="6" />
          <rect x="680" y="92" width="110" height="180" rx="10" fill="url(#in-tank)" />
          <g clipPath="url(#in-tankclip)">
            <rect className="in-level" x="684" y="150" width="102" height="120" fill="#A3E635" fillOpacity="0.35" />
          </g>
          <ellipse cx="735" cy="92" rx="55" ry="8" fill="#E2E8F0" stroke="#94A3B8" />
          <rect x="694" y="120" width="10" height="130" rx="3" fill="#0E131A" fillOpacity="0.25" />
          <path d="M716 180h38M716 196h30" stroke="#0E131A" strokeOpacity="0.25" strokeWidth="3" />

          {/* piping: tank to pump, pump up through valve and flange */}
          <path d="M735 272V306H842" fill="none" stroke="#64748B" strokeWidth="12" />
          <path className="in-flow" d="M735 272V306H842" fill="none" stroke="#A3E635" strokeWidth="3" strokeDasharray="4 8" />
          <path d="M868 280V120H1000" fill="none" stroke="#64748B" strokeWidth="12" />
          <path className="in-flow" d="M868 280V120H1000" fill="none" stroke="#A3E635" strokeWidth="3" strokeDasharray="4 8" />
          {/* valve */}
          <rect x="856" y="222" width="24" height="26" rx="3" fill="#475569" />
          <path d="M880 235H896" stroke="#94A3B8" strokeWidth="4" />
          <circle cx="906" cy="235" r="11" fill="none" stroke="#EF4444" strokeWidth="4" />
          {/* flange pair with seal */}
          <rect x="852" y="140" width="32" height="7" rx="2" fill="#94A3B8" />
          <rect x="852" y="150" width="32" height="7" rx="2" fill="#94A3B8" />
          <rect className="in-seal" x="856" y="147" width="24" height="3" fill="#F97316" />

          {/* pump with impeller */}
          <rect x="820" y="318" width="150" height="10" rx="2" fill="#334155" />
          <circle cx="868" cy="296" r="24" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="868" cy="296" r="17" fill="#0F172A" />
          <g className="in-imp" style={{ transformOrigin: '868px 296px' }}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M868 296q6 -8 3 -15" fill="none" stroke="#A3E635" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 868 296)`} />
            ))}
          </g>
          <rect x="894" y="282" width="70" height="30" rx="5" fill="#2563EB" />
          {[904, 916, 928, 940, 952].map((x) => (
            <path key={x} d={`M${x} 286V308`} stroke="#1D4ED8" strokeWidth="3" />
          ))}
        </>
      }
    />
  );
}

const CSS = `
.sx .in-move{animation-duration:6s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
.sx .in-car{animation-name:in-car}
@keyframes in-car{from{transform:translateX(0)}to{transform:translateX(120px)}}
.sx .in-bend{animation-name:in-bend}
@keyframes in-bend{from{transform:translateX(0)}to{transform:translateX(60px)}}
.sx .in-lower{transform-box:fill-box;transform-origin:0 50%;animation-name:in-lower}
@keyframes in-lower{from{transform:scaleX(1)}to{transform:scaleX(1.343)}}
.sx .in-upper{transform-box:fill-box;transform-origin:0 50%;animation-name:in-upper}
@keyframes in-upper{from{transform:translateX(0) scaleX(1)}to{transform:translateX(120px) scaleX(.52)}}
.sx .in-grip{animation:in-grip 3s ease-in-out infinite}
@keyframes in-grip{0%,30%{transform:translateY(0)}45%,60%{transform:translateY(14px)}75%,100%{transform:translateY(0)}}
.sx .in-belt{animation:in-belt .15s linear infinite}
@keyframes in-belt{to{stroke-dashoffset:-9}}
.sx .in-crate{animation:in-crate 7.2s linear infinite}
@keyframes in-crate{0%{opacity:0;transform:translateX(0)}6%{opacity:1}90%{opacity:1}100%{opacity:0;transform:translateX(410px)}}
.sx .in-gear-a{animation:in-spin 4s linear infinite}
.sx .in-gear-b{animation:in-spin 2.3s linear infinite reverse}
.sx .in-imp{animation:in-spin .8s linear infinite}
@keyframes in-spin{to{transform:rotate(360deg)}}
.sx .in-flow{animation:in-flow 1s linear infinite}
@keyframes in-flow{to{stroke-dashoffset:-12}}
.sx .in-level{animation:in-level 7s ease-in-out infinite alternate}
@keyframes in-level{from{transform:translateY(0)}to{transform:translateY(24px)}}
@media (prefers-reduced-motion: reduce){.sx [class*='in-']{animation:none!important}}
`;

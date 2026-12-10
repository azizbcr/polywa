import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  housing: [110, 300],
  keys: [250, 286],
  screen: [344, 64],
  board: [560, 262],
  flex: [520, 206],
  connector: [646, 286],
  fan: [690, 200],
  charger: [760, 300],
  cable: [700, 346],
  socket: [924, 238],
  breaker: [924, 70],
};

/**
 * A laptop with a cut-away lens over its board (connectors, flex cable, spinning fan), its charger on the
 * desk and the wall socket and breaker panel it is plugged into. The screen glows and current pulses
 * along the cable.
 */
export function ElectricalScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
  return (
    <SceneExplorer
      parts={parts}
      labels={labels}
      dots={DOTS}
      viewBox="0 0 1000 380"
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <linearGradient id="el2-screen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1D4ED8" />
              <stop offset="0.6" stopColor="#0E7490" />
              <stop offset="1" stopColor="#0E131A" />
            </linearGradient>
            <linearGradient id="el2-alu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#64748B" />
              <stop offset="1" stopColor="#334155" />
            </linearGradient>
            <clipPath id="el2-lens">
              <circle cx="600" cy="232" r="96" />
            </clipPath>
          </defs>

          {/* desk and wall */}
          <rect x="0" y="330" width="840" height="12" fill="#3A2A22" />
          <rect x="840" y="0" width="160" height="380" fill="#151C26" />
          <path d="M840 0V380" stroke="#263244" />

          {/* laptop screen */}
          <path d="M120 40H460L470 250H110Z" fill="#1F2937" stroke="#64748B" />
          <path className="el2-glow" d="M132 52H448L456 238H124Z" fill="url(#el2-screen)" />
          <path d="M150 90H330M150 110H290M150 130H350" stroke="#E0F2FE" strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" />
          <path d="M456 238L462 52" stroke="#E0F2FE" strokeOpacity="0.4" strokeWidth="2" />
          {/* laptop base with keyboard */}
          <path d="M110 250H470L520 322H60Z" fill="url(#el2-alu)" stroke="#94A3B8" />
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 12 }, (_, c) => {
              const y = 260 + r * 12;
              const left = 112 - r * 7 + c * (29 + r * 0.9);
              return <rect key={`${r}-${c}`} x={left} y={y} width="24" height="9" rx="2" fill="#0F172A" stroke="#475569" strokeWidth="0.6" />;
            }),
          )}
          <rect x="248" y="308" width="84" height="10" rx="2" fill="#475569" />

          {/* cut-away lens showing the board */}
          <path d="M520 290L560 266" stroke="#22D3EE" strokeDasharray="3 3" />
          <circle cx="600" cy="232" r="98" fill="#0A0F16" stroke="#22D3EE" strokeWidth="2" />
          <g clipPath="url(#el2-lens)">
            <rect x="500" y="132" width="200" height="200" fill="#14532D" />
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={`M500 ${150 + i * 18}H700`} stroke="#22C55E" strokeOpacity="0.35" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <path key={`v${i}`} d={`M${520 + i * 24} 132V332`} stroke="#22C55E" strokeOpacity="0.2" />
            ))}
            <rect x="540" y="236" width="46" height="46" rx="3" fill="#111827" stroke="#64748B" />
            <rect x="600" y="270" width="70" height="20" rx="2" fill="#E8EEF5" />
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x={604 + i * 8} y="274" width="4" height="12" fill="#B45309" />
            ))}
            <path d="M510 200Q540 190 560 210T610 196" fill="none" stroke="#F59E0B" strokeWidth="10" strokeOpacity="0.85" />
            <g className="el2-fan" style={{ transformOrigin: '650px 200px' }}>
              <circle cx="650" cy="200" r="30" fill="#1F2937" stroke="#94A3B8" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <path key={a} d="M650 200Q660 180 650 172" transform={`rotate(${a} 650 200)`} fill="none" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
              ))}
              <circle cx="650" cy="200" r="7" fill="#94A3B8" />
            </g>
          </g>

          {/* charger and cable */}
          <rect x="730" y="298" width="66" height="32" rx="6" fill="#E8EEF5" />
          <circle cx="784" cy="306" r="2.5" className="el2-led" fill="#22C55E" />
          <path d="M520 316Q560 350 640 340T730 316" fill="none" stroke="#E8EEF5" strokeWidth="4" />
          <path className="el2-current" d="M520 316Q560 350 640 340T730 316" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 14" />
          <path d="M796 312Q840 312 870 260H900" fill="none" stroke="#E8EEF5" strokeWidth="4" />
          <path className="el2-current" d="M900 260H870Q840 312 796 312" fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 14" />

          {/* socket */}
          <rect x="888" y="214" width="72" height="72" rx="10" fill="#E8EEF5" stroke="#94A3B8" />
          <circle cx="924" cy="250" r="22" fill="#CBD5E1" />
          <circle cx="914" cy="250" r="3.5" fill="#334155" />
          <circle cx="934" cy="250" r="3.5" fill="#334155" />

          {/* breaker panel */}
          <rect x="870" y="40" width="108" height="120" rx="6" fill="#CBD5E1" stroke="#94A3B8" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={882 + i * 23} y="78" width="18" height="52" rx="2" fill="#F8FAFC" stroke="#94A3B8" />
              <rect x={886 + i * 23} y={i === 2 ? 108 : 88} width="10" height="12" rx="1.5" fill={i === 2 ? '#EF4444' : '#334155'} />
            </g>
          ))}
        </>
      }
    />
  );
}

const CSS = `
.sx .el2-fan{animation:el2-spin .5s linear infinite}
@keyframes el2-spin{to{transform:rotate(360deg)}}
.sx .el2-current{animation:el2-current 1s linear infinite}
@keyframes el2-current{to{stroke-dashoffset:-18}}
.sx .el2-glow{animation:el2-glow 4s ease-in-out infinite}
@keyframes el2-glow{0%,100%{opacity:.85}50%{opacity:1}}
.sx .el2-led{animation:el2-led 1.6s ease-in-out infinite}
@keyframes el2-led{0%,100%{opacity:.4}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.sx [class^="el2-"]{animation:none}}
`;

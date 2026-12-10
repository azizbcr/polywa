import { SceneExplorer, type ScenePart, type SceneLabels } from './SceneExplorer';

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

const CSS = `
.cx .cx-beam{animation:cx-beam 3s ease-in-out infinite}
@keyframes cx-beam{0%,100%{opacity:.5}50%{opacity:.95}}
.sx.sx-xray .cx-shine{opacity:0}
@media (prefers-reduced-motion: reduce){.cx *{animation:none!important}}
`;

/** Side view of a car; interior and under-the-hood views turn the body into an x-ray. */
export function CarExplorer({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
  return (
    <div className="cx">
      <SceneExplorer
        parts={parts}
        labels={labels}
        dots={DOTS}
        viewBox="40 100 940 290"
        xrayAreas={['interior', 'under-hood']}
        art={
          <>
            <style>{CSS}</style>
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
            <path className="sx-body" d={BODY} fill="url(#cx-paint)" stroke="#6B8CB3" strokeWidth="1.5" />
            <path className="sx-body cx-shine" d="M120 244L215 234L330 160" fill="none" stroke="#9CC3EE" strokeOpacity="0.35" strokeWidth="2" />
            <path className="sx-body cx-shine" d="M565 150L665 222L840 242Q895 248 910 262" fill="none" stroke="#9CC3EE" strokeOpacity="0.3" strokeWidth="2" />
            {/* greenhouse */}
            <path className="sx-body" d="M300 214L342 160Q352 150 372 149L512 145Q535 145 548 156L618 214Z" fill="url(#cx-glass)" stroke="#6B8CB3" />
            <path d="M440 146V214" stroke="#22344B" strokeWidth="7" />
            {/* doors, handles */}
            <g className="sx-body" stroke="#0E131A" strokeOpacity="0.7" strokeWidth="1.6" fill="none">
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
            <path className="sx-body" d="M860 300H926L918 330H840Q848 312 860 300Z" fill="#1A2738" stroke="#6B8CB3" />
            <path className="sx-body" d="M88 300H150Q162 314 170 330H95Z" fill="#1A2738" stroke="#6B8CB3" />

            {/* x-ray contents: only clearly visible in the interior / under-hood views */}
            <g className="sx-ghost" clipPath="url(#cx-body)" fill="none" stroke="#7DD3FC" strokeWidth="1.5">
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
            <rect className="sx-scan" x="80" y="120" width="3" height="214" fill="#22D3EE" opacity="0" clipPath="url(#cx-body)" />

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

          </>
        }
      />
    </div>
  );
}

import type { MachinePart, MachineSpot } from '../processes/MachineExplorer';
import { MachineExplorer, type MachineExplorerLabels } from '../processes/MachineExplorer';

const SPOTS: Record<string, MachineSpot> = {
  'collection-sorting': { box: [8, 70, 196, 190], dot: [40, 58] },
  'size-reduction': { box: [210, 40, 120, 220], dot: [270, 30] },
  washing: { box: [336, 110, 190, 150], dot: [430, 98] },
  drying: { box: [532, 70, 110, 190], dot: [588, 58] },
  'extrusion-filtration': { box: [648, 120, 216, 100], dot: [700, 108] },
  pelletizing: { box: [868, 120, 126, 140], dot: [930, 108] },
};

const steel = { fill: 'url(#rl-steel)', stroke: '#6B7C92' } as const;
const ITEM_COLORS = ['#5B9BFF', '#E8EEF5', '#22D3EE', '#FF8A2A', '#34D399', '#E8EEF5'];

/**
 * Side view of a mechanical recycling line, left to right: a sorting belt with a near-infrared sensor and an
 * air jet that kicks out a wrong item, a shredder, a sink-float washing tank (light flakes float on, heavy
 * dirt sinks), a hot-air dryer, an extruder with a melt filter that catches specks, and a strand pelletiser.
 * CSS animation only; the drawing is schematic.
 */
export function RecyclingLine({ parts, labels, className = '' }: { parts: MachinePart[]; labels: MachineExplorerLabels; className?: string }) {
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 280"
      className={`rl ${className}`}
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <linearGradient id="rl-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#56677D" />
              <stop offset="0.5" stopColor="#3A4859" />
              <stop offset="1" stopColor="#263241" />
            </linearGradient>
            <linearGradient id="rl-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1E4E8C" stopOpacity="0.85" />
              <stop offset="1" stopColor="#0B2240" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="rl-hot" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FF6A1A" />
              <stop offset="1" stopColor="#FFB020" />
            </linearGradient>
            <clipPath id="rl-belt"><rect x="16" y="150" width="186" height="46" /></clipPath>
            <clipPath id="rl-screw"><rect x="668" y="166" width="150" height="12" /></clipPath>
          </defs>
          <path d="M0 268H1000" stroke="#FFFFFF" strokeOpacity="0.06" />

          {/* 1 Sorting belt, NIR sensor, air jet and reject bin. */}
          <rect x="14" y="196" width="190" height="10" rx="5" fill="#1B2430" stroke="#4B5B70" />
          {[24, 194].map((x) => <circle key={x} cx={x} cy="201" r="7" fill="#8FA3BA" />)}
          <g clipPath="url(#rl-belt)">
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} className="rl-item" style={{ animationDelay: `${-i * 0.7}s` }}>
                <path d="M0 194v-14q0-4 4-6h0v-4h4v4q4 2 4 6v14z" fill={ITEM_COLORS[i]} opacity="0.9" />
              </g>
            ))}
          </g>
          <rect x="84" y="86" width="56" height="26" rx="4" {...steel} />
          <text x="112" y="103" textAnchor="middle" fill="#E8EEF5" fontSize="11" fontWeight="700" fontFamily="var(--font-mono), monospace">NIR</text>
          <path className="rl-beam" d="M98 112L90 176H134L126 112Z" fill="#A78BFA" opacity="0.18" />
          <rect x="150" y="206" width="8" height="16" fill="#8FA3BA" />
          <path className="rl-puff" d="M158 214c10-4 14 2 22-2" stroke="#E8EEF5" strokeWidth="2" fill="none" strokeLinecap="round" />
          <g className="rl-reject"><path d="M150 174v-12q0-4 4-6v-4h4v4q4 2 4 6v12z" fill="#FF8A2A" /></g>
          <path d="M170 232h34l-4 30h-26z" {...steel} />

          {/* 2 Shredder: hopper, turning rotor, flakes falling out. */}
          <path d="M214 60h112l-22 50h-68z" {...steel} />
          <rect x="236" y="110" width="68" height="70" rx="6" {...steel} />
          <g className="rl-rotor">
            <circle cx="270" cy="145" r="22" fill="#1B2430" stroke="#8FA3BA" strokeWidth="2" />
            {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M270 145l0-22l6 6z" fill="#B8C4D3" transform={`rotate(${a} 270 145)`} />)}
          </g>
          <path d="M248 180h44l-8 20h-28z" fill="#263241" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} className="rl-fall" style={{ animationDelay: `${i * 0.25}s` }} x={256 + (i % 3) * 10} y="198" width="7" height="4" rx="1" fill={ITEM_COLORS[i]} />
          ))}
          <path d="M240 244h120" stroke="#4B5B70" strokeWidth="6" strokeLinecap="round" />

          {/* 3 Sink-float washing tank with a paddle. */}
          <rect x="344" y="130" width="176" height="120" rx="6" fill="url(#rl-water)" stroke="#6B7C92" />
          <path d="M344 144H520" stroke="#93C5FD" strokeOpacity="0.5" strokeDasharray="6 6" className="rl-wave" />
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} className="rl-float" style={{ animationDelay: `${-i * 0.6}s` }} x="352" y="138" width="8" height="4" rx="1" fill={ITEM_COLORS[i % 3]} />
          ))}
          {[0, 1, 2].map((i) => <circle key={i} className="rl-sink" style={{ animationDelay: `${i * 0.9}s` }} cx={380 + i * 44} cy="150" r="3" fill="#6B4F2A" />)}
          <path d="M350 246h164" stroke="#3A2A18" strokeWidth="6" strokeLinecap="round" />
          <g className="rl-paddle">
            {[0, 90].map((a) => <path key={a} d="M470 140h0M470 118v44M448 140h44" stroke="#B8C4D3" strokeWidth="3" transform={`rotate(${a} 470 140)`} />)}
          </g>

          {/* 4 Hot-air dryer. */}
          <rect x="544" y="84" width="86" height="160" rx="10" {...steel} />
          <rect x="556" y="100" width="62" height="128" rx="6" fill="#0E1C2E" />
          <g className="rl-spin">
            {[0, 45, 90, 135].map((a) => <path key={a} d="M587 120V208" stroke="#8FA3BA" strokeWidth="2" transform={`rotate(${a} 587 164)`} />)}
          </g>
          {[0, 1, 2].map((i) => <path key={i} className="rl-heat" style={{ animationDelay: `${i * 0.4}s` }} d={`M${570 + i * 17} 222c-4-6 4-10 0-16s4-10 0-16`} fill="none" stroke="#FF8A2A" strokeWidth="2" strokeLinecap="round" />)}

          {/* 5 Extruder with melt filter (screen changer) and a vent. */}
          <rect x="656" y="152" width="176" height="40" rx="6" {...steel} />
          <path d="M660 124h28l-6 28h-16z" {...steel} />
          {[690, 730, 770].map((x, i) => <rect key={x} className="rl-band" style={{ animationDelay: `${i * 0.3}s` }} x={x} y="148" width="16" height="48" rx="3" fill="#C2410C" />)}
          <rect x="668" y="166" width="150" height="12" fill="#1B2430" />
          <g clipPath="url(#rl-screw)">
            <g className="rl-flights" stroke="#8FA3BA" strokeWidth="3" strokeLinecap="round">
              {Array.from({ length: 13 }, (_, i) => 652 + i * 14).map((x) => <path key={x} d={`M${x} 166l8 12`} />)}
            </g>
          </g>
          <rect x="746" y="167" width="72" height="10" fill="url(#rl-hot)" opacity="0.85" />
          <rect x="832" y="144" width="22" height="56" rx="3" {...steel} />
          <g stroke="#B8C4D3" strokeWidth="1">
            {[150, 158, 166, 174, 182, 190].map((y) => <path key={y} d={`M836 ${y}h14`} />)}
            {[838, 843, 848].map((x) => <path key={x} d={`M${x} 148v48`} />)}
          </g>
          {[0, 1, 2].map((i) => <circle key={i} className="rl-catch" style={{ animationDelay: `${i * 0.8}s` }} cx="836" cy={160 + i * 10} r="2.5" fill="#1F2937" stroke="#FBBF24" strokeWidth="0.8" />)}

          {/* 6 Strands, water bath, cutter, pellets. */}
          <path d="M854 170H900" stroke="url(#rl-hot)" strokeWidth="4" />
          <rect x="872" y="176" width="60" height="18" rx="3" fill="url(#rl-water)" stroke="#6B7C92" />
          <path d="M880 172H940" stroke="#22D3EE" strokeWidth="4" />
          <rect x="936" y="148" width="40" height="44" rx="5" {...steel} />
          <g className="rl-cutter">
            <circle cx="956" cy="170" r="13" fill="#1B2430" stroke="#B8C4D3" strokeWidth="2" />
            {[0, 90, 180, 270].map((a) => <path key={a} d="M956 170v-13" stroke="#E8EEF5" strokeWidth="2.5" transform={`rotate(${a} 956 170)`} />)}
          </g>
          <path d="M934 214h44l-6 40h-32z" {...steel} />
          {[0, 1, 2, 3].map((i) => <ellipse key={i} className="rl-pellet" style={{ animationDelay: `${i * 0.35}s` }} cx={950 + (i % 2) * 10} cy="196" rx="4" ry="3" fill="#22D3EE" />)}
          {[944, 954, 964, 949, 959].map((x, i) => <ellipse key={i} cx={x} cy={i < 3 ? 248 : 242} rx="4.5" ry="3" fill="#22D3EE" opacity="0.85" />)}

          {/* Flow arrows between stations. */}
          {[[206, 230], [330, 344], [522, 546], [634, 660]].map(([a, b]) => (
            <path key={a} d={`M${a} 256H${b}`} stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 4" />
          ))}
        </>
      }
    />
  );
}

const CSS = `
.rl .rl-item,.rl .rl-reject,.rl .rl-rotor,.rl .rl-fall,.rl .rl-float,.rl .rl-sink,.rl .rl-paddle,.rl .rl-spin,.rl .rl-heat,.rl .rl-band,.rl .rl-flights,.rl .rl-catch,.rl .rl-cutter,.rl .rl-pellet,.rl .rl-puff,.rl .rl-beam{transform-box:view-box}
.rl .rl-item{animation:rl-item 4.2s linear infinite}
@keyframes rl-item{from{transform:translateX(0)}to{transform:translateX(200px)}}
.rl .rl-beam{animation:rl-beam 1.4s ease-in-out infinite alternate}
@keyframes rl-beam{from{opacity:.08}to{opacity:.28}}
.rl .rl-reject{opacity:0;animation:rl-reject 2.8s ease-in infinite}
@keyframes rl-reject{0%,50%{opacity:0;transform:translate(0,0)}55%{opacity:1;transform:translate(0,0)}80%{opacity:1;transform:translate(22px,52px) rotate(30deg)}90%,100%{opacity:0;transform:translate(26px,64px)}}
.rl .rl-puff{opacity:0;animation:rl-puff 2.8s ease-out infinite}
@keyframes rl-puff{0%,52%{opacity:0}56%{opacity:.9}70%,100%{opacity:0}}
.rl .rl-rotor{transform-origin:270px 145px;animation:rl-spin 1.6s linear infinite}
@keyframes rl-spin{to{transform:rotate(360deg)}}
.rl .rl-fall{animation:rl-fall 1.5s ease-in infinite}
@keyframes rl-fall{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}100%{opacity:0;transform:translate(14px,40px) rotate(90deg)}}
.rl .rl-float{animation:rl-float 3.6s linear infinite}
@keyframes rl-float{0%{opacity:0;transform:translate(0,0)}10%{opacity:1}90%{opacity:1}100%{opacity:0;transform:translate(158px,2px)}}
.rl .rl-sink{animation:rl-sink 2.7s ease-in infinite}
@keyframes rl-sink{0%{opacity:0;transform:translateY(0)}15%{opacity:1}100%{opacity:.9;transform:translateY(90px)}}
.rl .rl-wave{animation:rl-wave 2s linear infinite}
@keyframes rl-wave{to{stroke-dashoffset:-24}}
.rl .rl-paddle{transform-origin:470px 140px;animation:rl-spin 3s linear infinite}
.rl .rl-spin{transform-origin:587px 164px;animation:rl-spin 1.2s linear infinite}
.rl .rl-heat{opacity:0;animation:rl-heat 1.2s ease-out infinite}
@keyframes rl-heat{0%{opacity:0;transform:translateY(6px)}40%{opacity:.85}100%{opacity:0;transform:translateY(-18px)}}
.rl .rl-band{animation:rl-band 2s ease-in-out infinite alternate}
@keyframes rl-band{from{fill:#9A3412}to{fill:#F97316}}
.rl .rl-flights{animation:rl-flights .5s linear infinite}
@keyframes rl-flights{to{transform:translateX(14px)}}
.rl .rl-catch{opacity:0;animation:rl-catch 2.4s ease-out infinite}
@keyframes rl-catch{0%{opacity:0;transform:translateX(-30px)}40%,85%{opacity:1;transform:translateX(0)}100%{opacity:0}}
.rl .rl-cutter{transform-origin:956px 170px;animation:rl-spin .7s linear infinite}
.rl .rl-pellet{animation:rl-pellet 1.4s ease-in infinite}
@keyframes rl-pellet{0%{opacity:0;transform:translateY(0)}20%{opacity:1}100%{opacity:0;transform:translateY(44px)}}
@media (prefers-reduced-motion: reduce){.rl *{animation:none!important}.rl .rl-reject,.rl .rl-puff,.rl .rl-catch{opacity:1}}
`;

import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';

export type CompoundingLineLabels = { title: string; does: string; watch: string; hint: string };

const SPOTS: Record<string, MachineSpot> = {
  drive: { box: [14, 112, 70, 76], dot: [48, 98] },
  feeders: { box: [92, 20, 120, 102], dot: [222, 32] },
  barrel: { box: [84, 108, 552, 84], dot: [580, 96] },
  screws: { box: [96, 124, 528, 52], dot: [168, 208] },
  'side-feeder': { box: [300, 186, 76, 60], dot: [392, 230] },
  vent: { box: [454, 58, 56, 58], dot: [524, 70] },
  die: { box: [630, 118, 34, 64], dot: [648, 100] },
  bath: { box: [676, 128, 172, 70], dot: [760, 114] },
  pelletiser: { box: [858, 92, 92, 128], dot: [962, 84] },
};

const SCREW_YS = [138, 162];

/** Screw element layout along the shafts (viewBox x): conveying flights or kneading blocks. */
const SECTIONS: { x0: number; x1: number; type: 'convey' | 'knead' }[] = [
  { x0: 96, x1: 228, type: 'convey' },
  { x0: 228, x1: 284, type: 'knead' },
  { x0: 284, x1: 384, type: 'convey' },
  { x0: 384, x1: 436, type: 'knead' },
  { x0: 436, x1: 624, type: 'convey' },
];

/**
 * Top view of a co-rotating twin-screw compounding line: gravimetric feeders drop polymer pellets and a
 * powder into the throat, the screws convey and knead, a side feeder pushes glass fibre into the melt, a
 * vacuum vent pulls bubbles out, strands leave the die, cool in a water bath, pass an air knife and are cut
 * into pellets that drop into a bin. CSS animation only.
 */
export function CompoundingLine({ parts, labels }: { parts: MachinePart[]; labels: CompoundingLineLabels }) {
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 260"
      className="tc"
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <linearGradient id="tc-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5A6B81" />
              <stop offset="0.5" stopColor="#3A4859" />
              <stop offset="1" stopColor="#222D3B" />
            </linearGradient>
            <linearGradient id="tc-melt" x1="96" y1="0" x2="624" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3B4757" />
              <stop offset="0.22" stopColor="#4F4A4A" />
              <stop offset="0.32" stopColor="#D9612A" />
              <stop offset="1" stopColor="#FF9A3C" />
            </linearGradient>
            <linearGradient id="tc-strand" x1="664" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FF9A3C" />
              <stop offset="0.25" stopColor="#C8693E" />
              <stop offset="0.6" stopColor="#5B7FA6" />
              <stop offset="1" stopColor="#9CB6D3" />
            </linearGradient>
            <clipPath id="tc-bore">
              <rect x="96" y="124" width="528" height="52" />
            </clipPath>
          </defs>

          <path d="M10 244H990" stroke="#263244" />

          {/* drive: motor + gearbox */}
          <rect x="16" y="122" width="34" height="56" rx="5" fill="#2B3747" stroke="#6B7C92" />
          <rect x="50" y="116" width="34" height="68" rx="4" fill="url(#tc-steel)" stroke="#6B7C92" />
          <circle className="tc-spin" cx="33" cy="150" r="10" fill="none" stroke="#93A3B5" strokeWidth="2" strokeDasharray="5 4" style={{ transformOrigin: '33px 150px' }} />

          {/* feeders on load cells */}
          {[
            { x: 104, c: '#C9D3DF' },
            { x: 160, c: '#22D3EE' },
          ].map(({ x, c }, i) => (
            <g key={x}>
              <path d={`M${x} 26H${x + 46}L${x + 34} 70H${x + 12}Z`} fill="url(#tc-steel)" stroke="#6B7C92" />
              <rect x={x + 6} y="70" width="34" height="10" rx="2" fill="#2B3747" stroke="#6B7C92" />
              <path d={`M${x + 4} 84H${x + 42}`} stroke="#F0A030" strokeWidth="2" />
              <text x={x + 23} y="96" fontSize="8" textAnchor="middle" fill="#F0A030" fontFamily="var(--font-mono), monospace">kg</text>
              {[0, 1, 2].map((k) => (
                <circle key={k} className="tc-fall" style={{ animationDelay: `${k * 0.35 + i * 0.17}s` }} cx={x + 23 + (i === 0 ? 0 : -2)} cy="84" r={i === 0 ? 2.8 : 1.8} fill={c} />
              ))}
            </g>
          ))}
          <path d="M127 84L132 112M181 84L140 112" stroke="#3B4757" strokeWidth="1" strokeDasharray="2 3" />

          {/* barrel segments */}
          <rect x="84" y="108" width="552" height="84" rx="6" fill="url(#tc-steel)" stroke="#6B7C92" />
          {[150, 216, 282, 348, 414, 480, 546].map((x) => (
            <path key={x} d={`M${x} 108V192`} stroke="#222D3B" strokeWidth="2" />
          ))}
          <rect x="118" y="104" width="30" height="8" fill="#0A0F16" />
          {/* bore with melt and screws */}
          <rect x="96" y="124" width="528" height="52" fill="url(#tc-melt)" />
          <g clipPath="url(#tc-bore)">
            <g className="tc-fibres" stroke="#E8EEF5" strokeWidth="1.4" opacity="0.7">
              {Array.from({ length: 18 }, (_, i) => 340 + i * 16).map((x, i) => (
                <path key={x} d={`M${x} ${i % 2 ? 130 : 168}l7 ${i % 3 ? 2 : -2}`} />
              ))}
            </g>
            {SCREW_YS.map((y) => (
              <g key={y}>
                <rect x="96" y={y - 4} width="528" height="8" fill="url(#tc-steel)" />
                {SECTIONS.map((s) =>
                  s.type === 'convey' ? (
                    <g key={s.x0} clipPath="url(#tc-bore)">
                      <svg x={s.x0} y={y - 11} width={s.x1 - s.x0} height="22" overflow="hidden">
                        <g className="tc-flights">
                          {Array.from({ length: Math.ceil((s.x1 - s.x0) / 18) + 2 }, (_, i) => i * 18 - 18).map((x) => (
                            <path key={x} d={`M${x} 0L${x + 8} 22`} stroke="#9FB2C8" strokeWidth="3.5" strokeLinecap="round" />
                          ))}
                        </g>
                      </svg>
                    </g>
                  ) : (
                    <g key={s.x0} className="tc-knead">
                      {Array.from({ length: Math.floor((s.x1 - s.x0) / 9) }, (_, i) => s.x0 + i * 9).map((x, i) => (
                        <rect key={x} x={x} y={y - 10 + (i % 3) * 2} width="7" height={16 - (i % 3) * 2} rx="1.5" fill="#8DA0B6" stroke="#3A4859" />
                      ))}
                    </g>
                  ),
                )}
              </g>
            ))}
          </g>

          {/* side feeder (twin-screw stuffer from below) with glass fibre */}
          <rect x="314" y="192" width="48" height="44" rx="4" fill="url(#tc-steel)" stroke="#6B7C92" />
          <path d="M306 236H370" stroke="#6B7C92" strokeWidth="3" />
          {[0, 1, 2].map((k) => (
            <path key={k} className="tc-rise" style={{ animationDelay: `${k * 0.4}s` }} d="M332 214l8 -2" stroke="#E8EEF5" strokeWidth="1.6" />
          ))}

          {/* vacuum vent */}
          <rect x="466" y="88" width="32" height="20" fill="#0A0F16" stroke="#6B7C92" />
          <path d="M482 88V64H508" stroke="#6B7C92" strokeWidth="5" fill="none" />
          <circle cx="508" cy="64" r="6" fill="#2B3747" stroke="#7DD3FC" />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} className="tc-bubble" style={{ animationDelay: `${k * 0.45}s` }} cx={474 + (k % 2) * 14} cy="120" r="2.6" fill="none" stroke="#7DD3FC" strokeWidth="1.2" />
          ))}

          {/* die and strands */}
          <path d="M624 116L664 128V172L624 184Z" fill="url(#tc-steel)" stroke="#6B7C92" />
          {[138, 146, 154, 162].map((y, i) => (
            <path key={y} className="tc-strand" d={`M664 ${y}Q690 ${y + 20} 720 ${y + 24}H830Q850 ${y + 22} 868 ${y + 6 - i * 2}`} fill="none" stroke="url(#tc-strand)" strokeWidth="3" strokeLinecap="round" strokeDasharray="10 4" />
          ))}

          {/* water bath and air knife */}
          <rect x="690" y="150" width="150" height="40" rx="4" fill="#22D3EE" fillOpacity="0.12" stroke="#2F5D74" />
          <path className="tc-wave" d="M694 156Q712 152 730 156T766 156T802 156T836 156" fill="none" stroke="#7DD3FC" strokeOpacity="0.5" />
          <rect x="840" y="130" width="10" height="18" rx="2" fill="#2B3747" stroke="#6B7C92" />
          {[0, 1].map((k) => (
            <path key={k} className="tc-air" style={{ animationDelay: `${k * 0.3}s` }} d="M846 150v14" stroke="#C9D3DF" strokeWidth="1.2" strokeDasharray="2 3" />
          ))}

          {/* pelletiser with rotor, pellets into bin */}
          <rect x="862" y="102" width="78" height="86" rx="6" fill="url(#tc-steel)" stroke="#6B7C92" />
          <circle cx="874" cy="146" r="7" fill="#2B3747" stroke="#93A3B5" />
          <g className="tc-rotor" style={{ transformOrigin: '904px 146px' }}>
            <circle cx="904" cy="146" r="20" fill="#1C2532" stroke="#C9D3DF" strokeWidth="1.5" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d={`M904 146L${904 + 19 * Math.cos((a * Math.PI) / 180)} ${146 + 19 * Math.sin((a * Math.PI) / 180)}`} stroke="#C9D3DF" strokeWidth="2" />
            ))}
          </g>
          <path d="M880 188H930L920 206H890Z" fill="#2B3747" stroke="#6B7C92" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} className="tc-pellet" style={{ animationDelay: `${k * 0.3}s` }} x={898 + (k % 2) * 8} y="204" width="5" height="4" rx="1.5" fill="#9CB6D3" />
          ))}
          <path d="M872 216V240H944V216" fill="#151C26" stroke="#6B7C92" />
          {[[884, 234], [894, 232], [904, 235], [914, 233], [924, 234], [934, 232], [889, 228], [909, 229], [929, 228]].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="5" height="4" rx="1.5" fill="#9CB6D3" />
          ))}
        </>
      }
    />
  );
}

const CSS = `
.tc .tc-flights{animation:tc-flights .5s linear infinite}
@keyframes tc-flights{to{transform:translateX(18px)}}
.tc .tc-knead{animation:tc-knead .5s ease-in-out infinite alternate}
@keyframes tc-knead{to{opacity:.65}}
.tc .tc-fibres{animation:tc-fibres 1.6s linear infinite}
@keyframes tc-fibres{to{transform:translateX(16px)}}
.tc .tc-fall{animation:tc-fall 1.05s linear infinite}
@keyframes tc-fall{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(-14px,26px);opacity:0}}
.tc .tc-rise{animation:tc-rise 1.2s linear infinite}
@keyframes tc-rise{0%{transform:translateY(10px);opacity:0}30%{opacity:1}100%{transform:translateY(-40px);opacity:0}}
.tc .tc-bubble{animation:tc-bubble 1.8s ease-in infinite}
@keyframes tc-bubble{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(-44px);opacity:0}}
.tc .tc-strand{animation:tc-strand .6s linear infinite}
@keyframes tc-strand{to{stroke-dashoffset:-14}}
.tc .tc-wave{animation:tc-wave 1.4s ease-in-out infinite alternate}
@keyframes tc-wave{to{transform:translateY(2px)}}
.tc .tc-air{animation:tc-air .6s linear infinite}
@keyframes tc-air{to{stroke-dashoffset:-10}}
.tc .tc-rotor{animation:tc-spin .35s linear infinite}
.tc .tc-spin{animation:tc-spin 1s linear infinite}
@keyframes tc-spin{to{transform:rotate(360deg)}}
.tc .tc-pellet{animation:tc-pellet .9s ease-in infinite}
@keyframes tc-pellet{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(26px);opacity:0}}
@media (prefers-reduced-motion: reduce){.tc *{animation:none!important}}
`;

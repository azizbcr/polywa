/* Second set of lab-test drawings for TestAnimation: flexural, Shore hardness, density, TGA, ash content. */

const label = { fill: '#93A3B5', fontSize: 12, fontFamily: 'var(--font-sans, sans-serif)' } as const;
const tag = { fill: '#FBBF24', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display, sans-serif)' } as const;
const white = { fill: '#E8EEF5', fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-sans, sans-serif)' } as const;
const steel = { fill: 'url(#ta-steel)', stroke: '#6B7C92' } as const;

export function Chart2({ x, y, w, h, xLabel, yLabel }: { x: number; y: number; w: number; h: number; xLabel: string; yLabel: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#0A0F16" stroke="#263244" />
      {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${x + 24} ${y + 14 + (h - 44) * f}H${x + w - 12}`} stroke="#FFFFFF" strokeOpacity="0.05" />)}
      <path d={`M${x + 24} ${y + 12}V${y + h - 30}H${x + w - 12}`} fill="none" stroke="#4B5B70" strokeWidth="1.5" />
      <text x={x + w - 12} y={y + h - 12} textAnchor="end" {...label}>{xLabel}</text>
      <text x={x + 30} y={y + 24} {...label}>{yLabel}</text>
    </g>
  );
}

/* ── Flexural: three-point bend, force against deflection. ── */
export function Flexural({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="70" y="250" width="270" height="16" rx="3" {...steel} />
      {[110, 300].map((x) => <path key={x} d={`M${x - 14} 250l14-34l14 34z`} {...steel} />)}
      <g className="tb-bar0"><rect x="80" y="204" width="250" height="12" rx="2" fill="url(#ta-cold)" /></g>
      <g className="tb-bar1"><path d="M80 208Q205 224 330 208v12Q205 236 80 220z" fill="url(#ta-cold)" /></g>
      <g className="tb-bar2"><path d="M80 200Q205 244 330 200v12Q205 256 80 212z" fill="url(#ta-cold)" /></g>
      <g className="tb-nose">
        <rect x="190" y="40" width="30" height="120" fill="#8FA3BA" />
        <rect x="150" y="26" width="110" height="20" rx="4" {...steel} />
        <path d="M190 160h30l-15 40z" fill="#B8C4D3" />
      </g>
      <path className="tb-arrow" d="M205 18v-10M199 12l6 7 6-7" stroke="#FBBF24" strokeWidth="2" fill="none" />
      <Chart2 x={392} y={30} w={232} h={230} xLabel={L.deflection} yLabel={L.force} />
      <path className="tb-curve" d="M416 230L470 120Q500 84 540 76L596 72" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round" pathLength="100" />
      <g className="tb-l1"><path d="M436 196l-14-6" stroke="#FBBF24" /><text x="444" y="206" {...tag}>{L.modulus}</text></g>
      <g className="tb-l2"><circle cx="560" cy="74" r="4" fill="#FBBF24" /><text x="556" y="62" textAnchor="end" {...tag}>{L.strength}</text></g>
    </g>
  );
}

/* ── Shore hardness: durometer pressed on a block, the indenter sinks in, the dial reads. ── */
export function Shore({ L, sharp }: { L: Record<string, string>; sharp: boolean }) {
  return (
    <g>
      <rect x="60" y="250" width="300" height="16" rx="3" {...steel} />
      <rect x="110" y="200" width="200" height="50" rx="4" fill={sharp ? 'url(#ta-cold)' : '#34D399'} opacity="0.9" />
      <text x="210" y="232" textAnchor="middle" {...white} fill="#0A0F16">{L.sample}</text>
      <path className="tb-dent" d="M200 200q10 10 20 0z" fill="#0A0F16" opacity="0.6" />
      <g className="tb-duro">
        <rect x="150" y="70" width="120" height="96" rx="12" {...steel} />
        <rect x="160" y="166" width="100" height="10" rx="2" fill="#8FA3BA" />
        <path d={sharp ? 'M206 176h8l-4 18z' : 'M204 176h12l-3 14h-6z'} fill="#E8EEF5" className="tb-pin" />
        <circle cx="210" cy="110" r="30" fill="#0E151F" stroke="#4B5B70" strokeWidth="2" />
        {Array.from({ length: 11 }, (_, i) => -135 + i * 27).map((a) => <path key={a} d="M210 84v5" stroke="#4B5B70" strokeWidth="1.5" transform={`rotate(${a} 210 110)`} />)}
        <g className="tb-dial" style={{ transformOrigin: '210px 110px', transformBox: 'view-box' }}><path d="M210 112l-2-2 2-22 2 22z" fill="#FBBF24" /></g>
        <circle cx="210" cy="110" r="3" fill="#E8EEF5" />
        <text x="210" y="158" textAnchor="middle" {...label} fontSize="11">{L.dial}</text>
      </g>
      <path className="tb-arrow" d="M210 62v-14M204 56l6 7 6-7" stroke="#FBBF24" strokeWidth="2" fill="none" />
      <g transform="translate(420 70)">
        <rect width="200" height="150" rx="10" fill="#0A0F16" stroke="#263244" />
        <text x="16" y="28" {...white}>{L.scale}</text>
        <rect x="16" y="44" width="168" height="10" rx="5" fill="#1B2430" />
        <rect className="tb-meter" x="16" y="44" width="168" height="10" rx="5" fill="url(#ta-cold)" />
        <text x="16" y="74" {...label} fontSize="11">{L.soft}</text>
        <text x="184" y="74" textAnchor="end" {...label} fontSize="11">{L.hard}</text>
        <text x="16" y="104" {...tag}>{L.tip}</text>
        <text x="16" y="124" {...label} fontSize="11">{L.time}</text>
      </g>
    </g>
  );
}

/* ── Density: weigh in air, then immersed in a liquid of known density. ── */
export function Density({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="60" y="230" width="280" height="36" rx="6" {...steel} />
      <rect x="84" y="240" width="110" height="18" rx="3" fill="#0A0F16" />
      <rect className="tb-read1" x="88" y="245" width="70" height="8" rx="2" fill="#22D3EE" />
      <rect className="tb-read2" x="88" y="245" width="52" height="8" rx="2" fill="#FBBF24" />
      <path d="M200 230V86M150 86h100" stroke="#8FA3BA" strokeWidth="4" strokeLinecap="round" />
      {/* Upper pan: in air. */}
      <path d="M220 86v24M210 110h20" stroke="#B8C4D3" strokeWidth="2" />
      <g className="tb-air"><rect x="212" y="98" width="16" height="12" rx="2" fill="#5B9BFF" /></g>
      {/* Hanger into the beaker. */}
      <path d="M170 86v86" stroke="#B8C4D3" strokeWidth="1.5" />
      <g className="tb-wet"><rect x="162" y="172" width="16" height="12" rx="2" fill="#5B9BFF" /></g>
      <path d="M120 150v74h100v-74" fill="none" stroke="#C9D3DF" strokeWidth="2" />
      <rect x="122" y="160" width="96" height="62" fill="#1E4E8C" opacity="0.55" />
      <path d="M122 160h96" stroke="#93C5FD" strokeOpacity="0.7" />
      <g className="tb-buoy"><path d="M170 210v-16M164 200l6-7 6 7" stroke="#22D3EE" strokeWidth="2" fill="none" /></g>
      <text x="236" y="104" {...white}>{L.air}</text>
      <text x="230" y="196" {...white}>{L.liquid}</text>
      <g transform="translate(400 60)">
        <rect width="220" height="170" rx="10" fill="#0A0F16" stroke="#263244" />
        <text x="16" y="30" {...label}>{L.air}</text>
        <rect x="16" y="40" width="160" height="14" rx="3" fill="#22D3EE" className="tb-bar-a" />
        <text x="16" y="78" {...label}>{L.liquid}</text>
        <rect x="16" y="88" width="118" height="14" rx="3" fill="#FBBF24" className="tb-bar-b" />
        <path className="tb-diff" d="M134 95h42" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 3" />
        <text className="tb-diff" x="16" y="132" {...tag}>{L.buoyancy}</text>
        <text className="tb-diff" x="16" y="152" {...label} fontSize="11">{L.ratio}</text>
      </g>
    </g>
  );
}

/* ── TGA: a pan on a microbalance in a furnace; mass against temperature. ── */
export function Tga({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <g transform="translate(30 0)">
      <rect x="60" y="30" width="200" height="40" rx="6" {...steel} />
      <text x="160" y="55" textAnchor="middle" {...white}>{L.balance}</text>
      <path d="M160 70v86" stroke="#B8C4D3" strokeWidth="1.5" />
      <rect x="70" y="110" width="180" height="140" rx="14" {...steel} />
      <rect className="ta-oven" x="86" y="126" width="148" height="108" rx="10" fill="#0E1C2E" />
      <path d="M140 160h40l-4 10h-32z" fill="#B8C4D3" />
      <rect className="tb-mass" x="146" y="150" width="28" height="10" rx="2" fill="#5B9BFF" />
      <rect x="148" y="156" width="24" height="4" rx="1" fill="#93A3B5" />
      {[0, 1].map((i) => <path key={i} className={`ta-wave ta-wave${i}`} d={`M${120 + i * 80} 228c-5-7 5-12 0-19s5-12 0-19`} fill="none" stroke="#FF8A2A" strokeWidth="2" />)}
      <path className="tb-gas" d="M76 200h-30M50 194l-6 6 6 6" stroke="#93C5FD" strokeWidth="2" fill="none" />
      <rect x="70" y="262" width="180" height="8" rx="4" fill="#0A0F16" stroke="#263244" />
      <rect className="ta-temp" x="72" y="264" width="176" height="4" rx="2" fill="url(#ta-hot)" />
      </g>
      <text x="4" y="204" {...label} fontSize="10">{L.gas}</text>
      <Chart2 x={340} y={30} w={284} h={230} xLabel={L.temperature} yLabel={L.mass} />
      <path className="tb-curve" d="M368 60H470C500 60 504 190 540 190H608" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round" pathLength="100" />
      <g className="tb-l1"><path d="M508 120h22" stroke="#FBBF24" /><text x="534" y="124" {...tag}>{L.decomp}</text></g>
      <g className="tb-l2"><path d="M560 190v-18" stroke="#FBBF24" /><text x="566" y="168" {...tag}>{L.residue}</text></g>
    </g>
  );
}

/* ── Ash content: weigh, burn off the polymer in a muffle furnace, weigh the residue. ── */
export function Ash({ L }: { L: Record<string, string> }) {
  const crucible = (filled: 'sample' | 'ash') => (
    <g>
      <path d="M-22 -18h44l-6 30h-32z" fill="#E8EEF5" stroke="#C9D3DF" />
      {filled === 'sample' ? <path d="M-17 -10h34l-2 12h-30z" fill="#5B9BFF" /> : <path d="M-10 4h20l-1 6h-18z" fill="#93A3B5" />}
    </g>
  );
  return (
    <g>
      {/* Balance on the left. */}
      <rect x="30" y="222" width="150" height="40" rx="6" {...steel} />
      <rect x="44" y="232" width="80" height="18" rx="3" fill="#0A0F16" />
      <rect className="tb-read1" x="48" y="237" width="70" height="8" rx="2" fill="#22D3EE" />
      <rect className="tb-read2" x="48" y="237" width="16" height="8" rx="2" fill="#94A3B8" />
      <path d="M60 222h90" stroke="#B8C4D3" strokeWidth="4" />
      {/* Muffle furnace on the right. */}
      <rect x="250" y="80" width="180" height="170" rx="12" {...steel} />
      <rect className="tb-muffle" x="270" y="104" width="140" height="110" rx="8" fill="#2A1208" />
      <rect x="270" y="222" width="140" height="16" rx="3" fill="#1B2430" />
      <text x="340" y="72" textAnchor="middle" {...white}>{L.furnace}</text>
      {[0, 1, 2].map((i) => <path key={i} className={`tb-flame tb-flame${i}`} d={`M${318 + i * 22} 196q-8-14 0-26q8 12 0 26z`} fill="#FF8A2A" />)}
      {/* The crucible travels: balance → furnace → balance. */}
      <g className="tb-cru-a"><g transform="translate(105 202)">{crucible('sample')}</g></g>
      <g className="tb-cru-b"><g transform="translate(105 202)">{crucible('ash')}</g></g>
      <g transform="translate(470 60)">
        <rect width="150" height="160" rx="10" fill="#0A0F16" stroke="#263244" />
        <text x="14" y="28" {...label}>{L.before}</text>
        <rect x="14" y="38" width="120" height="14" rx="3" fill="#22D3EE" />
        <text x="14" y="78" {...label}>{L.after}</text>
        <rect className="tb-after" x="14" y="88" width="26" height="14" rx="3" fill="#94A3B8" />
        <text className="tb-after" x="14" y="130" {...tag}>{L.ashRatio}</text>
      </g>
    </g>
  );
}

const T = ['tb-bar0', 'tb-bar1', 'tb-bar2', 'tb-nose', 'tb-arrow', 'tb-curve', 'tb-l1', 'tb-l2', 'tb-dent', 'tb-duro', 'tb-dial', 'tb-meter', 'tb-read1', 'tb-read2', 'tb-air', 'tb-wet', 'tb-buoy', 'tb-bar-a', 'tb-bar-b', 'tb-diff', 'tb-mass', 'tb-gas', 'tb-muffle', 'tb-cru-a', 'tb-cru-b', 'tb-after', 'tb-flame'];
export const CSS2 = `
${T.filter((c) => c !== 'tb-dial').map((c) => `.ta .${c}`).join(',')}{transform-box:fill-box}
${T.map((c) => `.ta .${c}`).join(',')}{animation-duration:8s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.ta .tb-arrow{opacity:0;animation-name:tb-arrow}
@keyframes tb-arrow{0%,14%{opacity:0}18%,60%{opacity:1}66%,100%{opacity:0}}
.ta .tb-curve{stroke-dasharray:100 100;animation-name:tb-curve;animation-timing-function:linear}
@keyframes tb-curve{0%,15%{stroke-dashoffset:100}75%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.ta .tb-l1,.ta .tb-l2{opacity:0}
.ta .tb-l1{animation-name:tb-l1}.ta .tb-l2{animation-name:tb-l2}
@keyframes tb-l1{0%,34%{opacity:0}38%,96%{opacity:1}100%{opacity:0}}
@keyframes tb-l2{0%,66%{opacity:0}70%,96%{opacity:1}100%{opacity:0}}
/* flexural */
.ta .tb-nose{animation-name:tb-nose}
@keyframes tb-nose{0%,15%{transform:translateY(0)}75%{transform:translateY(22px)}92%{transform:translateY(22px)}100%{transform:translateY(0)}}
.ta .tb-bar0{animation-name:tb-bar0}.ta .tb-bar1{opacity:0;animation-name:tb-bar1}.ta .tb-bar2{opacity:0;animation-name:tb-bar2}
@keyframes tb-bar0{0%,30%{opacity:1}36%,96%{opacity:0}100%{opacity:1}}
@keyframes tb-bar1{0%,30%{opacity:0}36%,52%{opacity:1}58%,100%{opacity:0}}
@keyframes tb-bar2{0%,52%{opacity:0}58%,96%{opacity:1}100%{opacity:0}}
/* shore */
.ta .tb-duro{animation-name:tb-duro}
@keyframes tb-duro{0%,14%{transform:translateY(-30px)}34%,92%{transform:translateY(0)}100%{transform:translateY(-30px)}}
.ta .tb-dent{opacity:0;animation-name:tb-dent}
@keyframes tb-dent{0%,34%{opacity:0}40%,92%{opacity:.6}96%,100%{opacity:0}}
.ta .tb-dial{animation-name:tb-dial}
@keyframes tb-dial{0%,34%{transform:rotate(-135deg)}60%,92%{transform:rotate(var(--tb-dial,40deg))}100%{transform:rotate(-135deg)}}
.ta.t-shore-a .tb-dial{--tb-dial:-10deg}
.ta .tb-meter{transform-origin:left;animation-name:tb-meter}
@keyframes tb-meter{0%,34%{transform:scaleX(.02)}60%,92%{transform:scaleX(var(--tb-meter,.75))}100%{transform:scaleX(.02)}}
.ta.t-shore-a .tb-meter{--tb-meter:.45}
/* density */
.ta .tb-read1{transform-origin:left;animation-name:tb-read1}
@keyframes tb-read1{0%,12%{transform:scaleX(.05);opacity:1}32%,44%{transform:scaleX(1);opacity:1}48%,100%{opacity:0}}
.ta .tb-read2{opacity:0;transform-origin:left;animation-name:tb-read2}
@keyframes tb-read2{0%,46%{opacity:0;transform:scaleX(.05)}50%{opacity:1;transform:scaleX(.05)}66%,96%{opacity:1;transform:scaleX(1)}100%{opacity:0}}
.ta .tb-air{animation-name:tb-air}
@keyframes tb-air{0%,10%{opacity:0;transform:translateY(-16px)}18%,44%{opacity:1;transform:none}48%,100%{opacity:0}}
.ta .tb-wet{opacity:0;animation-name:tb-wet}
@keyframes tb-wet{0%,46%{opacity:0;transform:translateY(-40px)}56%,96%{opacity:1;transform:none}100%{opacity:0}}
.ta .tb-buoy{opacity:0;animation-name:tb-buoy}
@keyframes tb-buoy{0%,58%{opacity:0}64%,94%{opacity:1}98%,100%{opacity:0}}
.ta .tb-bar-a{transform-origin:left;animation-name:tb-bar-a}
@keyframes tb-bar-a{0%,14%{transform:scaleX(0)}32%,96%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.ta .tb-bar-b{transform-origin:left;animation-name:tb-bar-b}
@keyframes tb-bar-b{0%,50%{transform:scaleX(0)}66%,96%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.ta .tb-diff{opacity:0;animation-name:tb-diff}
@keyframes tb-diff{0%,70%{opacity:0}74%,96%{opacity:1}100%{opacity:0}}
/* tga */
.ta .tb-mass{transform-origin:bottom;animation-name:tb-mass}
@keyframes tb-mass{0%,44%{transform:scaleY(1)}62%,96%{transform:scaleY(.25)}100%{transform:scaleY(1)}}
.ta .tb-gas{animation:tb-gas 1.4s ease-in-out infinite}
@keyframes tb-gas{0%,100%{opacity:.4}50%{opacity:1}}
/* ash */
.ta .tb-muffle{animation-name:tb-muffle}
@keyframes tb-muffle{0%,30%{fill:#2A1208}40%,64%{fill:#9A3412}74%,100%{fill:#2A1208}}
.ta .tb-flame{opacity:0;transform-origin:bottom;animation-name:tb-flame}
@keyframes tb-flame{0%,36%{opacity:0;transform:scaleY(.3)}42%{opacity:1;transform:scaleY(1.1)}50%{opacity:.8;transform:scaleY(.8)}58%{opacity:1;transform:scaleY(1)}64%,100%{opacity:0;transform:scaleY(.3)}}
.ta .tb-cru-a{animation-name:tb-cru-a}
@keyframes tb-cru-a{0%,20%{opacity:1;transform:translate(0,0)}32%{opacity:1;transform:translate(235px,-12px)}50%{opacity:0;transform:translate(235px,-12px)}100%{opacity:0;transform:translate(0,0)}}
.ta .tb-cru-b{opacity:0;animation-name:tb-cru-b}
@keyframes tb-cru-b{0%,50%{opacity:0;transform:translate(235px,-12px)}52%,64%{opacity:1;transform:translate(235px,-12px)}76%,96%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(0,0)}}
.ta .tb-after{opacity:0;animation-name:tb-after}
@keyframes tb-after{0%,76%{opacity:0}80%,96%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){
.ta .tb-curve{stroke-dashoffset:0}
.ta .tb-l1,.ta .tb-l2,.ta .tb-bar2,.ta .tb-dent,.ta .tb-diff,.ta .tb-after,.ta .tb-cru-b,.ta .tb-wet,.ta .tb-read2{opacity:1}
.ta .tb-bar0,.ta .tb-bar1,.ta .tb-cru-a,.ta .tb-air,.ta .tb-read1{opacity:0}
}
`;

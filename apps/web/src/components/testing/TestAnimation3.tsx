/* Third set of lab-test drawings for TestAnimation: FTIR, rotational rheometry, colour measurement, SEM. Schematic, no values. */
import { Chart2 } from './TestAnimation2';

const label = { fill: '#93A3B5', fontSize: 12, fontFamily: 'var(--font-sans, sans-serif)' } as const;
const tag = { fill: '#FBBF24', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display, sans-serif)' } as const;
const white = { fill: '#E8EEF5', fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-sans, sans-serif)' } as const;
const steel = { fill: 'url(#ta-steel)', stroke: '#6B7C92' } as const;

/* ── FTIR (ATR): an infrared beam bounces inside a crystal under the sample; bonds absorb, dips appear. ── */
export function Ftir({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="40" y="226" width="290" height="40" rx="6" {...steel} />
      <path d="M120 226l20-30h90l20 30z" fill="#1E3A5F" stroke="#5B9BFF" strokeOpacity="0.6" />
      <text x="185" y="252" textAnchor="middle" {...label} fontSize="11">{L.crystal}</text>
      <g className="tc-press">
        <rect x="170" y="70" width="30" height="116" fill="#8FA3BA" />
        <rect x="150" y="56" width="70" height="16" rx="3" {...steel} />
      </g>
      <rect className="tc-sample" x="150" y="186" width="70" height="10" rx="2" fill="#34D399" />
      <text x="226" y="176" {...white}>{L.sample}</text>
      {/* IR beam: source → crystal (zig-zag) → detector. */}
      <path className="tc-beam" d="M60 214H124L146 196L168 214L190 196L212 214L234 196L250 214H312" fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinejoin="round" pathLength="100" />
      <rect x="40" y="204" width="22" height="20" rx="3" fill="#7F1D1D" stroke="#F87171" />
      <text x="40" y="198" {...label} fontSize="11">{L.source}</text>
      <rect x="306" y="204" width="22" height="20" rx="3" fill="#0E151F" stroke="#93A3B5" />
      <text x="330" y="198" textAnchor="end" {...label} fontSize="11">{L.detector}</text>
      <Chart2 x={392} y={30} w={232} h={230} xLabel={L.wavenumber} yLabel={L.transmittance} />
      <path className="tb-curve" d="M418 64H440L446 120L452 66H478L482 96L486 66H508L512 150L516 70L522 66H540L544 108L548 66H566L570 90L574 66H612" fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinejoin="round" pathLength="100" />
      <g className="tb-l1"><path d="M512 160v14" stroke="#FBBF24" /><text x="512" y="190" textAnchor="middle" {...tag}>{L.peaks}</text></g>
      <g className="tb-l2">
        <rect x="414" y="200" width="196" height="26" rx="13" fill="#FBBF24" />
        <text x="512" y="217" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{L.match}</text>
      </g>
    </g>
  );
}

/* ── Rotational rheometer: melt between plates, top plate turns faster and faster; viscosity falls. ── */
export function Rheo({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="60" y="246" width="260" height="20" rx="4" {...steel} />
      <rect x="80" y="110" width="220" height="136" rx="10" fill="#0E151F" stroke="#263244" />
      <rect className="ta-oven" x="88" y="118" width="204" height="120" rx="8" fill="#1A1410" />
      <text x="96" y="136" {...label} fontSize="11">{L.oven}</text>
      <rect x="182" y="30" width="16" height="140" fill="#8FA3BA" />
      <rect x="120" y="170" width="140" height="10" rx="2" fill="#B8C4D3" />
      <rect x="120" y="190" width="140" height="10" rx="2" fill="#B8C4D3" />
      <rect x="126" y="180" width="128" height="10" fill="url(#ta-hot)" />
      <text x="268" y="190" {...white}>{L.melt}</text>
      {/* Turning marks on the upper plate and the rotation arrow. */}
      <g clipPath="url(#tc-plate)">
        <g className="tc-spin" fill="#4B5B70">{Array.from({ length: 32 }, (_, i) => 100 + i * 24).map((x) => <rect key={x} x={x} y="171" width="8" height="8" rx="1" />)}</g>
      </g>
      <path d="M150 80a40 12 0 1 0 80 0" fill="none" stroke="#FBBF24" strokeWidth="2" />
      <path d="M226 74l4 6-7 2" fill="none" stroke="#FBBF24" strokeWidth="2" />
      <text x="240" y="70" {...tag}>{L.torque}</text>
      <Chart2 x={392} y={30} w={232} h={230} xLabel={L.rate} yLabel={L.viscosity} />
      <path className="tb-curve" d="M420 80H486C530 80 548 140 604 214" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinejoin="round" pathLength="100" />
      <g className="tb-l1"><text x="424" y="70" {...tag}>{L.plateau}</text></g>
      <g className="tb-l2"><path d="M552 174l26-8" stroke="#FBBF24" /><text x="548" y="184" textAnchor="end" {...tag}>{L.thinning}</text></g>
    </g>
  );
}

/* ── Colour: the spectrophotometer lights the plaque, reads each colour band, compares with the standard. ── */
const BANDS = ['#7C3AED', '#3B82F6', '#06B6D4', '#22C55E', '#EAB308', '#F97316', '#EF4444'];
export function Colour({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <rect x="60" y="236" width="260" height="30" rx="6" {...steel} />
      <rect className="tc-plaque" x="130" y="214" width="120" height="22" rx="3" fill="#2F7FD8" />
      <text x="190" y="229" textAnchor="middle" {...white} fill="#E8EEF5" fontSize="11">{L.sample}</text>
      <g className="tc-head">
        <path d="M120 60h140v100l-30 40h-80l-30-40z" {...steel} />
        <circle cx="190" cy="112" r="16" fill="#0E151F" stroke="#4B5B70" />
        <text x="190" y="84" textAnchor="middle" {...label} fontSize="11">{L.instrument}</text>
      </g>
      <path className="tc-flash" d="M170 200l20-12 20 12" fill="none" stroke="#FFF7D6" strokeWidth="2" />
      <path className="tc-flash" d="M162 212l-14 14M218 212l14 14" stroke="#FFF7D6" strokeWidth="1.5" />
      {/* Right panel: reflectance per colour band, then a* b* plane with standard and sample. */}
      <g transform="translate(392 30)">
        <rect width="232" height="230" rx="8" fill="#0A0F16" stroke="#263244" />
        <text x="14" y="22" {...label}>{L.spectrum}</text>
        {BANDS.map((c, i) => (
          <rect key={c} className={`tc-band tc-band${i}`} x={16 + i * 29} y="34" width="22" height="58" rx="3" fill={c} style={{ transform: `scaleY(${[0.2, 0.55, 0.75, 0.5, 0.35, 0.25, 0.2][i]})` }} />
        ))}
        <path d="M14 96H218" stroke="#263244" />
        <text x="14" y="120" {...label}>{L.plane}</text>
        <path d="M116 130V218M60 174H172" stroke="#4B5B70" />
        <circle cx="108" cy="166" r="6" fill="none" stroke="#E8EEF5" strokeWidth="2" />
        <text x="96" y="160" textAnchor="end" {...label} fontSize="11">{L.standard}</text>
        <g className="tb-l1"><circle cx="128" cy="184" r="6" fill="#22D3EE" /><text x="140" y="198" {...label} fontSize="11">{L.batch}</text></g>
        <g className="tb-l2"><path d="M112 170L124 180" stroke="#FBBF24" strokeWidth="2" /><text x="136" y="168" {...tag}>{L.deltaE}</text></g>
      </g>
    </g>
  );
}

/* ── SEM: a coated fracture face in vacuum; the beam scans line by line and the image builds up. ── */
export function Sem({ L }: { L: Record<string, string> }) {
  return (
    <g>
      <path d="M150 24h80v40l-14 70h-52l-14-70z" {...steel} />
      <text x="240" y="60" {...label} fontSize="11">{L.column}</text>
      <rect x="70" y="140" width="240" height="126" rx="10" fill="#0E151F" stroke="#263244" />
      <text x="82" y="160" {...label} fontSize="11">{L.vacuum}</text>
      <rect x="130" y="226" width="120" height="16" rx="3" fill="#8FA3BA" />
      <path d="M140 226l10-14 12 8 14-12 12 10 14-8 12 10 16-6v22H140z" fill="#3B6EA8" />
      <path className="tc-coat" d="M140 212l10-14 12 8 14-12 12 10 14-8 12 10 16-6" transform="translate(0 14)" fill="none" stroke="#FBBF24" strokeWidth="2" />
      <text x="258" y="222" {...tag} fontSize="11">{L.coating}</text>
      <g className="tc-scan"><rect x="186" y="134" width="8" height="78" fill="#60A5FA" opacity="0.25" /><rect x="189" y="134" width="2" height="78" fill="#93C5FD" /></g>
      <rect x="262" y="166" width="30" height="20" rx="3" fill="#0A0F16" stroke="#93A3B5" />
      <text x="277" y="200" textAnchor="middle" {...label} fontSize="11">{L.detector}</text>
      {/* Screen: the image appears top to bottom. */}
      <g transform="translate(392 30)">
        <rect width="232" height="230" rx="8" fill="#0A0F16" stroke="#263244" />
        <text x="14" y="22" {...label}>{L.screen}</text>
        <g clipPath="url(#tc-screen)">
          <g className="tc-image">
            <rect x="14" y="32" width="204" height="184" fill="#2A3442" />
            {[[40, 70, 30], [120, 60, -20], [170, 120, 40], [70, 160, -35], [150, 190, 10]].map(([x, y, a]) => (
              <g key={`${x}-${y}`} transform={`rotate(${a} ${x} ${y})`}>
                <rect x={x - 26} y={y - 6} width="52" height="12" rx="6" fill="#B8C4D3" />
                <rect x={x - 26} y={y - 6} width="52" height="4" rx="2" fill="#E8EEF5" />
              </g>
            ))}
            {[[96, 110, 7], [56, 118, 5], [190, 70, 6], [112, 196, 5]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#0E151F" />)}
          </g>
          <rect className="tc-line" x="14" y="32" width="204" height="2" fill="#60A5FA" />
        </g>
        <g className="tb-l2">
          <path d="M120 60l26-20" stroke="#FBBF24" strokeWidth="1.5" />
          <rect x="120" y="26" width="98" height="22" rx="11" fill="#FBBF24" />
          <text x="169" y="41" textAnchor="middle" fill="#0A0F16" fontSize="11" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{L.fibre}</text>
        </g>
      </g>
    </g>
  );
}

/** clipPaths used by the drawings above; render once inside <defs>. */
export function Defs3() {
  return (
    <>
      <clipPath id="tc-plate"><rect x="120" y="170" width="140" height="10" /></clipPath>
      <clipPath id="tc-screen"><rect x="14" y="32" width="204" height="184" /></clipPath>
    </>
  );
}

const T = ['tc-press', 'tc-beam', 'tc-head', 'tc-flash', 'tc-band', 'tc-coat', 'tc-scan', 'tc-image', 'tc-line'];
export const CSS3 = `
${T.map((c) => `.ta .${c}`).join(',')}{transform-box:fill-box;animation-duration:8s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
/* ftir */
.ta .tc-press{animation-name:tc-press}
@keyframes tc-press{0%,6%{transform:translateY(-24px)}16%,92%{transform:translateY(0)}100%{transform:translateY(-24px)}}
.ta .tc-beam{stroke-dasharray:100 100;animation-name:tc-beam;animation-timing-function:linear}
@keyframes tc-beam{0%,16%{stroke-dashoffset:100}36%,94%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.ta.t-ftir .tb-curve{animation-name:tc-curve}
@keyframes tc-curve{0%,36%{stroke-dashoffset:100}66%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.ta.t-ftir .tb-l1{animation-name:tc-l1}
@keyframes tc-l1{0%,50%{opacity:0}56%,96%{opacity:1}100%{opacity:0}}
/* rheology */
.ta .tc-spin{animation:tc-spin 8s cubic-bezier(.6,0,.9,.6) infinite}
@keyframes tc-spin{0%,14%{transform:translateX(0)}100%{transform:translateX(-480px)}}
.ta.t-rheology .tb-curve{animation-name:tc-curve}
.ta.t-rheology .tb-l1{animation-name:tc-l1b}
@keyframes tc-l1b{0%,40%{opacity:0}44%,96%{opacity:1}100%{opacity:0}}
/* colour */
.ta .tc-head{animation-name:tc-head}
@keyframes tc-head{0%,10%{transform:translateY(-20px)}20%,92%{transform:translateY(0)}100%{transform:translateY(-20px)}}
.ta .tc-flash{opacity:0;animation-name:tc-flash}
@keyframes tc-flash{0%,20%{opacity:0}22%,26%{opacity:1}30%,34%{opacity:.3}36%,40%{opacity:1}44%,100%{opacity:0}}
.ta .tc-band{transform-origin:bottom;animation-name:tc-band;animation-fill-mode:both}
@keyframes tc-band{0%,24%{transform:scaleY(.05)}}
${[0, 1, 2, 3, 4, 5, 6].map((i) => `.ta .tc-band${i}{animation-delay:${i * 0.08}s}`).join('')}
.ta.t-color-measurement .tb-l1{animation-name:tc-l1}
/* sem */
.ta .tc-coat{opacity:0;animation-name:tc-coat}
@keyframes tc-coat{0%,4%{opacity:0}12%,96%{opacity:1}100%{opacity:0}}
.ta .tc-scan{animation-name:tc-scan;animation-timing-function:linear}
@keyframes tc-scan{0%,16%{transform:translateX(-40px);opacity:0}18%{opacity:1}22%{transform:translateX(40px)}26%{transform:translateX(-40px)}30%{transform:translateX(40px)}34%{transform:translateX(-40px)}38%{transform:translateX(40px)}42%{transform:translateX(-40px)}46%{transform:translateX(40px)}50%{transform:translateX(-40px)}54%{transform:translateX(40px)}58%{transform:translateX(-40px)}62%{transform:translateX(40px);opacity:1}66%,100%{opacity:0}}
.ta .tc-image{transform-origin:top;animation-name:tc-image;animation-timing-function:linear}
@keyframes tc-image{0%,18%{transform:scaleY(0)}64%,96%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.ta .tc-line{animation-name:tc-line;animation-timing-function:linear}
@keyframes tc-line{0%,18%{transform:translateY(0);opacity:1}64%{transform:translateY(182px);opacity:1}66%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){
.ta .tc-flash,.ta .tc-line{opacity:0}
.ta .tc-coat{opacity:1}
.ta .tc-beam{stroke-dashoffset:0}
}
`;

import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  'iv-bag': [168, 66],
  tubing: [146, 196],
  syringe: [418, 262],
  connectors: [520, 250],
  catheter: [236, 300],
  gloves: [612, 262],
  labware: [470, 168],
  monitor: [880, 54],
  'implant-spine': [742, 238],
  'implant-joint': [900, 238],
};

/**
 * Hospital bedside: an IV stand with a dripping bag, tubing through an infusion pump to a catheter, a tray
 * with a syringe, connectors and gloves, a rack of sample tubes and a petri dish, a patient monitor with a
 * moving trace, and a display of a spinal cage and a hip joint liner.
 */
export function MedicalScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
  return (
    <SceneExplorer
      parts={parts}
      labels={labels}
      dots={DOTS}
      viewBox="0 0 1000 370"
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <linearGradient id="md-bag" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E0F2FE" stopOpacity="0.5" />
              <stop offset="1" stopColor="#7DD3FC" stopOpacity="0.35" />
            </linearGradient>
            <clipPath id="md-screen">
              <rect x="772" y="44" width="176" height="104" rx="6" />
            </clipPath>
          </defs>

          <rect x="0" y="340" width="1000" height="30" fill="#1A2330" />

          {/* IV stand, bag, drip chamber */}
          <path d="M120 20V330M90 336H150" stroke="#94A3B8" strokeWidth="4" />
          <path d="M120 24H186" stroke="#94A3B8" strokeWidth="3" />
          <path d="M150 30H186V120Q186 132 174 132H162Q150 132 150 120Z" fill="url(#md-bag)" stroke="#BAE6FD" />
          <rect x="156" y="70" width="24" height="20" rx="2" fill="#E8EEF5" fillOpacity="0.8" />
          <rect x="162" y="132" width="12" height="26" rx="3" fill="#E0F2FE" fillOpacity="0.5" stroke="#BAE6FD" />
          <circle className="md-drip" cx="168" cy="140" r="2.2" fill="#7DD3FC" />
          {/* tubing to pump and catheter */}
          <path d="M168 158Q170 200 200 214H226" fill="none" stroke="#E0F2FE" strokeOpacity="0.8" strokeWidth="3" />
          <rect x="226" y="190" width="90" height="62" rx="8" fill="#CBD5E1" stroke="#94A3B8" />
          <rect x="236" y="200" width="44" height="22" rx="3" fill="#0F172A" />
          <text x="258" y="215" fontSize="10" textAnchor="middle" fill="#22D3EE" fontFamily="var(--font-mono), monospace">ml/h</text>
          <circle className="md-led" cx="298" cy="210" r="4" fill="#22C55E" />
          <path d="M316 236Q330 280 290 300H262" fill="none" stroke="#E0F2FE" strokeOpacity="0.8" strokeWidth="3" />
          <path className="md-flow" d="M168 158Q170 200 200 214H226M316 236Q330 280 290 300H262" fill="none" stroke="#7DD3FC" strokeWidth="1.5" strokeDasharray="2 8" />
          <path d="M262 300H214" stroke="#F0ABFC" strokeWidth="3" strokeLinecap="round" />
          <rect x="250" y="294" width="12" height="12" rx="2" fill="#F472B6" />

          {/* tray */}
          <rect x="370" y="280" width="290" height="14" rx="5" fill="#94A3B8" />
          <path d="M376 294L384 330H646L654 294" fill="#64748B" />
          {/* syringe */}
          <rect x="384" y="258" width="74" height="16" rx="3" fill="#E0F2FE" fillOpacity="0.6" stroke="#BAE6FD" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${394 + i * 10} 258v5`} stroke="#334155" />
          ))}
          <rect x="458" y="262" width="22" height="8" fill="#CBD5E1" />
          <path d="M374 266H384M480 266H492" stroke="#94A3B8" strokeWidth="3" />
          <path d="M362 266H374" stroke="#E8EEF5" strokeWidth="1.2" />
          {/* connectors / valves */}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 30} 0)`}>
              <rect x="504" y="256" width="20" height="20" rx="4" fill="#E0F2FE" fillOpacity="0.55" stroke="#7DD3FC" />
              <rect x="510" y="248" width="8" height="10" rx="2" fill="#A78BFA" />
            </g>
          ))}
          {/* gloves */}
          <path d="M578 274Q576 248 590 246L592 236Q596 230 600 236L602 244L606 232Q610 226 614 232L614 244L620 236Q624 232 626 238L622 256Q632 250 634 256Q628 268 618 276Z" fill="#60A5FA" fillOpacity="0.85" />

          {/* sample tubes and petri dish on a shelf */}
          <rect x="400" y="180" width="170" height="8" rx="3" fill="#94A3B8" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={412 + i * 18} y="128" width="10" height="52" rx="5" fill="#E0F2FE" fillOpacity="0.45" stroke="#BAE6FD" />
              <rect x={412 + i * 18} y="122" width="10" height="8" rx="2" fill={['#EF4444', '#A78BFA', '#22C55E', '#F59E0B', '#3B82F6'][i]} />
              <rect x={413 + i * 18} y={150 + (i % 3) * 6} width="8" height={28 - (i % 3) * 6} rx="4" fill="#F87171" fillOpacity="0.5" />
            </g>
          ))}
          <ellipse cx="530" cy="172" rx="30" ry="8" fill="#E0F2FE" fillOpacity="0.35" stroke="#BAE6FD" />
          <circle cx="522" cy="171" r="3" fill="#FDE68A" />
          <circle cx="536" cy="173" r="2" fill="#FDE68A" />

          {/* monitor */}
          <rect x="764" y="36" width="192" height="120" rx="10" fill="#CBD5E1" stroke="#94A3B8" />
          <rect x="772" y="44" width="176" height="104" rx="6" fill="#0F172A" />
          <g clipPath="url(#md-screen)">
            <path className="md-ecg" d="M772 96H800L808 80L816 112L824 96H860L868 80L876 112L884 96H920L928 80L936 112L944 96H980L988 80L996 112L1004 96H1040L1048 80L1056 112L1064 96H1100" fill="none" stroke="#22C55E" strokeWidth="2" />
            <text x="934" y="68" fontSize="16" textAnchor="end" fill="#22C55E" fontFamily="var(--font-mono), monospace">72</text>
            <path d="M780 134H830" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M860 156V330M820 336H900" stroke="#94A3B8" strokeWidth="4" />

          {/* implants display */}
          <rect x="700" y="214" width="250" height="120" rx="12" fill="#111824" stroke="#263244" />
          <rect x="722" y="258" width="44" height="34" rx="6" fill="#D6C7A1" stroke="#A08A5A" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${728 + i * 13} 262V288`} stroke="#A08A5A" />
          ))}
          <circle cx="744" cy="275" r="5" fill="#0E131A" fillOpacity="0.5" />
          <path d="M862 300Q850 270 870 254Q890 244 906 258L900 268Q888 260 878 268Q868 280 876 300Z" fill="#94A3B8" />
          <path d="M878 268Q888 260 900 268Q904 280 896 290Q886 296 878 290Q872 280 878 268Z" fill="#F8FAFC" stroke="#CBD5E1" />
          <circle cx="890" cy="252" r="12" fill="#CBD5E1" stroke="#64748B" />
        </>
      }
    />
  );
}

const CSS = `
.sx .md-drip{animation:md-drip 1.2s ease-in infinite}
@keyframes md-drip{0%{transform:translateY(0);opacity:0}20%{opacity:1}90%{transform:translateY(14px);opacity:1}100%{transform:translateY(14px);opacity:0}}
.sx .md-flow{animation:md-flow 1.4s linear infinite}
@keyframes md-flow{to{stroke-dashoffset:-10}}
.sx .md-ecg{animation:md-ecg 2.4s linear infinite}
@keyframes md-ecg{to{transform:translateX(-120px)}}
.sx .md-led{animation:md-led 1.2s ease-in-out infinite}
@keyframes md-led{0%,100%{opacity:.35}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.sx [class^="md-"]{animation:none}}
`;

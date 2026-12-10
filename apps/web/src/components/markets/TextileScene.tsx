import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  shirt: [196, 120],
  leggings: [150, 262],
  jacket: [298, 96],
  sweater: [282, 290],
  curtain: [404, 112],
  upholstery: [530, 244],
  carpet: [612, 350],
  mask: [930, 66],
  airbag: [858, 168],
  seatbelt: [728, 196],
  rope: [940, 290],
  geotextile: [726, 312],
};

/**
 * A runner in a sports shirt and leggings, a rain jacket shedding drops while vapour escapes, a folded sweater;
 * a living room with swaying curtains, a sofa and a rug; and technical textiles: a car seat with its belt and an
 * airbag that inflates, a face mask, a rope coil and a geotextile roll.
 */
export function TextileScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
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
            <pattern id="tx-knit" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#B45309" />
              <path d="M0 0L4 6L8 0" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
            </pattern>
            <pattern id="tx-weave" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill="#334155" />
              <path d="M0 3H6M3 0V6" stroke="#64748B" strokeWidth="1" />
            </pattern>
          </defs>

          <rect x="0" y="0" width="1000" height="346" fill="#141B24" />
          <path d="M350 0V346M640 0V346" stroke="#263244" strokeWidth="2" />
          <rect x="0" y="346" width="1000" height="34" fill="#2A211C" />

          {/* runner: head, shirt, leggings, shoes */}
          <circle cx="118" cy="62" r="20" fill="#C9A27E" />
          <path d="M100 52Q118 34 136 52" fill="#1F2937" />
          <path d="M84 92Q118 80 152 92L160 176H76Z" fill="#22D3EE" />
          <path d="M84 92L60 146L72 152L92 112M152 92L176 146L164 152L144 112" fill="#22D3EE" />
          <path d="M98 120H138" stroke="#0E7490" strokeWidth="3" />
          <path d="M78 176H158L156 228L144 318H124L118 222L112 318H92L80 228Z" fill="#1E1B4B" />
          <path d="M84 196L94 318M152 196L140 318" stroke="#A78BFA" strokeWidth="3" />
          <path d="M84 318H124V332H80ZM118 318H158L162 332H118Z" fill="#F8FAFC" />

          {/* rain jacket on a hook, rain bouncing off, vapour going out */}
          <path d="M260 40V56" stroke="#94A3B8" strokeWidth="3" />
          <path d="M256 56Q260 50 264 56" fill="none" stroke="#94A3B8" strokeWidth="3" />
          <path d="M236 64Q260 56 284 64L308 76L318 176L294 180L290 120L288 196H232L230 120L226 180L202 176L212 76Z" fill="#F97316" />
          <path d="M260 66V196" stroke="#C2410C" strokeWidth="2" />
          <path d="M244 70Q260 84 276 70" fill="none" stroke="#C2410C" strokeWidth="3" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} className="tx-drop" style={{ animationDelay: `${k * 0.35}s` }} d={`M${222 + k * 22} ${14 + (k % 2) * 8}v10`} stroke="#7DD3FC" strokeWidth="2.5" strokeLinecap="round" />
          ))}
          {[0, 1].map((k) => (
            <path key={k} className="tx-vapour" style={{ animationDelay: `${k * 1.1}s` }} d={`M${236 + k * 40} 150q-6 -8 0 -16q6 -8 0 -16`} fill="none" stroke="#E8EEF5" strokeOpacity="0.55" strokeWidth="2" />
          ))}

          {/* folded sweater on a stool */}
          <rect x="226" y="314" width="112" height="8" rx="2" fill="#78553A" />
          <path d="M236 322V346M328 322V346" stroke="#5B4030" strokeWidth="5" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={234 - i * 2} y={296 - i * 18} width={96 + i * 4} height="18" rx="5" fill="url(#tx-knit)" stroke="#78350F" opacity={1 - i * 0.12} />
          ))}

          {/* living room: window with curtains */}
          <rect x="414" y="40" width="176" height="130" fill="#0B1A2B" stroke="#334155" strokeWidth="3" />
          <path d="M502 40V170M414 105H590" stroke="#334155" strokeWidth="3" />
          <path d="M400 30H604" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <g className="tx-curtain-l" style={{ transformOrigin: '404px 30px' }}>
            <path d="M398 32H446Q440 110 452 196H398Z" fill="#14B8A6" fillOpacity="0.85" />
            <path d="M410 34V196M424 34V196M436 34V196" stroke="#0F766E" strokeWidth="2" />
          </g>
          <g className="tx-curtain-r" style={{ transformOrigin: '600px 30px' }}>
            <path d="M606 32H558Q564 110 552 196H606Z" fill="#14B8A6" fillOpacity="0.85" />
            <path d="M594 34V196M580 34V196M568 34V196" stroke="#0F766E" strokeWidth="2" />
          </g>

          {/* sofa with woven upholstery */}
          <rect x="414" y="222" width="190" height="60" rx="16" fill="url(#tx-weave)" />
          <rect x="402" y="250" width="24" height="70" rx="10" fill="#475569" />
          <rect x="592" y="250" width="24" height="70" rx="10" fill="#475569" />
          <rect x="424" y="274" width="84" height="34" rx="10" fill="url(#tx-weave)" stroke="#475569" />
          <rect x="510" y="274" width="84" height="34" rx="10" fill="url(#tx-weave)" stroke="#475569" />
          <rect x="420" y="306" width="180" height="18" rx="6" fill="#475569" />

          {/* rug */}
          <path d="M378 326H630L618 352H390Z" fill="#B91C1C" fillOpacity="0.55" stroke="#FCA5A5" strokeOpacity="0.5" />
          <path d="M400 334H608M404 344H604" stroke="#FECACA" strokeOpacity="0.4" strokeDasharray="5 4" />

          {/* car seat with seat belt, steering wheel with airbag */}
          <path d="M672 84Q700 74 726 86L734 230H676Z" fill="#1F2937" stroke="#475569" />
          <rect x="680" y="60" width="44" height="26" rx="10" fill="#1F2937" stroke="#475569" />
          <path d="M668 230H770Q780 230 778 244L772 270H676Z" fill="#1F2937" stroke="#475569" />
          <path d="M700 270V300M752 270V300" stroke="#475569" strokeWidth="6" />
          <path d="M728 96L690 250" stroke="#9CA3AF" strokeWidth="9" strokeLinecap="round" />
          <path d="M672 236H770" stroke="#9CA3AF" strokeWidth="8" strokeLinecap="round" />
          <rect x="682" y="230" width="18" height="12" rx="2" fill="#E5E7EB" />
          <path d="M830 220L800 270" stroke="#64748B" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="834" cy="200" rx="14" ry="34" fill="none" stroke="#475569" strokeWidth="7" transform="rotate(-20 834 200)" />
          <ellipse className="tx-airbag" cx="822" cy="196" rx="38" ry="44" fill="#F8FAFC" fillOpacity="0.9" stroke="#CBD5E1" />

          {/* face mask on a hook */}
          <path d="M930 22V36" stroke="#94A3B8" strokeWidth="3" />
          <path d="M898 56Q930 32 962 56" fill="none" stroke="#E8EEF5" strokeWidth="2" />
          <path d="M900 56H960Q964 86 930 104Q896 86 900 56Z" fill="#BAE6FD" />
          <path d="M904 66H956M904 78H956M908 90H952" stroke="#7DD3FC" strokeWidth="2" />

          {/* rope coil */}
          {[34, 26, 18, 10].map((r, i) => (
            <ellipse key={r} cx="930" cy="318" rx={r + 14} ry={r * 0.45 + 6} fill="none" stroke={i % 2 ? '#FBBF24' : '#F59E0B'} strokeWidth="7" />
          ))}
          <path d="M974 318Q992 300 984 270" fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />

          {/* geotextile roll with an unrolled length */}
          <path d="M700 330H860L850 344H690Z" fill="#E5E7EB" fillOpacity="0.85" />
          <path d="M716 334H842M712 340H846" stroke="#94A3B8" strokeDasharray="2 3" />
          <rect x="664" y="304" width="44" height="40" rx="6" fill="#E5E7EB" />
          <ellipse cx="664" cy="324" rx="9" ry="20" fill="#CBD5E1" />
          <ellipse cx="664" cy="324" rx="3" ry="7" fill="#475569" />
        </>
      }
    />
  );
}

const CSS = `
.sx .tx-drop{animation:tx-drop 1.4s linear infinite}
@keyframes tx-drop{0%{opacity:0;transform:translateY(0)}20%{opacity:1}55%{opacity:1;transform:translateY(40px)}70%{opacity:0;transform:translate(-10px,30px)}100%{opacity:0;transform:translate(-10px,30px)}}
.sx .tx-vapour{animation:tx-vapour 2.2s ease-out infinite}
@keyframes tx-vapour{0%{opacity:0;transform:translateY(8px)}30%{opacity:.9}100%{opacity:0;transform:translateY(-26px)}}
.sx .tx-curtain-l{animation:tx-sway 5s ease-in-out infinite alternate}
.sx .tx-curtain-r{animation:tx-sway 5s ease-in-out infinite alternate-reverse}
@keyframes tx-sway{from{transform:skewX(-2deg)}to{transform:skewX(2deg)}}
.sx .tx-airbag{transform-box:fill-box;transform-origin:70% 60%;animation:tx-airbag 5s ease-out infinite}
@keyframes tx-airbag{0%,40%{transform:scale(0);opacity:0}44%{opacity:1;transform:scale(1.08)}48%,80%{transform:scale(1);opacity:1}92%,100%{transform:scale(.2);opacity:0}}
@media (prefers-reduced-motion: reduce){.sx .tx-drop,.sx .tx-vapour,.sx [class*='tx-curtain'],.sx .tx-airbag{animation:none}}
`;

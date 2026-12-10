import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  kettle: [92, 140],
  blender: [178, 104],
  box: [268, 166],
  washer: [266, 252],
  vacuum: [660, 296],
  chair: [404, 188],
  sofa: [596, 196],
  carpet: [520, 352],
  helmet: [792, 84],
  toy: [918, 104],
  shoe: [846, 296],
  toothbrush: [936, 196],
};

/**
 * A kitchen counter (steaming kettle, blender with spinning blades, storage boxes, a washing machine whose drum
 * turns), a living room (moulded chair, sofa, carpet, canister vacuum) and a hall shelf (bike helmet, toy bricks,
 * toothbrush cup, running shoes).
 */
export function ConsumerScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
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
            <linearGradient id="cs-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#17202C" />
              <stop offset="1" stopColor="#111821" />
            </linearGradient>
            <linearGradient id="cs-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#CBD5E1" />
              <stop offset="1" stopColor="#64748B" />
            </linearGradient>
          </defs>

          {/* rooms */}
          <rect x="0" y="0" width="1000" height="344" fill="url(#cs-wall)" />
          <path d="M340 0V344M720 0V344" stroke="#263244" strokeWidth="2" />
          <rect x="0" y="344" width="1000" height="36" fill="#2A211C" />
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <rect key={`${r}-${c}`} x={14 + c * 31} y={40 + r * 26} width="29" height="24" fill="#1C2733" stroke="#22303F" strokeWidth="0.8" />
            )),
          )}

          {/* kitchen counter and cabinets */}
          <rect x="10" y="226" width="320" height="10" rx="2" fill="#475569" />
          <rect x="16" y="236" width="180" height="108" fill="#1E293B" stroke="#334155" />
          <path d="M106 236V344" stroke="#334155" />
          <circle cx="96" cy="290" r="2.5" fill="#94A3B8" />
          <circle cx="116" cy="290" r="2.5" fill="#94A3B8" />

          {/* kettle */}
          <path d="M66 224L72 168Q92 160 112 168L118 224Z" fill="#E8EEF5" stroke="#94A3B8" />
          <path d="M118 178Q136 184 130 210L118 214" fill="none" stroke="#E8EEF5" strokeWidth="7" strokeLinecap="round" />
          <path d="M70 182L56 172" stroke="#E8EEF5" strokeWidth="7" strokeLinecap="round" />
          <rect x="74" y="186" width="6" height="28" rx="2" fill="#7DD3FC" fillOpacity="0.6" />
          <rect x="62" y="222" width="60" height="6" rx="2" fill="#334155" />
          <circle cx="104" cy="216" r="2.5" fill="#22D3EE" className="cs-led" />
          {[0, 1, 2].map((k) => (
            <path key={k} className="cs-steam" style={{ animationDelay: `${k * 0.6}s` }} d={`M${54 + k * 5} 164q-6 -10 0 -20q6 -10 0 -20`} fill="none" stroke="#E8EEF5" strokeOpacity="0.5" strokeWidth="2" />
          ))}

          {/* blender */}
          <path d="M154 120H204L198 196H160Z" fill="#7DD3FC" fillOpacity="0.15" stroke="#BAE6FD" strokeWidth="1.5" />
          <rect x="152" y="112" width="54" height="9" rx="3" fill="#0F172A" />
          <path d="M160 168Q180 150 198 168V196H160Z" fill="#F472B6" fillOpacity="0.55" />
          <g className="cs-blade" style={{ transformOrigin: '179px 192px' }}>
            <path d="M166 192H192M179 186V198" stroke="#E8EEF5" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <rect x="154" y="198" width="50" height="28" rx="5" fill="#1E293B" stroke="#64748B" />
          <circle cx="179" cy="212" r="5" fill="#0E131A" stroke="#22D3EE" />

          {/* storage boxes */}
          {[0, 1].map((i) => (
            <g key={i}>
              <rect x={232} y={202 - i * 26} width="72" height="22" rx="4" fill="#E8EEF5" fillOpacity="0.18" stroke="#CBD5E1" />
              <rect x={230} y={198 - i * 26} width="76" height="6" rx="3" fill={i ? '#22D3EE' : '#34D399'} />
            </g>
          ))}
          <rect x="242" y="212" width="20" height="10" rx="2" fill="#F59E0B" fillOpacity="0.7" />
          <rect x="268" y="210" width="26" height="12" rx="2" fill="#84CC16" fillOpacity="0.6" />

          {/* washing machine */}
          <rect x="204" y="236" width="122" height="108" rx="4" fill="#E2E8F0" stroke="#94A3B8" />
          <rect x="212" y="242" width="54" height="10" rx="2" fill="#CBD5E1" />
          <circle cx="306" cy="247" r="4" fill="#64748B" />
          <circle cx="265" cy="296" r="36" fill="#94A3B8" />
          <circle cx="265" cy="296" r="29" fill="#0F172A" />
          <g className="cs-drum" style={{ transformOrigin: '265px 296px' }}>
            <circle cx="265" cy="296" r="22" fill="none" stroke="#475569" strokeDasharray="4 4" />
            <path d="M252 290Q265 276 278 290Q270 306 258 304Z" fill="#60A5FA" fillOpacity="0.7" />
            <path d="M262 308Q276 302 280 312" fill="none" stroke="#F472B6" strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle cx="265" cy="296" r="29" fill="#7DD3FC" fillOpacity="0.08" />

          {/* living room: window and lamp */}
          <rect x="400" y="40" width="140" height="110" rx="4" fill="#0B1A2B" stroke="#334155" strokeWidth="3" />
          <path d="M470 40V150M400 95H540" stroke="#334155" strokeWidth="3" />
          <circle cx="510" cy="68" r="10" fill="#FDE68A" fillOpacity="0.8" />

          {/* carpet */}
          <path d="M372 322H704L690 350H386Z" fill="#7C3AED" fillOpacity="0.35" stroke="#A78BFA" strokeOpacity="0.5" />
          <path d="M392 330H684M398 340H678" stroke="#C4B5FD" strokeOpacity="0.35" strokeDasharray="3 5" />

          {/* moulded chair */}
          <path d="M378 196Q404 188 430 196L428 262H380Z" fill="#F97316" />
          <path d="M372 262H438L432 276H378Z" fill="#EA580C" />
          <path d="M380 276L374 330M430 276L436 330M392 276L394 326M418 276L416 326" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" />

          {/* sofa */}
          <rect x="498" y="206" width="196" height="64" rx="16" fill="#1E3A5F" />
          <rect x="486" y="236" width="24" height="78" rx="10" fill="#244A75" />
          <rect x="682" y="236" width="24" height="78" rx="10" fill="#244A75" />
          <rect x="508" y="262" width="88" height="36" rx="10" fill="#2F5D8F" />
          <rect x="598" y="262" width="88" height="36" rx="10" fill="#2F5D8F" />
          <rect x="504" y="296" width="186" height="20" rx="6" fill="#1E3A5F" />
          <rect x="520" y="222" width="40" height="34" rx="10" fill="#F59E0B" fillOpacity="0.8" transform="rotate(-8 540 239)" />

          {/* canister vacuum */}
          <path d="M650 342Q622 342 622 322Q622 302 650 302H674Q690 302 690 322Q690 342 674 342Z" fill="#DC2626" />
          <circle cx="636" cy="338" r="6" fill="#0F172A" />
          <circle cx="678" cy="338" r="6" fill="#0F172A" />
          <path d="M624 324Q606 338 588 337" fill="none" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
          <path d="M588 337H476" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <rect x="452" y="331" width="26" height="10" rx="3" fill="#334155" stroke="#64748B" />
          <rect x="648" y="308" width="26" height="8" rx="3" fill="#FCA5A5" fillOpacity="0.7" />

          {/* hall shelf */}
          <rect x="738" y="140" width="250" height="8" rx="2" fill="#78553A" />
          <rect x="738" y="246" width="250" height="8" rx="2" fill="#78553A" />
          <path d="M744 148V156M982 148V156M744 254V262M982 254V262" stroke="#5B4030" strokeWidth="4" />

          {/* bike helmet */}
          <path d="M752 140Q752 88 800 86Q848 88 848 140Z" fill="#22D3EE" />
          <path d="M760 136Q760 100 800 98Q840 100 840 136" fill="none" stroke="#0E131A" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${774 + i * 20} 96L${780 + i * 18} 126`} stroke="#0E131A" strokeWidth="5" strokeLinecap="round" />
          ))}
          <path d="M752 140H848" stroke="#E8EEF5" strokeWidth="4" />

          {/* toy bricks */}
          {[
            [872, 116, '#EF4444'],
            [912, 116, '#3B82F6'],
            [890, 92, '#FACC15'],
          ].map(([x, y, c]) => (
            <g key={`${x}-${y}`}>
              <rect x={x as number} y={y as number} width="40" height="24" rx="2" fill={c as string} />
              {[0, 1, 2].map((k) => (
                <rect key={k} x={(x as number) + 5 + k * 12} y={(y as number) - 5} width="8" height="5" rx="1" fill={c as string} />
              ))}
            </g>
          ))}

          {/* toothbrush cup */}
          <path d="M916 246L912 206H952L948 246Z" fill="#E8EEF5" fillOpacity="0.22" stroke="#CBD5E1" />
          <path d="M924 208L918 166" stroke="#22D3EE" strokeWidth="5" strokeLinecap="round" />
          <path d="M916 172L912 160" stroke="#E8EEF5" strokeWidth="6" strokeLinecap="round" strokeDasharray="1.5 1.5" />
          <path d="M940 208L946 170" stroke="#A78BFA" strokeWidth="5" strokeLinecap="round" />
          <path d="M948 176L950 164" stroke="#E8EEF5" strokeWidth="6" strokeLinecap="round" strokeDasharray="1.5 1.5" />

          {/* running shoes */}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 70} 0)`}>
              <path d="M784 330Q786 304 810 300L826 308Q846 316 858 320Q864 326 862 334H784Z" fill="#F8FAFC" />
              <path d="M784 334H862V342H786Z" fill="#334155" />
              <path d="M784 326H862" stroke="#22D3EE" strokeWidth="6" />
              <path d="M810 304L818 316M816 302L824 312" stroke="#94A3B8" strokeWidth="2" />
            </g>
          ))}
        </>
      }
    />
  );
}

const CSS = `
.sx .cs-steam{animation:cs-steam 2.2s ease-out infinite}
@keyframes cs-steam{0%{opacity:0;transform:translateY(6px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-18px)}}
.sx .cs-blade{animation:cs-spin .35s linear infinite}
.sx .cs-drum{animation:cs-spin 2.6s linear infinite}
@keyframes cs-spin{to{transform:rotate(360deg)}}
.sx .cs-led{animation:cs-led 1.6s ease-in-out infinite alternate}
@keyframes cs-led{from{opacity:.4}to{opacity:1}}
@media (prefers-reduced-motion: reduce){.sx .cs-steam,.sx .cs-blade,.sx .cs-drum,.sx .cs-led{animation:none}}
`;

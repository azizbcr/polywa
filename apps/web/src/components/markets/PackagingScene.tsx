import { SceneExplorer, type SceneLabels, type ScenePart } from './SceneExplorer';

const DOTS: Record<string, [number, number]> = {
  'water-bottle': [58, 196],
  cap: [96, 150],
  milk: [150, 222],
  yoghurt: [226, 262],
  tray: [304, 288],
  snack: [384, 236],
  cling: [176, 112],
  shampoo: [500, 160],
  tube: [584, 218],
  blister: [652, 182],
  stretch: [846, 120],
  crate: [924, 268],
  foam: [770, 250],
};

/**
 * A kitchen counter (food and drink), a bathroom shelf (home and personal care) and a wrapped pallet in a
 * warehouse (transport packaging), each package drawn in its typical colours with a numbered button.
 */
export function PackagingScene({ parts, labels }: { parts: ScenePart[]; labels: SceneLabels }) {
  const zone = (x: number, w: number, key: string) => (
    <g>
      <rect x={x} y="20" width={w} height="350" rx="14" fill="#ffffff" fillOpacity="0.025" stroke="#263244" />
      <text x={x + 16} y="44" fontSize="13" fontWeight="600" fill="#93A3B5" fontFamily="var(--font-text), system-ui, sans-serif">
        {labels.areas[key]}
      </text>
    </g>
  );
  return (
    <SceneExplorer
      parts={parts}
      labels={labels}
      dots={DOTS}
      viewBox="0 0 1000 390"
      art={
        <>
          <style>{CSS}</style>
          <defs>
            <linearGradient id="pk-pet" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7DD3FC" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#BAE6FD" stopOpacity="0.25" />
              <stop offset="1" stopColor="#7DD3FC" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="pk-white" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#E8EEF5" />
              <stop offset="1" stopColor="#B8C4D3" />
            </linearGradient>
            <linearGradient id="pk-wrap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#BAE6FD" stopOpacity="0.28" />
              <stop offset="1" stopColor="#BAE6FD" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {zone(14, 422, 'food')}
          {zone(448, 252, 'home')}
          {zone(712, 274, 'transport')}

          {/* kitchen: wall shelf with cling film, counter */}
          <rect x="112" y="128" width="150" height="8" rx="3" fill="#3A4859" />
          <rect x="128" y="96" width="118" height="32" rx="4" fill="#22344B" stroke="#6B8CB3" />
          <rect x="136" y="104" width="96" height="16" rx="8" fill="url(#pk-wrap)" stroke="#BAE6FD" strokeOpacity="0.5" />
          <rect x="28" y="330" width="394" height="12" rx="4" fill="#3A4859" />
          <rect x="28" y="342" width="394" height="22" fill="#22344B" />

          {/* water bottle + cap */}
          <path d="M84 164H104V176Q120 186 120 204V318Q120 330 108 330H80Q68 330 68 318V204Q68 186 84 176Z" fill="url(#pk-pet)" stroke="#7DD3FC" strokeOpacity="0.8" />
          <path d="M70 236H118M70 280H118" stroke="#7DD3FC" strokeOpacity="0.4" />
          <rect x="70" y="244" width="48" height="26" fill="#3B82F6" fillOpacity="0.5" />
          <rect x="82" y="154" width="24" height="12" rx="2" fill="#3B82F6" />
          {[0, 1, 2].map((k) => (
            <circle key={k} className="pk-bubble" style={{ animationDelay: `${k * 0.6}s` }} cx={84 + k * 8} cy="318" r="2" fill="none" stroke="#E0F2FE" />
          ))}

          {/* milk jug */}
          <path d="M140 210H168V198H180V210H196Q206 210 206 222V318Q206 330 194 330H140Q128 330 128 318V222Q128 210 140 210Z" fill="url(#pk-white)" />
          <path d="M188 224Q200 230 196 252Q192 262 184 260" fill="none" stroke="#93A3B5" strokeWidth="4" />
          <rect x="166" y="190" width="16" height="10" rx="2" fill="#22D3EE" />
          <rect x="136" y="266" width="58" height="22" rx="3" fill="#3B82F6" fillOpacity="0.55" />

          {/* yoghurt cups */}
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 34} 0)`}>
              <path d="M214 282H246L242 330H218Z" fill="#E8EEF5" />
              <rect x="212" y="278" width="36" height="6" rx="2" fill="#94A3B8" />
              <rect x="219" y="300" width="22" height="12" rx="2" fill="#F472B6" fillOpacity="0.6" />
            </g>
          ))}

          {/* meat tray with lidding film */}
          <path d="M282 306H352L346 330H288Z" fill="#1F2A38" stroke="#93A3B5" />
          <path d="M292 312Q318 300 342 312V322H292Z" fill="#E5484D" fillOpacity="0.75" />
          <path d="M280 306H354" stroke="#BAE6FD" strokeWidth="2" strokeOpacity="0.8" />

          {/* snack bag */}
          <path d="M362 250Q384 244 406 250L410 324Q384 332 358 324Z" fill="#F0A030" />
          <path d="M362 250L364 258M406 250L404 258M358 324L360 316M410 324L408 316" stroke="#7A4A10" strokeWidth="1.5" />
          <circle cx="384" cy="288" r="13" fill="#7A4A10" fillOpacity="0.4" />

          {/* bathroom shelf */}
          <rect x="462" y="300" width="226" height="10" rx="3" fill="#3A4859" />
          <path d="M486 196H512V184H520V196Q534 200 534 214V300H472V214Q472 200 486 196Z" fill="#22D3EE" fillOpacity="0.75" />
          <rect x="484" y="178" width="32" height="8" rx="2" fill="#E8EEF5" />
          <rect x="480" y="232" width="46" height="28" rx="3" fill="#0E131A" fillOpacity="0.35" />
          <path d="M548 286L620 270L624 286L552 298Z" fill="#E8EEF5" />
          <rect x="540" y="284" width="14" height="14" rx="2" transform="rotate(-12 547 291)" fill="#3B82F6" />
          <rect x="632" y="226" width="44" height="66" rx="4" fill="#C9D3DF" stroke="#93A3B5" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1].map((c) => <ellipse key={`${r}-${c}`} cx={646 + c * 16} cy={240 + r * 14} rx="6" ry="4.5" fill="#E8EEF5" stroke="#7DD3FC" strokeOpacity="0.6" />),
          )}

          {/* warehouse: pallet, crates, wrapped boxes, foam */}
          <rect x="730" y="342" width="236" height="10" fill="#8A6A44" />
          <path d="M740 352V362M800 352V362M860 352V362M920 352V362M956 352V362" stroke="#8A6A44" strokeWidth="8" />
          <g>
            {[0, 1].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={790 + c * 56} y={150 + r * 48} width="54" height="46" rx="2" fill="#B08560" stroke="#7A5A3A" />
              )),
            )}
            <rect className="pk-wrap" x="784" y="140" width="178" height="112" rx="6" fill="url(#pk-wrap)" stroke="#BAE6FD" strokeOpacity="0.5" />
            {[0, 1, 2, 3, 4].map((k) => (
              <path key={k} d={`M786 ${150 + k * 22}L960 ${140 + k * 22}`} stroke="#E0F2FE" strokeOpacity="0.18" />
            ))}
          </g>
          {[0, 1].map((r) => (
            <g key={r}>
              <rect x="880" y={254 + r * 44} width="80" height="42" rx="3" fill="#22D3EE" fillOpacity="0.55" stroke="#0E7490" />
              <path d={`M888 ${262 + r * 44}H952M888 ${274 + r * 44}H952M888 ${286 + r * 44}H952`} stroke="#0E7490" strokeOpacity="0.6" />
            </g>
          ))}
          <path d="M736 260H860V342H736Z" fill="#B08560" stroke="#7A5A3A" />
          <path d="M736 260L716 246M860 260L878 248" stroke="#7A5A3A" strokeWidth="3" />
          {[[750, 276], [790, 270], [826, 278], [764, 300], [808, 300], [840, 306]].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="28" height="18" rx="5" fill="#E8EEF5" fillOpacity="0.9" />
          ))}
        </>
      }
    />
  );
}

const CSS = `
.sx .pk-bubble{animation:pk-bubble 1.8s ease-in infinite}
@keyframes pk-bubble{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(-120px);opacity:0}}
.sx .pk-wrap{animation:pk-wrap 3s ease-in-out infinite}
@keyframes pk-wrap{0%,100%{opacity:.75}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.sx .pk-bubble,.sx .pk-wrap{animation:none}}
`;

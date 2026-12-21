import type { BurnScene as Scene } from '@polywa/content';

/**
 * Small looping scenes for the burn test cards: a sample in a glass of water, or a strip held in a flame
 * with its flame colour, smoke, drips and extras. Pure SVG + CSS, server-safe; the global reduced-motion
 * rule stops the loops.
 */
const FLAMES = {
  blueYellow: { base: '#3D74E0', mid: '#F2A93B', tip: '#FFD45C', edge: 'none', op: 1, scale: 1 },
  brightSooty: { base: '#F29A1B', mid: '#FFB12E', tip: '#3A2E22', edge: 'none', op: 1, scale: 1.15 },
  greenEdge: { base: '#E9A23B', mid: '#F6C24A', tip: '#FFE08A', edge: '#3FC46F', op: 1, scale: 0.85 },
  invisibleBlue: { base: '#7FA9F2', mid: '#A9C6F7', tip: '#D7E5FB', edge: 'none', op: 0.38, scale: 0.95 },
  small: { base: '#3D74E0', mid: '#F2A93B', tip: '#FFD45C', edge: 'none', op: 1, scale: 0.5 },
} as const;

export const BURN_CSS = `
.bt-flick{transform-box:fill-box;transform-origin:50% 100%;animation:bt-flick 0.9s ease-in-out infinite alternate}
.bt-flick-fast{animation-duration:0.45s}
@keyframes bt-flick{0%{transform:scale(1,1) skewX(0)}50%{transform:scale(.94,1.06) skewX(-3deg)}100%{transform:scale(1.04,.95) skewX(3deg)}}
.bt-out{transform-box:fill-box;transform-origin:50% 100%;animation:bt-out 3.2s ease-in infinite}
@keyframes bt-out{0%,35%{transform:scale(1);opacity:1}70%,100%{transform:scale(.05);opacity:0}}
.bt-pull{animation:bt-pull 3.2s ease-in-out infinite}
@keyframes bt-pull{0%,20%{transform:translateX(0)}45%,100%{transform:translateX(-14px)}}
.bt-smoke{transform-box:fill-box;animation:bt-smoke 2.8s ease-out infinite;opacity:0}
@keyframes bt-smoke{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:var(--o,.7)}100%{transform:translate(var(--dx,4px),-46px) scale(1.8);opacity:0}}
.bt-fleck{animation:bt-fleck 2.4s ease-out infinite;opacity:0}
@keyframes bt-fleck{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(var(--dx,10px),-40px) rotate(160deg);opacity:0}}
.bt-drop{animation:bt-drop 1.6s ease-in infinite}
@keyframes bt-drop{0%{transform:translateY(0) scale(.4);opacity:0}15%{opacity:1;transform:translateY(0) scale(1)}85%{opacity:1}100%{transform:translateY(30px) scale(1);opacity:0}}
.bt-spark{animation:bt-spark .9s steps(2,end) infinite}
@keyframes bt-spark{0%{opacity:1}50%{opacity:0}}
.bt-sag{transform-box:fill-box;transform-origin:0 50%;animation:bt-sag 3s ease-in-out infinite alternate}
@keyframes bt-sag{0%{transform:rotate(0) scaleX(1)}100%{transform:rotate(14deg) scaleX(1.18)}}
.bt-bob{animation:bt-bob 2.4s ease-in-out infinite alternate}
@keyframes bt-bob{0%{transform:translateY(0)}100%{transform:translateY(2px)}}
.bt-sink{animation:bt-sink 3.4s ease-in infinite}
@keyframes bt-sink{0%{transform:translateY(0);opacity:0}10%{opacity:1}60%,100%{transform:translateY(38px);opacity:1}}
`;

function Flame({ kind, x, y, fast }: { kind: keyof typeof FLAMES; x: number; y: number; fast?: boolean }) {
  const f = FLAMES[kind];
  const id = `btf-${kind}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${f.scale})`} opacity={f.op}>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={f.base} />
          <stop offset="0.45" stopColor={f.mid} />
          <stop offset="1" stopColor={f.tip} />
        </linearGradient>
      </defs>
      <path className={`bt-flick ${fast ? 'bt-flick-fast' : ''}`} d="M0 0 C-9 -4 -10 -14 -5 -22 C-3 -27 -1 -31 0 -38 C3 -30 9 -24 9 -14 C9 -5 6 -1 0 0 Z" fill={`url(#${id})`} stroke={f.edge} strokeWidth={f.edge === 'none' ? 0 : 1.8} />
      <path className="bt-flick" d="M0 -2 C-4 -4 -4 -10 -1 -15 C1 -11 4 -8 3 -4 Z" fill="#fff" opacity="0.45" />
    </g>
  );
}

function Smoke({ kind, x, y }: { kind: NonNullable<Extract<Scene, { kind: 'flame' }>['smoke']>; x: number; y: number }) {
  const white = kind === 'whiteLittle' || kind === 'whiteSharp';
  const count = kind === 'little' ? 1 : kind === 'whiteLittle' ? 3 : 5;
  const fill = white || kind === 'little' ? '#E7E9EC' : '#24272C';
  const op = kind === 'little' ? 0.25 : kind === 'whiteSharp' ? 0.75 : white ? 0.5 : 0.9;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} className="bt-smoke" cx={x + (i % 2 ? 3 : -3)} cy={y} r={kind === 'blackSoot' ? 5 : 4} fill={fill}
          style={{ animationDelay: `${(i * 2.8) / count}s`, ['--o' as string]: op, ['--dx' as string]: `${(i % 3) * 5 - 4}px` }} />
      ))}
      {kind === 'blackSoot' && Array.from({ length: 6 }, (_, i) => (
        <rect key={`f${i}`} className="bt-fleck" x={x - 1} y={y + 4} width="2.4" height="1.6" fill="#0E0F11"
          style={{ animationDelay: `${i * 0.4}s`, ['--dx' as string]: `${(i % 2 ? 1 : -1) * (8 + i * 3)}px` }} />
      ))}
    </g>
  );
}

export function BurnSceneSvg({ scene, className = '' }: { scene: Scene; className?: string }) {
  if (scene.kind === 'float') {
    return (
      <svg viewBox="0 0 120 80" className={className} aria-hidden>
        <rect width="120" height="80" fill="#16191D" />
        <path d="M38 14 L42 72 H78 L82 14" fill="none" stroke="#8D96A3" strokeWidth="1.5" />
        <path d="M39.3 30 L42 72 H78 L80.7 30 Z" fill="#3E6FA8" opacity="0.45" />
        <path d="M39.3 30 H80.7" stroke="#8FB3D1" strokeWidth="1" />
        {scene.floats ? (
          <rect className="bt-bob" x="52" y="25.5" width="16" height="5" rx="1" fill="#F2F2EE" />
        ) : (
          <rect className="bt-sink" x="52" y="28" width="16" height="5" rx="1" fill="#C9CDD3" />
        )}
      </svg>
    );
  }
  const flame = scene.flame ?? 'blueYellow';
  const tipX = 68;
  const tipY = 50;
  const showFlame = flame !== 'none';
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden>
      <rect width="120" height="80" fill="#16191D" />
      <g className={scene.selfExt ? 'bt-pull' : undefined}>
        {/* tongs + sample strip */}
        <path d="M6 46 L30 49 M6 54 L30 51" stroke="#5B6470" strokeWidth="2" strokeLinecap="round" />
        <g className={scene.extra === 'softens' ? 'bt-sag' : undefined} style={{ transformOrigin: '30px 50px' }}>
          <rect x="28" y="47.5" width={tipX - 28} height="5" rx="1" fill={scene.extra === 'ash' ? '#6E737A' : '#D9DCE0'} />
          {scene.extra === 'ash' && <path d={`M40 48 h24 M44 50 h20 M42 52 h22`} stroke="#9CA1A8" strokeWidth="0.8" strokeDasharray="2 1.5" />}
          {scene.drip === 'chars' && <ellipse cx={tipX} cy={tipY} rx="4.5" ry="3.5" fill="#1F1A16" stroke="#3A2E22" />}
        </g>
        {showFlame && (
          <g className={scene.selfExt ? 'bt-out' : undefined}>
            <Flame kind={flame} x={tipX + 1} y={tipY + 2} fast={flame === 'brightSooty'} />
          </g>
        )}
      </g>
      {scene.smoke && <Smoke kind={scene.smoke} x={tipX + 1} y={tipY - 34} />}
      {scene.selfExt && <Smoke kind="whiteLittle" x={tipX - 13} y={tipY - 6} />}
      {(scene.drip === 'burningDrips' || scene.drip === 'dullDrips') && (
        <g>
          {[0, 0.8].map((d) => (
            <g key={d} className="bt-drop" style={{ animationDelay: `${d}s` }}>
              <path d={`M${tipX} ${tipY + 3} c-2 3 -2 5 0 5 c2 0 2 -2 0 -5 Z`} fill={scene.drip === 'burningDrips' ? '#F2A93B' : '#AEB4BC'} />
              {scene.drip === 'burningDrips' && <path d={`M${tipX} ${tipY + 1} c-1.4 1.6 -1.2 3 0 3 c1.2 0 1.4 -1.4 0 -3 Z`} fill="#FFD45C" />}
            </g>
          ))}
          <rect x="44" y="76" width="48" height="2" fill="#3A3F46" />
        </g>
      )}
      {scene.extra === 'crackle' && (
        <g stroke="#FFD45C" strokeWidth="1.2" strokeLinecap="round">
          <path className="bt-spark" d={`M${tipX + 10} ${tipY - 20} l5 -3 M${tipX - 8} ${tipY - 16} l-5 -4 M${tipX + 12} ${tipY - 6} l6 1`} />
          <path className="bt-spark" style={{ animationDelay: '.45s' }} d={`M${tipX + 6} ${tipY - 30} l3 -5 M${tipX - 10} ${tipY - 4} l-6 1`} />
        </g>
      )}
    </svg>
  );
}

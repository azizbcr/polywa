'use client';
import { useId } from 'react';
import type { BurnScene as Scene } from '@polywa/content';

/**
 * Small looping scenes for the plastic ID cards: a sample in a glass of water, or a strip held in tongs over
 * a burner. The strip glows and melts at the tip, the flame is layered (glow, body, core) and flickers, drops
 * neck, fall and land, smoke is soft blurred puffs. Pure SVG + CSS; the global reduced-motion rule stops loops.
 */
const FLAMES = {
  blueYellow: { base: '#2F6BE0', mid: '#F59E2C', tip: '#FFD866', glow: '#F7A53A', edge: 'none', op: 1, scale: 0.78, soot: false },
  brightSooty: { base: '#F0861A', mid: '#FFB02E', tip: '#FFE07A', glow: '#FF9E2A', edge: 'none', op: 1, scale: 0.9, soot: true },
  greenEdge: { base: '#2FBF6A', mid: '#F2B13E', tip: '#FFE08A', glow: '#9ED86A', edge: '#3FD27A', op: 1, scale: 0.66, soot: false },
  invisibleBlue: { base: '#5E93F0', mid: '#93B8F5', tip: '#CFE0FB', glow: '#7FA9F2', edge: 'none', op: 0.42, scale: 0.74, soot: false },
  small: { base: '#2F6BE0', mid: '#F59E2C', tip: '#FFD866', glow: '#F7A53A', edge: 'none', op: 1, scale: 0.42, soot: false },
} as const;

export const BURN_CSS = `
.bt-f{transform-box:fill-box;transform-origin:50% 100%}
.bt-f1{animation:bt-f1 .7s ease-in-out infinite alternate}
.bt-f2{animation:bt-f2 .53s ease-in-out infinite alternate}
.bt-f3{animation:bt-f3 .41s ease-in-out infinite alternate}
.bt-fast .bt-f1{animation-duration:.38s}.bt-fast .bt-f2{animation-duration:.29s}
@keyframes bt-f1{0%{transform:scale(1,1) skewX(0)}40%{transform:scale(.93,1.08) skewX(-4deg)}100%{transform:scale(1.05,.94) skewX(3deg)}}
@keyframes bt-f2{0%{transform:scale(1,.96) skewX(2deg)}100%{transform:scale(.95,1.06) skewX(-3deg)}}
@keyframes bt-f3{0%{transform:scale(1,1)}100%{transform:scale(.9,1.1)}}
.bt-glow{transform-box:fill-box;transform-origin:50% 60%;animation:bt-glow 1.1s ease-in-out infinite alternate}
@keyframes bt-glow{0%{opacity:.55;transform:scale(1)}100%{opacity:.8;transform:scale(1.08)}}
.bt-out{transform-box:fill-box;transform-origin:50% 100%;animation:bt-out 3.6s ease-in infinite}
@keyframes bt-out{0%,30%{transform:scale(1);opacity:1}62%{transform:scale(.35,.2);opacity:.8}72%,100%{transform:scale(0);opacity:0}}
.bt-pull{animation:bt-pull 3.6s cubic-bezier(.45,0,.2,1) infinite}
@keyframes bt-pull{0%,18%{transform:translate(0,0)}40%,92%{transform:translate(-16px,-4px)}100%{transform:translate(0,0)}}
.bt-wisp{stroke-dasharray:60;stroke-dashoffset:60;animation:bt-wisp 3.6s ease-out infinite}
@keyframes bt-wisp{0%,62%{stroke-dashoffset:60;opacity:0}70%{opacity:.7}100%{stroke-dashoffset:0;opacity:0}}
.bt-puff{transform-box:fill-box;transform-origin:50% 50%;animation:bt-puff 3.4s cubic-bezier(.2,.6,.4,1) infinite;opacity:0}
@keyframes bt-puff{0%{transform:translate(0,0) scale(.35);opacity:0}12%{opacity:var(--o,.6)}100%{transform:translate(var(--dx,6px),-30px) scale(2.6);opacity:0}}
.bt-fleck{animation:bt-fleck 2.6s cubic-bezier(.2,.7,.4,1) infinite;opacity:0}
@keyframes bt-fleck{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translate(var(--dx,10px),-30px) rotate(220deg);opacity:0}}
.bt-drop{transform-box:fill-box;transform-origin:50% 0;animation:bt-drop 1.9s infinite}
@keyframes bt-drop{0%{transform:translateY(0) scale(.2,.2);opacity:0;animation-timing-function:ease-out}
 10%{opacity:1}40%{transform:translateY(0) scale(1,1.35);animation-timing-function:cubic-bezier(.5,0,1,1)}
 78%{transform:translateY(11px) scale(.9,1.1);opacity:1}80%,100%{transform:translateY(11px) scale(.9,1.1);opacity:0}}
.bt-neck{transform-box:fill-box;transform-origin:50% 0;animation:bt-neck 1.9s infinite}
@keyframes bt-neck{0%{transform:scaleY(.2);opacity:0}15%{opacity:1}40%{transform:scaleY(1.4);opacity:1}46%,100%{transform:scaleY(.2);opacity:0}}
.bt-splash{transform-box:fill-box;transform-origin:50% 100%;animation:bt-splash 1.9s infinite}
@keyframes bt-splash{0%,77%{transform:scale(0,0);opacity:0}80%{transform:scale(1,1);opacity:1}100%{transform:scale(1.6,.5);opacity:0}}
.bt-puddle{animation:bt-puddle 1.9s infinite}
@keyframes bt-puddle{0%,78%{opacity:.5}82%{opacity:1}100%{opacity:.5}}
.bt-hot{animation:bt-hot 1.4s ease-in-out infinite alternate}
@keyframes bt-hot{0%{opacity:.7}100%{opacity:1}}
.bt-spark{animation:bt-spark 1.1s infinite;opacity:0}
@keyframes bt-spark{0%{transform:translate(0,0);opacity:0}5%{opacity:1}40%{transform:translate(var(--dx,6px),var(--dy,-8px));opacity:0}100%{opacity:0}}
.bt-sag{transform-box:view-box;animation:bt-sag 3.4s ease-in-out infinite alternate}
@keyframes bt-sag{0%{transform:rotate(0)}100%{transform:rotate(26deg)}}
.bt-string{stroke-dasharray:14;stroke-dashoffset:14;animation:bt-string 3.4s ease-in-out infinite alternate}
@keyframes bt-string{0%,40%{stroke-dashoffset:14}100%{stroke-dashoffset:0}}
.bt-bob{transform-box:fill-box;transform-origin:50% 50%;animation:bt-bob 2.6s ease-in-out infinite alternate}
@keyframes bt-bob{0%{transform:translateY(-.6px) rotate(-3deg)}100%{transform:translateY(1px) rotate(3deg)}}
.bt-ripple{transform-box:fill-box;transform-origin:50% 50%;animation:bt-ripple 2.6s ease-out infinite}
@keyframes bt-ripple{0%{transform:scale(.4);opacity:.8}100%{transform:scale(1.6);opacity:0}}
.bt-sink{transform-box:fill-box;transform-origin:50% 50%;animation:bt-sink 4s infinite}
@keyframes bt-sink{0%{transform:translate(0,-6px) rotate(-10deg);opacity:0;animation-timing-function:ease-in}
 8%{opacity:1}55%{transform:translate(2px,34px) rotate(8deg);animation-timing-function:ease-out}62%,92%{transform:translate(2px,36px) rotate(4deg);opacity:1}100%{transform:translate(2px,36px) rotate(4deg);opacity:0}}
.bt-bub{animation:bt-bub 4s ease-out infinite;opacity:0}
@keyframes bt-bub{0%,8%{transform:translateY(0);opacity:0}12%{opacity:.8}50%{transform:translateY(-26px);opacity:0}100%{opacity:0}}
`;

function Flame({ kind, x, y, uid }: { kind: keyof typeof FLAMES; x: number; y: number; uid: string }) {
  const f = FLAMES[kind];
  const body = `${uid}-b`;
  const core = `${uid}-c`;
  const glow = `${uid}-g`;
  const blur = `${uid}-bl`;
  return (
    <g transform={`translate(${x} ${y}) scale(${f.scale})`} opacity={f.op} className={kind === 'brightSooty' ? 'bt-fast' : undefined}>
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor={f.glow} stopOpacity=".55" />
          <stop offset="1" stopColor={f.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={body} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={f.base} />
          <stop offset=".22" stopColor={f.base} stopOpacity=".85" />
          <stop offset=".42" stopColor={f.mid} />
          <stop offset=".85" stopColor={f.tip} />
          <stop offset="1" stopColor={f.soot ? '#4A3A2A' : f.tip} stopOpacity={f.soot ? 0.9 : 0.2} />
        </linearGradient>
        <linearGradient id={core} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={kind === 'greenEdge' ? '#B8F0C8' : '#BFD6FF'} />
          <stop offset=".5" stopColor="#FFF6D6" />
          <stop offset="1" stopColor="#FFF6D6" stopOpacity="0" />
        </linearGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" /></filter>
      </defs>
      <ellipse className="bt-glow" cx="0" cy="-16" rx="22" ry="28" fill={`url(#${glow})`} />
      <g filter={`url(#${blur})`}>
        <path className="bt-f bt-f1" d="M0 1 C-11 -3 -12 -15 -6 -24 C-3 -30 -2 -36 0 -44 C4 -35 11 -27 11 -15 C11 -5 7 0 0 1 Z" fill={`url(#${body})`} opacity=".75" />
      </g>
      <path className="bt-f bt-f2" d="M0 0 C-8 -3 -9 -13 -5 -21 C-3 -26 -1 -30 0 -37 C3 -30 8 -23 8 -13 C8 -4 5 -1 0 0 Z" fill={`url(#${body})`} stroke={f.edge} strokeWidth={f.edge === 'none' ? 0 : 1.6} strokeOpacity=".8" />
      <path className="bt-f bt-f3" d="M0 -1 C-4 -3 -4.5 -9 -2 -15 C-1 -18 0 -21 0 -24 C2 -19 4 -14 4 -9 C4 -4 2.5 -2 0 -1 Z" fill={`url(#${core})`} opacity=".85" />
    </g>
  );
}

function Smoke({ kind, x, y, uid }: { kind: NonNullable<Extract<Scene, { kind: 'flame' }>['smoke']>; x: number; y: number; uid: string }) {
  const black = kind === 'blackSoot';
  const count = kind === 'little' ? 2 : kind === 'whiteLittle' ? 4 : 6;
  const fill = black ? '#08090A' : '#F1F2F4';
  const op = kind === 'little' ? 0.2 : kind === 'whiteSharp' ? 0.75 : kind === 'whiteLittle' ? 0.45 : 0.92;
  const blur = `${uid}-sm`;
  return (
    <g>
      <defs><filter id={blur} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2" /></filter></defs>
      <g filter={`url(#${blur})`}>
        {Array.from({ length: count }, (_, i) => (
          <circle key={i} className="bt-puff" cx={x + (i % 2 ? 2 : -2)} cy={y} r={black ? 6.5 : 5.2} fill={fill}
            style={{ animationDelay: `${(i * 3.4) / count}s`, ['--o' as string]: op, ['--dx' as string]: `${((i * 7) % 5) * 3 - 6}px` }} />
        ))}
      </g>
      {black && Array.from({ length: 8 }, (_, i) => (
        <path key={`f${i}`} className="bt-fleck" d={`M${x} ${y + 6} l2 -.6 l.8 1.4 l-2.2 .5 Z`} fill="#0B0C0E"
          style={{ animationDelay: `${i * 0.33}s`, ['--dx' as string]: `${(i % 2 ? 1 : -1) * (6 + (i % 4) * 4)}px` }} />
      ))}
    </g>
  );
}

export function BurnSceneSvg({ scene, className = '' }: { scene: Scene; className?: string }) {
  const uid = `bt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (scene.kind === 'float') {
    return (
      <svg viewBox="0 0 120 80" className={className} aria-hidden>
        <defs>
          <linearGradient id={`${uid}-w`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5C8FC4" stopOpacity=".55" />
            <stop offset="1" stopColor="#2A4F7A" stopOpacity=".75" />
          </linearGradient>
          <linearGradient id={`${uid}-gl`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".18" />
            <stop offset=".25" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="120" height="80" fill="#16191D" />
        <ellipse cx="60" cy="73" rx="26" ry="2.5" fill="#000" opacity=".35" />
        <path d="M39.4 30 L42 71 Q42 72 43 72 H77 Q78 72 78 71 L80.6 30 Z" fill={`url(#${uid}-w)`} />
        <ellipse cx="60" cy="30" rx="20.6" ry="1.6" fill="#9CC2E6" opacity=".55" />
        {scene.floats ? (
          <>
            <ellipse className="bt-ripple" cx="60" cy="30" rx="12" ry="1.3" fill="none" stroke="#CFE2F5" strokeWidth=".6" />
            <g className="bt-bob">
              <path d="M51 27.2 L69 26.4 L69.5 30.6 L51.4 31.4 Z" fill="#F4F3EE" />
              <path d="M51 27.2 L69 26.4 L69.2 27.6 L51.1 28.4 Z" fill="#fff" />
            </g>
          </>
        ) : (
          <>
            <g className="bt-sink"><path d="M52 31 L68 30.4 L68.4 34.6 L52.4 35.2 Z" fill="#C9CDD3" /><path d="M52 31 L68 30.4 L68.1 31.5 L52.1 32.1 Z" fill="#E4E7EA" /></g>
            {[0, 1, 2].map((i) => <circle key={i} className="bt-bub" cx={56 + i * 4} cy={62} r={0.9 + (i % 2) * 0.4} fill="none" stroke="#CFE2F5" strokeWidth=".5" style={{ animationDelay: `${0.6 + i * 0.25}s` }} />)}
          </>
        )}
        <path d="M38 14 L42 71 Q42 72 43 72 H77 Q78 72 78 71 L82 14" fill={`url(#${uid}-gl)`} stroke="#9AA3AE" strokeWidth="1.2" />
      </svg>
    );
  }
  const flame = scene.flame ?? 'blueYellow';
  const tipX = 68;
  const tipY = 58;
  const showFlame = flame !== 'none';
  const hot = showFlame && flame !== 'invisibleBlue';
  const dripping = scene.drip === 'burningDrips' || scene.drip === 'dullDrips';
  const strip = `${uid}-s`;
  const dropFill = scene.drip === 'burningDrips' ? '#F59E2C' : '#BFC4CA';
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden>
      <defs>
        <linearGradient id={strip} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E2E5E9" />
          <stop offset=".7" stopColor="#D5D8DC" />
          <stop offset=".9" stopColor={hot ? '#E9B98A' : '#CDD1D6'} />
          <stop offset="1" stopColor={scene.drip === 'chars' ? '#2A211B' : hot ? '#F08A3A' : '#C5C9CE'} />
        </linearGradient>
        <radialGradient id={`${uid}-bg`} cx=".58" cy=".55" r=".6">
          <stop offset="0" stopColor="#3B3027" />
          <stop offset="1" stopColor="#16191D" />
        </radialGradient>
      </defs>
      <rect width="120" height="80" fill={hot ? `url(#${uid}-bg)` : '#16191D'} />
      <rect x="0" y="75" width="120" height="5" fill="#22262B" />
      {scene.pulled && (
        <g>
          <rect x={tipX - 2.5} y="68" width="7" height="7" fill="#5B6470" />
          <rect x={tipX - 3.5} y="66.5" width="9" height="2" fill="#7B848F" />
          <path className="bt-f bt-f2" d={`M${tipX + 1} 66.5 c-2.5 -1 -3 -4 0 -7 c3 3 2.5 6 0 7 Z`} fill="#3A78E6" opacity=".8" />
        </g>
      )}
      <g className={scene.pulled ? 'bt-pull' : undefined}>
        <path d="M4 53 Q18 55 31 57.6 M4 64 Q18 62 31 60.4" stroke="#7B848F" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M4 53 Q18 55 31 57.6" stroke="#AEB6C0" strokeWidth=".6" fill="none" />
        <rect x="28" y="56" width="20" height="5" rx="1" fill="#DDE0E4" />
        <g className={scene.extra === 'softens' ? 'bt-sag' : undefined} style={{ transformOrigin: '48px 58.5px' }}>
          <path d={`M47 56 H${tipX - 1} Q${tipX + 1.5} 56 ${tipX + 1.5} 58.5 Q${tipX + 1.5} 61 ${tipX - 1} 61 H47 Z`} fill={`url(#${strip})`} />
          {hot && scene.drip !== 'chars' && <ellipse className="bt-hot" cx={tipX} cy="58.5" rx="2.6" ry="3" fill="#FF9A3C" opacity=".8" />}
          {scene.drip === 'chars' && (
            <g>
              <path d={`M${tipX - 4} 55 Q${tipX + 4} 53 ${tipX + 4.5} 58.5 Q${tipX + 4} 64 ${tipX - 4} 62 Z`} fill="#1A1512" />
              <path className="bt-hot" d={`M${tipX + 1} 56 l2 1.5 M${tipX} 60.5 l2.5 -.8`} stroke="#FF7A2A" strokeWidth=".7" />
            </g>
          )}
          {scene.extra === 'softens' && <path className="bt-string" d={`M${tipX} 61 q-1 5 1 10`} stroke="#D5D8DC" strokeWidth="1" fill="none" />}
        </g>
        {showFlame && (
          <g className={scene.selfExt ? 'bt-out' : undefined}>
            <Flame kind={flame} x={tipX + 1} y={tipY + 3} uid={uid} />
          </g>
        )}
      </g>
      {scene.selfExt && <path className="bt-wisp" d={`M${tipX - 15} ${tipY - 5} q-3 -8 2 -14 q5 -6 0 -14`} stroke="#D7DADF" strokeWidth="1.4" fill="none" strokeLinecap="round" />}
      {scene.smoke && <Smoke kind={scene.smoke} x={tipX + 1} y={tipY - 30} uid={uid} />}
      {dripping && (
        <g>
          <rect className="bt-neck" x={tipX - 0.5} y={tipY + 2.5} width="1" height="4" fill={dropFill} />
          <g className="bt-drop">
            <path d={`M${tipX} ${tipY + 3} c-2.4 3.2 -2.6 6.2 0 6.2 c2.6 0 2.4 -3 0 -6.2 Z`} fill={dropFill} />
            {scene.drip === 'burningDrips' && (
              <>
                <path d={`M${tipX} ${tipY + 4.5} c-1.2 1.6 -1.2 3.4 0 3.4 c1.2 0 1.2 -1.8 0 -3.4 Z`} fill="#FFE59A" />
                <path d={`M${tipX} ${tipY + 3} c-1.5 -2 -1 -4.5 0 -6 c1 1.5 1.5 4 0 6 Z`} fill="#FFB43C" opacity=".85" />
              </>
            )}
          </g>
          <ellipse className="bt-splash" cx={tipX} cy="74.6" rx="3.4" ry="1.2" fill={scene.drip === 'burningDrips' ? '#FFB43C' : '#BFC4CA'} />
          <ellipse className="bt-puddle" cx={tipX} cy="75.2" rx="5" ry=".9" fill={scene.drip === 'burningDrips' ? '#C9641E' : '#7E848B'} />
        </g>
      )}
      {scene.extra === 'crackle' && (
        <g>
          {[[-9, -12], [8, -14], [-6, -20], [11, -6], [-12, -4], [5, -22]].map(([dx, dy], i) => (
            <circle key={i} className="bt-spark" cx={tipX + 1} cy={tipY - 8} r=".9" fill="#FFE38A"
              style={{ animationDelay: `${i * 0.17}s`, ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px` }} />
          ))}
        </g>
      )}
    </svg>
  );
}

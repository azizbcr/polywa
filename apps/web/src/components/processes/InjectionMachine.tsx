import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';

export type InjectionMachineLabels = { title: string; does: string; watch: string; hint: string; stages: string[] };

const SPOTS: Record<string, MachineSpot> = {
  hopper: { box: [694, 30, 76, 96], dot: [784, 40] },
  barrel: { box: [392, 112, 412, 76], dot: [620, 100] },
  screw: { box: [414, 134, 392, 32], dot: [620, 200] },
  nozzle: { box: [366, 128, 30, 44], dot: [384, 104] },
  mould: { box: [256, 86, 96, 128], dot: [322, 70] },
  cooling: { box: [236, 90, 116, 120], dot: [346, 224] },
  clamp: { box: [22, 62, 214, 176], dot: [92, 48] },
  ejector: { box: [230, 104, 62, 92], dot: [242, 224] },
};

/** Cycle windows in percent of the loop: close, inject, hold, cool and plasticise, open, eject. */
const WINDOWS: [number, number][] = [[0, 10], [10, 24], [24, 36], [36, 70], [70, 80], [80, 100]];
const CYCLE = 9; // seconds

const PART = 'M262 112H308V188H262V176H296V124H262Z';

/**
 * Side view of a toggle-clamp injection moulding machine running one full cycle: the mould closes, the screw
 * moves forward and fills the cavity from the sprue, holds, the cooling channels glow while the screw turns and
 * pulls back for the next shot, the mould opens, pins push the part off and it drops. A caption in the corner
 * names the current phase. CSS keyframes (plus SMIL for the toggle links) on one shared loop.
 */
export function InjectionMachine({ parts, labels }: { parts: MachinePart[]; labels: InjectionMachineLabels }) {
  const stageCss = WINDOWS.map(([a, b], i) => {
    const on = `${a === 0 ? 0 : a + 0.01}%,${b === 100 ? 100 : b - 0.01}%{opacity:1}`;
    const pre = a > 0 ? `0%,${a}%{opacity:0}` : '';
    const post = b < 100 ? `${b}%,100%{opacity:0}` : '';
    return `@keyframes im-s${i}{${pre}${on}${post}}.im .im-s${i}{animation:im-s${i} ${CYCLE}s linear infinite}`;
  }).join('\n');

  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 260"
      className="im"
      art={
        <>
          <style>{CSS + stageCss}</style>
          <defs>
            <linearGradient id="im-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5A6B81" />
              <stop offset="0.5" stopColor="#3A4859" />
              <stop offset="1" stopColor="#222D3B" />
            </linearGradient>
            <linearGradient id="im-steel-v" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2B3747" />
              <stop offset="0.5" stopColor="#4D5E73" />
              <stop offset="1" stopColor="#2B3747" />
            </linearGradient>
            <linearGradient id="im-channel" x1="392" y1="0" x2="800" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFA43C" />
              <stop offset="0.45" stopColor="#E0612A" />
              <stop offset="0.8" stopColor="#5B4A44" />
              <stop offset="1" stopColor="#3B4757" />
            </linearGradient>
            <clipPath id="im-bore">
              <rect x="430" y="130" width="372" height="40" />
            </clipPath>
            <clipPath id="im-fill">
              <rect className="im-fillrect" x="258" y="108" width="52" height="84" />
            </clipPath>
            <filter id="im-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* machine bed */}
          <rect x="18" y="236" width="964" height="14" rx="3" fill="#1A2330" stroke="#263244" />
          <path d="M18 250H982" stroke="#263244" />

          {/* phase caption */}
          <g fontFamily="var(--font-display), system-ui, sans-serif">
            {labels.stages.map((s, i) => (
              <g key={s} className={`im-s${i}`} opacity="0">
                <text x="430" y="34" fontSize="17" fontWeight="700" fill="#E8EEF5">
                  {s}
                </text>
              </g>
            ))}
            {labels.stages.map((s, i) => (
              <g key={`d${s}`}>
                <rect x={430 + i * 19} y="46" width="15" height="4" rx="2" fill="#263244" />
                <rect className={`im-s${i}`} opacity="0" x={430 + i * 19} y="46" width="15" height="4" rx="2" fill="#22D3EE" />
              </g>
            ))}
          </g>

          {/* clamp: cylinder, rear platen, tie bars */}
          <rect x="24" y="128" width="88" height="44" rx="5" fill="url(#im-steel)" stroke="#6B7C92" />
          <rect x="112" y="70" width="18" height="160" rx="3" fill="url(#im-steel-v)" stroke="#6B7C92" />
          {[86, 214].map((y) => (
            <rect key={y} x="112" y={y - 2} width="268" height="4" rx="2" fill="#B8C4D3" opacity="0.55" />
          ))}
          {/* toggle links (SMIL keeps the knee geometry; timing matches the CSS loop) */}
          {[
            { y: 110, k: 70 },
            { y: 190, k: 230 },
          ].map(({ y, k }) => {
            const open = `M130 ${y}L135 ${k}L140 ${y}`;
            const closed = `M130 ${y}L170 ${y}L210 ${y}`;
            return (
              <g key={y}>
                <path d={closed} fill="none" stroke="#7C8DA3" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round">
                  <animate attributeName="d" dur={`${CYCLE}s`} repeatCount="indefinite" keyTimes="0;0.1;0.7;0.8;1" values={`${open};${closed};${closed};${open};${open}`} />
                </path>
                <circle cx="170" cy={y} r="5.5" fill="#0E131A" stroke="#C9D3DF" strokeWidth="2">
                  <animate attributeName="cx" dur={`${CYCLE}s`} repeatCount="indefinite" keyTimes="0;0.1;0.7;0.8;1" values="135;170;170;135;135" />
                  <animate attributeName="cy" dur={`${CYCLE}s`} repeatCount="indefinite" keyTimes="0;0.1;0.7;0.8;1" values={`${k};${y};${y};${k};${k}`} />
                </circle>
                <circle cx="130" cy={y} r="4" fill="#C9D3DF" />
              </g>
            );
          })}

          {/* moving half: platen, core, ejector plate and pins, cooling */}
          <g className="im-moving">
            <rect x="210" y="74" width="20" height="152" rx="3" fill="url(#im-steel-v)" stroke="#6B7C92" />
            <path d="M230 90H290V112H262V188H290V210H230Z" fill="url(#im-steel)" stroke="#6B7C92" />
            <rect x="262" y="124" width="34" height="52" fill="url(#im-steel)" stroke="#6B7C92" />
            <rect x="262" y="112" width="28" height="12" fill="#0A0F16" />
            <rect x="262" y="176" width="28" height="12" fill="#0A0F16" />
            <g className="im-ejector">
              <rect x="236" y="112" width="8" height="76" rx="2" fill="#5B6B80" />
              {[118, 182].map((y) => (
                <rect key={y} x="244" y={y - 2} width="18" height="4" fill="#C9D3DF" />
              ))}
            </g>
            {[[250, 100], [250, 200], [282, 150]].map(([x, y]) => (
              <circle key={`${x}-${y}`} className="im-cool" cx={x} cy={y} r="4.5" fill="#1C3A52" stroke="#3B82F6" strokeWidth="1" />
            ))}
          </g>

          {/* fixed half and platen */}
          <path d="M290 90H352V210H290V188H308V112H290Z" fill="url(#im-steel)" stroke="#6B7C92" />
          <rect x="352" y="70" width="18" height="160" rx="3" fill="url(#im-steel-v)" stroke="#6B7C92" />
          {[[330, 100], [330, 200], [338, 126], [338, 174]].map(([x, y]) => (
            <circle key={`${x}-${y}`} className="im-cool" cx={x} cy={y} r="4.5" fill="#1C3A52" stroke="#3B82F6" strokeWidth="1" />
          ))}
          {/* sprue */}
          <rect x="308" y="147" width="62" height="6" fill="#0A0F16" />
          <rect className="im-sprue" x="308" y="147" width="62" height="6" fill="#FF8A2A" filter="url(#im-glow)" />

          {/* part: empty cavity, melt filling from the sprue, then it rides out with the core and drops */}
          <path d="M290 112H308V188H290Z" fill="#0A0F16" />
          <g className="im-part">
            <g clipPath="url(#im-fill)">
              <path className="im-melt" d={PART} fill="#FF8A2A" />
            </g>
          </g>

          {/* injection unit: nozzle, barrel, heaters, screw, cylinder, hopper */}
          <path d="M370 140L394 132V168L370 160Z" fill="url(#im-steel)" stroke="#6B7C92" />
          <rect x="392" y="120" width="412" height="60" rx="5" fill="url(#im-steel)" stroke="#6B7C92" />
          {[440, 520, 600, 680].map((x, i) => (
            <rect key={x} className="im-heat" style={{ animationDelay: `${i * 0.4}s` }} x={x} y="113" width="34" height="74" rx="4" fill="#4A2F24" stroke="#8A4A2E" />
          ))}
          <rect x="398" y="130" width="404" height="40" fill="url(#im-channel)" />
          <rect className="im-shot" x="398" y="132" width="36" height="36" fill="#FFB020" opacity="0.9" />
          <g className="im-screw">
            <path d="M418 150L430 138H806V162H430Z" fill="url(#im-steel)" />
            <rect x="430" y="141" width="376" height="18" fill="url(#im-steel)" />
            <g clipPath="url(#im-bore)">
              <g className="im-flights">
                {Array.from({ length: 22 }, (_, i) => 430 + i * 26).map((x) => (
                  <path key={x} d={`M${x} 130L${x + 11} 170`} stroke="#8DA0B6" strokeWidth="4" strokeLinecap="round" />
                ))}
              </g>
            </g>
          </g>
          <rect x="804" y="126" width="70" height="48" rx="5" fill="url(#im-steel)" stroke="#6B7C92" />
          <rect x="874" y="134" width="40" height="32" rx="4" fill="#2B3747" stroke="#6B7C92" />
          <path d="M700 34H764L742 100H722Z" fill="url(#im-steel)" stroke="#6B7C92" />
          <rect x="722" y="100" width="20" height="20" fill="#2B3747" />
          {[[716, 46], [732, 44], [748, 48], [724, 60], [740, 62], [732, 76]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#C9D3DF" opacity="0.85" />
          ))}
          <circle className="im-drop" cx="732" cy="104" r="2.8" fill="#C9D3DF" />

          {/* conveyor below the mould */}
          <rect x="150" y="228" width="190" height="6" rx="3" fill="#2B3747" />
          <path className="im-belt" d="M152 231H338" stroke="#5B6B80" strokeWidth="2" strokeDasharray="4 6" />
        </>
      }
    />
  );
}

const T = `${CYCLE}s`;
const CSS = `
.im .im-moving{animation:im-moving ${T} linear infinite}
@keyframes im-moving{0%{transform:translateX(-70px)}10%,70%{transform:translateX(0)}80%,100%{transform:translateX(-70px)}}
.im .im-ejector{animation:im-ejector ${T} linear infinite}
@keyframes im-ejector{0%,80%{transform:translateX(0)}86%,92%{transform:translateX(22px)}98%,100%{transform:translateX(0)}}
.im .im-fillrect{transform-box:fill-box;transform-origin:right center;animation:im-fill ${T} linear infinite}
@keyframes im-fill{0%,10%{transform:scaleX(0)}24%,100%{transform:scaleX(1)}}
.im .im-melt{animation:im-melt ${T} linear infinite}
@keyframes im-melt{0%,30%{fill:#FF8A2A}50%{fill:#C0603A}70%,100%{fill:#8FB3D9}}
.im .im-part{animation:im-part ${T} linear infinite}
@keyframes im-part{0%,70%{transform:translate(0,0);opacity:1}80%{transform:translate(-70px,0);opacity:1}86%{transform:translate(-48px,0);opacity:1}93%{transform:translate(-40px,96px) rotate(18deg);opacity:1}96%{transform:translate(-40px,96px) rotate(18deg);opacity:0}96.01%,100%{transform:translate(0,0);opacity:0}}
.im .im-part{transform-box:fill-box;transform-origin:center}
.im .im-sprue{animation:im-sprue ${T} linear infinite}
@keyframes im-sprue{0%,10%{opacity:0}12%,36%{opacity:1}60%,100%{opacity:0}}
.im .im-cool{animation:im-cool ${T} linear infinite}
@keyframes im-cool{0%,36%{fill:#1C3A52}44%,64%{fill:#38BDF8}72%,100%{fill:#1C3A52}}
.im .im-screw{animation:im-screw ${T} linear infinite}
@keyframes im-screw{0%,10%{transform:translateX(0)}24%{transform:translateX(-30px)}36%{transform:translateX(-34px)}40%{transform:translateX(-34px)}66%,100%{transform:translateX(0)}}
.im .im-flights{animation:im-flights ${T} linear infinite}
@keyframes im-flights{0%,40%{transform:translateX(0)}66%{transform:translateX(-156px)}66.01%,100%{transform:translateX(0)}}
.im .im-shot{transform-box:fill-box;transform-origin:left center;animation:im-shot ${T} linear infinite}
@keyframes im-shot{0%,10%{transform:scaleX(1)}24%{transform:scaleX(.18)}36%,40%{transform:scaleX(.08)}66%,100%{transform:scaleX(1)}}
.im .im-heat{animation:im-heat 2.4s ease-in-out infinite}
@keyframes im-heat{0%,100%{fill:#4A2F24}50%{fill:#7A3A22}}
.im .im-drop{animation:im-drop 1.1s linear infinite}
@keyframes im-drop{0%{transform:translateY(-12px);opacity:0}25%{opacity:1}100%{transform:translateY(20px);opacity:0}}
.im .im-belt{animation:im-belt .9s linear infinite}
@keyframes im-belt{to{stroke-dashoffset:-10}}
@media (prefers-reduced-motion: reduce){.im *{animation:none!important}.im .im-s3{opacity:1}}
`;

export type ExtrusionDefect = 'melt-fracture' | 'die-lines' | 'surging' | 'bubbles-extrusion' | 'gels' | 'dimensions-off';
export const EXTRUSION_ANIMATED: readonly ExtrusionDefect[] = ['melt-fracture', 'die-lines', 'surging', 'bubbles-extrusion', 'gels', 'dimensions-off'];

/** Three captions (melt, cause, result), the lens tag and the gauge label. */
export type ExtrusionAnimationLabels = { title: string; steps: [string, string, string]; tag: string; pressure: string; cue: string };

const ROD_Y = 122;
const tagW = (t: string) => Math.max(64, t.length * 8 + 20);
const ROD_H = 16;

/**
 * Side view of an extruder end: hopper, turning screw, die and a rod-shaped extrudate running to a haul-off.
 * The variant changes what happens at the die and on the extrudate; a lens shows the defect close up.
 * Pure SVG + CSS keyframes, 8 s loop, last frame only with reduced motion.
 */
export function ExtrusionDefectAnimation({ variant, labels, className = '' }: { variant: ExtrusionDefect; labels: ExtrusionAnimationLabels; className?: string }) {
  return (
    <figure className={`xa v-${variant} overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(120%_90%_at_50%_40%,#132033_0%,#0A0F16_70%)] ${className}`}>
      <style>{CSS}</style>
      <svg viewBox="0 0 640 260" role="img" aria-label={`${labels.title}: ${labels.steps.join(', ')}`} className="block w-full">
        <defs>
          <linearGradient id="xa-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#56677D" />
            <stop offset="0.5" stopColor="#3A4859" />
            <stop offset="1" stopColor="#263241" />
          </linearGradient>
          <linearGradient id="xa-rod" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFB020" />
            <stop offset="0.35" stopColor="#5B9BFF" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id="xa-cold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5B9BFF" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <clipPath id="xa-run"><rect x="372" y="96" width="268" height="72" /></clipPath>
          <clipPath id="xa-shaft"><rect x="40" y="124" width="276" height="12" /></clipPath>
          <clipPath id="xa-lens"><circle cx="470" cy="214" r="36" /></clipPath>
          <filter id="xa-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d="M0 252H640" stroke="#FFFFFF" strokeOpacity="0.06" />

        {/* Hopper, barrel, heater bands, screw. */}
        <path d="M56 40h56l-18 36v30h-20V76z" fill="url(#xa-steel)" stroke="#6B7C92" />
        <g fill="#C9D4E1">{[[68, 50], [80, 47], [94, 51], [74, 60], [88, 61]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g>
        {variant === 'bubbles-extrusion' && (
          <g fill="#60A5FA">{[[66, 45], [100, 56], [84, 70]].map(([x, y]) => <path key={x} className="xa-wet" d={`M${x} ${y - 5}q3.5 4.5 0 7q-3.5-2.5 0-7z`} />)}</g>
        )}
        <rect x="30" y="110" width="300" height="40" rx="6" fill="url(#xa-steel)" stroke="#6B7C92" />
        {[70, 130, 190, 250].map((x, i) => <rect key={x} className="xa-band" style={{ animationDelay: `${i * 0.3}s` }} x={x} y="104" width="18" height="52" rx="3" fill="#C2410C" />)}
        <rect x="40" y="124" width="276" height="12" fill="#1B2430" />
        <g clipPath="url(#xa-shaft)">
          <g className="xa-flights" stroke="#8FA3BA" strokeWidth="3" strokeLinecap="round">
            {Array.from({ length: 22 }, (_, i) => 24 + i * 14).map((x) => <path key={x} d={`M${x} 124l8 12`} />)}
          </g>
        </g>
        <rect x="230" y="125" width="86" height="10" fill="#FF8A2A" opacity="0.8" />
        {variant === 'gels' && <circle className="xa-gel-in" cx="236" cy="130" r="3.4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1" />}

        {/* Die and its lips. */}
        <path d="M330 104h30l12 14v24l-12 14h-30z" fill="url(#xa-steel)" stroke="#6B7C92" />
        <rect x="330" y="126" width="42" height="8" fill="#FF8A2A" opacity="0.9" />

        {/* Pressure gauge on the die adapter. */}
        <path d="M344 104V86" stroke="#6B7C92" strokeWidth="4" />
        <g transform="translate(344 62)">
          <circle r="24" fill="#0E151F" stroke="#4B5B70" strokeWidth="2" />
          <path d="M-17 12A21 21 0 0 1 17 12" fill="none" stroke="#263244" strokeWidth="4" transform="rotate(180)" />
          <g className="xa-needle"><path d="M0 2L-2 0L0 -17L2 0z" fill="#E8EEF5" /></g>
          <circle r="3" fill="#E8EEF5" />
          <text y="-30" textAnchor="middle" fill="#93A3B5" fontSize="11" fontFamily="var(--font-sans, sans-serif)">{labels.pressure}</text>
        </g>

        {/* Extrudate running to the haul-off. */}
        <g clipPath="url(#xa-run)">
          {variant === 'surging' ? (
            <g className="xa-move-s">
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M${372 + k * 120 - 240} ${ROD_Y}q30-7 60 0t60 0V${ROD_Y + ROD_H}q-30 7-60 0t-60 0z`} fill="url(#xa-cold)" />
              ))}
            </g>
          ) : variant === 'dimensions-off' ? (
            <g className="xa-dim">
              <rect x="372" y={ROD_Y} width="268" height={ROD_H} fill="url(#xa-rod)" />
            </g>
          ) : (
            <rect x="372" y={ROD_Y} width="268" height={ROD_H} fill="url(#xa-rod)" />
          )}
          {variant === 'gels' && (
            <g className="xa-bubbles">
              <g className="xa-move">
                {Array.from({ length: 6 }, (_, i) => 372 - 120 + i * 60).map((x, i) => (
                  <g key={x}>
                    <path d={`M${x - 14} ${ROD_Y + 6 + (i % 2) * 4}h12`} stroke="#E8EEF5" strokeOpacity="0.45" strokeWidth="1.5" />
                    <ellipse cx={x} cy={ROD_Y + 6 + (i % 2) * 4} rx="4" ry="3.2" fill="#F8FAFC" fillOpacity="0.85" stroke="#94A3B8" strokeWidth="0.8" />
                  </g>
                ))}
              </g>
            </g>
          )}
          {variant === 'melt-fracture' && (
            <g className="xa-rough">
              <g className="xa-move">
                {Array.from({ length: 40 }, (_, i) => 372 - 120 + i * 10).map((x) => (
                  <g key={x}>
                    <path d={`M${x} ${ROD_Y}l5-4l5 4z`} fill="#5B9BFF" />
                    <path d={`M${x} ${ROD_Y + ROD_H}l5 4l5-4z`} fill="#5B9BFF" />
                  </g>
                ))}
              </g>
            </g>
          )}
          {variant === 'die-lines' && (
            <g className="xa-lines" stroke="#0B1A2E" strokeWidth="1.6">
              <path d={`M372 ${ROD_Y + 4}H640`} />
              <path d={`M372 ${ROD_Y + 11}H640`} />
            </g>
          )}
          {variant === 'bubbles-extrusion' && (
            <g className="xa-bubbles">
              <g className="xa-move">
                {Array.from({ length: 14 }, (_, i) => 372 - 120 + i * 30).map((x, i) => (
                  <circle key={x} cx={x + (i % 3) * 6} cy={ROD_Y + 4 + (i % 3) * 4} r={i % 2 ? 2.4 : 1.8} fill="#0E1C2E" stroke="#E8EEF5" strokeWidth="0.8" />
                ))}
              </g>
            </g>
          )}
        </g>
        {variant === 'die-lines' && <path className="xa-deposit" d="M370 120q6 0 6 4t-6 3z" fill="#5A2E12" stroke="#FBBF24" strokeWidth="0.8" />}
        {variant === 'melt-fracture' && (
          <g className="xa-cue">
            <rect x="200" y="56" width="92" height="24" rx="12" fill="#FBBF24" />
            <text x="246" y="72" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.cue}</text>
          </g>
        )}
        {variant === 'bubbles-extrusion' && (
          <g className="xa-cue">
            <rect x="120" y="56" width="92" height="24" rx="12" fill="#60A5FA" />
            <text x="166" y="72" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.cue}</text>
          </g>
        )}
        {variant === 'die-lines' && (
          <g className="xa-cue">
            <rect x="388" y="72" width="104" height="24" rx="12" fill="#FBBF24" />
            <text x="440" y="88" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.cue}</text>
          </g>
        )}
        {variant === 'dimensions-off' && (
          <g>
            <path d={`M440 ${ROD_Y - 3}H548M440 ${ROD_Y + ROD_H + 3}H548`} stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="4 3" />
            <g className="xa-cue">
              <rect x="540" y="56" width="92" height="24" rx="12" fill="#FBBF24" />
              <text x="586" y="72" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.cue}</text>
            </g>
          </g>
        )}
        {variant === 'gels' && (
          <g className="xa-cue">
            <rect x="200" y="56" width="92" height="24" rx="12" fill="#FBBF24" />
            <text x="246" y="72" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.cue}</text>
          </g>
        )}
        {variant === 'surging' && (
          <g className="xa-cue">
            <rect x="200" y="56" width="92" height="24" rx="12" fill="#FBBF24" />
            <text x="246" y="72" textAnchor="middle" fill="#0A0F16" fontSize="12" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.cue}</text>
          </g>
        )}

        {/* Haul-off caterpillar. */}
        {[ROD_Y - 26, ROD_Y + ROD_H + 2].map((y) => (
          <g key={y}>
            <rect x="560" y={y} width="72" height="24" rx="12" fill="url(#xa-steel)" stroke="#6B7C92" />
            <rect x="566" y={y + 9} width="60" height="6" rx="3" fill="#1B2430" strokeDasharray="4 4" className="xa-belt" stroke="#8FA3BA" />
          </g>
        ))}

        {/* Lens. */}
        <g className="xa-lens">
          <path d="M470 178V142" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="470" cy="214" r="36" fill="#0A0F16" />
          <g clipPath="url(#xa-lens)">
            <Lens variant={variant} />
          </g>
          <circle cx="470" cy="214" r="36" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
          <rect x={470 - 44 - tagW(labels.tag)} y="203" width={tagW(labels.tag)} height="22" rx="11" fill="#FBBF24" />
          <text x={470 - 44 - tagW(labels.tag) / 2} y="218.5" textAnchor="middle" fill="#0A0F16" fontSize="13" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.tag}</text>
        </g>
      </svg>
      <figcaption className="relative grid min-h-12 border-t border-white/10 px-4 py-2.5 text-sm leading-snug text-white/85">
        {labels.steps.map((s, i) => (
          <span key={s} className={`xa-cap xa-cap${i} col-start-1 row-start-1 flex items-center gap-2.5`}>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#3B82F6,#22D3EE)] text-[11px] font-bold text-[#06111F]">{i + 1}</span>
            {s}
          </span>
        ))}
        <span aria-hidden className="xa-progress absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[linear-gradient(90deg,#3B82F6,#22D3EE)]" />
      </figcaption>
    </figure>
  );
}

function Lens({ variant }: { variant: ExtrusionDefect }) {
  const y = 200;
  switch (variant) {
    case 'melt-fracture':
      return (
        <>
          <rect x="430" y={y} width="80" height="28" fill="url(#xa-cold)" />
          <path d={`M430 ${y}${Array.from({ length: 9 }, () => 'l5-7l5 7').join('')}`} fill="#5B9BFF" />
          <path d={`M430 ${y + 28}${Array.from({ length: 9 }, () => 'l5 7l5-7').join('')}`} fill="#5B9BFF" />
        </>
      );
    case 'die-lines':
      return (
        <>
          <rect x="430" y={y} width="80" height="28" fill="url(#xa-cold)" />
          <path d={`M430 ${y + 8}H510M430 ${y + 19}H510`} stroke="#0B1A2E" strokeWidth="2.5" />
        </>
      );
    case 'gels':
      return (
        <>
          <rect x="430" y="190" width="80" height="48" fill="url(#xa-cold)" opacity="0.55" />
          <path d="M440 214h22" stroke="#E8EEF5" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="470" cy="214" rx="10" ry="8" fill="#F8FAFC" fillOpacity="0.9" stroke="#94A3B8" strokeWidth="1.2" />
          <ellipse cx="467" cy="211" rx="3" ry="2" fill="#FFFFFF" />
        </>
      );
    case 'dimensions-off':
      return (
        <>
          {/* Pipe cross-section with an off-centre bore: the wall is thick on one side, thin on the other. */}
          <circle cx="470" cy="214" r="27" fill="url(#xa-cold)" />
          <circle cx="478" cy="210" r="16" fill="#0A0F16" />
          <path d="M443 214h8M497 214h-3" stroke="#FBBF24" strokeWidth="2" />
        </>
      );
    case 'surging':
      return (
        <>
          <path d={`M430 ${y + 2}q20-8 40 0t40 0V${y + 26}q-20 8-40 0t-40 0z`} fill="url(#xa-cold)" />
          <path d={`M430 ${y + 2}H510M430 ${y + 26}H510`} stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="4 3" />
        </>
      );
    default:
      return (
        <>
          <rect x="430" y={y} width="80" height="28" fill="url(#xa-cold)" />
          {[[446, 210, 4], [468, 218, 3], [488, 207, 5], [500, 220, 2.5]].map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} fill="#0E1C2E" stroke="#E8EEF5" strokeWidth="1" />)}
        </>
      );
  }
}

const ANIM = ['xa-dim', 'xa-gel-in', 'xa-cap', 'xa-progress', 'xa-lens', 'xa-rough', 'xa-lines', 'xa-deposit', 'xa-cue', 'xa-bubbles', 'xa-needle'];
const CSS = `
${[...ANIM, 'xa-flights', 'xa-move', 'xa-move-s', 'xa-wet', 'xa-band', 'xa-belt'].map((c) => `.xa .${c}`).join(',')}{transform-box:fill-box}
${ANIM.map((c) => `.xa .${c}`).join(',')}{animation-duration:8s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.xa .xa-flights{animation:xa-flights .45s linear infinite}
@keyframes xa-flights{to{transform:translateX(14px)}}
.xa .xa-band{animation:xa-band 2s ease-in-out infinite alternate}
@keyframes xa-band{from{fill:#9A3412}to{fill:#F97316}}
.xa .xa-move{animation:xa-move 1.2s linear infinite}
@keyframes xa-move{to{transform:translateX(30px)}}
.xa.v-melt-fracture .xa-move{animation-name:xa-move10;animation-duration:.4s}
@keyframes xa-move10{to{transform:translateX(10px)}}
.xa .xa-move-s{animation:xa-move-s 2.4s linear infinite}
@keyframes xa-move-s{to{transform:translateX(120px)}}
.xa .xa-belt{animation:xa-belt .6s linear infinite}
@keyframes xa-belt{to{stroke-dashoffset:-8}}
.xa .xa-wet{animation:xa-wet 1.6s ease-in-out infinite alternate}
@keyframes xa-wet{from{opacity:.5}to{opacity:1}}
.xa .xa-cap{opacity:0}
.xa .xa-cap0{animation-name:xa-c0}.xa .xa-cap1{animation-name:xa-c1}.xa .xa-cap2{animation-name:xa-c2}
@keyframes xa-c0{0%,28%{opacity:1}30%,100%{opacity:0}}
@keyframes xa-c1{0%,28%{opacity:0}30%,60%{opacity:1}62%,100%{opacity:0}}
@keyframes xa-c2{0%,60%{opacity:0}62%,97%{opacity:1}99%,100%{opacity:0}}
.xa .xa-progress{animation-name:xa-prog;animation-timing-function:linear}
@keyframes xa-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.xa .xa-lens{opacity:0;animation-name:xa-lens}
@keyframes xa-lens{0%,60%{opacity:0;transform:scale(.9)}64%,96%{opacity:1;transform:scale(1)}99%,100%{opacity:0}}
.xa .xa-cue{opacity:0;animation-name:xa-cue}
@keyframes xa-cue{0%,28%{opacity:0;transform:translateY(4px)}32%,92%{opacity:1;transform:none}96%,100%{opacity:0}}
.xa .xa-needle{transform-origin:50% 88%;animation-name:xa-needle}
@keyframes xa-needle{0%,28%{transform:rotate(-20deg)}40%,96%{transform:rotate(-20deg)}100%{transform:rotate(-20deg)}}
.xa.v-melt-fracture .xa-needle{animation-name:xa-needle-hi}
@keyframes xa-needle-hi{0%,28%{transform:rotate(-20deg)}40%,92%{transform:rotate(55deg)}100%{transform:rotate(-20deg)}}
.xa.v-surging .xa-needle{animation:xa-needle-sw 1.2s ease-in-out infinite alternate}
@keyframes xa-needle-sw{from{transform:rotate(-55deg)}to{transform:rotate(30deg)}}
.xa .xa-rough{opacity:0;animation-name:xa-rough}
@keyframes xa-rough{0%,32%{opacity:0}42%,94%{opacity:1}98%,100%{opacity:0}}
.xa .xa-lines{stroke-dasharray:268 268;stroke-dashoffset:268;animation-name:xa-lines;animation-timing-function:linear}
@keyframes xa-lines{0%,36%{stroke-dashoffset:268}60%,94%{stroke-dashoffset:0}98%,100%{stroke-dashoffset:268}}
.xa .xa-lines path{stroke-dasharray:inherit;stroke-dashoffset:inherit}
.xa .xa-deposit{opacity:0;transform-origin:left center;animation-name:xa-deposit}
@keyframes xa-deposit{0%,26%{opacity:0;transform:scale(.3)}34%,94%{opacity:1;transform:scale(1)}98%,100%{opacity:0}}
.xa .xa-bubbles{opacity:0;animation-name:xa-rough}
.xa .xa-gel-in{opacity:0;animation-name:xa-gel-in}
@keyframes xa-gel-in{0%,28%{opacity:0;transform:none}32%{opacity:1;transform:none}52%{opacity:1;transform:translateX(130px)}56%,100%{opacity:0;transform:translateX(140px)}}
.xa .xa-dim{transform-origin:center;animation-name:xa-dim}
@keyframes xa-dim{0%,32%{transform:none}44%{transform:scaleY(1.7)}58%{transform:scaleY(.5)}70%{transform:scaleY(1.6)}82%,94%{transform:scaleY(.55)}100%{transform:none}}
.xa.v-dimensions-off .xa-belt{animation-name:xa-belt-v;animation-duration:8s;animation-timing-function:linear}
@keyframes xa-belt-v{0%,32%{stroke-dashoffset:0}100%{stroke-dashoffset:-140}}
@media (prefers-reduced-motion: reduce){
.xa *{animation:none!important}
.xa .xa-cap{opacity:0}.xa .xa-cap2,.xa .xa-lens,.xa .xa-rough,.xa .xa-bubbles,.xa .xa-deposit,.xa .xa-cue{opacity:1}
.xa .xa-lines{stroke-dashoffset:0}
}
`;

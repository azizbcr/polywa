export type MouldingDefect = 'flash' | 'short-shot' | 'sink-marks' | 'warpage' | 'weld-lines' | 'burn-marks' | 'splay' | 'jetting-flow-marks' | 'brittle-parts' | 'black-specks-molding';
export const ANIMATED_DEFECTS: readonly MouldingDefect[] = ['short-shot', 'flash', 'sink-marks', 'warpage', 'weld-lines', 'burn-marks', 'splay', 'jetting-flow-marks', 'brittle-parts', 'black-specks-molding'];
/** Five captions (close, inject, defect, cool, eject), the lens tag and the gauge label. */
export type DefectAnimationLabels = { title: string; steps: [string, string, string, string, string]; tag: string; pressure: string };

/**
 * Looping cross-section of one injection moulding cycle that ends in a defect. The machine is shared;
 * the variant changes the flow, the gauge, the part and the close-up in the lens.
 * Flash (the first variant): pellets drop from the hopper,
 * the screw turns and pushes melt through the sprue, the melt front runs round a cup-shaped cavity, the
 * pressure gauge swings into the red and melt seeps out along the parting line, cooling channels pull the
 * heat out, the mould opens, ejector pins push the cup off the core and a lens shows the fins.
 * Pure SVG + CSS keyframes, no JS. With reduced motion it shows the last frame only.
 */
export function MouldingDefectAnimation({ variant, labels, className = '' }: { variant: MouldingDefect; labels: DefectAnimationLabels; className?: string }) {
  const steps = labels.steps;
  return (
    <figure className={`fa v-${variant} overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(120%_90%_at_60%_40%,#132033_0%,#0A0F16_70%)] ${className}`}>
      <style>{CSS}</style>
      <svg viewBox="0 0 640 300" role="img" aria-label={`${labels.title}: ${steps.join(', ')}`} className="block w-full">
        <defs>
          <linearGradient id="fa-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#56677D" />
            <stop offset="0.5" stopColor="#3A4859" />
            <stop offset="1" stopColor="#263241" />
          </linearGradient>
          <linearGradient id="fa-steel-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2B3747" />
            <stop offset="0.5" stopColor="#4A5A6E" />
            <stop offset="1" stopColor="#2B3747" />
          </linearGradient>
          <linearGradient id="fa-hot" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF6A1A" />
            <stop offset="0.6" stopColor="#FFB020" />
            <stop offset="1" stopColor="#FFE27A" />
          </linearGradient>
          <linearGradient id="fa-cold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5B9BFF" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <filter id="fa-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="fa-shaft">
            <rect x="46" y="137" width="186" height="16" rx="3" />
          </clipPath>
          <clipPath id="fa-lens">
            <circle cx="566" cy="76" r="44" />
          </clipPath>
        </defs>

        {/* Floor line and tie bars. */}
        <path d="M0 282H640" stroke="#FFFFFF" strokeOpacity="0.06" />
        <rect x="268" y="52" width="330" height="5" rx="2.5" fill="url(#fa-steel-h)" opacity="0.8" />
        <rect x="268" y="243" width="330" height="5" rx="2.5" fill="url(#fa-steel-h)" opacity="0.8" />

        {/* Hopper with pellets dropping into the throat. */}
        <path d="M58 22h60l-20 40v26h-20V62z" fill="url(#fa-steel)" stroke="#6B7C92" strokeWidth="1" />
        <g fill="#C9D4E1">
          {[[70, 30], [80, 34], [92, 29], [104, 33], [75, 40], [88, 41], [100, 40], [82, 48], [94, 49]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" opacity="0.9" />)}
          {[0, 1, 2].map((i) => <circle key={i} className={`fa-drop fa-drop${i}`} cx={88} cy={66} r="2.6" />)}
        </g>
        {(variant === 'splay' || variant === 'brittle-parts') && (
          <g fill="#60A5FA">
            {[[72, 27], [97, 36], [84, 45]].map(([x, y]) => <path key={x} className="fa-wet" d={`M${x} ${y - 5}q3.5 4.5 0 7q-3.5-2.5 0-7z`} />)}
          </g>
        )}

        {/* Barrel with glowing heater bands, turning screw and nozzle. */}
        <rect x="40" y="130" width="212" height="30" rx="5" fill="url(#fa-steel)" stroke="#6B7C92" strokeWidth="1" />
        {[66, 106, 146, 186, 226].map((x, i) => <rect key={x} className="fa-heat" style={{ animationDelay: `${i * 0.25}s` }} x={x} y="125" width="14" height="40" rx="3" fill="#C2410C" />)}
        <g className="fa-screw">
          <rect x="46" y="140" width="186" height="10" rx="3" fill="#1B2430" />
          <g clipPath="url(#fa-shaft)">
            <g className="fa-flights" stroke="#8FA3BA" strokeWidth="3" strokeLinecap="round">
              {Array.from({ length: 15 }, (_, i) => 30 + i * 16).map((x) => <path key={x} d={`M${x} 137l9 16`} />)}
            </g>
          </g>
          <path d="M232 137h8l6 8-6 8h-8z" fill="#8FA3BA" />
        </g>
        <path d="M252 136h10l8 6v6l-8 6h-10z" fill="url(#fa-steel)" stroke="#6B7C92" strokeWidth="1" />
        {variant === 'black-specks-molding' && (
          <g fill="#1A0F08" stroke="#5A2E12" strokeWidth="0.8">
            {/* Degraded melt baked onto the screw tip and nozzle (dead spots). */}
            <path d="M253 137h6l-1 3h-5z M253 153h6l-1-3h-5z" />
            <circle className="fa-flake" cx="262" cy="145" r="2.4" />
          </g>
        )}

        {/* Pressure gauge. */}
        <g transform="translate(176 66)">
          <circle r="30" fill="#0E151F" stroke="#4B5B70" strokeWidth="2" />
          <path d="M-21 15A26 26 0 0 1 -8 -24.7" fill="none" stroke="#22C55E" strokeWidth="4" />
          <path d="M-8 -24.7A26 26 0 0 1 16 -20.4" fill="none" stroke="#FBBF24" strokeWidth="4" />
          <path d="M16 -20.4A26 26 0 0 1 22 14" fill="none" stroke="#EF4444" strokeWidth="4" className="fa-redzone" />
          <g className="fa-needle">
            <path d="M0 3L-2.5 0L0 -22L2.5 0z" fill="#E8EEF5" />
          </g>
          <circle r="3.5" fill="#E8EEF5" />
          <text y="44" textAnchor="middle" fill="#93A3B5" fontSize="11" fontFamily="var(--font-sans, sans-serif)">{labels.pressure}</text>
        </g>

        {/* Fixed platen + fixed mould half with sprue and cooling channels. */}
        <rect x="270" y="38" width="30" height="224" rx="3" fill="url(#fa-steel-h)" stroke="#6B7C92" strokeWidth="1" />
        <rect x="300" y="72" width="60" height="156" fill="url(#fa-steel)" stroke="#6B7C92" strokeWidth="1" />
        <path d="M300 145h26v6h-26z M326 100h34v100h-34z" fill="#070B10" />
        {[[313, 88], [313, 212], [345, 84], [345, 216]].map(([x, y]) => <circle key={`${x}-${y}`} className="fa-chan" cx={x} cy={y} r="4.5" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1" />)}

        {/* Moving half: core, ejector pins, cooling channels, platen, clamp ram. */}
        <g className="fa-moving">
          <rect x="360" y="72" width="60" height="156" fill="url(#fa-steel)" stroke="#6B7C92" strokeWidth="1" />
          <path d="M360 100h32v14h-32z M360 186h32v14h-32z" fill="#070B10" />
          <g className="fa-pins" fill="#B8C4D3">
            <rect x="392" y="128" width="40" height="5" rx="1" />
            <rect x="392" y="167" width="40" height="5" rx="1" />
          </g>
          {[[405, 84], [405, 216]].map(([x, y]) => <circle key={`${x}-${y}`} className="fa-chan fa-chan-m" cx={x} cy={y} r="4.5" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1" />)}
          <rect x="420" y="38" width="30" height="224" rx="3" fill="url(#fa-steel-h)" stroke="#6B7C92" strokeWidth="1" />
          <rect x="450" y="132" width="190" height="36" rx="3" fill="url(#fa-steel)" stroke="#6B7C92" strokeWidth="1" />
        </g>

        {/* Spotlight: dims the machine while the lens is up. */}
        <rect className="fa-dim" width="640" height="300" fill="#070B10" />

        {/* Melt: sprue + flow front running round the cavity (stroke-dash), then the cooled cup. */}
        <g filter="url(#fa-glow)">
          <path className="fa-flowA" d="M262 148H333V107H392" fill="none" stroke="url(#fa-hot)" strokeWidth="14" strokeLinejoin="miter" pathLength="100" />
          <path className="fa-flowB" d="M333 148V193H392" fill="none" stroke="url(#fa-hot)" strokeWidth="14" strokeLinejoin="miter" pathLength="100" />
        </g>
        <Extra variant={variant} />
        <Part variant={variant} />

        {/* Lens: magnified view of the defect on the ejected part. */}
        <g className="fa-lens">
          <path d="M450 86L522 78" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="566" cy="76" r="44" fill="#0A0F16" />
          <g clipPath="url(#fa-lens)">
            <Lens variant={variant} />
          </g>
          <circle cx="566" cy="76" r="44" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
          <circle className="fa-ring" cx="566" cy="76" r="44" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <rect x={566 - tagW(labels.tag) / 2} y="130" width={tagW(labels.tag)} height="22" rx="11" fill="#FBBF24" />
          <text x="566" y="145.5" textAnchor="middle" fill="#0A0F16" fontSize="13" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.tag}</text>
        </g>

        {/* Parting line marker. */}
        <path d="M360 30v36M360 234v40" stroke="#93A3B5" strokeOpacity="0.6" strokeDasharray="2 4" />
      </svg>
      <figcaption className="relative grid min-h-12 border-t border-white/10 px-4 py-2.5 text-sm leading-snug text-white/85">
        {steps.map((s, i) => (
          <span key={s} className={`fa-cap fa-cap${i} col-start-1 row-start-1 flex items-center gap-2.5`}>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#3B82F6,#22D3EE)] text-[11px] font-bold text-[#06111F]">{i + 1}</span>
            {s}
          </span>
        ))}
        <span aria-hidden className="fa-progress absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[linear-gradient(90deg,#3B82F6,#22D3EE)]" />
      </figcaption>
    </figure>
  );
}

const tagW = (t: string) => Math.max(68, t.length * 8 + 20);

const CUP = 'M326 100H392V114H340V186H392V200H326Z';
const SHINE = 'M326 100H392V103H329V197H392V200H326Z';

function Part({ variant }: { variant: MouldingDefect }) {
  if (variant === 'short-shot')
    return (
      <g className="fa-part">
        {/* The lower leg never filled: the frozen front stops short with a rounded end. */}
        <path className="fa-cup" d="M326 100H392V114H340V186H366Q372 193 366 200H326Z" fill="url(#fa-cold)" />
        <path className="fa-cup" d="M366 186H392V200H366" fill="none" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
        <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
      </g>
    );
  if (variant === 'sink-marks')
    return (
      <g className="fa-part">
        <path className="fa-cup" d="M326 100H392V114H340V141H354V157H340V186H392V200H326Z" fill="url(#fa-cold)" />
        <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
        {/* The thick rib root stays hot longest, then the surface opposite it is pulled in. */}
        <circle className="fa-core" cx="342" cy="149" r="7" fill="#FF8A2A" filter="url(#fa-glow)" />
        <path className="fa-sink" d="M326 139Q335 149 326 159Z" fill="#070B10" />
      </g>
    );
  if (variant === 'warpage')
    return (
      <g className="fa-part">
        <g className="fa-straight">
          <path className="fa-cup" d={CUP} fill="url(#fa-cold)" />
          <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
        </g>
        {/* After ejection the hotter side keeps shrinking and the legs pull in. */}
        <path className="fa-warped" d="M326 100Q364 100 390 112L386 126Q362 114 340 114V186Q362 186 386 174L390 188Q364 200 326 200Z" fill="url(#fa-cold)" />
        <path className="fa-warped" d={CUP} fill="none" stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="3 3" />
      </g>
    );
  if (variant === 'brittle-parts')
    return (
      <g className="fa-part">
        <path className="fa-cup" d={CUP} fill="url(#fa-cold)" />
        <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
        {/* After ejection a crack runs in from the corner. */}
        <path className="fa-crack" d="M340 114l5 6-4 5 6 6-3 5" fill="none" stroke="#0A0F16" strokeWidth="2" strokeLinejoin="bevel" />
      </g>
    );
  if (variant === 'black-specks-molding')
    return (
      <g className="fa-part">
        <path className="fa-cup" d={CUP} fill="url(#fa-cold)" />
        <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
        <g className="fa-cup" fill="#120A05">
          {[[333, 128, 1.8], [334, 170, 1.4], [358, 106, 1.6], [378, 194, 1.8], [332, 150, 1.2]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
        </g>
      </g>
    );
  if (variant === 'burn-marks' || variant === 'splay' || variant === 'jetting-flow-marks')
    return (
      <g className="fa-part">
        <path className="fa-cup" d={CUP} fill="url(#fa-cold)" />
        <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
        {variant === 'burn-marks' && <path className="fa-cup" d="M380 100h12v14h-12q-4-7 0-14z" fill="#2A1608" />}
        {variant === 'splay' && <path className="fa-cup" d="M336 110v24M330 160v26M346 104h28M346 196h30" stroke="#E8EEF5" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.9" />}
        {variant === 'jetting-flow-marks' && <path className="fa-cup" d="M333 146q-4-5 0-10t0-10 0-10 0-10" fill="none" stroke="#1D4ED8" strokeWidth="2" opacity="0.9" />}
      </g>
    );
  return (
    <g className="fa-part">
      {variant === 'flash' && (
        <g className="fa-fins" filter="url(#fa-glow)">
          <path d="M355 100l1.2-5-1.8-4 2.6-5 .8-6 2 5 1.6 4.5-1 4.5 2.6 6z" fill="#FFB020" />
          <path d="M355 200l1.2 5-1.8 4 2.6 5 .8 6 2-5 1.6-4.5-1-4.5 2.6-6z" fill="#FFB020" />
          <path d="M392 103l7-1.5 5 1-5 1.2z M392 197l7 1.5 5-1-5-1.2z" fill="#FFB020" opacity="0.85" />
        </g>
      )}
      <path className="fa-cup" d={CUP} fill="url(#fa-cold)" />
      <path className="fa-cup" d={SHINE} fill="#FFFFFF" opacity="0.25" />
      {variant === 'weld-lines' && <path className="fa-cup" d="M326 150H340" stroke="#FBBF24" strokeWidth="1.5" />}
    </g>
  );
}

/** Things that happen inside the cavity during filling, drawn over the melt. */
function Extra({ variant }: { variant: MouldingDefect }) {
  if (variant === 'burn-marks')
    return (
      <g>
        {/* Air pushed ahead of the front, squeezed at the blocked vent, flashes hot. */}
        <circle className="fa-gas" cx="386" cy="107" r="6" fill="#E8EEF5" opacity="0.5" />
        <circle className="fa-burn" cx="386" cy="107" r="6" fill="#FF3B1F" filter="url(#fa-glow)" />
        <path d="M392 103h10M392 111h10" stroke="#EF4444" strokeWidth="1.5" />
        <path d="M398 100l8 14M406 100l-8 14" stroke="#EF4444" strokeWidth="1.5" className="fa-vent" />
      </g>
    );
  if (variant === 'splay')
    return (
      <g fill="#FFFFFF">
        {[[333, 135], [333, 120], [350, 107], [372, 107], [333, 165], [350, 193], [372, 193]].map(([x, y], i) => (
          <circle key={i} className="fa-steam" style={{ animationDelay: `${i * 0.12}s` }} cx={x} cy={y} r="2.4" />
        ))}
      </g>
    );
  if (variant === 'brittle-parts')
    return (
      <g stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" fill="none">
        {/* Over-heated or wet melt: the long chains are cut into short pieces. */}
        {[[333, 132], [333, 118], [352, 107], [374, 107], [333, 168], [352, 193], [374, 193]].map(([x, y], i) => (
          <path key={i} className="fa-steam" style={{ animationDelay: `${i * 0.12}s` }} d={`M${x - 5} ${y}l3-3 2 3m2 0l3-3`} />
        ))}
      </g>
    );
  if (variant === 'black-specks-molding')
    return (
      <g fill="#120A05">
        {[[333, 136], [333, 116], [356, 107], [333, 172], [362, 193]].map(([x, y], i) => (
          <circle key={i} className="fa-steam" style={{ animationDelay: `${i * 0.15}s` }} cx={x} cy={y} r="2.6" />
        ))}
      </g>
    );
  if (variant === 'jetting-flow-marks')
    return <path className="fa-jet" d="M333 148q-6-5 0-10t0-10 0-10 0-10" fill="none" stroke="#FFB020" strokeWidth="5" strokeLinecap="round" pathLength="100" filter="url(#fa-glow)" />;
  return null;
}

function Lens({ variant }: { variant: MouldingDefect }) {
  switch (variant) {
    case 'burn-marks':
      return (
        <>
          <rect x="500" y="56" width="100" height="40" fill="url(#fa-cold)" />
          <path d="M576 56h24v40h-24q-10-20 0-40z" fill="#2A1608" />
          <path d="M570 60q6 16 0 32" stroke="#7C2D12" strokeWidth="3" fill="none" />
        </>
      );
    case 'splay':
      return (
        <>
          <rect x="500" y="40" width="140" height="80" fill="url(#fa-cold)" />
          {[52, 64, 76, 88, 100].map((y, i) => <path key={y} d={`M${530 + (i % 2) * 8} ${y}h${44 + (i % 3) * 8}`} stroke="#F1F5F9" strokeWidth="2" strokeLinecap="round" strokeDasharray="10 4" opacity="0.9" />)}
          <path d="M600 76l10 0l-4-4M610 76l-4 4" stroke="#FBBF24" strokeWidth="1.5" fill="none" />
        </>
      );
    case 'jetting-flow-marks':
      return (
        <>
          <rect x="500" y="40" width="140" height="80" fill="url(#fa-cold)" />
          <path d="M520 76q10-18 20 0t20 0 20 0 20 0" fill="none" stroke="#1E3A8A" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          <path d="M520 76q10-18 20 0t20 0 20 0 20 0" fill="none" stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" />
        </>
      );
    case 'brittle-parts':
      return (
        <>
          <rect x="500" y="44" width="140" height="72" fill="url(#fa-cold)" />
          <path d="M556 44l8 12-9 10 11 10-8 10 7 12-4 18" fill="none" stroke="#0A0F16" strokeWidth="3.5" strokeLinejoin="bevel" />
          <path d="M558 44l8 12-9 10 11 10-8 10 7 12" fill="none" stroke="#E8EEF5" strokeOpacity="0.5" strokeWidth="1" strokeLinejoin="bevel" />
          <path d="M546 58l-8 4M570 92l9 3" stroke="#0A0F16" strokeWidth="2" />
          <path d="M600 50l-14 10M600 50h-8M600 50v8" stroke="#FBBF24" strokeWidth="2" fill="none" />
        </>
      );
    case 'black-specks-molding':
      return (
        <>
          <rect x="500" y="40" width="140" height="80" fill="#BFE3F6" />
          <rect x="500" y="40" width="140" height="80" fill="url(#fa-cold)" opacity="0.35" />
          {[[540, 60, 4], [572, 82, 3], [590, 58, 2.2], [552, 96, 2.6], [604, 96, 3.6], [530, 84, 1.6]].map(([x, y, r]) => (
            <path key={x} d={`M${x - r} ${y}l${r * 0.6} ${-r}l${r * 1.2} ${r * 0.3}l${r * 0.4} ${r}l${-r} ${r * 0.6}z`} fill="#120A05" />
          ))}
        </>
      );
    case 'short-shot':
      return (
        <>
          <path d="M500 60H566Q586 76 566 92H500Z" fill="url(#fa-cold)" />
          <path d="M566 60H640M566 92H640M600 60V92" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
          <path d="M500 60H566" stroke="#FFFFFF" strokeOpacity="0.35" />
        </>
      );
    case 'sink-marks':
      return (
        <>
          {/* Wall seen from the side: rib below, shallow dip in the outer surface above it. */}
          <path d="M500 56H546Q566 70 586 56H640V86H500Z" fill="url(#fa-cold)" />
          <rect x="556" y="86" width="20" height="40" fill="url(#fa-cold)" />
          <path d="M500 56H546Q566 70 586 56H640" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" />
          <path d="M546 50H586" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      );
    case 'warpage':
      return (
        <>
          <path d="M510 70Q566 96 622 70L622 80Q566 106 510 80Z" fill="url(#fa-cold)" />
          <path d="M510 70H622" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" />
        </>
      );
    case 'weld-lines':
      return (
        <>
          {/* Top view of a wall with a hole: the two fronts meet behind it and leave a line. */}
          <rect x="510" y="40" width="112" height="80" fill="url(#fa-cold)" />
          <circle cx="566" cy="62" r="10" fill="#0A0F16" stroke="#FFFFFF" strokeOpacity="0.35" />
          <path className="fa-weld" d="M566 72V120" stroke="#FBBF24" strokeWidth="2" pathLength="100" />
          <path d="M540 62Q550 84 562 92M592 62Q582 84 570 92" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      );
    default:
      return (
        <>
          <rect x="500" y="88" width="140" height="40" fill="url(#fa-cold)" />
          <path d="M562 88l1.5-14-2-11 3.5-11 2 9 2.2 13-1 14z" fill="#FFB020" filter="url(#fa-glow)" />
          <path d="M548 88h40" stroke="#FFFFFF" strokeOpacity="0.35" />
        </>
      );
  }
}

const D = '10s';
const CYCLE = ['fa-gas', 'fa-burn', 'fa-steam', 'fa-jet', 'fa-core', 'fa-sink', 'fa-straight', 'fa-warped', 'fa-weld', 'fa-dim', 'fa-moving', 'fa-screw', 'fa-flowA', 'fa-flowB', 'fa-cup', 'fa-fins', 'fa-part', 'fa-pins', 'fa-needle', 'fa-redzone', 'fa-chan', 'fa-lens', 'fa-cap', 'fa-progress'];
const CSS = `
.fa *{transform-box:fill-box}
${CYCLE.map((c) => `.fa .${c}`).join(',')}{animation-duration:${D};animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.45,0,.25,1)}
.fa .fa-moving{animation-name:fa-moving}
@keyframes fa-moving{0%,2%{transform:translateX(120px)}13%,58%{transform:translateX(0)}68%,100%{transform:translateX(120px)}}
.fa .fa-screw{animation-name:fa-screw}
@keyframes fa-screw{0%,15%{transform:translateX(0)}38%,46%{transform:translateX(30px)}80%,100%{transform:translateX(0)}}
.fa .fa-flights{animation:fa-turn .45s linear infinite}
@keyframes fa-turn{to{transform:translateX(-16px)}}
.fa .fa-heat{animation:fa-heat 2s ease-in-out infinite alternate}
@keyframes fa-heat{from{fill:#9A3412;filter:none}to{fill:#F97316;filter:drop-shadow(0 0 4px #F97316)}}
.fa .fa-drop{animation:fa-drop 1.2s linear infinite}
.fa .fa-drop1{animation-delay:.4s}.fa .fa-drop2{animation-delay:.8s}
@keyframes fa-drop{0%{transform:translateY(-12px);opacity:0}20%{opacity:1}100%{transform:translateY(60px);opacity:0}}
.fa .fa-flowA,.fa .fa-flowB{stroke-dasharray:100 100}
.fa .fa-flowA{animation-name:fa-flowA}
@keyframes fa-flowA{0%,16%{stroke-dashoffset:100;opacity:1}36%,50%{stroke-dashoffset:0;opacity:1}58%,100%{stroke-dashoffset:0;opacity:0}}
.fa .fa-flowB{animation-name:fa-flowB}
@keyframes fa-flowB{0%,24%{stroke-dashoffset:100;opacity:1}36%,50%{stroke-dashoffset:0;opacity:1}58%,100%{stroke-dashoffset:0;opacity:0}}
.fa .fa-cup{animation-name:fa-cup}
@keyframes fa-cup{0%,48%{opacity:0}57%,100%{opacity:1}}
.fa .fa-fins{transform-origin:center;animation-name:fa-fins}
@keyframes fa-fins{0%,36%{opacity:0;transform:scaleY(.2)}44%,100%{opacity:1;transform:scaleY(1)}}
.fa .fa-part{animation-name:fa-part}
@keyframes fa-part{0%,58%{transform:translate(0,0);opacity:1}68%,70%{transform:translate(120px,0);opacity:1}76%,93%{transform:translate(86px,6px);opacity:1}97%{transform:translate(86px,6px);opacity:0}98%,100%{transform:translate(0,0);opacity:0}}
.fa .fa-pins{animation-name:fa-pins}
@keyframes fa-pins{0%,69%{transform:translateX(0)}76%{transform:translateX(-34px)}84%,100%{transform:translateX(0)}}
.fa .fa-needle{transform-origin:50% 86%;animation-name:fa-needle}
@keyframes fa-needle{0%,15%{transform:rotate(-120deg)}30%{transform:rotate(-20deg)}38%{transform:rotate(62deg)}40%{transform:rotate(54deg)}42%{transform:rotate(64deg)}46%{transform:rotate(58deg)}58%{transform:rotate(-60deg)}70%,100%{transform:rotate(-120deg)}}
.fa .fa-redzone{animation-name:fa-red}
@keyframes fa-red{0%,34%{filter:none}38%,46%{filter:drop-shadow(0 0 5px #EF4444)}52%,100%{filter:none}}
.fa .fa-chan{animation-name:fa-chan}
@keyframes fa-chan{0%,44%{fill:#1D4ED8;filter:none}50%,56%{fill:#38BDF8;filter:drop-shadow(0 0 5px #38BDF8)}62%,100%{fill:#1D4ED8;filter:none}}
.fa .fa-dim{opacity:0;animation-name:fa-dim}
@keyframes fa-dim{0%,77%{opacity:0}81%,93%{opacity:.6}97%,100%{opacity:0}}
.fa .fa-lens{animation-name:fa-lens}
@keyframes fa-lens{0%,77%{opacity:0;transform:scale(.85)}81%,93%{opacity:1;transform:scale(1)}97%,100%{opacity:0;transform:scale(1)}}
.fa .fa-ring{transform-origin:center;animation:fa-ring 1.3s ease-out infinite}
@keyframes fa-ring{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.25);opacity:0}}
.fa .fa-cap{opacity:0}
.fa .fa-cap0{animation-name:fa-c0}.fa .fa-cap1{animation-name:fa-c1}.fa .fa-cap2{animation-name:fa-c2}.fa .fa-cap3{animation-name:fa-c3}.fa .fa-cap4{animation-name:fa-c4}
@keyframes fa-c0{0%,13%{opacity:1}15%,100%{opacity:0}}
@keyframes fa-c1{0%,13%{opacity:0}15%,33%{opacity:1}35%,100%{opacity:0}}
@keyframes fa-c2{0%,33%{opacity:0}35%,46%{opacity:1}48%,100%{opacity:0}}
@keyframes fa-c3{0%,46%{opacity:0}48%,58%{opacity:1}60%,100%{opacity:0}}
@keyframes fa-c4{0%,58%{opacity:0}60%,96%{opacity:1}98%,100%{opacity:0}}
.fa .fa-progress{animation-name:fa-prog;animation-timing-function:linear}
@keyframes fa-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
/* Short shot: too little pressure, the lower front freezes half way. */
.fa.v-short-shot .fa-flowB{animation-name:fa-flowB-short}
@keyframes fa-flowB-short{0%,24%{stroke-dashoffset:100;opacity:1}40%,50%{stroke-dashoffset:52;opacity:1}58%,100%{stroke-dashoffset:52;opacity:0}}
.fa.v-brittle-parts .fa-needle,.fa.v-black-specks-molding .fa-needle,.fa.v-short-shot .fa-needle,.fa.v-weld-lines .fa-needle,.fa.v-burn-marks .fa-needle,.fa.v-splay .fa-needle,.fa.v-jetting-flow-marks .fa-needle,.fa.v-warpage .fa-needle,.fa.v-sink-marks .fa-needle{animation-name:fa-needle-ok}
@keyframes fa-needle-ok{0%,15%{transform:rotate(-120deg)}32%{transform:rotate(-30deg)}46%{transform:rotate(-10deg)}58%{transform:rotate(-70deg)}70%,100%{transform:rotate(-120deg)}}
.fa.v-short-shot .fa-needle{animation-name:fa-needle-low}
@keyframes fa-needle-low{0%,15%{transform:rotate(-120deg)}34%{transform:rotate(-55deg)}46%{transform:rotate(-60deg)}58%{transform:rotate(-95deg)}70%,100%{transform:rotate(-120deg)}}
.fa:not(.v-flash) .fa-redzone{animation-name:none}
/* Burn marks: the trapped air bubble shrinks, flashes red, leaves a scorch. */
.fa .fa-gas,.fa .fa-burn,.fa .fa-steam,.fa .fa-jet{opacity:0}
.fa.v-burn-marks .fa-gas{transform-origin:center;animation-name:fa-gas}
@keyframes fa-gas{0%,22%{opacity:0;transform:scale(1.6)}26%{opacity:.6;transform:scale(1.6)}36%{opacity:.7;transform:scale(.6)}40%,100%{opacity:0;transform:scale(.4)}}
.fa.v-burn-marks .fa-burn{transform-origin:center;animation-name:fa-burn}
@keyframes fa-burn{0%,35%{opacity:0;transform:scale(.4)}38%{opacity:1;transform:scale(1.2)}44%{opacity:.8;transform:scale(.9)}50%,100%{opacity:0}}
/* Splay: wet pellets, steam bubbles dragged along the flow. */
.fa .fa-wet{animation:fa-wet 1.6s ease-in-out infinite alternate}
@keyframes fa-wet{from{opacity:.5}to{opacity:1}}
.fa.v-splay .fa-steam,.fa.v-brittle-parts .fa-steam,.fa.v-black-specks-molding .fa-steam{animation-name:fa-steam}
/* Brittle parts: barrel runs hot, chains break, the part cracks after ejection. */
.fa.v-brittle-parts .fa-heat{animation-name:fa-heat-hi}
@keyframes fa-heat-hi{from{fill:#C2410C;filter:drop-shadow(0 0 3px #EF4444)}to{fill:#EF4444;filter:drop-shadow(0 0 8px #EF4444)}}
.fa .fa-crack{opacity:0}
.fa.v-brittle-parts .fa-crack{stroke-dasharray:40;stroke-dashoffset:40;animation:fa-crack ${D} linear infinite}
@keyframes fa-crack{0%,74%{opacity:0;stroke-dashoffset:40}75%{opacity:1;stroke-dashoffset:40}80%,95%{opacity:1;stroke-dashoffset:0}97%,100%{opacity:0}}
/* Black specks: a flake breaks off the nozzle deposit and rides into the cavity. */
.fa .fa-flake{animation:fa-flake 2.5s ease-in infinite}
@keyframes fa-flake{0%,40%{transform:none;opacity:1}90%{transform:translateX(50px);opacity:.2}100%{transform:translateX(56px);opacity:0}}
@keyframes fa-steam{0%,20%{opacity:0;transform:translate(-6px,0) scale(.5)}28%,44%{opacity:.95;transform:translate(0,0) scale(1)}52%,100%{opacity:0}}
/* Jetting: a snake of melt shoots in before the front spreads. */
.fa.v-jetting-flow-marks .fa-jet{stroke-dasharray:100 100;animation-name:fa-jet}
@keyframes fa-jet{0%,15%{opacity:0;stroke-dashoffset:100}16%{opacity:1;stroke-dashoffset:100}26%{opacity:1;stroke-dashoffset:0}34%{opacity:1}40%,100%{opacity:0;stroke-dashoffset:0}}
.fa.v-jetting-flow-marks .fa-flowA,.fa.v-jetting-flow-marks .fa-flowB{animation-delay:.8s}
/* Sink: the rib root glows longest, then the opposite surface dips. */
.fa .fa-core,.fa .fa-sink{opacity:0}
.fa.v-sink-marks .fa-core{animation-name:fa-core}
@keyframes fa-core{0%,50%{opacity:0}53%,60%{opacity:1}66%,100%{opacity:0}}
.fa.v-sink-marks .fa-sink{transform-origin:left center;animation-name:fa-sink}
@keyframes fa-sink{0%,52%{opacity:0;transform:scaleX(0)}60%,95%{opacity:1;transform:scaleX(1)}98%,100%{opacity:0}}
/* Warpage: the moving half runs hot, the ejected part bows. */
.fa.v-warpage .fa-chan-m{animation-name:fa-chan-hot}
@keyframes fa-chan-hot{0%,44%{fill:#1D4ED8;filter:none}50%,56%{fill:#F97316;filter:drop-shadow(0 0 5px #F97316)}62%,100%{fill:#1D4ED8;filter:none}}
.fa.v-warpage .fa-straight{animation-name:fa-straight}
@keyframes fa-straight{0%,72%{opacity:1}76%,100%{opacity:0}}
.fa .fa-warped{opacity:0}
.fa.v-warpage .fa-warped{animation-name:fa-warped}
@keyframes fa-warped{0%,72%{opacity:0}76%,96%{opacity:1}98%,100%{opacity:0}}
/* Weld line: the line in the lens draws itself as the fronts meet. */
.fa .fa-weld{stroke-dasharray:100 100;animation-name:fa-weld}
@keyframes fa-weld{0%,80%{stroke-dashoffset:100}88%,100%{stroke-dashoffset:0}}
@media (prefers-reduced-motion: reduce){
.fa *{animation:none!important}
.fa .fa-moving{transform:translateX(120px)}
.fa .fa-part{transform:translate(86px,6px)}
.fa .fa-flowA,.fa .fa-flowB,.fa .fa-cap0,.fa .fa-cap1,.fa .fa-cap2,.fa .fa-cap3,.fa .fa-progress{opacity:0}
.fa .fa-cap4,.fa .fa-lens,.fa.v-brittle-parts .fa-crack,.fa .fa-cup,.fa .fa-fins,.fa.v-sink-marks .fa-sink,.fa.v-warpage .fa-warped{opacity:1}
.fa.v-warpage .fa-straight{opacity:0}
.fa .fa-weld,.fa .fa-crack{stroke-dashoffset:0}
.fa.v-short-shot .fa-flowB{opacity:0}
.fa .fa-dim{opacity:.6}
.fa .fa-needle{transform:rotate(-120deg)}
}
`;

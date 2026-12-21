import type { ReactNode } from 'react';

export type CloseupDefect =
  | 'short-shot' | 'flash' | 'sink-marks' | 'warpage' | 'weld-lines' | 'burn-marks' | 'splay' | 'jetting-flow-marks' | 'brittle-parts' | 'black-specks-molding'
  | 'melt-fracture' | 'die-lines' | 'surging' | 'bubbles-extrusion' | 'gels' | 'dimensions-off';

export const CLOSEUP_DEFECTS: readonly CloseupDefect[] = [
  'short-shot', 'flash', 'sink-marks', 'warpage', 'weld-lines', 'burn-marks', 'splay', 'jetting-flow-marks', 'brittle-parts', 'black-specks-molding',
  'melt-fracture', 'die-lines', 'surging', 'bubbles-extrusion', 'gels', 'dimensions-off',
];

/** Stable pseudo-random numbers so the drawing is the same on server and client. */
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const f = (n: number) => Math.round(n * 10) / 10;

/** Sampled edge of a strand: y(x) for x from x0 to x1, as "L x y" segments. */
const edge = (x0: number, x1: number, y: (x: number) => number, step = 2) => {
  let d = '';
  for (let x = x0; x <= x1; x += step) d += `L${x} ${f(y(x))}`;
  return d;
};

/**
 * Close-up drawing of one defect on a part, with its size set by `s` (0 = good part, 1 = worst case).
 * Qualitative: it shows how the defect looks and that it grows or shrinks, not measured sizes.
 * Pure SVG, no state, so it renders on the server for list previews and inside the client lab.
 */
export function DefectCloseup({ variant, s, id, className = '', label }: { variant: CloseupDefect; s: number; id: string; className?: string; label?: string }) {
  const k = Math.max(0, Math.min(1, s));
  const P = `dc-${id}`;
  const dark = variant === 'splay';
  const film = variant === 'gels';
  return (
    <svg viewBox="0 0 240 160" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`block w-full ${className}`}>
      <defs>
        <linearGradient id={`${P}-part`} x1="0" y1="0" x2="1" y2="1">
          {dark ? (
            <>
              <stop offset="0" stopColor="#4A525E" />
              <stop offset="0.45" stopColor="#353C46" />
              <stop offset="1" stopColor="#272D35" />
            </>
          ) : film ? (
            <>
              <stop offset="0" stopColor="#CFE3F2" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#A9C6DC" stopOpacity="0.35" />
              <stop offset="1" stopColor="#CFE3F2" stopOpacity="0.5" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#F4F1EA" />
              <stop offset="0.5" stopColor="#E2DDD3" />
              <stop offset="1" stopColor="#C8C2B6" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`${P}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${P}-steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#56677D" />
          <stop offset="1" stopColor="#263241" />
        </linearGradient>
        <radialGradient id={`${P}-dent`}>
          <stop offset="0" stopColor="#5E564A" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#8A8174" stopOpacity="0.2" />
          <stop offset="1" stopColor="#8A8174" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${P}-burn`}>
          <stop offset="0" stopColor="#1A0F08" />
          <stop offset="0.35" stopColor="#4A2A12" stopOpacity="0.9" />
          <stop offset="0.75" stopColor="#8C5A2B" stopOpacity="0.45" />
          <stop offset="1" stopColor="#B88A55" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${P}-halo`}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#E8F2FA" stopOpacity="0.35" />
          <stop offset="1" stopColor="#E8F2FA" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${P}-cav`}>
          <rect x="30" y="30" width="180" height="100" rx="7" />
        </clipPath>
      </defs>
      <rect width="240" height="160" fill="#1E2329" />
      <path d="M0 152H240" stroke="#FFFFFF" strokeOpacity="0.05" />
      {DRAW[variant](k, P)}
    </svg>
  );
}

/** Flat moulded plaque with a gate tab on the left and a soft highlight. */
const plaque = (P: string, children?: ReactNode) => (
  <g>
    <rect x="20" y="74" width="12" height="12" rx="2" fill={`url(#${P}-part)`} opacity="0.9" />
    <rect x="30" y="30" width="180" height="100" rx="7" fill={`url(#${P}-part)`} />
    <rect x="30" y="30" width="180" height="100" rx="7" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" />
    <g clipPath={`url(#${P}-cav)`}>
      <path d="M60 30L110 30L70 130L20 130Z" fill={`url(#${P}-sheen)`} opacity="0.5" />
      {children}
    </g>
  </g>
);

/** Extrusion die block on the left edge. */
const die = (P: string, y = 48, h = 64) => (
  <g>
    <rect x="4" y={y} width="34" height={h} rx="3" fill={`url(#${P}-steel)`} stroke="#6B7C92" />
    <rect x="34" y={y + 6} width="6" height={h - 12} fill="#3A4859" />
  </g>
);

const DRAW: Record<CloseupDefect, (s: number, P: string) => ReactNode> = {
  'short-shot': (s, P) => {
    const xe = 210 - 115 * s;
    const b = 22 * Math.min(1, s * 3);
    return (
      <g>
        <rect x="30" y="30" width="180" height="100" rx="7" fill="none" stroke="#8FB3D1" strokeOpacity="0.55" strokeDasharray="4 4" />
        {[150, 170, 190].map((x) => <path key={x} d={`M${x} 40V120`} stroke="#8FB3D1" strokeOpacity="0.4" strokeDasharray="3 4" />)}
        <g clipPath={`url(#${P}-cav)`}>
          <path d={`M20 30H${f(xe - b)}Q${f(xe + b * 0.6)} 80 ${f(xe - b)} 130H20Z`} fill={`url(#${P}-part)`} />
          <path d="M60 30L110 30L70 130L20 130Z" fill={`url(#${P}-sheen)`} opacity="0.5" />
          {[150, 170, 190].map((x) => (x < xe - b ? <path key={x} d={`M${x} 40V120`} stroke="#B9B2A5" strokeWidth="3" /> : null))}
        </g>
        <rect x="20" y="74" width="12" height="12" rx="2" fill={`url(#${P}-part)`} />
      </g>
    );
  },
  flash: (s, P) => {
    const w = 16 * s;
    let top = 'M36 30';
    for (let x = 36; x <= 204; x += 6) top += `L${x} ${f(30 - w * (0.55 + 0.45 * rnd(x)))}`;
    top += 'L204 30Z';
    let right = 'M210 36';
    for (let y = 36; y <= 124; y += 6) right += `L${f(210 + w * (0.55 + 0.45 * rnd(y + 300)))} ${y}`;
    right += 'L210 124Z';
    return (
      <g>
        <g fill="#F3EFE7" fillOpacity="0.6" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="0.6">
          <path d={top} />
          <path d={right} />
        </g>
        {plaque(P, (
          <g>
            <path d="M30 30H210V130" fill="none" stroke="#8C8478" strokeOpacity="0.6" strokeDasharray="2 3" />
            <circle cx="150" cy="95" r={f(6 + 5 * s)} fill="#F3EFE7" opacity={0.75 * s} />
            <circle cx="150" cy="95" r="6" fill="#D2CCC0" stroke="#A39B8E" />
          </g>
        ))}
      </g>
    );
  },
  'sink-marks': (s, P) => (
    <g>
      {plaque(P, (
        <g>
          <path d="M120 32V128" stroke="#8C8478" strokeOpacity="0.45" strokeDasharray="3 4" />
          <circle cx="175" cy="80" r="12" fill="none" stroke="#8C8478" strokeOpacity="0.45" strokeDasharray="3 4" />
          <ellipse cx="120" cy="80" rx={f(6 + 9 * s)} ry="48" fill={`url(#${P}-dent)`} opacity={s} />
          <circle cx="175" cy="80" r={f(9 + 9 * s)} fill={`url(#${P}-dent)`} opacity={s} />
          {[46, 62, 78, 94, 110].map((y) => (
            <path key={y} d={`M30 ${y}H${f(104 - 8 * s)}Q120 ${f(y + 9 * s)} ${f(136 + 8 * s)} ${y}H${f(163 - 6 * s)}Q175 ${f(y + (Math.abs(y - 80) < 14 ? 8 * s : 0))} ${f(187 + 6 * s)} ${y}H210`} fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.2" />
          ))}
        </g>
      ))}
    </g>
  ),
  warpage: (s, P) => {
    const L = 34 * s;
    const lo = 112;
    return (
      <g>
        <rect x="10" y={lo} width="220" height="30" fill={`url(#${P}-steel)`} opacity="0.55" />
        <path d={`M20 ${lo - 12}H220`} stroke="#8FB3D1" strokeOpacity="0.7" strokeDasharray="4 4" />
        <path d={`M20 ${f(lo - L)}Q120 ${f(lo + L)} 220 ${f(lo - L)}L220 ${f(lo - L - 12)}Q120 ${f(lo + L - 12)} 20 ${f(lo - L - 12)}Z`} fill={`url(#${P}-part)`} stroke="#FFFFFF" strokeOpacity="0.3" />
        {s > 0.08 && (
          <g stroke="#F7782A" strokeWidth="1.5" fill="#F7782A">
            <path d={`M28 ${lo}V${f(lo - L + 3)}`} />
            <path d={`M24 ${f(lo - L + 7)}l4 -5l4 5z`} />
            <path d={`M212 ${lo}V${f(lo - L + 3)}`} />
            <path d={`M208 ${f(lo - L + 7)}l4 -5l4 5z`} />
          </g>
        )}
      </g>
    );
  },
  'weld-lines': (s, P) => (
    <g>
      {plaque(P, (
        <g>
          {[56, 68, 92, 104].map((y) => <path key={y} d={`M36 ${y}H60`} stroke="#8C8478" strokeOpacity="0.35"/>)}
          <path d="M101 80H210" stroke="#5E564A" strokeOpacity={0.12 + 0.6 * s} strokeWidth={f(0.8 + 1.2 * s)} />
          <path d={`M210 ${f(80 - 4 * s)}L${f(210 - 7 * s)} 80L210 ${f(80 + 4 * s)}Z`} fill="#1E2329" />
        </g>
      ))}
      <circle cx="90" cy="80" r="12" fill="#1E2329" stroke="#FFFFFF" strokeOpacity="0.3" />
    </g>
  ),
  'burn-marks': (s, P) => (
    <g>
      {plaque(P, (
        <g>
          <circle cx="208" cy="34" r={f(12 + 36 * s)} fill={`url(#${P}-burn)`} opacity={Math.min(1, s * 1.3)} />
          {Array.from({ length: Math.round(10 * s) }, (_, i) => (
            <circle key={i} cx={f(190 + 18 * rnd(i + 40))} cy={f(34 + 22 * rnd(i + 80))} r={f(0.8 + 1.2 * rnd(i))} fill="#120A05" />
          ))}
        </g>
      ))}
    </g>
  ),
  splay: (s, P) => (
    <g>
      {plaque(P, (
        <g stroke="#E9EEF3" strokeLinecap="round">
          {Array.from({ length: Math.round(34 * s) }, (_, i) => {
            const y = 36 + 88 * rnd(i + 7);
            const x = 40 + 150 * rnd(i + 19);
            const len = 8 + 22 * rnd(i + 31);
            const dy = ((y - 80) / 80) * len * 0.35;
            return <path key={i} d={`M${f(x)} ${f(y)}l${f(len)} ${f(dy)}`} strokeOpacity={0.45 + 0.45 * rnd(i + 3)} strokeWidth={f(0.6 + 0.9 * rnd(i + 5))} />;
          })}
        </g>
      ))}
    </g>
  ),
  'jetting-flow-marks': (s, P) => {
    const len = 20 + 160 * s;
    const pts = edge(32, Math.round(32 + len), (x) => 80 + 11 * Math.sin((x - 32) / 7) * Math.min(1, (x - 32) / 20));
    return (
      <g>
        {plaque(P, (
          <g opacity={Math.min(1, s * 1.6)}>
            <path d={`M32 80${pts}`} fill="none" stroke="#B3AB9D" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M32 80${pts}`} fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.5" />
          </g>
        ))}
      </g>
    );
  },
  'brittle-parts': (s, P) => {
    const len = 4 + 44 * s;
    let crack = 'M92 112';
    for (let i = 1; i <= 8; i++) crack += `L${f(92 + (len / 8) * i)} ${f(112 - (len / 8) * i * 0.55 + (rnd(i) - 0.5) * 6)}`;
    return (
      <g>
        <rect x="10" y="112" width="220" height="30" fill={`url(#${P}-steel)`} opacity="0.55" />
        <path d="M40 112V58H92V112Z" fill={`url(#${P}-part)`} />
        <path d="M92 112V96H178L196 82V96L182 112Z" fill={`url(#${P}-part)`} />
        <path d="M40 58H92" stroke="#FFFFFF" strokeOpacity="0.4" />
        <ellipse cx="96" cy="108" rx={f(8 + 20 * s)} ry={f(5 + 10 * s)} fill="#FFFFFF" opacity={0.35 * s} />
        <path d={crack} fill="none" stroke="#2A2118" strokeWidth={f(1 + 1.4 * s)} strokeLinejoin="bevel" />
      </g>
    );
  },
  'black-specks-molding': (s, P) => (
    <g>
      {plaque(P, (
        <g>
          {Array.from({ length: Math.round(32 * s) }, (_, i) => (
            <circle key={i} cx={f(38 + 165 * rnd(i + 11))} cy={f(36 + 90 * rnd(i + 23))} r={f(0.7 + 1.8 * rnd(i + 41))} fill={rnd(i + 2) > 0.5 ? '#1A120B' : '#4A2E17'} />
          ))}
        </g>
      ))}
    </g>
  ),
  'melt-fracture': (s, P) => {
    const sh = 2.2 * Math.max(0, Math.min(1, (s - 0.15) / 0.35));
    const gross = Math.max(0, (s - 0.5) * 2);
    const y = (base: number, ph: number) => (x: number) =>
      base + sh * Math.sin(x * 1.3 + ph) + gross * (13 * Math.sin((x - 40) / 13 + ph) * (0.6 + 0.4 * Math.sin(x / 5.3)) + 4 * Math.sin(x / 3.1));
    const top = edge(40, 236, y(62, 0));
    const bot = edge(40, 236, y(98, 1.7)).split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('');
    return (
      <g>
        <path d={`M40 62${top}${bot}Z`} fill={`url(#${P}-part)`} />
        <path d={`M40 70H236`} stroke="#FFFFFF" strokeOpacity={0.35 * (1 - gross)} strokeWidth="2" />
        {die(P)}
      </g>
    );
  },
  'die-lines': (s, P) => {
    const n = 1 + Math.round(4 * s);
    const ys = [72, 92, 60, 104, 83].slice(0, n);
    return (
      <g>
        <rect x="40" y="48" width="196" height="64" fill={`url(#${P}-part)`} />
        <path d="M40 54H236" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="3" />
        {ys.map((y) => <path key={y} d={`M40 ${y}H236`} stroke="#6E6658" strokeOpacity={0.15 + 0.6 * s} strokeWidth={f(0.7 + 0.8 * s)} />)}
        {die(P, 40, 80)}
        {ys.map((y) => <circle key={y} cx="41" cy={y} r={f(1 + 2.5 * s)} fill="#7A5A35" opacity={s} />)}
      </g>
    );
  },
  surging: (s, P) => {
    const a = 12 * s;
    const top = edge(40, 236, (x) => 62 - a * Math.sin((x - 40) / 13));
    const bot = edge(40, 236, (x) => 98 + a * Math.sin((x - 40) / 13)).split('L').filter(Boolean).reverse().map((p) => `L${p}`).join('');
    const tr = edge(20, 220, (x) => 140 - a * 0.7 * Math.sin((x - 20) / 13 + 0.8), 3);
    return (
      <g>
        <path d={`M40 62${top}${bot}Z`} fill={`url(#${P}-part)`} />
        <path d={`M40 70H236`} stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2" />
        {die(P)}
        <path d={`M20 140${tr}`} fill="none" stroke="#F7782A" strokeWidth="1.5" />
        <path d="M20 140H220" stroke="#FFFFFF" strokeOpacity="0.15" strokeDasharray="2 3" />
      </g>
    );
  },
  'bubbles-extrusion': (s, P) => (
    <g>
      <circle cx="120" cy="80" r="62" fill={`url(#${P}-part)`} />
      <circle cx="120" cy="80" r="62" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" />
      <path d="M78 46A54 54 0 0 1 132 26" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="3" />
      <ellipse cx="121" cy="81" rx={f(14 * s)} ry={f(9 * s)} fill="#1E2329" opacity={s > 0.35 ? 1 : 0} />
      {Array.from({ length: Math.round(24 * s) }, (_, i) => {
        const a = rnd(i + 5) * Math.PI * 2;
        const r = 18 + 38 * rnd(i + 9);
        return <circle key={i} cx={f(120 + r * Math.cos(a))} cy={f(80 + r * Math.sin(a))} r={f(1.2 + 3 * rnd(i + 13))} fill="#FFFFFF" fillOpacity="0.35" stroke="#7D7466" strokeWidth="0.7" />;
      })}
    </g>
  ),
  gels: (s, P) => (
    <g>
      <rect x="10" y="22" width="220" height="116" fill={`url(#${P}-part)`} />
      <path d="M10 22H230M10 138H230" stroke="#CFE3F2" strokeOpacity="0.4" />
      <path d="M40 22L80 22L50 138L10 138Z" fill="#FFFFFF" opacity="0.08" />
      {Array.from({ length: Math.round(18 * s) }, (_, i) => {
        const x = 24 + 190 * rnd(i + 17);
        const y = 32 + 96 * rnd(i + 29);
        const r = 2 + 3 * rnd(i + 37);
        return (
          <g key={i}>
            <ellipse cx={f(x - r * 2)} cy={f(y)} rx={f(r * 3)} ry={f(r * 0.6)} fill="#FFFFFF" opacity="0.18" />
            <circle cx={f(x)} cy={f(y)} r={f(r * 2.2)} fill={`url(#${P}-halo)`} />
            <circle cx={f(x)} cy={f(y)} r={f(r * 0.7)} fill="#F4F8FB" stroke="#8FA9BE" strokeWidth="0.5" />
          </g>
        );
      })}
    </g>
  ),
  'dimensions-off': (s, P) => {
    const rx = 52 + 9 * s;
    const ry = 52 - 8 * s;
    const ox = 7 * s;
    return (
      <g>
        <circle cx="120" cy="80" r="48" fill="none" stroke="#8FB3D1" strokeOpacity="0.6" strokeDasharray="3 3" />
        <circle cx="120" cy="80" r="56" fill="none" stroke="#8FB3D1" strokeOpacity="0.6" strokeDasharray="3 3" />
        <path d={`M${f(120 - rx)} 80a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0ZM${f(120 + ox - 38)} 80a38 ${f(38 - 4 * s)} 0 1 1 76 0a38 ${f(38 - 4 * s)} 0 1 1 -76 0Z`} fill={`url(#${P}-part)`} fillRule="evenodd" stroke="#FFFFFF" strokeOpacity="0.3" />
        {s > 0.15 && <path d={`M${f(120 + rx)} 80h8`} stroke="#F7782A" strokeWidth="2" />}
      </g>
    );
  },
};

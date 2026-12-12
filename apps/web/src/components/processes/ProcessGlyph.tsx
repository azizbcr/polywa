/** Small schematic drawing of each process for index cards. Static SVG, no values. */
const S = { fill: 'none', stroke: '#8FA3BA', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const HOT = '#FF8A2A';
const COLD = '#F7782A';

export function ProcessGlyph({ slug, className = '' }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 160 72" aria-hidden className={className}>
      {GLYPHS[slug] ?? GLYPHS['injection-molding']}
    </svg>
  );
}

const barrel = (x: number, w: number) => (
  <>
    <rect x={x} y="30" width={w} height="14" rx="3" {...S} />
    <path d={`M${x + 4} 37${Array.from({ length: Math.floor((w - 8) / 8) }, () => 'l4-4 4 4').join('')}`} {...S} strokeWidth="1.5" stroke="#5B6B80" />
    <path d={`M${x + 8} 22h12l-4 8h-4z`} {...S} />
  </>
);

const GLYPHS: Record<string, React.ReactNode> = {
  extrusion: (
    <>
      {barrel(8, 80)}
      <path d="M88 28h8l4 5v8l-4 5h-8z" {...S} />
      <rect x="100" y="34" width="54" height="6" rx="3" fill={COLD} />
      <rect x="100" y="34" width="14" height="6" fill={HOT} />
    </>
  ),
  'injection-molding': (
    <>
      {barrel(6, 70)}
      <path d="M76 34h8v6h-8z" fill={HOT} />
      <rect x="86" y="14" width="26" height="46" rx="2" {...S} />
      <rect x="112" y="14" width="26" height="46" rx="2" {...S} />
      <path d="M100 26h24v22h-24z" fill={COLD} />
      <path d="M144 30v14M138 37h12" {...S} />
    </>
  ),
  'twin-screw-compounding': (
    <>
      <rect x="10" y="22" width="110" height="30" rx="4" {...S} />
      <path d={`M14 32${Array.from({ length: 12 }, () => 'l4-4 4 4').join('')}`} {...S} strokeWidth="1.5" stroke="#5B6B80" />
      <path d={`M14 44${Array.from({ length: 12 }, () => 'l4 4 4-4').join('')}`} {...S} strokeWidth="1.5" stroke="#5B6B80" />
      <path d="M22 12h12l-4 10h-4zM60 12h12l-4 10h-4z" {...S} />
      {[126, 136, 146].map((x) => <rect key={x} x={x} y="34" width="6" height="6" rx="2" fill={COLD} />)}
    </>
  ),
  'blow-molding': (
    <>
      <rect x="40" y="8" width="36" height="58" rx="3" {...S} />
      <rect x="84" y="8" width="36" height="58" rx="3" {...S} />
      <path d="M74 14h12v8q14 6 14 20v18q0 4-4 4H64q-4 0-4-4V42q0-14 14-20z" fill={COLD} opacity="0.85" />
      <path d="M80 2v12" {...S} stroke={HOT} />
    </>
  ),
  thermoforming: (
    <>
      <path d="M20 10h120" {...S} stroke={HOT} strokeWidth="3" />
      <path d="M26 16l4 4M50 16l4 4M74 16l4 4M98 16l4 4M122 16l4 4" {...S} stroke={HOT} strokeWidth="1.5" />
      <path d="M14 32h30q6 0 8 6l6 16h44l6-16q2-6 8-6h30" fill="none" stroke={COLD} strokeWidth="4" strokeLinejoin="round" />
      <path d="M40 40h18l4 12h36l4-12h18v24H40z" {...S} />
    </>
  ),
  'rotational-molding': (
    <>
      <rect x="54" y="18" width="52" height="38" rx="10" {...S} />
      <rect x="60" y="24" width="40" height="26" rx="7" fill={COLD} opacity="0.8" />
      <path d="M36 37a44 22 0 0 1 22-26" {...S} />
      <path d="M58 11l-6 1 2 6" {...S} />
      <path d="M124 37a44 22 0 0 1-22 26" {...S} />
      <path d="M102 63l6-1-2-6" {...S} />
    </>
  ),
  'compression-molding': (
    <>
      <rect x="40" y="6" width="80" height="12" rx="2" {...S} />
      <path d="M80 18v6M64 24h32v12H64z" {...S} />
      <path d="M50 40h12v-4h36v4h12v22H50z" {...S} />
      <rect x="66" y="40" width="28" height="6" rx="1" fill={HOT} />
      <path d="M80 0v4" {...S} />
    </>
  ),
  'transfer-molding': (
    <>
      <path d="M72 4h16v18H72z" {...S} />
      <path d="M76 8h8" {...S} />
      <rect x="66" y="22" width="28" height="10" rx="2" fill={HOT} />
      <path d="M80 32v8" stroke={HOT} strokeWidth="4" />
      <rect x="44" y="40" width="72" height="24" rx="2" {...S} />
      <rect x="56" y="46" width="48" height="12" rx="2" fill={COLD} />
    </>
  ),
  'composite-processing': (
    <>
      <path d="M14 56h132" {...S} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M28 ${50 - i * 5}h104`} stroke={i % 2 ? '#8FB3D1' : COLD} strokeWidth="3" />)}
      <path d="M20 54q0-26 20-26h80q20 0 20 26" {...S} strokeDasharray="4 3" />
      <path d="M80 28V12M74 16l6-6 6 6" {...S} stroke={HOT} />
    </>
  ),
};

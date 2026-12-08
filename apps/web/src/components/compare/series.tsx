export const SERIES = ['var(--pw-series-1)', 'var(--pw-series-2)', 'var(--pw-series-3)', 'var(--pw-series-4)'];
/** Marker shape per slot: identity never rests on colour alone. */
export const SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;

export function Marker({ shape, x, y, r, color }: { shape: (typeof SHAPES)[number]; x: number; y: number; r: number; color: string }) {
  const ring = { fill: color, stroke: 'var(--pw-surface)', strokeWidth: 2 };
  if (shape === 'circle') return <circle cx={x} cy={y} r={r} {...ring} />;
  if (shape === 'square') return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={1.5} {...ring} />;
  if (shape === 'triangle') return <polygon points={`${x},${y - r * 1.2} ${x + r * 1.1},${y + r * 0.8} ${x - r * 1.1},${y + r * 0.8}`} {...ring} />;
  return <polygon points={`${x},${y - r * 1.25} ${x + r * 1.25},${y} ${x},${y + r * 1.25} ${x - r * 1.25},${y}`} {...ring} />;
}

export function SeriesKey({ slot }: { slot: number }) {
  return (
    <svg aria-hidden width={14} height={14} viewBox="0 0 14 14" className="inline-block shrink-0 overflow-visible">
      <Marker shape={SHAPES[slot]!} x={7} y={7} r={4.5} color={SERIES[slot]!} />
    </svg>
  );
}

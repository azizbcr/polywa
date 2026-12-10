import type { RadarAxis } from '@/lib/compare/compare';
import { Marker, SERIES, SHAPES } from './series';

/** Hand-rolled SVG radar (no chart dependency). Each vertex carries a native tooltip with the raw value. */
export function RadarChart({ axes, series, format, labelClassName = 'text-[13px]' }: { axes: RadarAxis[]; series: string[]; format: (n: number) => string; labelClassName?: string }) {
  const W = 600;
  const H = 380;
  const cx = W / 2;
  const cy = H / 2;
  const R = 140;
  const angle = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / axes.length;
  const pt = (i: number, r: number) => [cx + R * r * Math.cos(angle(i)), cy + R * r * Math.sin(angle(i))] as const;
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[40rem] overflow-visible" role="img" aria-label={axes.map((a) => a.name).join(', ')}>
      {rings.map((r) => (
        <polygon key={r} points={axes.map((_, i) => pt(i, r).join(',')).join(' ')} fill="none" stroke="var(--pw-border)" strokeWidth={1} />
      ))}
      {axes.map((a, i) => {
        const [x, y] = pt(i, 1);
        const [lx, ly] = pt(i, 1.12);
        const cos = Math.cos(angle(i));
        const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
        return (
          <g key={a.key}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--pw-border)" strokeWidth={1} />
            <text x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" className={`fill-[var(--pw-text-muted)] ${labelClassName}`}>
              {a.name}
            </text>
          </g>
        );
      })}
      {series.map((name, s) => (
        <g key={name}>
          <polygon
            points={axes.map((a, i) => pt(i, a.scaled[s]!).join(',')).join(' ')}
            fill={SERIES[s]}
            fillOpacity={0.08}
            stroke={SERIES[s]}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {axes.map((a, i) => {
            const [x, y] = pt(i, a.scaled[s]!);
            return (
              <g key={a.key} className="cursor-default">
                <title>{`${name} · ${a.name}: ${format(a.raw[s]!)}${a.unit ? ` ${a.unit}` : ''}`}</title>
                <circle cx={x} cy={y} r={12} fill="transparent" />
                <Marker shape={SHAPES[s]!} x={x} y={y} r={4.5} color={SERIES[s]!} />
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

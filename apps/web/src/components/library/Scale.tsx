import { Reveal } from '@/components/brand/Reveal';

/**
 * A measuring scale with every sourced grade marked on it: the library's values read as positions, the
 * way a technician reads a density column or a hot-stage thermometer. Labels are stacked on up to three
 * rows so neighbours never overlap. Filled grades in orange, unfilled in ink. The axis draws itself on view.
 */
export function Scale({ title, unit, min, max, step, label, marks, note }: {
  title: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  label: number;
  marks: { v: number; text: string; filled: boolean }[];
  note?: string;
}) {
  const W = 1000;
  const x = (v: number) => 20 + ((v - min) / (max - min)) * (W - 40);
  // Grades at the same value share one mark ("PP-H · PP-B · PP-R").
  const merged: { v: number; text: string; filled: boolean }[] = [];
  for (const m of [...marks].sort((a, b) => a.v - b.v)) {
    const same = merged.find((g) => g.v === m.v && g.filled === m.filled);
    if (same) same.text += ` · ${m.text}`;
    else merged.push({ ...m });
  }
  const sorted = merged;
  // Labels run right from their mark; each goes on the lowest row where it clears the previous label.
  const rowEnd = [-1e9, -1e9, -1e9, -1e9];
  const placed = sorted.map((m) => {
    const px = x(m.v);
    const w = m.text.length * 7.8 + 12;
    let row = rowEnd.findIndex((end) => px > end);
    if (row < 0) row = rowEnd.length - 1;
    rowEnd[row] = px + w;
    return { ...m, px, row };
  });
  const ticks: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(Number(v.toFixed(4)));
  const fmtTick = (v: number) => (Number.isInteger(label) ? String(Math.round(v)) : v.toFixed(2));
  return (
    <Reveal as="figure" className="min-w-0">
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="font-display text-lg font-bold text-fg">{title}</span>
        <span className="font-mono text-xs text-fg-muted">{unit}</span>
      </figcaption>
      <div className="mt-2 overflow-x-auto">
        <svg viewBox={`0 0 ${W} 176`} className="block h-auto w-full min-w-[720px]" role="img" aria-label={`${title}: ${sorted.map((m) => `${m.text} ${m.v}`).join(', ')} ${unit}`}>
          <line x1="20" x2={W - 20} y1="130" y2="130" stroke="currentColor" className="plot-line text-fg" pathLength={1} style={{ ['--len' as string]: 1 }} strokeWidth="1.5" />
          {ticks.map((v) => {
            const major = Math.abs(v / label - Math.round(v / label)) < 1e-6;
            return (
              <g key={v}>
                <line x1={x(v)} x2={x(v)} y1="130" y2={major ? 140 : 135} stroke="currentColor" className="text-fg-muted" strokeWidth="1" />
                {major && <text x={x(v)} y="158" textAnchor="middle" className="fill-fg-muted font-mono" fontSize="13">{fmtTick(v)}</text>}
              </g>
            );
          })}
          {placed.map((m, i) => {
            const y = 112 - m.row * 26;
            return (
              <g key={i} className={m.filled ? 'text-primary' : 'text-fg'}>
                <line x1={m.px} x2={m.px} y1={y + 4} y2="130" stroke="currentColor" strokeWidth="1" strokeDasharray={m.row ? '2 3' : undefined} />
                <circle cx={m.px} cy="130" r="3.5" fill="currentColor" />
                <text x={m.px + 4} y={y} fill="currentColor" className="font-mono" fontSize="13">{m.text}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {note && <p className="mt-1 font-mono text-xs text-fg-muted">{note}</p>}
    </Reveal>
  );
}

/** Keyframes that show stage i only during its window of a looping cycle (percent of `cycle` seconds). */
export function phaseCss(prefix: string, windows: [number, number][], cycle: number) {
  return windows
    .map(([a, b], i) => {
      const on = `${a === 0 ? 0 : a + 0.01}%,${b === 100 ? 100 : b - 0.01}%{opacity:1}`;
      const pre = a > 0 ? `0%,${a}%{opacity:0}` : '';
      const post = b < 100 ? `${b}%,100%{opacity:0}` : '';
      return `@keyframes ${prefix}-s${i}{${pre}${on}${post}}.${prefix} .${prefix}-s${i}{animation:${prefix}-s${i} ${cycle}s linear infinite}`;
    })
    .join('\n');
}

/** The current phase name and a row of progress ticks, drawn inside a machine SVG. */
export function PhaseCaption({ prefix, stages, x, y }: { prefix: string; stages: string[]; x: number; y: number }) {
  return (
    <g fontFamily="var(--font-display), system-ui, sans-serif">
      {stages.map((s, i) => (
        <g key={s} className={`${prefix}-s${i}`} opacity="0">
          <text x={x} y={y} fontSize="17" fontWeight="700" fill="#E8EEF5">
            {s}
          </text>
        </g>
      ))}
      {stages.map((s, i) => (
        <g key={`d${s}`}>
          <rect x={x + i * 19} y={y + 12} width="15" height="4" rx="2" fill="#263244" />
          <rect className={`${prefix}-s${i}`} opacity="0" x={x + i * 19} y={y + 12} width="15" height="4" rx="2" fill="#F7782A" />
        </g>
      ))}
    </g>
  );
}

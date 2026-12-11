import type { AdditiveEffect, EffectTrend } from '@polywa/content';

const COLOR: Record<EffectTrend, string> = { up: '#5B9BFF', down: '#FF9A62', mixed: '#F5B544', little: '#5B6B80' };

/**
 * One glance at what an additive does: the base polymer in the middle, one spoke per property area.
 * Arrows point out when the area tends to rise, in when it tends to fall, both ways when it depends,
 * and a dot when it barely changes. Directions only, no magnitudes.
 */
export function EffectCompass({ effects, names, trendNames, center, title, subtitle }: { effects: AdditiveEffect[]; names: Record<string, string>; trendNames: Record<EffectTrend, string>; center: string; title: string; subtitle?: string }) {
  const W = 520;
  const cx = W / 2;
  const cy = 190;
  const r0 = 48;
  const r1 = 104;
  const n = effects.length;
  return (
    <figure className="ec rounded-xl border border-white/10 bg-[radial-gradient(120%_90%_at_50%_45%,#132033_0%,#0A0F16_70%)] p-3">
      <style>{`.ec .ec-arrow{animation:ec-pulse 2.4s ease-in-out infinite}@keyframes ec-pulse{0%,100%{opacity:.75}50%{opacity:1}}@media (prefers-reduced-motion: reduce){.ec .ec-arrow{animation:none}}`}</style>
      <svg viewBox={`0 -40 ${W} 420`} className="block w-full" role="img" aria-label={`${title}. ${effects.map((e) => `${names[e.area]}: ${trendNames[e.trend]}`).join(', ')}`}>
        <defs>
          <radialGradient id="ec-core">
            <stop offset="0" stopColor="#22D3EE" stopOpacity="0.35" />
            <stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* the additive's name, so the figure still says what it shows when shared on its own */}
        <text x="14" y="-12" fill="#E8EEF5" fontSize="20" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{title}</text>
        {subtitle && <text x="14" y="8" fill="#93A3B5" fontSize="12" fontFamily="var(--font-sans, sans-serif)">{subtitle}</text>}
        <circle cx={cx} cy={cy} r={r1 + 14} fill="none" stroke="#FFFFFF" strokeOpacity="0.06" />
        <circle cx={cx} cy={cy} r={r0 + 26} fill="url(#ec-core)" />
        <circle cx={cx} cy={cy} r={r0} fill="#0E1C2E" stroke="#22D3EE" strokeOpacity="0.5" />
        <text x={cx} y={cy + 5} textAnchor="middle" fill="#E8EEF5" fontSize="13" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{center}</text>
        {effects.map((e, i) => {
          const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
          const ux = Math.cos(a);
          const uy = Math.sin(a);
          const p = (r: number) => [cx + ux * r, cy + uy * r] as const;
          const [x0, y0] = p(r0 + 8);
          const [x1, y1] = p(r1);
          const [lx, ly] = p(r1 + 26);
          const c = COLOR[e.trend];
          const head = (x: number, y: number, dir: 1 | -1) => {
            const bx = x - ux * 10 * dir;
            const by = y - uy * 10 * dir;
            return `M${x} ${y}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z`;
          };
          const anchor = Math.abs(ux) < 0.25 ? 'middle' : ux > 0 ? 'start' : 'end';
          return (
            <g key={e.area}>
              <path d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="8" strokeLinecap="round" />
              {e.trend === 'little' ? (
                <circle cx={(x0 + x1) / 2} cy={(y0 + y1) / 2} r="4" fill={c} />
              ) : (
                <g className="ec-arrow" style={{ animationDelay: `${i * 0.15}s` }}>
                  <path d={`M${x0} ${y0}L${x1} ${y1}`} stroke={c} strokeWidth="3" strokeLinecap="round" />
                  {(e.trend === 'up' || e.trend === 'mixed') && <path d={head(x1, y1, 1)} fill={c} />}
                  {(e.trend === 'down' || e.trend === 'mixed') && <path d={head(x0, y0, -1)} fill={c} />}
                </g>
              )}
              <text x={lx} y={ly - 4} textAnchor={anchor} fill="#E8EEF5" fontSize="13" fontWeight="600" fontFamily="var(--font-sans, sans-serif)">{names[e.area]}</text>
              <text x={lx} y={ly + 12} textAnchor={anchor} fill={c} fontSize="11.5" fontFamily="var(--font-sans, sans-serif)">{trendNames[e.trend]}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

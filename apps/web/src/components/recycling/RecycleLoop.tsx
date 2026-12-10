/**
 * The life of a recycled polymer as a loop: pellets, part, use, collection, reprocessing, back to pellets.
 * A marker runs round the loop; each lap the trail warms slightly to stand for added heat history.
 * Pure SVG + CSS, schematic.
 */
export function RecycleLoop({ center, stations, note }: { center: string; stations: [string, string, string, string, string]; note: string }) {
  const cx = 210;
  const cy = 170;
  const R = 112;
  const pos = (i: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / 5;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a), Math.cos(a)] as const;
  };
  const icons = [
    // pellets
    <g key="p" fill="#22D3EE">{[[-6, -3], [4, -5], [-2, 5], [7, 4]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4.5" ry="3.2" />)}</g>,
    // bottle / part
    <path key="b" d="M-5 10v-11q0-4 3-6v-4h4v4q3 2 3 6v11z" fill="#5B9BFF" />,
    // use: hand-ish cup
    <path key="u" d="M-8-4h16l-2 12h-12z M8-1h3q2 3-1 5h-2" fill="none" stroke="#E8EEF5" strokeWidth="2" strokeLinejoin="round" />,
    // collection bin
    <g key="c"><path d="M-8-4h16l-2 14h-12z" fill="#34D399" /><path d="M-10-7h20" stroke="#34D399" strokeWidth="2.5" /><path d="M-3-1v8M3-1v8" stroke="#0A0F16" strokeWidth="1.5" /></g>,
    // shredder / extruder
    <g key="r"><rect x="-10" y="-6" width="20" height="12" rx="3" fill="#8FA3BA" /><path d="M-6-6l4 12M0-6l4 12M6-6l2 6" stroke="#1B2430" strokeWidth="1.5" /><circle cx="12" cy="0" r="2.5" fill="#FF8A2A" /></g>,
  ];
  return (
    <figure className="rlp rounded-xl border border-white/10 bg-[radial-gradient(120%_90%_at_50%_45%,#132033_0%,#0A0F16_70%)] p-3">
      <style>{CSS}</style>
      <svg viewBox="-60 0 540 330" className="block w-full" role="img" aria-label={`${center}: ${stations.join(' → ')}`}>
        <defs>
          <linearGradient id="rlp-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22D3EE" />
            <stop offset="1" stopColor="#5B9BFF" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#FFFFFF" strokeOpacity="0.07" strokeWidth="16" />
        <circle className="rlp-trail" cx={cx} cy={cy} r={R} fill="none" stroke="url(#rlp-ring)" strokeWidth="3" strokeDasharray="10 8" transform={`rotate(-90 ${cx} ${cy})`} />
        <g className="rlp-dot" style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' }}>
          <circle cx={cx} cy={cy - R} r="9" className="rlp-heat" fill="#22D3EE" />
          <circle cx={cx} cy={cy - R} r="15" fill="none" stroke="#22D3EE" strokeOpacity="0.35" />
        </g>
        <circle cx={cx} cy={cy} r="46" fill="#0E1C2E" stroke="#22D3EE" strokeOpacity="0.45" />
        <text x={cx} y={cy + 8} textAnchor="middle" fill="#E8EEF5" fontSize="24" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{center}</text>
        {stations.map((s, i) => {
          const [x, y, cos] = pos(i);
          const anchor = Math.abs(cos) < 0.3 ? 'middle' : cos > 0 ? 'start' : 'end';
          const lx = x + (anchor === 'middle' ? 0 : cos > 0 ? 26 : -26);
          const ly = anchor === 'middle' ? (y < cy ? y - 30 : y + 40) : y + 5;
          return (
            <g key={s}>
              <circle cx={x} cy={y} r="21" fill="#0A0F16" stroke="#263244" strokeWidth="2" />
              <g transform={`translate(${x} ${y})`}>{icons[i]}</g>
              <text x={lx} y={ly} textAnchor={anchor} fill="#C9D3DF" fontSize="13" fontWeight="600" fontFamily="var(--font-sans, sans-serif)">{s}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="px-2 pb-1 text-[13px] text-white/60">{note}</figcaption>
    </figure>
  );
}

const CSS = `
.rlp .rlp-dot{animation:rlp-spin 10s linear infinite}
@keyframes rlp-spin{to{transform:rotate(360deg)}}
.rlp .rlp-heat{animation:rlp-heat 30s linear infinite}
@keyframes rlp-heat{0%{fill:#22D3EE}33%{fill:#A3E635}66%{fill:#FBBF24}100%{fill:#FB923C}}
.rlp .rlp-trail{animation:rlp-trail 3s linear infinite}
@keyframes rlp-trail{to{stroke-dashoffset:-36}}
@media (prefers-reduced-motion: reduce){.rlp *{animation:none!important}}
`;

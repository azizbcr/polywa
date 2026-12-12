/**
 * PDCA wheel on a slope: a highlight walks Plan → Do → Check → Act, the dashed ring turns, and the
 * "standard" wedge holds the wheel so it cannot roll back. Pure SVG + CSS, server-rendered.
 */
export function PdcaWheel({ labels }: { labels: { plan: string; do: string; check: string; act: string; wedge: string; caption: string } }) {
  const R = 92;
  const cx = 200;
  const cy = 150;
  // Quadrants clockwise from top-right: Plan (TR), Do (BR), Check (BL), Act (TL).
  const quads = [
    { key: 'plan', a0: -90, label: labels.plan, color: '#5B9BFF', lx: 44, ly: -40 },
    { key: 'do', a0: 0, label: labels.do, color: '#22D3EE', lx: 44, ly: 52 },
    { key: 'check', a0: 90, label: labels.check, color: '#A78BFA', lx: -44, ly: 52 },
    { key: 'act', a0: 180, label: labels.act, color: '#34D399', lx: -44, ly: -40 },
  ];
  const arc = (a0: number) => {
    const r = (d: number) => (d * Math.PI) / 180;
    const x1 = cx + R * Math.cos(r(a0));
    const y1 = cy + R * Math.sin(r(a0));
    const x2 = cx + R * Math.cos(r(a0 + 90));
    const y2 = cy + R * Math.sin(r(a0 + 90));
    return `M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
  };
  return (
    <figure className="pdca">
      <style>{CSS}</style>
      <svg viewBox="0 0 400 300" role="img" aria-label={`PDCA: ${labels.plan}, ${labels.do}, ${labels.check}, ${labels.act}. ${labels.caption}`} className="block w-full">
        <defs>
          <linearGradient id="pdca-slope" x1="0" x2="1">
            <stop offset="0" stopColor="#22D3EE" stopOpacity="0.05" />
            <stop offset="1" stopColor="#22D3EE" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {/* slope */}
        <path d="M10,300 L390,230 L390,300 Z" fill="url(#pdca-slope)" />
        <path d="M10,300 L390,230" stroke="#22D3EE" strokeOpacity="0.6" strokeWidth="2" />
        <g className="pdca-climb">
          {quads.map((q, i) => (
            <path key={q.key} d={arc(q.a0)} fill={q.color} className="pdca-q" style={{ animationDelay: `${i * 2}s` }} />
          ))}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#E8EEF5" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r={R + 10} fill="none" stroke="#22D3EE" strokeWidth="2" strokeDasharray="10 8" className="pdca-ring" />
          <path d={`M${cx - R},${cy} H${cx + R} M${cx},${cy - R} V${cy + R}`} stroke="#0E131A" strokeWidth="3" />
          {quads.map((q, i) => (
            <text key={q.key} x={cx + q.lx} y={cy + q.ly} textAnchor="middle" className="pdca-t" style={{ animationDelay: `${i * 2}s` }}>
              <tspan x={cx + q.lx} dy="0" className="pdca-l">{q.key === 'plan' ? 'P' : q.key === 'do' ? 'D' : q.key === 'check' ? 'C' : 'A'}</tspan>
              <tspan x={cx + q.lx} dy="20" className="pdca-s">{q.label}</tspan>
            </text>
          ))}
          <circle cx={cx} cy={cy} r="7" fill="#0E131A" stroke="#E8EEF5" strokeWidth="2" />
        </g>
        {/* wedge = standard */}
        <g className="pdca-wedge">
          <path d="M92,285 L162,272 L146,240 Z" fill="#FBBF24" />
          <text x="90" y="298" className="pdca-w" transform="rotate(-10 90 298)">{labels.wedge}</text>
        </g>
      </svg>
      <figcaption className="mt-1 text-center text-xs text-[#93A3B5]">{labels.caption}</figcaption>
    </figure>
  );
}

const CSS = `
.pdca .pdca-q{opacity:.18;animation:pdca-q 8s infinite}
@keyframes pdca-q{0%,24%{opacity:.95}25%,100%{opacity:.18}}
.pdca .pdca-t{fill:#E8EEF5;opacity:.55;animation:pdca-t 8s infinite}
@keyframes pdca-t{0%,24%{opacity:1}25%,100%{opacity:.55}}
.pdca .pdca-l{font:700 26px var(--font-display),system-ui,sans-serif}
.pdca .pdca-s{font:600 12px var(--font-sans),system-ui,sans-serif}
.pdca .pdca-w{fill:#FBBF24;font:700 12px var(--font-sans),system-ui,sans-serif}
.pdca .pdca-ring{transform-origin:200px 150px;animation:pdca-spin 16s linear infinite}
@keyframes pdca-spin{to{transform:rotate(360deg)}}
.pdca .pdca-climb{animation:pdca-climb 8s ease-in-out infinite}
@keyframes pdca-climb{0%,80%{transform:translate(0,0)}92%,100%{transform:translate(6px,-2px)}}
`;

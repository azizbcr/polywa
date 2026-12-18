/**
 * A heap of plastic pellets (granül) drawn as SVG: orange, natural and black, the form a polymer
 * arrives in at the factory. Purely decorative. Positions come from a fixed seed so the server
 * render is stable. The pellets in the top half of the heap drop in once on load (see
 * `.pellet-drop` in globals.css).
 */
const W = 1440;
const H = 240;

// Fill colours: [light, dark] per pellet kind, used by one radial gradient each.
const KINDS = [
  ['#FF9A52', '#B94207'],
  ['#FBF8F1', '#B9B1A2'],
  ['#3A3F46', '#0B0C0E'],
  ['#F7782A', '#8F3305'],
] as const;

type Pellet = { x: number; y: number; rx: number; ry: number; rot: number; kind: number; drop: number };

function makePellets(count: number): Pellet[] {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: Pellet[] = [];
  for (let i = 0; i < count; i++) {
    const x = r();
    // Two overlapping mounds, the higher one right of centre.
    const peak = Math.max(Math.exp(-(((x - 0.64) / 0.24) ** 2)), 0.55 * Math.exp(-(((x - 0.22) / 0.2) ** 2)));
    const lift = Math.pow(r(), 2.2) * 165 * peak + r() * 14;
    const y = H - 12 - lift;
    const size = 11 + r() * 6 * (y / H);
    out.push({ x: x * W, y, rx: size * 0.62, ry: size * 0.5, rot: Math.round(r() * 180), kind: Math.floor(r() * KINDS.length), drop: lift > 60 ? Math.round(r() * 900) : -1 });
  }
  // Paint back to front.
  return out.sort((a, b) => a.y - b.y);
}

const PELLETS = makePellets(1100);
const f = (n: number) => Math.round(n * 10) / 10;

export function PelletPile({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={className}>
      <defs>
        {KINDS.map(([light, dark], i) => (
          <radialGradient key={i} id={`pel-${i}`} cx="0.5" cy="0.5" r="0.6" fx="0.36" fy="0.3">
            <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="0.16" stopColor={light} />
            <stop offset="0.72" stopColor={light} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        ))}
      </defs>
      {PELLETS.map((p, i) => {
        const body = (
          <g transform={`translate(${f(p.x)} ${f(p.y)})`}>
            <ellipse cx="0" cy={f(p.ry * 0.5)} rx={f(p.rx)} ry={f(p.ry * 0.8)} fill="#000" opacity="0.2" />
            <ellipse cx="0" cy="0" rx={f(p.rx)} ry={f(p.ry)} transform={`rotate(${p.rot})`} fill={`url(#pel-${p.kind})`} />
          </g>
        );
        return p.drop >= 0 ? (
          <g key={i} className="pellet-drop" style={{ animationDelay: `${p.drop}ms` }}>{body}</g>
        ) : (
          <g key={i}>{body}</g>
        );
      })}
    </svg>
  );
}

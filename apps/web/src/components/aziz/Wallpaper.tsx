import type { Theme, Wall } from './store';

/**
 * The desktop picture: layered dunes under an evening sky, drawn in SVG so it is sharp at any size and costs
 * a few kilobytes. Each layer drifts slowly; colours change with the chosen wallpaper and light/dark mode.
 */

interface Palette { sky: [string, string, string, string]; sun: string; hills: [string, string][] }

const P: Record<Wall, Record<Theme, Palette>> = {
  0: {
    light: { sky: ['#1d2b6b', '#5a37a0', '#d2508a', '#ffa069'], sun: '#ffe0b0', hills: [['#9a55c4', '#61348f'], ['#d8578f', '#7b3184'], ['#ff8a5c', '#b8396f'], ['#3a1d66', '#1a0d3a']] },
    dark: { sky: ['#070b24', '#1e1747', '#5a2462', '#a8486a'], sun: '#ff9f7a', hills: [['#45286e', '#2a1850'], ['#6d2a68', '#3a1748'], ['#a33f63', '#5a1f4c'], ['#160b2c', '#090514']] },
  },
  1: {
    light: { sky: ['#0b3a6e', '#1767b0', '#3fb3d6', '#b5f0e6'], sun: '#eafff9', hills: [['#2a8fc8', '#1a5d99'], ['#1fb3b0', '#11718a'], ['#4fd6b5', '#1b8f86'], ['#0a2b4f', '#061a33']] },
    dark: { sky: ['#020c1d', '#06274a', '#0f5577', '#2a8f9c'], sun: '#a6fff0', hills: [['#0f4a73', '#0a2e4f'], ['#0d6170', '#073f4d'], ['#178a80', '#0b5654'], ['#020d1c', '#01060f']] },
  },
  2: {
    light: { sky: ['#2b2d33', '#4a4d55', '#7c7f88', '#c9c5bf'], sun: '#fff3e2', hills: [['#6b6e76', '#494b52'], ['#8a8c93', '#5b5d64'], ['#b4a89a', '#7a6f64'], ['#1f2024', '#111215']] },
    dark: { sky: ['#0b0c0f', '#17181c', '#2a2b31', '#4a4741'], sun: '#ffcf99', hills: [['#2c2d33', '#1c1d21'], ['#3a3b41', '#25262b'], ['#5a5047', '#352f2a'], ['#08090b', '#030304']] },
  },
};

/** A smooth wave from x = -500 to 2100 (wider than the view so it can drift), closed at the bottom. */
function wave(y: number, amp: number, len: number, phase: number): string {
  let d = `M-500 ${y}`;
  // Alternate crests and troughs (so the joins are smooth), each a little different in height.
  for (let x = -500, i = phase; x < 2100; x += len, i++) {
    const a = amp * (0.75 + 0.35 * Math.sin(i * 1.9)) * (i % 2 === 0 ? 1 : -0.6);
    d += ` C${x + len * 0.36} ${y - a} ${x + len * 0.64} ${y - a} ${x + len} ${y}`;
  }
  return `${d} L2100 1100 L-500 1100 Z`;
}

const LAYERS = [
  { d: wave(600, 70, 520, 0), dur: 64 },
  { d: wave(700, 60, 430, 1), dur: 52 },
  { d: wave(795, 52, 360, 0), dur: 44 },
  { d: wave(905, 40, 300, 1), dur: 38 },
];

export function Wallpaper({ wall, theme }: { wall: Wall; theme: Theme }) {
  const p = P[wall][theme];
  return (
    <div className="ab-wall" aria-hidden data-wall={wall}>
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ab-sky" x1="0" y1="0" x2="0" y2="1">
            {p.sky.map((c, i) => <stop key={i} offset={[0, 0.38, 0.66, 0.92][i]} style={{ stopColor: c }} />)}
          </linearGradient>
          <radialGradient id="ab-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" style={{ stopColor: p.sun, stopOpacity: 0.95 }} />
            <stop offset="0.35" style={{ stopColor: p.sun, stopOpacity: 0.35 }} />
            <stop offset="1" style={{ stopColor: p.sun, stopOpacity: 0 }} />
          </radialGradient>
          {p.hills.map(([a, b], i) => (
            <linearGradient key={i} id={`ab-hill-${i}`} x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0" style={{ stopColor: a }} />
              <stop offset="1" style={{ stopColor: b }} />
            </linearGradient>
          ))}
        </defs>
        <rect width="1600" height="1000" fill="url(#ab-sky)" />
        <g className="ab-stars">
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i * 397) % 1600} cy={(i * 131) % 430} r={i % 5 === 0 ? 1.6 : 0.9} fill="#fff" style={{ animationDelay: `${(i % 7) * 0.7}s` }} />
          ))}
        </g>
        <circle className="ab-sun" cx="1120" cy="610" r="330" fill="url(#ab-sun)" />
        {LAYERS.map((l, i) => (
          <path key={i} className="ab-hill" d={l.d} fill={`url(#ab-hill-${i})`} style={{ animationDuration: `${l.dur}s`, animationDelay: `${-i * 7}s` }} />
        ))}
      </svg>
      <div className="ab-grain" />
    </div>
  );
}

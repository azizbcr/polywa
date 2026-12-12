'use client';

import { useEffect, useRef, useState } from 'react';

type Item = { label: string; count: number };
export type ParetoLabels = { cumulative: string; count: string; drill: string; back: string };

/**
 * Pareto chart: bars sorted high to low grow in when scrolled into view, the cumulative line draws
 * over them. With `drill`, the first bar opens a second-level Pareto (e.g. by cavity).
 */
export function ParetoChart({ title, items, drill, labels, locale }: { title: string; items: Item[]; drill?: { title: string; items: Item[] }; labels: ParetoLabels; locale: string }) {
  const [level, setLevel] = useState<0 | 1>(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const data = [...(level === 0 ? items : drill!.items)].sort((a, b) => b.count - a.count);
  const caption = level === 0 ? title : drill!.title;
  const total = data.reduce((s, x) => s + x.count, 0);
  const max = data[0]?.count ?? 1;
  const nf = new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-GB');
  const W0 = 50, W1 = 600, TOP = 24, BOT = 220;
  const bw = (W1 - W0) / data.length;
  let cum = 0;
  const pts = data.map((x, i) => {
    cum += x.count;
    return [W0 + bw * i + bw / 2, BOT - (cum / total) * (BOT - TOP), Math.round((cum / total) * 100)] as const;
  });

  return (
    <figure ref={ref} className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-display text-lg font-bold">{caption}</span>
        {drill && (
          <button type="button" onClick={() => setLevel(level === 0 ? 1 : 0)} className="rounded-lg border border-[#22D3EE]/50 px-3 py-1.5 text-sm font-semibold text-[#22D3EE] hover:bg-[#22D3EE]/10">
            {level === 0 ? `${labels.drill}: ${drill.title} →` : `← ${labels.back}`}
          </button>
        )}
      </figcaption>
      <svg key={level} viewBox="0 0 640 270" className="mx-auto mt-3 block w-full max-w-3xl" role="img" aria-label={`${caption}: ${data.map((x) => `${x.label} ${x.count}`).join(', ')}`}>
        {[0, 50, 80, 100].map((p) => (
          <g key={p}>
            <line x1={W0} x2={W1} y1={BOT - (p / 100) * (BOT - TOP)} y2={BOT - (p / 100) * (BOT - TOP)} stroke="#263244" strokeDasharray={p === 80 ? '5 4' : undefined} />
            <text x={W1 + 6} y={BOT - (p / 100) * (BOT - TOP) + 4} fontSize="14" fill={p === 80 ? '#FBBF24' : '#93A3B5'}>{p}%</text>
          </g>
        ))}
        {data.map((x, i) => {
          const h = (x.count / max) * (BOT - TOP - 20);
          const isTop = i === 0;
          return (
            <g key={x.label}>
              <rect
                x={W0 + bw * i + bw * 0.14}
                y={BOT - h}
                width={bw * 0.72}
                height={h}
                rx="4"
                fill={isTop ? '#5B9BFF' : '#3B5B8F'}
                className={seen ? 'pa-bar' : 'pa-hide'}
                style={{ animationDelay: `${i * 90}ms` }}
              />
              <text x={W0 + bw * i + bw / 2} y={BOT - h - 6} textAnchor="middle" fontSize="17" fontWeight="700" fill="#E8EEF5" className={seen ? 'pa-fade' : 'pa-hide'} style={{ animationDelay: `${300 + i * 90}ms` }}>{nf.format(x.count)}</text>
              <text x={W0 + bw * i + bw / 2} y={BOT + 20} textAnchor="middle" fontSize={data.length > 5 ? 14 : 16} fill="#C9D3DF">{x.label}</text>
            </g>
          );
        })}
        <polyline points={pts.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#22D3EE" strokeWidth="2.5" pathLength={1} className={seen ? 'pa-line' : 'pa-hide'} />
        {pts.map(([x, y, p], i) => (
          <g key={i} className={seen ? 'pa-fade' : 'pa-hide'} style={{ animationDelay: `${900 + i * 80}ms` }}>
            <circle cx={x} cy={y} r="4.5" fill="#22D3EE" stroke="#0A0F16" strokeWidth="1.5" />
            {i < pts.length - 1 && <text x={x + 6} y={y - 8} fontSize="14" fontWeight="700" fill="#22D3EE" stroke="#0A0F16" strokeWidth="3" paintOrder="stroke">{p}%</text>}
          </g>
        ))}
        <text x={W0} y={BOT + 44} fontSize="14" fill="#93A3B5">▮ {labels.count}   — {labels.cumulative}</text>
      </svg>
      <style>{CSS}</style>
    </figure>
  );
}

const CSS = `
.pa-hide{opacity:0}
.pa-bar{transform-box:fill-box;transform-origin:bottom;animation:pa-grow .7s cubic-bezier(.2,.8,.2,1) both}
@keyframes pa-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.pa-fade{animation:pa-fade .4s ease-out both}
@keyframes pa-fade{from{opacity:0}to{opacity:1}}
.pa-line{stroke-dasharray:1;stroke-dashoffset:1;animation:pa-line 1.2s .6s ease-out forwards}
@keyframes pa-line{to{stroke-dashoffset:0}}
`;

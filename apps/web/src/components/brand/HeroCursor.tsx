'use client';

import { useRef, useState } from 'react';
import { EVENTS, T_MAX, T_MIN, dscGeometry } from './dsc';

/**
 * The hero's only cursor effect, and it carries information: a measuring hairline that follows the mouse
 * across the DSC plot and reads the temperature under it, like the cursor in instrument software.
 * Mouse/pen only (pointer: fine); touch scrolls the page as usual. One state update per frame at most.
 */
export function HeroCursor({ w, h, pad, near, labels }: {
  w: number;
  h: number;
  pad: { l: number; r: number; t: number; b: number };
  near: string;
  labels: { tg: string; tcc: string; tm: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const [pos, setPos] = useState<{ x: number; y: number; t: number; s: number } | null>(null);
  const g = useRef(dscGeometry(w, h, pad)).current;

  function move(e: React.PointerEvent) {
    if (e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = r.width / w;
    const xs = (e.clientX - r.left) / s;
    const t = T_MIN + ((xs - g.box.x0) / (g.box.x1 - g.box.x0)) * (T_MAX - T_MIN);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      if (t < T_MIN || t > T_MAX) return setPos(null);
      setPos({ x: g.x(t) * s, y: g.y(t) * s, t, s });
    });
  }

  const event = pos && (Object.keys(EVENTS) as (keyof typeof EVENTS)[]).find((k) => Math.abs(pos.t - EVENTS[k]) < 9);
  return (
    <div ref={ref} aria-hidden className="absolute inset-0 hidden cursor-crosshair [@media(pointer:fine)]:block" onPointerMove={move} onPointerLeave={() => setPos(null)}>
      {pos && (
        <>
          <div className="pointer-events-none absolute top-0 w-px bg-white/35" style={{ left: pos.x, height: g.box.y1 * pos.s }} />
          <div className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F7782A] bg-[#14171A]" style={{ left: pos.x, top: pos.y }} />
          <div className="pointer-events-none absolute whitespace-nowrap border border-white/20 bg-[#14171A]/90 px-2 py-1 font-mono text-xs text-white" style={{ left: pos.x + 10, top: g.box.y0 * pos.s + 18 }}>
            T {Math.round(pos.t)} °C{event ? ` · ${near} ${labels[event].split(' ')[0]}` : ''}
          </div>
        </>
      )}
    </div>
  );
}

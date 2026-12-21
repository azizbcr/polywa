'use client';

import { useEffect, useRef, useState } from 'react';
import { demoFrame, demoLength, type PhoneDemoScript } from './phoneDemos';

/** App bar and bottom tab bar heights of the Flutter app, in points (see phoneDemos.ts). */
const BAR = 56;
const NAV = 67;
const u = (n: number) => `calc(var(--u) * ${n})`;

/**
 * The inside of a PhoneFrame, alive: plays a script from phoneDemos.ts on real app screens (scroll, tap,
 * push to the next page) while `playing` is set and the phone is on screen. Every frame is computed from the
 * loop time alone, so it can stop and restart anywhere. Stops on its first frame under html.calm-motion,
 * the site's own "calm motion" switch; prefers-reduced-motion alone does not stop it (see globals.css).
 * Writes transforms straight to the DOM in a rAF loop: no React render per frame.
 */
export function PhoneDemo({ demo, alt, playing, load = true }: { demo: PhoneDemoScript; alt: string; playing: boolean; load?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(load);
  useEffect(() => { if (load || playing) setArmed(true); }, [load, playing]);

  useEffect(() => {
    const el = root.current;
    if (!el || !armed) return;
    const scr = (id: string) => el.querySelector<HTMLElement>(`[data-scr="${id}"]`)!;
    const content = (id: string) => scr(id).querySelector<HTMLElement>('[data-content]')!;
    const tap = el.querySelector<HTMLElement>('[data-tap]')!;
    const ripple = el.querySelector<HTMLElement>('[data-ripple]')!;
    const ids = Object.keys(demo.screens);
    const total = demoLength(demo);

    const paint = (t: number) => {
      const f = demoFrame(demo, t);
      for (const id of ids) {
        const s = scr(id);
        content(id).style.transform = `translate3d(0, ${u(-f.scroll[id]!)}, 0)`;
        let x = 100;
        let o = 1;
        let z = 0;
        let dim = 0;
        if (id === f.screen) {
          z = 2;
          x = 0;
          if (f.from && f.how === 'push') x = 100 * (1 - f.p);
          if (f.from && f.how === 'pop') { x = -28 * (1 - f.p); dim = 0.12 * (1 - f.p); z = 1; }
          if (f.from && f.how === 'swap') o = f.p;
        } else if (id === f.from) {
          z = 1;
          x = 0;
          if (f.how === 'push') { x = -28 * f.p; dim = 0.12 * f.p; }
          if (f.how === 'pop') { x = 100 * f.p; z = 2; }
        }
        s.style.transform = `translate3d(${x}%, 0, 0)`;
        s.style.opacity = String(o);
        s.style.zIndex = String(z);
        s.style.visibility = x >= 100 || x <= -100 ? 'hidden' : 'visible';
        s.style.setProperty('--dim', String(dim));
      }
      if (f.tap) {
        const p = f.tap.p;
        // Finger lands (0-.2), presses (.2-.4), lifts while a ring spreads (.4-1).
        const scale = p < 0.2 ? 1.25 - 0.25 * (p / 0.2) : p < 0.4 ? 1 - 0.15 * ((p - 0.2) / 0.2) : 0.85 + 0.15 * ((p - 0.4) / 0.6);
        const op = p < 0.2 ? p / 0.2 : p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
        tap.style.transform = `translate(-50%, -50%) scale(${scale})`;
        tap.style.left = u(f.tap.x);
        tap.style.top = u(f.tap.y);
        tap.style.opacity = String(op);
        const r = p < 0.35 ? 0 : (p - 0.35) / 0.65;
        ripple.style.transform = `translate(-50%, -50%) scale(${1 + 1.6 * r})`;
        ripple.style.opacity = String(r > 0 ? 0.7 * (1 - r) : 0);
        ripple.style.left = tap.style.left;
        ripple.style.top = tap.style.top;
      } else {
        tap.style.opacity = '0';
        ripple.style.opacity = '0';
      }
    };

    const calm = () => document.documentElement.classList.contains('calm-motion');
    let visible = false;
    let raf = 0;
    let t0 = 0;
    let at = 0; // loop time reached so far, so a pause resumes where it stopped
    const loop = (now: number) => {
      at = (now - t0) % total;
      paint(at);
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (playing && visible && !calm() && document.visibilityState === 'visible') {
        t0 = performance.now() - at;
        raf = requestAnimationFrame(loop);
      }
    };
    // A new chapter starts its loop from the top.
    at = 0;
    paint(0);
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; sync(); });
    io.observe(el);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', sync);
    return () => { cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [demo, playing, armed]);

  return (
    <div ref={root} className="phone-demo absolute inset-0 overflow-hidden bg-[#F3F4F6]" style={{ containerType: 'inline-size' }}>
      {Object.entries(demo.screens).map(([id, s]) => (
        <div key={id} data-scr={id} className="phone-demo-scr absolute inset-0 overflow-hidden bg-[#F3F4F6]" style={{ visibility: id === demo.start ? 'visible' : 'hidden', zIndex: id === demo.start ? 2 : 0 }}>
          {armed && (
            <>
              {/* layered crops of one capture; next/image would resize them apart */}
              <img data-content src={s.src} alt={id === demo.start ? alt : ''} decoding="async" draggable={false} className="absolute inset-x-0 top-0 w-full max-w-none will-change-transform" />
              <div aria-hidden className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: u(BAR) }}>
                <img src={s.src} alt="" decoding="async" draggable={false} className="absolute inset-x-0 top-0 w-full max-w-none" />
              </div>
              {s.nav && (
                <div aria-hidden className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: u(NAV) }}>
                  <img src={s.src} alt="" decoding="async" draggable={false} className="absolute inset-x-0 bottom-0 w-full max-w-none" />
                </div>
              )}
            </>
          )}
        </div>
      ))}
      <span aria-hidden data-ripple className="pointer-events-none absolute z-10 block rounded-full border-2 border-[#16191D]/40 opacity-0" style={{ width: u(46), height: u(46) }} />
      <span aria-hidden data-tap className="pointer-events-none absolute z-10 block rounded-full bg-[#16191D]/25 opacity-0 shadow-[0_0_0_2px_rgb(255_255_255/0.85)]" style={{ width: u(40), height: u(40) }} />
    </div>
  );
}

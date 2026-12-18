'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Full-screen opening scene of the home page: a sunny meadow with a large 3D "polywa." behind
 * the first hill, grass moving in the wind, drifting clouds and big glossy pellets in the grass.
 * Scrolling the first screen drives the exit: the camera flies over the hill towards the clouds
 * and the scene fades into the page. three.js is loaded on the client only; until it is
 * ready (or without WebGL) a flat wordmark stands in.
 *
 * Purely decorative (aria-hidden). Motion stops under html.calm-motion; under reduced motion the
 * pour and the entrance are skipped and the exit is a plain fade.
 */
export function HomeIntro({ scrollLabel }: { scrollLabel: string }) {
  const host = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    const sp = spacer.current;
    if (!el || !sp) return;
    let disposed = false;
    let cleanup = () => {};

    // Scroll progress through the spacer (0 at the top, 1 once the first screen has scrolled by).
    const progress = () => Math.min(1, Math.max(0, window.scrollY / Math.max(1, sp.offsetHeight)));
    const applyFade = (p: number) => {
      const o = 1 - smooth(0.62, 1, p);
      el.style.opacity = String(o);
      el.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
      const cue = el.querySelector<HTMLElement>('.intro-cue');
      if (cue) cue.style.opacity = String(1 - smooth(0, 0.12, p));
    };
    const onScrollFade = () => applyFade(progress());
    window.addEventListener('scroll', onScrollFade, { passive: true });
    applyFade(progress());

    import('./introScene').then(({ startIntroScene }) => {
      if (disposed) return;
      try {
        cleanup = startIntroScene(el, { progress, onReady: () => setReady(true) });
      } catch {
        // No WebGL: the flat wordmark stays.
      }
    });
    return () => {
      disposed = true;
      window.removeEventListener('scroll', onScrollFade);
      cleanup();
    };
  }, []);

  return (
    <>
      <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden bg-[linear-gradient(180deg,#3C76BF_0%,#A9C8E6_52%,#CFE0EE_60%,#5D8A2F_61%,#2E5317_100%)] print:hidden">
        <p
          className={`absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-[24vw] font-extrabold leading-none tracking-[-0.03em] text-white transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}
        >
          polywa<span className="text-[#F26B1D]">.</span>
        </p>
        <div className="intro-cue absolute transition-opacity inset-x-0 bottom-6 flex flex-col items-center gap-2 text-sm font-semibold text-white [text-shadow:0_1px_6px_rgb(0_0_0/0.45)] lg:bottom-8">
          <span>{scrollLabel}</span>
          <span className="relative block h-10 w-px overflow-hidden bg-white/40">
            <span className="intro-cue-dot absolute inset-x-0 top-0 h-4 bg-[#F26B1D]" />
          </span>
        </div>
      </div>
      {/* Scroll room for the exit; the overlay above covers the header until it fades. */}
      <div ref={spacer} aria-hidden className="h-[100svh] print:hidden" />
    </>
  );
}

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

'use client';

import { useEffect, useRef } from 'react';

/**
 * Short silent loop (self-hosted MP4 in public/video, with a poster frame). Nothing downloads until the
 * video nears the viewport; it plays only while visible and pauses when it leaves. With the site's calm
 * motion switch on, or on a Save-Data connection, only the poster shows.
 */
export function LoopVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (document.documentElement.classList.contains('calm-motion') || nav.connection?.saveData) return;
    if (!('IntersectionObserver' in window)) { v.src = src; void v.play().catch(() => {}); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!v.src) v.src = src;
        void v.play().catch(() => {});
      } else v.pause();
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-hidden className={className} />;
}

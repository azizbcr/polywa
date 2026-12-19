'use client';

import { useEffect, useRef } from 'react';

/**
 * Marks its element with `data-in` once it scrolls into view (once; never removed). CSS decides what
 * that means for the children: a plotted line draws (`.plot-line`), odometer digits roll (`.odo-col`),
 * a bar fills. Nothing here fades content up from below; each figure gets the motion that matches it.
 * Reduced motion: still marked, and the CSS drops the transitions, so the final state shows at once.
 */
export function Reveal({ as: Tag = 'div', className, children, threshold = 0.35, ...rest }: {
  as?: 'div' | 'section' | 'figure' | 'dl' | 'ol' | 'ul' | 'li' | 'span';
  className?: string;
  children: React.ReactNode;
  threshold?: number;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.setAttribute('data-in', ''); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { el.setAttribute('data-in', ''); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  const T = Tag as 'div';
  return <T ref={ref as React.RefObject<HTMLDivElement>} className={className} {...rest}>{children}</T>;
}

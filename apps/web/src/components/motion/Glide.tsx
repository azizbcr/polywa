'use client';
import { useLayoutEffect, useRef } from 'react';

/**
 * Tap pill glide: one indicator slides between the items of a tab row or segmented control
 * instead of the highlight blinking from one item to the next.
 *
 * Wrap the row in <Glide>; it finds the active item with `active` (a CSS selector inside the row),
 * and moves the indicator over it. Items mark the element that paints their own active background
 * with `glide-bg`; that background is dropped once the indicator is in place (no flash without JS).
 * The first placement is instant; later moves animate transform + size (200 ms ease-out).
 */
export function Glide({
  children,
  className = '',
  indicator,
  active = '[aria-current="page"], [aria-pressed="true"], [aria-selected="true"]',
  ...rest
}: Omit<React.HTMLAttributes<HTMLDivElement>, 'className' | 'children'> & {
  children: React.ReactNode;
  className?: string;
  /** Classes for the indicator (colour, radius, border). Positioning is handled here. */
  indicator: string;
  active?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = row.current;
    const ind = pill.current;
    if (!el || !ind) return;
    let placed = false;
    const place = () => {
      const target = el.querySelector<HTMLElement>(active);
      const box = target?.querySelector<HTMLElement>('.glide-bg') ?? target;
      if (!box || box.offsetWidth === 0) {
        ind.style.opacity = '0';
        return;
      }
      const r = box.getBoundingClientRect();
      const c = el.getBoundingClientRect();
      const x = r.left - c.left + el.scrollLeft;
      const y = r.top - c.top + el.scrollTop;
      ind.style.transition = placed ? '' : 'none';
      ind.style.width = `${r.width}px`;
      ind.style.height = `${r.height}px`;
      ind.style.transform = `translate(${x}px, ${y}px)`;
      ind.style.opacity = '1';
      if (!placed) {
        void ind.offsetWidth; // commit the jump before transitions come back
        ind.style.transition = '';
        placed = true;
        el.dataset.glide = 'on';
      }
    };
    place();
    const mo = new MutationObserver(place);
    mo.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-pressed', 'aria-selected', 'class'] });
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => {
      mo.disconnect();
      ro.disconnect();
    };
  }, [active]);

  return (
    <div {...rest} ref={row} className={`glide-row relative ${className}`}>
      <span ref={pill} aria-hidden className={`glide-pill pointer-events-none absolute left-0 top-0 opacity-0 ${indicator}`} />
      {children}
    </div>
  );
}

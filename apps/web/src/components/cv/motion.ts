/**
 * Window motion. One spring for things that open, one ease-in for things that leave; durations are the
 * same everywhere. Under prefers-reduced-motion spatial motion is swapped for a short fade (not removed).
 */
export const SPRING = 'linear(0, 0.06 3%, 0.23 7%, 0.62 15%, 0.86 22%, 0.98 30%, 1.02 37%, 1.025 44%, 1.01 55%, 1 70%, 1)';
export const OUT = 'cubic-bezier(0.4, 0, 1, 1)';
export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** transform that maps `el`'s box onto `to` (both in viewport px) */
function toRect(el: DOMRect, to: DOMRect) {
  const sx = Math.max(0.04, to.width / el.width);
  const sy = Math.max(0.04, to.height / el.height);
  const dx = to.left + to.width / 2 - (el.left + el.width / 2);
  const dy = to.top + to.height / 2 - (el.top + el.height / 2);
  return { dx, dy, sx, sy };
}

/** Open: grow out of the icon that was clicked (or from slightly smaller in place). */
export function animateOpen(node: HTMLElement, from: DOMRect | null) {
  if (reduced()) return node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'linear' });
  const r = node.getBoundingClientRect();
  const t = from ? toRect(r, from) : { dx: 0, dy: 18, sx: 0.94, sy: 0.94 };
  return node.animate(
    [
      { transform: `translate(${t.dx}px, ${t.dy}px) scale(${t.sx}, ${t.sy})`, opacity: 0.2 },
      { opacity: 1, offset: 0.25 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 520, easing: SPRING },
  );
}

/** Close: shrink a little and fade. */
export function animateClose(node: HTMLElement) {
  if (reduced()) return node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'linear', fill: 'forwards' });
  return node.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.94)', opacity: 0 }], { duration: 180, easing: OUT, fill: 'forwards' });
}

/**
 * Minimise into the dock icon, genie-like: the window narrows faster than it drops, so it reads as
 * being pulled into the icon rather than shrinking in place.
 */
export function animateMinimise(node: HTMLElement, dock: DOMRect | null, reverse = false) {
  const frames: Keyframe[] = reduced() || !dock
    ? [{ opacity: 1 }, { opacity: 0 }]
    : (() => {
        const t = toRect(node.getBoundingClientRect(), dock);
        return [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${t.dx * 0.35}px, ${t.dy * 0.55}px) scale(${0.5 + t.sx * 0.5}, ${0.82})`, opacity: 1, offset: 0.45 },
          { transform: `translate(${t.dx}px, ${t.dy}px) scale(${t.sx}, ${t.sy})`, opacity: 0.15 },
        ];
      })();
  if (reverse) frames.reverse();
  return node.animate(frames, { duration: reduced() ? 160 : reverse ? 460 : 420, easing: reverse ? SPRING : OUT, fill: reverse ? 'none' : 'forwards' });
}

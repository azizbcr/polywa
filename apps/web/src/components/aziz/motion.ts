/**
 * Motion rules for the personal site.
 *  - html.calm-motion (menu: "Stop motion") stops every animation.
 *  - prefers-reduced-motion keeps feedback but swaps travel and scale for short fades. It never stops
 *    motion on its own: aziz's own PC reports "reduce" because Windows animation effects are off, and a
 *    page that froze there read as broken (see PR #148 / #149).
 */
export const calm = () => typeof document !== 'undefined' && document.documentElement.classList.contains('calm-motion');
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A critically-under-damped spring sampled into a CSS linear() easing: a small overshoot, no wobble. */
function springCurve(stiffness = 210, damping = 20, mass = 1, samples = 40): string {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  // Settle time: when the envelope falls under 0.1%.
  const T = -Math.log(0.001) / (zeta * w0);
  const pts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * T;
    const x = 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
    pts.push((i === samples ? 1 : x).toFixed(4));
  }
  return `linear(${pts.join(',')})`;
}

let cached: string | null = null;
export function spring(): string {
  if (cached) return cached;
  const curve = springCurve();
  cached = typeof CSS !== 'undefined' && CSS.supports('transition-timing-function', curve) ? curve : 'cubic-bezier(.2,1.1,.3,1)';
  return cached;
}

export const EASE_OUT = 'cubic-bezier(.22,1,.36,1)';
export const EASE_IN = 'cubic-bezier(.55,0,.75,.3)';

/** Runs a WAAPI animation unless motion is stopped; returns a promise that resolves when it ends. */
export function play(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions): Animation | null {
  if (calm() || typeof el.animate !== 'function') return null;
  return el.animate(frames, opts);
}

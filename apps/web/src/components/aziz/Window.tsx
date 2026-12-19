'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { AppId } from './content';
import { EASE_IN, calm, play, reduced, spring } from './motion';
import { type Action, type Win, MIN_H, MIN_W, clamp, deskArea } from './store';

export interface WinHandle {
  close(): Promise<void>;
  minimize(): Promise<void>;
  /** True while the window is flying into the Dock (so a click on the Dock can catch it). */
  minimizing(): boolean;
  restore(): void;
}

/** Live windows, so the menu bar, Dock and keyboard can drive their animations. */
export const handles = new Map<AppId, WinHandle>();
/** Where a window should grow from when it opens (an icon's rectangle). */
export const origins = new Map<AppId, DOMRect>();
/** Windows opened by the site itself (first visit): they must not take keyboard focus from the page start. */
export const quiet = new Set<AppId>();

type Dir = 'e' | 's' | 'w' | 'se' | 'sw';

interface Props {
  win: Win;
  title: string;
  active: boolean;
  dispatch: (a: Action) => void;
  labels: { close: string; min: string; max: string };
  children: React.ReactNode;
}

function dockRect(id: AppId) {
  return document.querySelector(`[data-dock="${id}"]`)?.getBoundingClientRect() ?? null;
}

/** Keyframes of a window pouring into (or out of) its Dock icon: squeeze toward the bottom, then travel. */
function genie(r: DOMRect, d: DOMRect): Keyframe[] {
  const dx = d.left + d.width / 2 - (r.left + r.width / 2);
  const dy = d.top + d.height / 2 - (r.top + r.height / 2);
  const sx = d.width / r.width;
  const sy = d.height / r.height;
  return [
    { transform: 'none', opacity: 1, offset: 0 },
    { transform: `translate(${dx * 0.18}px, ${dy * 0.5}px) scale(${0.55 + sx * 0.2}, ${0.42})`, opacity: 0.95, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.15, offset: 1 },
  ];
}

export function Window({ win, title, active, dispatch, labels, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const anim = useRef<Animation | null>(null);
  const mini = useRef<{ token: number; running: boolean }>({ token: 0, running: false });
  const prev = useRef({ min: win.min, max: win.max, rect: null as DOMRect | null });
  const id = win.id;
  const titleId = `ab-title-${id}`;

  const area = win.max ? deskArea() : null;
  const box = area ? { x: area.x, y: area.y, w: area.w, h: area.h } : { x: win.x, y: win.y, w: win.w, h: win.h };

  // Opening: grow out of the icon that was clicked, on a spring.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = origins.get(id);
    origins.delete(id);
    if (reduced()) play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    else if (from) {
      const r = el.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (r.left + r.width / 2);
      const dy = from.top + from.height / 2 - (r.top + r.height / 2);
      const s = Math.max(0.06, from.width / r.width);
      play(el, [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: spring() });
    } else play(el, [{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: spring() });
    if (quiet.delete(id)) return;
    const body = el.querySelector<HTMLElement>('[data-autofocus]') ?? el.querySelector<HTMLElement>('.ab-win-body');
    body?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Restoring from the Dock, and FLIP when zooming.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prev.current.min && !win.min) {
      const d = dockRect(id);
      if (d && !reduced()) anim.current = play(el, genie(el.getBoundingClientRect(), d).reverse().map((k, i, a) => ({ ...k, offset: i / (a.length - 1) })), { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
      else play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
    }
    if (prev.current.max !== win.max && prev.current.rect) {
      const a = prev.current.rect;
      const b = el.getBoundingClientRect();
      if (reduced()) play(el, [{ opacity: 0.6 }, { opacity: 1 }], { duration: 160 });
      else play(el, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 440, easing: spring() });
    }
    prev.current = { min: win.min, max: win.max, rect: null };
  }, [win.min, win.max, id]);

  useEffect(() => {
    const h: WinHandle = {
      close: async () => {
        const el = ref.current;
        const a = el && !win.min ? play(el, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.96)', opacity: 0 }], { duration: 170, easing: EASE_IN, fill: 'forwards' }) : null;
        if (a) await a.finished.catch(() => {});
        dispatch({ type: 'close', id });
      },
      minimize: async () => {
        const el = ref.current;
        const d = dockRect(id);
        const token = ++mini.current.token;
        if (!el || !d || calm()) { dispatch({ type: 'min', id, min: true }); return; }
        const frames = reduced() ? [{ opacity: 1 }, { opacity: 0 }] : genie(el.getBoundingClientRect(), d);
        const a = play(el, frames, { duration: reduced() ? 160 : 520, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
        anim.current = a;
        mini.current.running = true;
        if (a) {
          try { await a.finished; } catch { return; }
        }
        mini.current.running = false;
        if (token !== mini.current.token) return;
        a?.cancel();
        dispatch({ type: 'min', id, min: true });
      },
      minimizing: () => mini.current.running,
      restore: () => {
        // Caught mid-flight: send it back the way it came, from wherever it is now.
        mini.current.token++;
        mini.current.running = false;
        const a = anim.current;
        if (a && a.playState === 'running') {
          a.reverse();
          a.finished.then(() => a.cancel()).catch(() => {});
        }
      },
    };
    handles.set(id, h);
    return () => { if (handles.get(id) === h) handles.delete(id); };
  }, [id, win.min, dispatch]);

  const toggleMax = () => {
    prev.current.rect = ref.current?.getBoundingClientRect() ?? null;
    dispatch({ type: 'max', id, max: !win.max });
  };

  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button') || win.max) return;
    const el = ref.current!;
    const sx = e.clientX, sy = e.clientY, ox = win.x, oy = win.y;
    el.setPointerCapture(e.pointerId);
    el.classList.add('is-dragging');
    let x = ox, y = oy;
    const move = (ev: PointerEvent) => {
      const c = clamp({ x: ox + ev.clientX - sx, y: oy + ev.clientY - sy, w: win.w, h: win.h }, deskArea());
      x = c.x; y = c.y;
      el.style.translate = `${x - ox}px ${y - oy}px`;
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.classList.remove('is-dragging');
      el.style.translate = '';
      if (x !== ox || y !== oy) dispatch({ type: 'rect', id, x, y, w: win.w, h: win.h });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up, { once: true });
    el.addEventListener('pointercancel', up, { once: true });
  };

  const resize = (dir: Dir) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const el = ref.current!;
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY;
    const o = { x: win.x, y: win.y, w: win.w, h: win.h };
    let r = { ...o };
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      r = { ...o };
      if (dir.includes('e')) r.w = Math.max(MIN_W, o.w + dx);
      if (dir.includes('s')) r.h = Math.max(MIN_H, o.h + dy);
      if (dir.includes('w')) { r.w = Math.max(MIN_W, o.w - dx); r.x = o.x + o.w - r.w; }
      el.style.left = `${r.x}px`; el.style.width = `${r.w}px`; el.style.height = `${r.h}px`;
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      dispatch({ type: 'rect', id, ...r });
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up, { once: true });
    handle.addEventListener('pointercancel', up, { once: true });
  };

  return (
    <section
      ref={ref}
      className="ab-win"
      data-app={id}
      data-active={active || undefined}
      data-max={win.max || undefined}
      role="dialog"
      aria-labelledby={titleId}
      hidden={win.min}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, zIndex: 100 + win.z }}
      onPointerDownCapture={() => dispatch({ type: 'focus', id })}
      onFocusCapture={() => !active && dispatch({ type: 'focus', id })}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          void handles.get(id)?.close();
        }
      }}
    >
      <header className="ab-titlebar" onPointerDown={drag} onDoubleClick={toggleMax}>
        <div className="ab-lights">
          <button type="button" className="ab-light is-close" aria-label={`${labels.close}: ${title}`} onClick={() => void handles.get(id)?.close()}>
            <svg viewBox="0 0 10 10" aria-hidden><path d="M2.5 2.5l5 5M7.5 2.5l-5 5" /></svg>
          </button>
          <button type="button" className="ab-light is-min" aria-label={`${labels.min}: ${title}`} onClick={() => void handles.get(id)?.minimize()}>
            <svg viewBox="0 0 10 10" aria-hidden><path d="M2 5h6" /></svg>
          </button>
          <button type="button" className="ab-light is-max" aria-label={`${labels.max}: ${title}`} aria-pressed={win.max} onClick={toggleMax}>
            <svg viewBox="0 0 10 10" aria-hidden><path d="M5 2v6M2 5h6" /></svg>
          </button>
        </div>
        <h2 id={titleId} className="ab-wintitle">{title}</h2>
      </header>
      <div className="ab-win-body" tabIndex={-1}>{children}</div>
      {!win.max && (['e', 's', 'w', 'se', 'sw'] as Dir[]).map((d) => <span key={d} className={`ab-rz ab-rz-${d}`} aria-hidden onPointerDown={resize(d)} />)}
    </section>
  );
}

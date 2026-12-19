'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { AppId } from './content';
import { animateClose, animateMinimise, animateOpen } from './motion';

export interface WinState {
  id: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  min: boolean;
  max: boolean;
}

export interface Desk {
  top: number;
  bottom: number;
  width: number;
}

interface Props {
  win: WinState;
  title: string;
  tag: string;
  dark: boolean;
  focused: boolean;
  desk: Desk;
  /** Where the window grows from on first open (icon or dock rect). */
  origin: DOMRect | null;
  /** Set by the desktop: "closing" / "minimising" / "restoring" play their animation, then call onDone. */
  phase: 'open' | 'closing' | 'minimising' | 'restoring' | 'idle';
  /** Bumped by the desktop whenever this window is brought forward from the dock or an icon: move keyboard focus into it. */
  focusTick: number;
  labels: { close: string; minimize: string; zoom: string };
  onFocus: () => void;
  onMove: (patch: Partial<WinState>) => void;
  onClose: () => void;
  onMinimise: () => void;
  onZoom: () => void;
  onPhaseDone: () => void;
  children: React.ReactNode;
}

const MIN_W = 320;
const MIN_H = 200;

/**
 * One desktop window: drag by the title bar, resize from the right edge, bottom edge or corner,
 * close / minimise / zoom. Dragging writes straight to the element's style and commits on release,
 * so React does not re-render per pointer move.
 */
export function Window({ win, title, tag, dark, focused, desk, origin, phase, focusTick, labels, onFocus, onMove, onClose, onMinimise, onZoom, onPhaseDone, children }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const heading = `ab-win-${win.id}`;

  const geom = win.max
    ? { left: 0, top: desk.top, width: desk.width, height: desk.bottom - desk.top }
    : { left: win.x, top: win.y, width: win.w, height: win.h };

  // phase animations
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    let a: Animation | null = null;
    if (phase === 'open') a = animateOpen(node, origin);
    if (phase === 'closing') a = animateClose(node);
    if (phase === 'minimising') a = animateMinimise(node, document.querySelector<HTMLElement>(`[data-dock="${win.id}"]`)?.getBoundingClientRect() ?? null);
    if (phase === 'restoring') a = animateMinimise(node, document.querySelector<HTMLElement>(`[data-dock="${win.id}"]`)?.getBoundingClientRect() ?? null, true);
    if (!a) return;
    a.onfinish = () => onPhaseDone();
    return () => a?.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the phase drives this
  }, [phase]);

  // focus the window when it opens, so keyboard users land inside it
  useEffect(() => {
    if (focusTick && !el.current?.contains(document.activeElement)) el.current?.focus({ preventScroll: true });
  }, [focusTick]);

  const startDrag = (e: React.PointerEvent, mode: 'move' | 'r' | 'b' | 'rb') => {
    if (e.button !== 0 || win.max && mode !== 'move') return;
    const node = el.current;
    if (!node) return;
    e.preventDefault();
    onFocus();
    const sx = e.clientX, sy = e.clientY;
    const g0 = { ...geom };
    let g = { ...g0 };
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    const moveFn = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (mode === 'move') {
        g = { ...g0, left: Math.min(desk.width - 80, Math.max(80 - g0.width, g0.left + dx)), top: Math.min(desk.bottom - 40, Math.max(desk.top, g0.top + dy)) };
      } else {
        g = {
          ...g0,
          width: mode === 'b' ? g0.width : Math.max(MIN_W, Math.min(desk.width - g0.left, g0.width + dx)),
          height: mode === 'r' ? g0.height : Math.max(MIN_H, Math.min(desk.bottom - g0.top, g0.height + dy)),
        };
      }
      node.style.left = `${g.left}px`; node.style.top = `${g.top}px`; node.style.width = `${g.width}px`; node.style.height = `${g.height}px`;
    };
    const up = () => {
      target.removeEventListener('pointermove', moveFn);
      target.removeEventListener('pointerup', up);
      target.removeEventListener('pointercancel', up);
      if (g.left !== g0.left || g.top !== g0.top || g.width !== g0.width || g.height !== g0.height) {
        onMove({ x: g.left, y: g.top, w: g.width, h: g.height, max: false });
      }
    };
    target.addEventListener('pointermove', moveFn);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', up);
  };

  return (
    <div
      ref={el}
      role="dialog"
      aria-modal="false"
      aria-labelledby={heading}
      tabIndex={-1}
      className={`ab-win${dark ? ' is-dark' : ''}${focused ? '' : ' is-blur'}${win.max ? ' is-max' : ''}`}
      style={{ ...geom, zIndex: 10 + win.z, display: win.min && phase !== 'minimising' && phase !== 'restoring' ? 'none' : undefined }}
      onPointerDownCapture={onFocus}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
    >
      <div className="ab-titlebar" onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button')) return; startDrag(e, 'move'); }} onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest('button')) onZoom(); }}>
        <div className="ab-lights">
          <button type="button" className="ab-light is-close" aria-label={`${labels.close}: ${title}`} onClick={onClose}>
            <svg viewBox="0 0 10 10"><path d="M2.5 2.5l5 5M7.5 2.5l-5 5" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
          <button type="button" className="ab-light is-min" aria-label={`${labels.minimize}: ${title}`} onClick={onMinimise}>
            <svg viewBox="0 0 10 10"><path d="M2 5h6" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
          <button type="button" className="ab-light is-max" aria-label={`${labels.zoom}: ${title}`} aria-pressed={win.max} onClick={onZoom}>
            <svg viewBox="0 0 10 10"><path d="M3 7l4-4M4 3h3v3" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
          </button>
        </div>
        <div className="ab-title" id={heading}>{title}<small>{tag}</small></div>
        <span />
      </div>
      <div className="ab-body-scroll">{children}</div>
      {!win.max && (
        <>
          <div className="ab-resize-r" onPointerDown={(e) => startDrag(e, 'r')} aria-hidden />
          <div className="ab-resize-b" onPointerDown={(e) => startDrag(e, 'b')} aria-hidden />
          <div className="ab-resize" onPointerDown={(e) => startDrag(e, 'rb')} aria-hidden />
        </>
      )}
    </div>
  );
}

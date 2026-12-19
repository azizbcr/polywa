'use client';
import { useLayoutEffect, useRef } from 'react';
import type { AppId } from './content';
import { useDesk } from './context';
import { Clock, LangSwitch } from './Chrome';
import { AppIcon, Glyph } from './Icons';
import { ProfileWidget } from './Widgets';
import { AppBody, preload } from './apps';
import { EASE_IN, calm, play, reduced, spring } from './motion';

const GRID: AppId[] = ['me', 'finder', 'dsc', 'preview', 'notes', 'polywa', 'terminal', 'learn', 'trash', 'about'];
const DOCK: AppId[] = ['me', 'finder', 'preview', 'mail'];

/** Phones: the same desktop as a home screen. Apps open full screen; swipe up on the bar to close. */
export function Phone({ app, onClose }: { app: { id: AppId; from: DOMRect | null } | null; onClose: () => void }) {
  const { c, lang, open } = useDesk();
  const icon = (id: AppId, label = true, i = 0) => (
    <li key={id} style={{ ['--i' as string]: i }}>
      <button type="button" className="ab-pi" data-dock={id} aria-label={label ? undefined : c.apps[id]} onClick={(e) => open(id, e.currentTarget)} onTouchStart={() => preload(id)}>
        <AppIcon id={id} />
        {label && <span>{c.apps[id]}</span>}
      </button>
    </li>
  );
  return (
    <>
      <div className="ab-phone" inert={app ? true : undefined}>
        <header className="ab-status">
          <Clock lang={lang} day={false} />
          <span className="ab-status-r" aria-hidden>{Glyph.wifi}{Glyph.battery}</span>
        </header>
        <main className="ab-home">
          <ProfileWidget compact />
          <ul className="ab-pgrid" aria-label={c.lang === 'tr' ? 'Uygulamalar' : 'Apps'}>{GRID.map((id, i) => icon(id, true, i))}</ul>
          <div className="ab-phone-lang"><LangSwitch /></div>
        </main>
        <nav className="ab-pdock" aria-label="Dock"><ul>{DOCK.map((id) => icon(id, false))}</ul></nav>
      </div>
      {app && <PhoneApp key={app.id} id={app.id} from={app.from} onClose={onClose} />}
    </>
  );
}

function PhoneApp({ id, from, onClose }: { id: AppId; from: DOMRect | null; onClose: () => void }) {
  const { c } = useDesk();
  const ref = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const toIcon = (): Keyframe[] => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const target = document.querySelector(`.ab-phone [data-dock="${id}"]`)?.getBoundingClientRect() ?? from;
    if (!target || reduced()) return [{ opacity: 1 }, { opacity: 0 }];
    const dx = target.left + target.width / 2 - (r.left + r.width / 2);
    const dy = target.top + target.height / 2 - (r.top + r.height / 2);
    const now = getComputedStyle(el).transform;
    return [{ transform: now === 'none' ? 'none' : now, borderRadius: '28px' }, { transform: `translate(${dx}px, ${dy}px) scale(${target.width / r.width})`, borderRadius: '60px', opacity: 0.2 }];
  };

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    const el = ref.current;
    const a = el ? play(el, toIcon(), { duration: 380, easing: EASE_IN, fill: 'forwards' }) : null;
    if (a) await a.finished.catch(() => {});
    if (history.state?.abApp) history.back();
    onClose();
  };

  useLayoutEffect(() => {
    const el = ref.current!;
    if (reduced() || !from) play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    else {
      const r = el.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (r.left + r.width / 2);
      const dy = from.top + from.height / 2 - (r.top + r.height / 2);
      play(el, [{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / r.width})`, borderRadius: '60px', opacity: 0.4 }, { transform: 'none', borderRadius: '0px', opacity: 1 }], { duration: 520, easing: spring() });
    }
    el.querySelector<HTMLElement>('.ab-papp-close')?.focus({ preventScroll: true });
    // The phone's back gesture closes the app instead of leaving the site.
    history.pushState({ abApp: id }, '');
    const pop = () => { if (!closing.current) { closing.current = true; onClose(); } };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swipe up on the home bar: the sheet follows the finger, shrinks, and closes past a threshold.
  const swipe = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = ref.current!;
    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);
    const y0 = e.clientY;
    let dy = 0, t0 = performance.now(), last = y0, v = 0;
    const move = (ev: PointerEvent) => {
      dy = Math.min(0, ev.clientY - y0);
      const now = performance.now();
      v = (ev.clientY - last) / Math.max(1, now - t0);
      last = ev.clientY; t0 = now;
      if (calm()) return;
      el.style.transform = `translateY(${dy * 0.55}px) scale(${Math.max(0.7, 1 + dy / 1400)})`;
      el.style.borderRadius = `${Math.min(36, -dy / 6)}px`;
    };
    const up = () => {
      bar.removeEventListener('pointermove', move);
      if (dy < -90 || v < -0.6) { void close(); return; }
      if (dy === 0) return;
      const start = el.style.transform;
      el.style.transform = '';
      el.style.borderRadius = '';
      play(el, [{ transform: start }, { transform: 'none' }], { duration: 380, easing: spring() });
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up, { once: true });
    bar.addEventListener('pointercancel', up, { once: true });
  };

  return (
    <div className="ab-papp" ref={ref} role="dialog" aria-modal="true" aria-labelledby="ab-papp-title" onKeyDown={(e) => { if (e.key === 'Escape') void close(); }}>
      <header className="ab-papp-head">
        <button type="button" className="ab-papp-close" onClick={() => void close()}>‹ {c.phone.close}</button>
        <h2 id="ab-papp-title">{c.apps[id]}</h2>
        <span aria-hidden />
      </header>
      <div className="ab-papp-body"><AppBody id={id} /></div>
      <button type="button" className="ab-homebar" aria-label={c.phone.swipe} onPointerDown={swipe} onClick={(e) => { if (e.detail === 0) void close(); }}>
        <span />
      </button>
    </div>
  );
}

'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import type { AppId, Content, Lang } from './content';
import { APPS, DARK } from './apps';
import { AppIcon } from './icons';
import { OUT, SPRING, reduced } from './motion';

const GRID: AppId[] = ['projects', 'dsc', 'terminal', 'notes', 'preview', 'polywa', 'mail', 'activity', 'trash', 'profile'];
const DOCK: AppId[] = ['projects', 'dsc', 'preview', 'mail'];

/**
 * Phone version: the same apps on a home screen. An app opens full screen, growing out of its icon;
 * it closes by dragging the home bar up (or the back button), shrinking back into the icon.
 */
export function Phone({ c, lang, setLang, classicHref }: { c: Content; lang: Lang; setLang: (l: Lang) => void; classicHref: string }) {
  const [app, setApp] = useState<AppId | null>(null);
  const [closing, setClosing] = useState(false);
  const from = useRef<DOMRect | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState('');

  useLayoutEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' }).format(new Date()));
    f();
    const t = window.setInterval(f, 30_000);
    return () => window.clearInterval(t);
  }, []);

  const iconRect = (id: AppId) => document.querySelector(`[data-icon="${id}"] svg`)?.getBoundingClientRect() ?? null;

  const openApp = (id: AppId, el?: Element | null) => {
    from.current = el?.querySelector('svg')?.getBoundingClientRect() ?? iconRect(id);
    setApp(id);
  };

  // open animation: grow out of the icon
  useLayoutEffect(() => {
    const node = sheet.current;
    if (!app || !node || closing) return;
    node.focus({ preventScroll: true });
    if (reduced() || !from.current) { node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
    const r = from.current;
    const sx = r.width / window.innerWidth, sy = r.height / window.innerHeight;
    const dx = r.left + r.width / 2 - window.innerWidth / 2, dy = r.top + r.height / 2 - window.innerHeight / 2;
    node.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: '40px', opacity: 0.4 }, { opacity: 1, offset: 0.2 }, { transform: 'none', borderRadius: '0px', opacity: 1 }],
      { duration: 480, easing: SPRING },
    );
  }, [app, closing]);

  const closeApp = (start = 'none') => {
    const node = sheet.current;
    if (!node || !app) return;
    setClosing(true);
    const r = iconRect(app);
    const done = () => { setApp(null); setClosing(false); };
    if (reduced() || !r) { node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).onfinish = done; return; }
    const sx = r.width / window.innerWidth, sy = r.height / window.innerHeight;
    const dx = r.left + r.width / 2 - window.innerWidth / 2, dy = r.top + r.height / 2 - window.innerHeight / 2;
    node.animate(
      [{ transform: start, borderRadius: '24px' }, { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, borderRadius: '40px', opacity: 0 }],
      { duration: 320, easing: OUT, fill: 'forwards' },
    ).onfinish = done;
  };

  /** Drag the home bar up: the sheet follows the finger and shrinks; past 90 px (or a flick) it closes. */
  const homeDrag = (e: React.PointerEvent) => {
    const node = sheet.current;
    if (!node) return;
    const bar = e.currentTarget as HTMLElement;
    bar.setPointerCapture(e.pointerId);
    const y0 = e.clientY, t0 = performance.now();
    let dy = 0;
    const mv = (ev: PointerEvent) => {
      dy = Math.min(0, ev.clientY - y0);
      const k = Math.min(1, -dy / 400);
      node.style.transform = `translateY(${dy}px) scale(${1 - k * 0.35})`;
      node.style.borderRadius = `${12 + k * 28}px`;
    };
    const up = (ev: PointerEvent) => {
      bar.removeEventListener('pointermove', mv);
      bar.removeEventListener('pointerup', up);
      bar.removeEventListener('pointercancel', up);
      const v = (y0 - ev.clientY) / Math.max(1, performance.now() - t0);
      const tf = node.style.transform || 'none';
      node.style.transform = '';
      node.style.borderRadius = '';
      if (-dy > 90 || v > 0.6) closeApp(tf);
      else node.animate([{ transform: tf }, { transform: 'none' }], { duration: 300, easing: SPRING });
    };
    bar.addEventListener('pointermove', mv);
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
  };

  const App = app ? APPS[app] : null;
  const icon = (id: AppId) => (
    <button key={id} type="button" className="ab-app" data-icon={id} onClick={(e) => openApp(id, e.currentTarget)} aria-label={c.apps[id]}>
      <AppIcon id={id} />
      <span aria-hidden>{c.apps[id]}</span>
    </button>
  );

  return (
    <div className="ab-phone" style={{ backgroundImage: 'url(/cv/wall-phone.webp)' }}>
      <div className="ab-status">
        <span className="ab-mono" aria-label={lang === 'tr' ? 'İstanbul saati' : 'Istanbul time'}>{time}</span>
        <span style={{ display: 'flex', gap: 6 }}>
          <a href={classicHref}>{c.ui.classic}</a>
          <button type="button" onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')} aria-label={c.ui.langName}>{c.ui.lang}</button>
        </span>
      </div>
      <main className="ab-home" aria-hidden={!!app}>
        <section className="ab-widget" aria-labelledby="ab-name-m">
          <div className="ab-tagline"><span>{c.ui.widgetTag}</span></div>
          <h1 id="ab-name-m">{c.name}</h1>
          <p className="ab-role">{c.role} · {c.now}</p>
          <p className="ab-thesis"><mark>{c.thesis}</mark></p>
          <ul className="ab-proof">{c.proof.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        </section>
        <nav className="ab-appgrid" aria-label={c.ui.dockLabel}>{GRID.map(icon)}</nav>
      </main>
      <nav className="ab-pdock" aria-hidden={!!app}>{DOCK.map(icon)}</nav>

      {app && App && (
        <div ref={sheet} className={`ab-sheet${DARK.has(app) ? ' is-dark' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ab-sheet-h" tabIndex={-1} onKeyDown={(e) => { if (e.key === 'Escape') closeApp(); }}>
          <div className="ab-sheet-top">
            <button type="button" onClick={() => closeApp()}>‹ {c.ui.home}</button>
            <b id="ab-sheet-h">{c.apps[app]}</b>
            <span style={{ width: 60 }} />
          </div>
          <div className="ab-sheet-body">
            <App c={c} lang={lang} setLang={setLang} compact open={(id) => { setApp(id); from.current = null; }} />
          </div>
          <div className="ab-homebar" onPointerDown={homeDrag} role="button" tabIndex={0} aria-label={c.ui.swipeHint} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeApp(); } }}>
            <i />
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppId } from './content';
import { goto, useDesk } from './context';
import { AppIcon, Glyph, Mark } from './Icons';
import type { Wall } from './store';

const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');

interface Hit { key: string; group: string; title: string; sub: string; app: AppId; item?: string; href?: string }

/* ---------- Spotlight: one box that finds apps, projects, articles and CV entries ---------- */

export function Spotlight({ onClose }: { onClose: () => void }) {
  const { c, open } = useDesk();
  const s = c.os.spot;
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);

  const all = useMemo<Hit[]>(() => [
    ...(['me', 'finder', 'dsc', 'preview', 'terminal', 'notes', 'polywa', 'mail', 'learn', 'trash', 'about'] as AppId[]).map((id) => ({ key: `app-${id}`, group: s.apps, title: c.apps[id], sub: '', app: id })),
    ...c.projects.map((p) => ({ key: `p-${p.id}`, group: s.projects, title: p.name, sub: p.tag, app: 'finder' as AppId, item: p.id })),
    ...c.jobs.map((j, i) => ({ key: `j-${i}`, group: s.jobs, title: j.role, sub: `${j.org} · ${j.when}`, app: 'me' as AppId, item: 'experience' })),
    ...c.education.map((j, i) => ({ key: `e-${i}`, group: s.jobs, title: j.role, sub: `${j.org} · ${j.when}`, app: 'me' as AppId, item: 'education' })),
    ...c.articles.map((a, i) => ({ key: `a-${i}`, group: s.articles, title: a.title, sub: `Medium · ${a.date}`, app: 'notes' as AppId, item: `a${i}` })),
  ], [c, s]);

  const hits = useMemo(() => {
    if (!q.trim()) return all.filter((h) => h.key.startsWith('app-')).slice(0, 6);
    const words = norm(q).split(/\s+/).filter(Boolean);
    const skills = c.skills.flatMap(([g, xs]) => xs.map((x) => `${g} ${x}`)).join(' ');
    return all.filter((h) => {
      const hay = norm(`${h.title} ${h.sub} ${h.app === 'me' && h.item === 'experience' ? skills : ''}`);
      return words.every((w) => hay.includes(w));
    }).slice(0, 9);
  }, [q, all, c.skills]);

  useEffect(() => setSel(0), [q]);

  const go = (h: Hit | undefined) => {
    if (!h) return;
    onClose();
    if (h.item) goto(h.app, h.item);
    open(h.app);
  };

  let last = '';
  return (
    <div className="ab-spot-wrap" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ab-spot" role="dialog" aria-modal="true" aria-label={s.placeholder}>
        <label className="ab-spot-in">
          <span aria-hidden>{Glyph.search}</span>
          <input
            ref={input}
            value={q}
            placeholder={s.placeholder}
            aria-label={s.placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls="ab-spot-list"
            aria-activedescendant={hits[sel] ? `ab-hit-${hits[sel]!.key}` : undefined}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((i) => Math.min(hits.length - 1, i + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((i) => Math.max(0, i - 1)); }
              if (e.key === 'Enter') { e.preventDefault(); go(hits[sel]); }
              if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
            }}
          />
        </label>
        <ul id="ab-spot-list" role="listbox" className="ab-spot-list">
          {hits.length === 0 && <li className="ab-spot-empty">{s.empty}</li>}
          {hits.map((h, i) => {
            const head = h.group !== last ? h.group : null;
            last = h.group;
            return (
              <li key={h.key} role="presentation">
                {head && <p className="ab-spot-group">{head}</p>}
                <button
                  type="button"
                  id={`ab-hit-${h.key}`}
                  role="option"
                  aria-selected={i === sel}
                  tabIndex={-1}
                  onPointerEnter={() => setSel(i)}
                  onClick={() => go(h)}
                >
                  <AppIcon id={h.app} />
                  <span><b>{h.title}</b>{h.sub && <small>{h.sub}</small>}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="ab-spot-hint">{s.hint}</p>
      </div>
    </div>
  );
}

/* ---------- Control Center: appearance, motion, language, wallpaper ---------- */

export function ControlCenter({ onClose }: { onClose: () => void }) {
  const { c, lang, setLang, theme, setTheme, calm, setCalm, wall, setWall, classicHref } = useDesk();
  const o = c.os;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !(e.target as Element).closest?.('[aria-label="' + o.control + '"]')) onClose(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [onClose, o.control]);
  const tile = (label: string, on: boolean, icon: React.ReactNode, act: () => void) => (
    <button type="button" className="ab-cc-tile" aria-pressed={on} onClick={act}>
      <span className="ab-cc-ico">{icon}</span>
      <span><b>{label}</b><small>{on ? o.cc.on : o.cc.off}</small></span>
    </button>
  );
  return (
    <div className="ab-cc" ref={ref} role="dialog" aria-label={o.control}>
      <div className="ab-cc-grid">
        {tile(o.cc.dark, theme === 'dark', Glyph.moon, () => setTheme(theme === 'dark' ? 'light' : 'dark'))}
        {tile(o.cc.motion, !calm, Glyph.motion, () => setCalm(!calm))}
      </div>
      <div className="ab-cc-box">
        <p><span className="ab-cc-ico is-small">{Glyph.globe}</span>{o.cc.lang}</p>
        <div className="ab-seg" role="group" aria-label={o.cc.lang}>
          {(['tr', 'en'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'tr' ? 'Türkçe' : 'English'}</button>)}
        </div>
      </div>
      <div className="ab-cc-box">
        <p>{o.cc.wall}</p>
        <div className="ab-swatches">
          {o.walls.map((w, i) => (
            <button key={w} type="button" className={`ab-swatch is-w${i}`} aria-pressed={wall === i} aria-label={w} title={w} onClick={() => setWall(i as Wall)} />
          ))}
        </div>
      </div>
      <a className="ab-cc-link" href={classicHref}>{Glyph.doc} {c.menu.classic}</a>
    </div>
  );
}

/* ---------- A notification banner, top right ---------- */

export function Notice({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
  const { c } = useDesk();
  const n = c.os.notif;
  useEffect(() => {
    const t = setTimeout(onClose, 9000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="ab-notice" role="status">
      <button type="button" className="ab-notice-main" onClick={onOpen}>
        <span className="ab-notice-ico"><Mark color="#fff" /></span>
        <span className="ab-notice-text">
          <span className="ab-notice-top"><b>{n.from}</b><small>{n.now}</small></span>
          <span>{n.body}</span>
        </span>
      </button>
      <button type="button" className="ab-notice-x" aria-label={n.close} onClick={onClose}>×</button>
    </div>
  );
}

/* ---------- Right-click on the desktop ---------- */

export function DeskMenu({ x, y, onClose, onCloseAll }: { x: number; y: number; onClose: () => void; onCloseAll: () => void }) {
  const { c, open, wall, setWall, spotlight, controlCenter } = useDesk();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = (e: Event) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    window.addEventListener('blur', onClose);
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); window.removeEventListener('blur', onClose); };
  }, [onClose]);
  const items: [string, () => void][] = [
    [c.apps.me, () => open('me')],
    [c.apps.finder, () => open('finder')],
    [c.os.spotlight, spotlight],
    [c.os.ctx.wall, () => setWall(((wall + 1) % 3) as Wall)],
    [`${c.os.control}…`, controlCenter],
    [c.os.ctx.arrange, onCloseAll],
  ];
  const left = Math.min(x, (typeof window !== 'undefined' ? window.innerWidth : 1200) - 250);
  const top = Math.min(y, (typeof window !== 'undefined' ? window.innerHeight : 800) - 240);
  return (
    <div ref={ref} className="ab-dropdown ab-ctx" role="menu" style={{ left, top }}>
      {items.map(([label, act], i) => (
        <span key={label} style={{ display: 'contents' }}>
          {(i === 2 || i === 3) && <div role="separator" />}
          <button type="button" role="menuitem" onClick={() => { onClose(); act(); }}>
            <span className="ab-check" aria-hidden />
            <span className="ab-mlabel">{label}</span>
          </button>
        </span>
      ))}
    </div>
  );
}

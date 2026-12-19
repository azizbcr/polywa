'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { AppId, Copy, Lang } from './content';
import { useDesk } from './context';
import { AppIcon, FolderIcon, Glyph, Mark, PdfFile } from './Icons';
import { preload } from './apps';
import { calm as isCalm, reduced } from './motion';
import type { Wall } from './store';

/* ---------- Menu (keyboard: Enter/Space opens, ↑ ↓ move, Esc closes) ---------- */

export interface Item { label: string; onSelect?: () => void; disabled?: boolean; sep?: boolean; checked?: boolean; key?: string }

export function Menu({ label, trigger, items, className }: { label: string; trigger: React.ReactNode; items: Item[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    document.addEventListener('ab:menus', off);
    root.current?.querySelector<HTMLElement>('[role^=menuitem]:not([aria-disabled])')?.focus({ preventScroll: true });
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('ab:menus', off); };
  }, [open]);
  const nav = (e: React.KeyboardEvent) => {
    const els = [...(root.current?.querySelectorAll<HTMLElement>('[role^=menuitem]:not([aria-disabled])') ?? [])];
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); els[(i + 1) % els.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); root.current?.querySelector<HTMLElement>('button')?.focus(); }
    if (e.key === 'Tab') setOpen(false);
  };
  return (
    <div className={`ab-menu ${className ?? ''}`} ref={root} onKeyDown={nav}>
      <button
        type="button"
        className="ab-mbtn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        onPointerEnter={() => {
          // As on a Mac: once one menu is open, sliding along the bar opens the next one.
          if (!open && document.querySelector('.ab-menubar .ab-dropdown[role=menu]')) {
            document.dispatchEvent(new Event('ab:menus'));
            setOpen(true);
          }
        }}
      >
        {trigger}
      </button>
      {open && (
        <div className="ab-dropdown" role="menu" id={id} aria-label={label}>
          {items.map((it, i) =>
            it.sep ? <div key={i} role="separator" /> : (
              <button
                key={i}
                type="button"
                role={it.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
                aria-checked={it.checked}
                aria-disabled={it.disabled || undefined}
                tabIndex={-1}
                onClick={() => { if (it.disabled) return; setOpen(false); it.onSelect?.(); }}
              >
                <span className="ab-check" aria-hidden>{it.checked ? '✓' : ''}</span>
                <span className="ab-mlabel">{it.label}</span>
                {it.key && <kbd>{it.key}</kbd>}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Time in Istanbul (the site's clock, wherever the visitor is) ---------- */

export function useNow(step = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), step);
    return () => clearInterval(t);
  }, [step]);
  return now;
}

export function fmt(now: Date, lang: Lang, o: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { timeZone: 'Europe/Istanbul', ...o }).format(now);
}

export function Clock({ lang, seconds = false, day = true }: { lang: Lang; seconds?: boolean; day?: boolean }) {
  const now = useNow();
  if (!now) return <span className="ab-clock" />;
  // As the Mac menu bar writes it: weekday, day, month ("Cmt 19 Ara", "Sat 19 Dec").
  const d = `${fmt(now, lang, { weekday: 'short' })} ${fmt(now, lang, { day: 'numeric' })} ${fmt(now, lang, { month: 'short' })}`;
  const time = fmt(now, lang, { hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, hourCycle: 'h23' });
  return (
    <time className="ab-clock" dateTime={now.toISOString()} title="Europe/Istanbul">
      {day && <span className="ab-clock-day">{d}</span>} {time}
    </time>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useDesk();
  return (
    <div className="ab-lang" role="group" aria-label="Dil / Language">
      {(['tr', 'en'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

/* ---------- Menu bar ---------- */

const FILE_APPS: AppId[] = ['me', 'finder', 'dsc', 'terminal', 'notes', 'preview', 'polywa', 'mail', 'learn'];

export function MenuBar({ active, openIds, onCloseAll, onRestart, onFocus }: { active: AppId | null; openIds: AppId[]; onCloseAll: () => void; onRestart: () => void; onFocus: (id: AppId) => void }) {
  const { c, lang, setLang, open, calm, setCalm, classicHref, theme, setTheme, wall, setWall, spotlight, controlCenter, lock } = useDesk();
  const m = c.menu;
  const o = c.os;
  const [help, setHelp] = useState(false);
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return (
    <header className="ab-menubar">
      <a href={classicHref} className="ab-skip">{m.classic}</a>
      <Menu
        label={m.about}
        className="is-logo"
        trigger={<Mark color="currentColor" accent="currentColor" />}
        items={[
          { label: m.about, onSelect: () => open('about') },
          { sep: true, label: '' },
          { label: `${o.control}…`, onSelect: controlCenter },
          { label: m.classic, onSelect: () => { window.location.href = classicHref; } },
          { label: calm ? m.calmOff : m.calm, onSelect: () => setCalm(!calm) },
          { sep: true, label: '' },
          { label: o.lock, onSelect: lock },
          { label: m.restart, onSelect: onRestart },
        ]}
      />
      <strong className="ab-active">{active ? c.apps[active] : 'Finder'}</strong>
      <Menu className="is-text" label={m.file} trigger={m.file} items={FILE_APPS.map((id) => ({ label: c.apps[id], onSelect: () => open(id) }))} />
      <Menu
        className="is-text"
        label={o.view}
        trigger={o.view}
        items={[
          { label: o.dark, checked: theme === 'dark', onSelect: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
          { sep: true, label: '' },
          ...o.walls.map((w, i) => ({ label: `${o.wall}: ${w}`, checked: wall === i, onSelect: () => setWall(i as Wall) })),
          { sep: true, label: '' },
          { label: o.spotlight, onSelect: spotlight, key: mac ? '⌘K' : 'Ctrl K' },
        ]}
      />
      <Menu className="is-text is-hide-s" label={o.go} trigger={o.go} items={(['me', 'finder', 'preview', 'notes', 'mail'] as AppId[]).map((id) => ({ label: c.apps[id], onSelect: () => open(id) }))} />
      <Menu
        className="is-text is-hide-s"
        label={m.window}
        trigger={m.window}
        items={[
          ...(openIds.length ? openIds.map((id) => ({ label: c.apps[id], onSelect: () => onFocus(id), checked: id === active })) : [{ label: m.noWindows, disabled: true }]),
          { sep: true, label: '' },
          { label: m.closeAll, onSelect: onCloseAll, disabled: !openIds.length },
        ]}
      />
      <div className="ab-menu is-text is-hide-s">
        <button type="button" className="ab-mbtn" aria-expanded={help} onClick={() => setHelp((h) => !h)}>{m.help}</button>
        {help && <div className="ab-dropdown ab-help" role="note" onClick={() => setHelp(false)}>{m.helpText}</div>}
      </div>
      <div className="ab-mright">
        <button type="button" className="ab-mbtn ab-input" onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')} aria-label={lang === 'tr' ? 'Switch to English' : 'Türkçeye geç'}>{lang.toUpperCase()}</button>
        <span className="ab-mglyph is-hide-s" aria-hidden>{Glyph.battery}</span>
        <span className="ab-mglyph is-hide-s" aria-hidden>{Glyph.wifi}</span>
        <button type="button" className="ab-mbtn ab-mglyph" aria-label={o.spotlight} onClick={spotlight}>{Glyph.search}</button>
        <button type="button" className="ab-mbtn ab-mglyph" aria-label={o.control} onClick={controlCenter}>{Glyph.control}</button>
        <Clock lang={lang} />
      </div>
    </header>
  );
}

/* ---------- Dock: magnifies under the pointer, bounces when an app starts ---------- */

export const DOCK: AppId[] = ['me', 'finder', 'dsc', 'terminal', 'notes', 'preview', 'polywa', 'mail', 'learn'];
const MAG = 0.75; // extra size right under the pointer
const REACH = 150; // px over which the magnification falls off

export function Dock({ running, minimized }: { running: Set<AppId>; minimized: Set<AppId> }) {
  const { c, open } = useDesk();
  const ref = useRef<HTMLUListElement>(null);
  const frame = useRef(0);
  const [bounce, setBounce] = useState<AppId | null>(null);
  const prev = useRef(running);

  useEffect(() => {
    const started = [...running].find((id) => !prev.current.has(id));
    prev.current = running;
    if (!started) return;
    setBounce(started);
    const t = setTimeout(() => setBounce(null), 1300);
    return () => clearTimeout(t);
  }, [running]);

  const magnify = (x: number | null) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const ul = ref.current;
      if (!ul) return;
      const on = x !== null && matchMedia('(pointer: fine)').matches && !isCalm() && !reduced();
      ul.classList.toggle('is-mag', on);
      ul.querySelectorAll<HTMLElement>('li[data-dock-item]').forEach((li) => {
        if (!on) { li.style.removeProperty('--s'); return; }
        const r = li.getBoundingClientRect();
        const d = Math.abs(x! - (r.left + r.width / 2));
        const k = Math.max(0, 1 - d / REACH);
        li.style.setProperty('--s', (1 + MAG * Math.sin((k * Math.PI) / 2) ** 2).toFixed(3));
      });
    });
  };

  const item = (id: AppId) => (
    <li key={id} data-dock-item>
      <button
        type="button"
        className="ab-dock-btn"
        data-dock={id}
        data-running={running.has(id) || undefined}
        data-min={minimized.has(id) || undefined}
        data-bounce={bounce === id || undefined}
        aria-label={c.apps[id]}
        onPointerEnter={() => preload(id)}
        onFocus={() => preload(id)}
        onClick={(e) => open(id, e.currentTarget)}
      >
        <AppIcon id={id} />
        <span className="ab-tip" aria-hidden>{c.apps[id]}</span>
      </button>
    </li>
  );
  return (
    <nav className="ab-dock" aria-label="Dock">
      <ul ref={ref} onPointerMove={(e) => magnify(e.clientX)} onPointerLeave={() => magnify(null)}>
        {DOCK.map(item)}
        <li className="ab-dock-sep" aria-hidden />
        {item('trash')}
      </ul>
    </nav>
  );
}

/* ---------- Desktop icons (right edge, like files on a Mac desktop) ---------- */

const DESK_ICONS: { id: AppId; name: (c: Copy) => string; kind: 'pdf' | 'folder' | 'app' }[] = [
  { id: 'preview', name: (c) => c.apps.preview, kind: 'pdf' },
  { id: 'finder', name: (c) => c.apps.finder, kind: 'folder' },
  { id: 'me', name: (c) => c.apps.me, kind: 'app' },
  { id: 'dsc', name: (c) => `${c.apps.dsc}.app`, kind: 'app' },
  { id: 'polywa', name: (c) => `${c.apps.polywa}.app`, kind: 'app' },
  { id: 'notes', name: (c) => c.apps.notes, kind: 'app' },
];

export function DeskIcons() {
  const { c, open, phone } = useDesk();
  const [sel, setSel] = useState<AppId | null>(null);
  return (
    <ul className="ab-icons" aria-label={c.lang === 'tr' ? 'Masaüstü simgeleri' : 'Desktop icons'}>
      {DESK_ICONS.map((d, i) => (
        <li key={d.id} style={{ ['--i' as string]: i }}>
          <button
            type="button"
            className="ab-di"
            aria-pressed={sel === d.id}
            onPointerEnter={() => preload(d.id)}
            onClick={(e) => { setSel(d.id); if (phone || e.detail === 0) open(d.id, e.currentTarget); }}
            onDoubleClick={(e) => open(d.id, e.currentTarget)}
            onBlur={() => setSel((s) => (s === d.id ? null : s))}
          >
            {d.kind === 'pdf' ? <PdfFile /> : d.kind === 'folder' ? <FolderIcon /> : <AppIcon id={d.id} />}
            <span>{d.name(c)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

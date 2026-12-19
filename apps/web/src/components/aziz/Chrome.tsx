'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { AppId, Copy, Lang } from './content';
import { useDesk } from './context';
import { AppIcon, Mark } from './Icons';
import { preload } from './apps';

/* ---------- Menu (keyboard: Enter/Space opens, ↑ ↓ move, Esc closes) ---------- */

export interface Item { label: string; onSelect?: () => void; disabled?: boolean; sep?: boolean; checked?: boolean }

export function Menu({ label, trigger, items, className }: { label: string; trigger: React.ReactNode; items: Item[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    root.current?.querySelector<HTMLElement>('[role=menuitem]:not([aria-disabled])')?.focus();
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);
  const nav = (e: React.KeyboardEvent) => {
    const els = [...(root.current?.querySelectorAll<HTMLElement>('[role=menuitem]:not([aria-disabled])') ?? [])];
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); els[(i + 1) % els.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); root.current?.querySelector<HTMLElement>('button')?.focus(); }
    if (e.key === 'Tab') setOpen(false);
  };
  return (
    <div className={`ab-menu ${className ?? ''}`} ref={root} onKeyDown={nav}>
      <button type="button" className="ab-mbtn" aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => setOpen((o) => !o)}>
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
                {it.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Clock: Istanbul time, ticking ---------- */

export function Clock({ lang, seconds = true }: { lang: Lang; seconds?: boolean }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <span className="ab-clock" />;
  const loc = lang === 'tr' ? 'tr-TR' : 'en-GB';
  const day = new Intl.DateTimeFormat(loc, { timeZone: 'Europe/Istanbul', weekday: 'short', day: 'numeric', month: 'short' }).format(now);
  const time = new Intl.DateTimeFormat(loc, { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, hourCycle: 'h23' }).format(now);
  return (
    <time className="ab-clock" dateTime={now.toISOString()} title="Europe/Istanbul">
      <span className="ab-clock-day">{day}</span> {time}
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

export function MenuBar({ active, openIds, onCloseAll, onRestart, onFocus }: { active: AppId | null; openIds: AppId[]; onCloseAll: () => void; onRestart: () => void; onFocus: (id: AppId) => void }) {
  const { c, lang, open, calm, setCalm, classicHref } = useDesk();
  const m = c.menu;
  const [help, setHelp] = useState(false);
  const apps: AppId[] = ['finder', 'dsc', 'terminal', 'notes', 'preview', 'polywa', 'mail', 'learn'];
  return (
    <header className="ab-menubar">
      <a href={classicHref} className="ab-skip">{m.classic}</a>
      <Menu
        label={m.about}
        className="is-logo"
        trigger={<Mark color="currentColor" />}
        items={[
          { label: m.about, onSelect: () => open('about') },
          { sep: true, label: '' },
          { label: m.classic, onSelect: () => { window.location.href = classicHref; } },
          { label: calm ? m.calmOff : m.calm, onSelect: () => setCalm(!calm), checked: calm },
          { label: m.restart, onSelect: onRestart },
        ]}
      />
      <strong className="ab-active">{active ? c.apps[active] : c.lang === 'tr' ? 'Masaüstü' : 'Desktop'}</strong>
      <Menu className="is-text" label={m.file} trigger={m.file} items={apps.map((id) => ({ label: c.apps[id], onSelect: () => open(id) }))} />
      <Menu
        className="is-text"
        label={m.window}
        trigger={m.window}
        items={[
          ...(openIds.length ? openIds.map((id) => ({ label: c.apps[id], onSelect: () => onFocus(id), checked: id === active })) : [{ label: m.noWindows, disabled: true }]),
          { sep: true, label: '' },
          { label: m.closeAll, onSelect: onCloseAll, disabled: !openIds.length },
        ]}
      />
      <div className="ab-menu is-text">
        <button type="button" className="ab-mbtn" aria-expanded={help} onClick={() => setHelp((h) => !h)}>{m.help}</button>
        {help && <div className="ab-dropdown ab-help" role="note" onClick={() => setHelp(false)}>{m.helpText}</div>}
      </div>
      <div className="ab-mright">
        <a className="ab-classic" href={classicHref}>{m.classic}</a>
        <LangSwitch />
        <Clock lang={lang} />
      </div>
    </header>
  );
}

/* ---------- Dock ---------- */

export const DOCK: AppId[] = ['finder', 'terminal', 'dsc', 'notes', 'preview', 'polywa', 'mail', 'learn'];

export function Dock({ running, minimized }: { running: Set<AppId>; minimized: Set<AppId> }) {
  const { c, open } = useDesk();
  const item = (id: AppId) => (
    <li key={id}>
      <button
        type="button"
        className="ab-dock-btn"
        data-dock={id}
        data-running={running.has(id) || undefined}
        data-min={minimized.has(id) || undefined}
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
      <ul>
        {DOCK.map(item)}
        <li className="ab-dock-sep" aria-hidden />
        {item('trash')}
      </ul>
    </nav>
  );
}

/* ---------- The sample label: who / what / why different, in ten seconds ---------- */

function Barcode({ text }: { text: string }) {
  // Bars derived from the name: decorative, but every lab sample label carries one.
  const bars: number[] = [];
  for (const ch of text) { const k = ch.charCodeAt(0); bars.push(1 + (k % 3), 1 + ((k >> 2) % 2)); }
  let x = 0;
  return (
    <svg className="ab-barcode" viewBox={`0 0 ${bars.reduce((a, b) => a + b, 0)} 10`} preserveAspectRatio="none" aria-hidden>
      {bars.map((w, i) => { const r = i % 2 ? null : <rect key={i} x={x} width={w} height="10" />; x += w; return r; })}
    </svg>
  );
}

export function SampleLabel({ compact }: { compact?: boolean }) {
  const { c, open, downloadCv, classicHref } = useDesk();
  const l = c.label;
  return (
    <section className={`ab-label${compact ? ' is-compact' : ''}`} aria-labelledby="ab-label-name">
      <div className="ab-label-top">
        <span>{l.no} <b>AAB-2026</b></span>
        <Barcode text={c.name} />
      </div>
      <dl>
        <div><dt>{l.material}</dt><dd id="ab-label-name"><h1>{c.name}</h1></dd></div>
        <div><dt>{l.grade}</dt><dd>{c.role}</dd></div>
        <div><dt>{l.status}</dt><dd>{c.now}</dd></div>
      </dl>
      <p className="ab-thesis"><span>{l.note}</span>{c.thesis}</p>
      <div className="ab-label-acts">
        <button type="button" className="ab-btn is-signal" onClick={(e) => open('dsc', e.currentTarget)}>{l.tryDsc} →</button>
        <button type="button" className="ab-btn" onClick={downloadCv}>{l.cv}</button>
        <a className="ab-btn is-quiet" href={classicHref}>{l.classic}</a>
      </div>
    </section>
  );
}

/* ---------- Desktop icons ---------- */

const DESK_ICONS: { id: AppId; name: (c: Copy) => string; top: number; right: number }[] = [
  { id: 'finder', name: (c) => c.apps.finder, top: 46, right: 22 },
  { id: 'preview', name: (c) => c.apps.preview, top: 150, right: 30 },
  { id: 'dsc', name: (c) => c.apps.dsc, top: 254, right: 18 },
  { id: 'polywa', name: (c) => `${c.apps.polywa}.app`, top: 358, right: 34 },
  { id: 'notes', name: (c) => c.apps.notes, top: 46, right: 128 },
];

export function DeskIcons() {
  const { c, open, phone } = useDesk();
  const [sel, setSel] = useState<AppId | null>(null);
  return (
    <ul className="ab-icons" aria-label={c.lang === 'tr' ? 'Masaüstü simgeleri' : 'Desktop icons'}>
      {DESK_ICONS.map((d) => (
        <li key={d.id} style={{ top: d.top, right: d.right }}>
          <button
            type="button"
            className="ab-di"
            aria-pressed={sel === d.id}
            onPointerEnter={() => preload(d.id)}
            onClick={(e) => { setSel(d.id); if (phone || e.detail === 0) open(d.id, e.currentTarget); }}
            onDoubleClick={(e) => open(d.id, e.currentTarget)}
            onBlur={() => setSel((s) => (s === d.id ? null : s))}
          >
            <AppIcon id={d.id} />
            <span>{d.name(c)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}


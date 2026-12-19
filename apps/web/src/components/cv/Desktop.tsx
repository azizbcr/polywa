'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CONTENT, type AppId, type Content, type Lang } from './content';
import { APPS, DARK, SIZES } from './apps';
import { AppIcon, PanMark } from './icons';
import { Window, type Desk, type WinState } from './Window';
import { Phone } from './Phone';

const STORE = 'ab-desk-v2';
const BOOT_SEEN = 'ab-boot-seen';
const MENUBAR = 30;
const DOCK_SPACE = 84;

type Phase = 'open' | 'closing' | 'minimising' | 'restoring' | 'idle';

/** Desktop icons: a deliberate scatter down the right side, CV first because it's what most visitors want. */
const DESK_ICONS: { id: AppId; right: number; top: number }[] = [
  { id: 'preview', right: 0, top: 0 },
  { id: 'projects', right: 0, top: 104 },
  { id: 'dsc', right: 0, top: 208 },
  { id: 'terminal', right: 104, top: 36 },
  { id: 'notes', right: 0, top: 312 },
  { id: 'polywa', right: 104, top: 150 },
];
const DOCK: (AppId | '|')[] = ['projects', 'terminal', 'dsc', 'notes', 'preview', 'polywa', 'mail', 'activity', '|', 'trash'];

const read = <T,>(k: string): T | null => {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: nothing to remember */ } };

/** Istanbul clock for the menu bar, ticking on the minute. */
function Clock({ c, lang }: { c: Content; lang: Lang }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    let t = window.setTimeout(function tick() { setNow(new Date()); t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50); }, 60_000 - (Date.now() % 60_000) + 50);
    return () => window.clearTimeout(t);
  }, []);
  if (!now) return <span className="ab-mb-clock" />;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday!);
  const label = `${c.ui.days[wd]} ${p.day} ${c.ui.months[Number(p.month) - 1]} ${p.hour}:${p.minute}`;
  return <time className="ab-mb-clock" dateTime={now.toISOString()} title={lang === 'tr' ? 'İstanbul saati' : 'Istanbul time'}>{label}</time>;
}

/** Short boot: the pan mark, one mono line, a thin progress bar. Skipped on later visits and under reduced motion. */
function Boot({ c, onDone }: { c: Content; onDone: () => void }) {
  const [out, setOut] = useState(false);
  useEffect(() => {
    const t1 = window.setTimeout(() => setOut(true), 1400);
    const t2 = window.setTimeout(onDone, 1720);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [onDone]);
  return (
    <div className={`ab-boot${out ? ' is-out' : ''}`} role="status" aria-live="polite">
      <div className="ab-boot-inner">
        <PanMark size={64} className="ab-pan" />
        <div className="ab-boot-line">aziz@lab · {c.ui.booting} · 10 K/min</div>
        <div className="ab-boot-bar" aria-hidden><i /></div>
      </div>
      <button type="button" className="ab-boot-skip" onClick={onDone}>{c.ui.skip}</button>
    </div>
  );
}

/**
 * The personal site as a desktop. Owns the language, the window list (persisted to localStorage),
 * focus order and the open / close / minimise choreography. Phones get the same apps on a home screen.
 */
export default function Desktop({ initialLang = 'tr' }: { initialLang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const c = CONTENT[lang];
  const [mode, setMode] = useState<'pending' | 'desk' | 'phone'>('pending');
  const [boot, setBoot] = useState<'pending' | 'on' | 'off'>('pending');
  const [wins, setWins] = useState<WinState[]>([]);
  const [phase, setPhase] = useState<Partial<Record<AppId, Phase>>>({});
  const [desk, setDesk] = useState<Desk>({ top: MENUBAR, bottom: 800, width: 1280 });
  const [sel, setSel] = useState<AppId | null>(null);
  const [menu, setMenu] = useState(false);
  const [bounce, setBounce] = useState<AppId | null>(null);
  const origins = useRef<Partial<Record<AppId, DOMRect | null>>>({});
  const zTop = useRef(1);
  const restored = useRef(false);
  const [focusReq, setFocusReq] = useState<{ id: AppId | null; n: number }>({ id: null, n: 0 });

  // environment: phone or desk, language, boot, saved windows
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse) and (max-width: 1024px)');
    const fit = () => {
      setMode(mq.matches ? 'phone' : 'desk');
      setDesk({ top: MENUBAR, bottom: window.innerHeight - DOCK_SPACE, width: window.innerWidth });
    };
    fit();
    mq.addEventListener('change', fit);
    window.addEventListener('resize', fit);

    const url = new URLSearchParams(window.location.search).get('lang');
    const saved = read<{ lang?: Lang; wins?: WinState[] }>(STORE);
    const l = url === 'en' || url === 'tr' ? url : saved?.lang ?? initialLang;
    setLangState(l);
    if (saved?.wins?.length && !mq.matches) {
      const fitted = saved.wins.map((w) => ({ ...w, x: Math.min(w.x, window.innerWidth - 120), y: Math.max(MENUBAR, Math.min(w.y, window.innerHeight - 140)) }));
      setWins(fitted);
      zTop.current = Math.max(1, ...fitted.map((w) => w.z));
    }
    restored.current = !!saved?.wins?.length;
    const seen = read<boolean>(BOOT_SEEN);
    setBoot(seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on');
    return () => { mq.removeEventListener('change', fit); window.removeEventListener('resize', fit); };
  }, [initialLang]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { if (mode === 'desk') write(STORE, { lang, wins }); else write(STORE, { ...(read<object>(STORE) ?? {}), lang }); }, [lang, wins, mode]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  const front = useCallback((id: AppId) => {
    setWins((ws) => {
      const w = ws.find((x) => x.id === id);
      if (!w || w.z === zTop.current) return ws;
      zTop.current += 1;
      return ws.map((x) => (x.id === id ? { ...x, z: zTop.current } : x));
    });
  }, []);

  const open = useCallback((id: AppId, from?: DOMRect | null) => {
    setMenu(false);
    setFocusReq((f) => ({ id, n: f.n + 1 }));
    setWins((ws) => {
      const w = ws.find((x) => x.id === id);
      zTop.current += 1;
      if (w) {
        if (w.min) setPhase((p) => ({ ...p, [id]: 'restoring' }));
        return ws.map((x) => (x.id === id ? { ...x, min: false, z: zTop.current } : x));
      }
      const [dw, dh] = SIZES[id];
      const W = window.innerWidth, H = window.innerHeight - MENUBAR - DOCK_SPACE;
      const w2 = Math.min(dw, W - 40), h2 = Math.min(dh, H - 16);
      const n = ws.filter((x) => !x.min).length;
      // first choice: right of the specimen label, so the name stays readable; else centred
      const label = document.querySelector('.ab-widget')?.getBoundingClientRect();
      const free = label ? W - 130 - (label.right + 28) : 0;
      const base = label && free >= w2 ? label.right + 28 : Math.round(W * 0.5 - w2 * 0.38);
      const left = Math.min(W - w2 - 20, Math.max(20, base + n * 28));
      const top = Math.min(MENUBAR + H - h2, MENUBAR + 18 + n * 26);
      origins.current[id] = from ?? document.querySelector(`[data-dock="${id}"]`)?.getBoundingClientRect() ?? null;
      setPhase((p) => ({ ...p, [id]: 'open' }));
      setBounce(id);
      window.setTimeout(() => setBounce((b) => (b === id ? null : b)), 720);
      return [...ws, { id, x: left, y: top, w: w2, h: h2, z: zTop.current, min: false, max: false }];
    });
  }, []);

  // first visit: open the Terminal (it types whoami) once the boot is over
  useEffect(() => {
    if (mode !== 'desk' || boot !== 'off' || restored.current) return;
    restored.current = true;
    const t = window.setTimeout(() => open('terminal'), 250);
    return () => window.clearTimeout(t);
  }, [mode, boot, open]);

  const close = (id: AppId) => setPhase((p) => ({ ...p, [id]: 'closing' }));
  const minimise = (id: AppId) => setPhase((p) => ({ ...p, [id]: 'minimising' }));
  const phaseDone = (id: AppId) => {
    const ph = phase[id];
    if (ph === 'closing') setWins((ws) => ws.filter((x) => x.id !== id));
    if (ph === 'minimising') setWins((ws) => ws.map((x) => (x.id === id ? { ...x, min: true } : x)));
    setPhase((p) => ({ ...p, [id]: 'idle' }));
  };

  const focused = useMemo(() => {
    const vis = wins.filter((w) => !w.min);
    return vis.length ? vis.reduce((a, b) => (a.z > b.z ? a : b)).id : null;
  }, [wins]);

  const classicHref = lang === 'tr' ? '/azizbicer/klasik' : '/azizbicer/classic';

  const endBoot = useCallback(() => { setBoot('off'); write(BOOT_SEEN, true); }, []);

  // Before the first client render we don't know phone vs desk: show the boot colour only (no flash of the wrong layout).
  if (mode === 'pending') return <div className="ab-desktop" style={{ background: '#0b0c0e' }} />;

  if (mode === 'phone') {
    return (
      <>
        <Phone c={c} lang={lang} setLang={setLang} classicHref={classicHref} />
        {boot === 'on' && <Boot c={c} onDone={endBoot} />}
      </>
    );
  }

  return (
    <div className="ab-desktop" style={{ backgroundImage: 'url(/cv/wall-desk.webp)' }} onPointerDown={(e) => { if (e.target === e.currentTarget) { setSel(null); setMenu(false); } }}>
      <header className="ab-menubar">
        <div style={{ position: 'relative' }}>
          <button type="button" className="ab-mb-btn" aria-haspopup="menu" aria-expanded={menu} aria-label={c.ui.about} onClick={() => setMenu((m) => !m)}>
            <PanMark size={17} />
          </button>
          {menu && (
            <div className="ab-menu" role="menu" onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false); }}>
              <button type="button" role="menuitem" onClick={() => open('profile')}>{c.ui.about}</button>
              <a role="menuitem" href={classicHref}>{c.ui.classic}</a>
              <hr />
              <button type="button" role="menuitem" onClick={() => { setMenu(false); wins.forEach((w) => close(w.id)); }}>{c.ui.closeAll}</button>
            </div>
          )}
        </div>
        <span className="ab-mb-btn ab-mb-app">{focused ? c.apps[focused] : c.ui.desk}</span>
        <span className="ab-mb-spacer" />
        <a className="ab-mb-btn ab-mb-classic" href={classicHref} title={c.ui.classicHint}>{c.ui.classic}</a>
        <button type="button" className="ab-mb-btn" onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')} aria-label={c.ui.langName} lang={lang === 'tr' ? 'en' : 'tr'}>{c.ui.lang}</button>
        <Clock c={c} lang={lang} />
      </header>

      <main>
        <section className="ab-widget" aria-labelledby="ab-name">
          <div className="ab-tagline"><span>{c.ui.widgetTag}</span><span>·</span><span>{c.place}</span></div>
          <h1 id="ab-name">{c.name}</h1>
          <p className="ab-role">{c.role} · {c.now}</p>
          <p className="ab-thesis"><mark>{c.thesis}</mark></p>
          <ul className="ab-proof">{c.proof.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
          <div className="ab-actions">
            <button type="button" className="ab-btn" onClick={(e) => open('dsc', e.currentTarget.getBoundingClientRect())}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 4h3c1 0 1 2 2 2h1c1 0 1.5-3 2.5-3S11 12 12 12s1-5 3-5" /></svg>
              {c.ui.openDsc}
            </button>
            <button type="button" className="ab-btn is-ghost" onClick={(e) => open('preview', e.currentTarget.getBoundingClientRect())}>{c.ui.openCv}</button>
          </div>
          <p className="ab-small" style={{ margin: '12px 0 0' }}>{c.ui.keyboard}</p>
        </section>

        <nav className="ab-icons" aria-label={c.ui.iconsLabel}>
          {DESK_ICONS.map(({ id, right, top }) => (
            <button
              key={id}
              type="button"
              className={`ab-dicon${sel === id ? ' is-sel' : ''}`}
              style={{ right, top }}
              onClick={() => setSel(id)}
              onDoubleClick={(e) => open(id, e.currentTarget.querySelector('svg')?.getBoundingClientRect())}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); open(id, e.currentTarget.querySelector('svg')?.getBoundingClientRect()); } }}
              aria-label={`${c.apps[id]} — ${c.ui.open}`}
            >
              <AppIcon id={id} />
              <span>{id === 'projects' ? `${c.apps[id]}/` : id === 'dsc' ? 'DSC Analyzer.app' : id === 'polywa' ? 'Polywa.app' : c.apps[id]}</span>
            </button>
          ))}
        </nav>

        {wins.map((w) => {
          const App = APPS[w.id];
          return (
            <Window
              key={w.id}
              win={w}
              title={c.apps[w.id]}
              tag={`AB-${String(Object.keys(SIZES).indexOf(w.id) + 1).padStart(2, '0')}`}
              dark={DARK.has(w.id)}
              focused={focused === w.id}
              desk={desk}
              origin={origins.current[w.id] ?? null}
              phase={phase[w.id] ?? 'idle'}
              focusTick={focusReq.id === w.id ? focusReq.n : 0}
              labels={{ close: c.ui.close, minimize: c.ui.minimize, zoom: c.ui.zoom }}
              onFocus={() => front(w.id)}
              onMove={(patch) => setWins((ws) => ws.map((x) => (x.id === w.id ? { ...x, ...patch } : x)))}
              onClose={() => close(w.id)}
              onMinimise={() => minimise(w.id)}
              onZoom={() => setWins((ws) => ws.map((x) => (x.id === w.id ? { ...x, max: !x.max } : x)))}
              onPhaseDone={() => phaseDone(w.id)}
            >
              <App c={c} lang={lang} open={(id) => open(id)} setLang={setLang} />
            </Window>
          );
        })}
      </main>

      <div className="ab-dock-wrap">
        <nav className="ab-dock" aria-label={c.ui.dockLabel}>
          {DOCK.map((id, i) =>
            id === '|' ? (
              <span key={`sep${i}`} className="ab-dock-sep" aria-hidden />
            ) : (
              <button
                key={id}
                type="button"
                data-dock={id}
                className={`ab-dock-item${wins.some((w) => w.id === id) ? ' is-open' : ''}${bounce === id ? ' is-bounce' : ''}`}
                aria-label={c.apps[id]}
                onClick={(e) => {
                  const w = wins.find((x) => x.id === id);
                  if (w && !w.min && focused === id) minimise(id);
                  else open(id, e.currentTarget.getBoundingClientRect());
                }}
              >
                <AppIcon id={id} />
                <span className="ab-dock-tip" aria-hidden>{c.apps[id]}</span>
              </button>
            ),
          )}
        </nav>
      </div>

      {boot === 'on' && <Boot c={c} onDone={endBoot} />}
    </div>
  );
}

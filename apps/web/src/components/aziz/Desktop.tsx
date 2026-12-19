'use client';
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { type AppId, COPY, type Lang } from './content';
import { type DeskApi, DeskContext } from './context';
import { DeskIcons, Dock, MenuBar } from './Chrome';
import { CvDialog } from './CvDialog';
import { Boot, LockScreen } from './Lock';
import { ControlCenter, DeskMenu, Notice, Spotlight } from './Overlays';
import { Phone } from './Phone';
import { Wallpaper } from './Wallpaper';
import { Widgets } from './Widgets';
import { AppBody, preload } from './apps';
import { type DeskState, type Theme, type Wall, clamp, deskArea, focused, loadSaved, reducer, save } from './store';
import { Window, handles, origins, quiet } from './Window';

type Stage = 'off' | 'boot' | 'lock' | 'desk';
const SESSION = 'ab-unlocked';

/** The personal site as a Mac: start-up, lock screen, then menu bar, widgets, icons, windows and the Dock. */
export default function Desktop({ initialLang }: { initialLang: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [calm, setCalmState] = useState(false);
  const [theme, setThemeState] = useState<Theme>('light');
  const [wall, setWallState] = useState<Wall>(0);
  const [phone, setPhone] = useState(false);
  const [stage, setStage] = useState<Stage>('off');
  const [cv, setCv] = useState(false);
  const [spot, setSpot] = useState(false);
  const [cc, setCc] = useState(false);
  const [notice, setNotice] = useState(false);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const [phoneApp, setPhoneApp] = useState<{ id: AppId; from: DOMRect | null } | null>(null);
  const [state, dispatch] = useReducer(reducer, { wins: [], top: 0 } satisfies DeskState);
  const [firstVisit, setFirstVisit] = useState(false);
  const c = COPY[lang];

  // Restore language, appearance and windows; decide phone vs desk; pick the first stage.
  useEffect(() => {
    const saved = loadSaved();
    if (saved?.lang) setLangState(saved.lang);
    else if (!navigator.language.toLowerCase().startsWith('tr') && initialLang === 'tr' && !location.search.includes('lang=')) setLangState('en');
    if (saved?.calm) setCalmState(true);
    setThemeState(saved?.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    if (saved?.wall !== undefined) setWallState(saved.wall);
    const mq = matchMedia('(max-width: 760px)');
    setPhone(mq.matches);
    const onMq = () => setPhone(mq.matches);
    mq.addEventListener('change', onMq);
    if (saved?.wins.length && !mq.matches) {
      const area = deskArea();
      dispatch({ type: 'load', wins: saved.wins.map((w) => ({ ...w, ...clamp(w, area) })) });
    }
    setFirstVisit(!saved?.booted);
    let unlocked = false;
    try { unlocked = sessionStorage.getItem(SESSION) === '1'; } catch { /* no storage */ }
    setStage(unlocked ? 'desk' : !saved?.booted && !mq.matches ? 'boot' : 'lock');
    preload('me');
    return () => mq.removeEventListener('change', onMq);
  }, [initialLang]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle('calm-motion', calm); }, [calm]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  // Persist windows.
  useEffect(() => { if (stage === 'desk' && !phone) save({ wins: state.wins }); }, [state.wins, stage, phone]);

  const unlock = useCallback(() => {
    try { sessionStorage.setItem(SESSION, '1'); } catch { /* fine */ }
    setStage('desk');
    save({ booted: true });
    if (phone) return;
    // First visit: open "About Me" beside the widgets, then say hello.
    if (firstVisit && !state.wins.length) {
      setFirstVisit(false);
      const area = deskArea();
      const left = area.w > 1180 ? 392 : Math.max(area.x, (area.w - 900) / 2);
      const w = Math.min(900, area.w - left - (area.w > 1180 ? 140 : 0));
      quiet.add('me');
      setTimeout(() => dispatch({ type: 'open', id: 'me', area, at: { x: left, y: area.y + 14, w, h: Math.min(620, area.h - 24) } }), 420);
    }
    setTimeout(() => setNotice(true), 1500);
  }, [phone, firstVisit, state.wins.length]);

  const open = useCallback((id: AppId, from?: Element | null) => {
    setSpot(false); setCc(false); setCtx(null);
    if (phone) { setPhoneApp({ id, from: from?.getBoundingClientRect() ?? null }); return; }
    const h = handles.get(id);
    if (h?.minimizing()) h.restore();
    const exists = state.wins.some((w) => w.id === id);
    if (!exists && from) origins.set(id, from.getBoundingClientRect());
    dispatch({ type: 'open', id, area: deskArea() });
  }, [phone, state.wins]);

  const close = useCallback((id: AppId) => {
    if (phone) { setPhoneApp(null); return; }
    const h = handles.get(id);
    if (h) void h.close(); else dispatch({ type: 'close', id });
  }, [phone]);

  const closeAll = useCallback(() => state.wins.forEach((w) => void handles.get(w.id)?.close()), [state.wins]);

  const setLang = useCallback((l: Lang) => { setLangState(l); save({ lang: l }); }, []);
  const setCalm = useCallback((v: boolean) => { setCalmState(v); save({ calm: v }); }, []);
  const setTheme = useCallback((t: Theme) => { setThemeState(t); save({ theme: t }); }, []);
  const setWall = useCallback((w: Wall) => { setWallState(w); save({ wall: w }); }, []);
  const lock = useCallback(() => {
    setSpot(false); setCc(false); setNotice(false);
    try { sessionStorage.removeItem(SESSION); } catch { /* fine */ }
    setStage('lock');
  }, []);

  // Keyboard: ⌘K / Ctrl+K or ⌘Space opens Spotlight; Esc closes overlays.
  useEffect(() => {
    if (stage !== 'desk') return;
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'k' || e.code === 'Space')) { e.preventDefault(); setCc(false); setSpot((s) => !s); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [stage]);

  const api: DeskApi = useMemo(() => ({
    c, lang, setLang, open, close, phone, calm, setCalm, theme, setTheme, wall, setWall, lock,
    spotlight: () => { setCc(false); setSpot(true); },
    controlCenter: () => { setSpot(false); setCc((v) => !v); },
    classicHref: lang === 'tr' ? '/azizbicer/klasik' : '/azizbicer/classic',
    downloadCv: () => setCv(true),
  }), [c, lang, setLang, open, close, phone, calm, setCalm, theme, setTheme, wall, setWall, lock]);

  const top = focused(state);
  const running = new Set(state.wins.map((w) => w.id));
  const minimized = new Set(state.wins.filter((w) => w.min).map((w) => w.id));

  return (
    <DeskContext.Provider value={api}>
      <div className="ab-root" data-stage={stage} data-theme={theme} data-phone={phone || undefined}>
        <Wallpaper wall={wall} theme={theme} />

        {stage === 'boot' && <Boot skip={c.menu.skip} onDone={() => setStage('lock')} />}
        {stage === 'lock' && <LockScreen c={c} lang={lang} onUnlock={unlock} />}

        {stage === 'desk' && !phone && (
          <>
            <MenuBar
              active={top?.id ?? null}
              openIds={state.wins.map((w) => w.id)}
              onCloseAll={closeAll}
              onRestart={() => { state.wins.forEach((w) => dispatch({ type: 'close', id: w.id })); try { sessionStorage.removeItem(SESSION); } catch { /* fine */ } setNotice(false); setStage('boot'); }}
              onFocus={(id) => open(id)}
            />
            <main
              className="ab-desk"
              id="desk"
              onContextMenu={(e) => {
                if ((e.target as Element).closest('.ab-win, .ab-widget, .ab-di')) return;
                e.preventDefault();
                setCtx({ x: e.clientX, y: e.clientY });
              }}
            >
              <Widgets />
              <DeskIcons />
              {state.wins.map((w) => (
                <Window key={w.id} win={w} title={c.apps[w.id]} active={top?.id === w.id} dispatch={dispatch} labels={c.win}>
                  <AppBody id={w.id} />
                </Window>
              ))}
            </main>
            <Dock running={running} minimized={minimized} />
            {spot && <Spotlight onClose={() => setSpot(false)} />}
            {cc && <ControlCenter onClose={() => setCc(false)} />}
            {notice && <Notice onOpen={() => { setNotice(false); open('me'); }} onClose={() => setNotice(false)} />}
            {ctx && <DeskMenu x={ctx.x} y={ctx.y} onClose={() => setCtx(null)} onCloseAll={closeAll} />}
          </>
        )}

        {stage === 'desk' && phone && <Phone app={phoneApp} onClose={() => setPhoneApp(null)} />}
        {cv && <CvDialog c={c} lang={lang} onClose={() => setCv(false)} />}
      </div>
    </DeskContext.Provider>
  );
}

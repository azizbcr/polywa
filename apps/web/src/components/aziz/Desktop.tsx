'use client';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { type AppId, COPY, type Lang } from './content';
import { type DeskApi, DeskContext } from './context';
import { DeskIcons, Dock, MenuBar, SampleLabel } from './Chrome';
import { CvDialog } from './CvDialog';
import { Mark } from './Icons';
import { Phone } from './Phone';
import { AppBody, preload } from './apps';
import { crystallise, type Crystal } from './spherulites';
import { type DeskState, clamp, deskArea, focused, loadSaved, reducer, save } from './store';
import { Window, handles, origins, quiet } from './Window';
import { reduced } from './motion';

const BOOT_MS = 1400;

/** The whole personal site: boot (the wallpaper crystallises), menu bar, desk, windows, Dock; phones get a home screen. */
export default function Desktop({ initialLang }: { initialLang: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [calm, setCalmState] = useState(false);
  const [phone, setPhone] = useState(false);
  const [ready, setReady] = useState(false);
  const [boot, setBoot] = useState<'off' | 'run' | 'done'>('off');
  const [progress, setProgress] = useState(0);
  const [cv, setCv] = useState(false);
  const [phoneApp, setPhoneApp] = useState<{ id: AppId; from: DOMRect | null } | null>(null);
  const [state, dispatch] = useReducer(reducer, { wins: [], top: 0 } satisfies DeskState);
  const canvas = useRef<HTMLCanvasElement>(null);
  const crystal = useRef<Crystal | null>(null);
  const [run, setRun] = useState(0);
  const firstVisit = useRef(false);
  const growBehind = useRef(false);
  const c = COPY[lang];

  // Restore language, motion preference, windows; decide phone vs desk.
  useEffect(() => {
    const saved = loadSaved();
    if (saved?.lang) setLangState(saved.lang);
    else if (!navigator.language.toLowerCase().startsWith('tr') && initialLang === 'tr' && !location.search.includes('lang=')) setLangState('en');
    if (saved?.calm) setCalmState(true);
    const mq = matchMedia('(max-width: 760px)');
    setPhone(mq.matches);
    const onMq = () => setPhone(mq.matches);
    mq.addEventListener('change', onMq);
    if (saved?.wins.length && !mq.matches) {
      const area = deskArea();
      dispatch({ type: 'load', wins: saved.wins.map((w) => ({ ...w, ...clamp(w, area) })) });
    }
    firstVisit.current = !saved?.booted;
    // The first visit opens the DSC demo right after boot: fetch its code while the wallpaper grows.
    if (firstVisit.current && !mq.matches) preload('dsc');
    // Phones skip the boot screen: the home screen is there at once and the wallpaper crystallises behind it.
    growBehind.current = !saved?.booted && mq.matches;
    setBoot(saved?.booted || mq.matches ? 'done' : 'run');
    setReady(true);
    return () => mq.removeEventListener('change', onMq);
  }, [initialLang]);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle('calm-motion', calm); }, [calm]);

  // Persist windows (debounced by React batching; storage writes are cheap).
  useEffect(() => { if (ready && !phone) save({ wins: state.wins }); }, [state.wins, ready, phone]);

  // The wallpaper: grows during boot, drawn at once otherwise.
  useEffect(() => {
    if (!ready || !canvas.current) return;
    const grow = (boot === 'run' || growBehind.current) && !calm;
    growBehind.current = false;
    crystal.current?.destroy();
    crystal.current = crystallise(canvas.current, {
      grow,
      durationMs: reduced() ? 600 : matchMedia('(max-width: 760px)').matches ? BOOT_MS - 400 : BOOT_MS,
      onProgress: grow ? setProgress : undefined,
      onDone: () => { if (grow) setTimeout(() => setBoot('done'), 180); },
    });
    if (boot === 'run' && calm) setBoot('done');
    return () => crystal.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, run]);

  // After the first boot: remember it, and open the DSC demo so the first thing on screen proves the point.
  useEffect(() => {
    if (boot !== 'done' || !ready) return;
    save({ booted: true });
    if (firstVisit.current && !phone) {
      firstVisit.current = false;
      // Beside the sample label, clear of the desktop icons, so name and demo are read together.
      const area = deskArea();
      const left = 430, right = 250;
      const w = Math.min(960, area.w - left - right);
      quiet.add('dsc');
      dispatch({ type: 'open', id: 'dsc', area, at: w >= 620 ? { x: left, y: area.y + 18, w, h: Math.min(600, area.h - 30) } : undefined });
    }
  }, [boot, ready, phone]);

  const skip = useCallback(() => { crystal.current?.finish(); setBoot('done'); }, []);
  useEffect(() => {
    if (boot !== 'run') return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [boot, skip]);

  const open = useCallback((id: AppId, from?: Element | null) => {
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

  const setLang = useCallback((l: Lang) => { setLangState(l); save({ lang: l }); }, []);
  const setCalm = useCallback((v: boolean) => { setCalmState(v); save({ calm: v }); }, []);

  const api: DeskApi = useMemo(() => ({
    c, lang, setLang, open, close, phone, calm, setCalm,
    classicHref: lang === 'tr' ? '/azizbicer/klasik' : '/azizbicer/classic',
    downloadCv: () => setCv(true),
  }), [c, lang, setLang, open, close, phone, calm, setCalm]);

  const top = focused(state);
  const running = new Set(state.wins.map((w) => w.id));
  const minimized = new Set(state.wins.filter((w) => w.min).map((w) => w.id));

  return (
    <DeskContext.Provider value={api}>
      <div className="ab-root" data-boot={boot} data-phone={phone || undefined}>
        <canvas ref={canvas} className="ab-wall" aria-hidden key={run} />
        <div className="ab-vignette" aria-hidden />
        <p className="ab-scale" aria-hidden><span />{lang === 'tr' ? 'PP sferülitleri · çapraz polarizör · temsili' : 'PP spherulites · crossed polarisers · representative'}</p>

        {boot !== 'done' && (
          <div className="ab-boot" role="status" aria-live="polite">
            <div className="ab-boot-mark"><Mark color="#efe9de" /></div>
            <p className="ab-boot-name">{c.name}</p>
            <div className="ab-boot-bar" aria-hidden><span style={{ transform: `scaleX(${progress})` }} /></div>
            <p className="ab-boot-cap">{c.menu.booting} · X<sub>c</sub> {Math.round(progress * 100)} %</p>
            {boot === 'run' && <button type="button" className="ab-boot-skip" onClick={skip}>{c.menu.skip}</button>}
          </div>
        )}

        {ready && boot === 'done' && !phone && (
          <>
            <MenuBar
              active={top?.id ?? null}
              openIds={state.wins.map((w) => w.id)}
              onCloseAll={() => state.wins.forEach((w) => void handles.get(w.id)?.close())}
              onRestart={() => { state.wins.forEach((w) => dispatch({ type: 'close', id: w.id })); setBoot('run'); setProgress(0); setRun((r) => r + 1); }}
              onFocus={(id) => open(id)}
            />
            <main className="ab-desk" id="desk">
              <SampleLabel />
              <DeskIcons />
              {state.wins.map((w) => (
                <Window key={w.id} win={w} title={c.apps[w.id]} active={top?.id === w.id} dispatch={dispatch} labels={c.win}>
                  <AppBody id={w.id} />
                </Window>
              ))}
            </main>
            <Dock running={running} minimized={minimized} />
          </>
        )}

        {ready && boot === 'done' && phone && <Phone app={phoneApp} onClose={() => setPhoneApp(null)} />}
        {cv && <CvDialog c={c} lang={lang} onClose={() => setCv(false)} />}
      </div>
    </DeskContext.Provider>
  );
}

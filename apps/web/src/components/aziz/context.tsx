'use client';
import { createContext, useContext, useEffect } from 'react';
import type { AppId, Copy, Lang } from './content';
import type { Theme, Wall } from './store';

export interface DeskApi {
  c: Copy;
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Opens (or brings forward) an app. `from` is the element it grows out of. */
  open: (id: AppId, from?: Element | null) => void;
  close: (id: AppId) => void;
  phone: boolean;
  calm: boolean;
  setCalm: (v: boolean) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  wall: Wall;
  setWall: (w: Wall) => void;
  /** Spotlight search and Control Center (menu bar, keyboard). */
  spotlight: () => void;
  controlCenter: () => void;
  /** Back to the lock screen. */
  lock: () => void;
  /** Where the classic view lives in the current language. */
  classicHref: string;
  /** Asks for the visitor's name, logs it, then downloads the CV (shared by Preview, widgets and Terminal). */
  downloadCv: () => void;
}

export const DeskContext = createContext<DeskApi | null>(null);

export function useDesk(): DeskApi {
  const v = useContext(DeskContext);
  if (!v) throw new Error('useDesk outside the desktop');
  return v;
}

/* ---------- "Open this app at that item" (Spotlight → a project, an article, a CV section) ---------- */

const pending: Partial<Record<AppId, string>> = {};

export function goto(app: AppId, item: string) {
  pending[app] = item;
  window.dispatchEvent(new CustomEvent('ab:goto', { detail: { app, item } }));
}

/** Calls `fn` with the item asked for, whether the app was already open or opens because of it. */
export function useGoto(app: AppId, fn: (item: string) => void) {
  useEffect(() => {
    const first = pending[app];
    if (first) { delete pending[app]; fn(first); }
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ app: AppId; item: string }>).detail;
      if (d.app === app) { delete pending[app]; fn(d.item); }
    };
    window.addEventListener('ab:goto', on);
    return () => window.removeEventListener('ab:goto', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app]);
}

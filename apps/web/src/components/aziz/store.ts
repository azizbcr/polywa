import type { AppId, Lang } from './content';

export interface Win {
  id: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  min: boolean;
  max: boolean;
}

export interface DeskState {
  wins: Win[];
  top: number;
}

export type Action =
  | { type: 'open'; id: AppId; area: Area; at?: Pick<Win, 'x' | 'y' | 'w' | 'h'> }
  | { type: 'close'; id: AppId }
  | { type: 'closeAll' }
  | { type: 'focus'; id: AppId }
  | { type: 'min'; id: AppId; min: boolean }
  | { type: 'max'; id: AppId; max: boolean }
  | { type: 'rect'; id: AppId; x: number; y: number; w: number; h: number }
  | { type: 'load'; wins: Win[] };

/** The part of the screen windows may use: below the menu bar, above the Dock. */
export interface Area { x: number; y: number; w: number; h: number }

export const MENU_H = 30;
export const DOCK_H = 92;
export const MIN_W = 360;
export const MIN_H = 240;

/** Preferred size per app; 'tall' takes most of the desk height (document viewers). */
const SIZE: Record<AppId, [number, number | 'tall']> = {
  me: [900, 620],
  finder: [920, 600],
  terminal: [660, 440],
  dsc: [960, 620],
  notes: [860, 580],
  preview: [740, 'tall'],
  polywa: [820, 580],
  mail: [580, 560],
  learn: [660, 440],
  trash: [600, 440],
  about: [380, 470],
};

export function deskArea(): Area {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return { x: 8, y: MENU_H + 8, w: w - 16, h: h - MENU_H - DOCK_H - 12 };
}

function place(id: AppId, area: Area, count: number): Pick<Win, 'x' | 'y' | 'w' | 'h'> {
  const [pw, ph] = SIZE[id];
  const w = Math.min(pw, area.w);
  const h = Math.min(ph === 'tall' ? area.h : ph, area.h);
  // Centre, then cascade so a new window never hides the previous one exactly.
  const step = (count % 6) * 26;
  const x = area.x + Math.max(0, (area.w - w) / 2 - 60 + step);
  const y = area.y + Math.max(0, Math.min((area.h - h) / 2 - 20 + step, area.h - h));
  return { x: Math.round(x), y: Math.round(y), w, h };
}

/** Keeps a window reachable: its title bar must stay on screen. */
export function clamp(win: Pick<Win, 'x' | 'y' | 'w' | 'h'>, area: Area) {
  const w = Math.max(MIN_W, Math.min(win.w, area.w));
  const h = Math.max(MIN_H, Math.min(win.h, area.h));
  const x = Math.min(Math.max(win.x, area.x - w + 120), area.x + area.w - 120);
  const y = Math.min(Math.max(win.y, area.y), area.y + area.h - 40);
  return { x, y, w, h };
}

export function reducer(s: DeskState, a: Action): DeskState {
  switch (a.type) {
    case 'open': {
      const found = s.wins.find((w) => w.id === a.id);
      if (found) return { top: s.top + 1, wins: s.wins.map((w) => (w.id === a.id ? { ...w, z: s.top + 1, min: false } : w)) };
      const geo = a.at ?? place(a.id, a.area, s.wins.length);
      return { top: s.top + 1, wins: [...s.wins, { id: a.id, ...geo, z: s.top + 1, min: false, max: false }] };
    }
    case 'close':
      return { ...s, wins: s.wins.filter((w) => w.id !== a.id) };
    case 'closeAll':
      return { ...s, wins: [] };
    case 'focus':
      if (s.wins.find((w) => w.id === a.id)?.z === s.top) return s;
      return { top: s.top + 1, wins: s.wins.map((w) => (w.id === a.id ? { ...w, z: s.top + 1 } : w)) };
    case 'min':
      return { ...s, top: a.min ? s.top : s.top + 1, wins: s.wins.map((w) => (w.id === a.id ? { ...w, min: a.min, z: a.min ? w.z : s.top + 1 } : w)) };
    case 'max':
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, max: a.max } : w)) };
    case 'rect':
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, x: a.x, y: a.y, w: a.w, h: a.h } : w)) };
    case 'load':
      return { wins: a.wins, top: a.wins.reduce((m, w) => Math.max(m, w.z), 0) };
  }
}

/** The window that has focus: the highest one that is not minimised. */
export function focused(s: DeskState): Win | undefined {
  return s.wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];
}

const KEY = 'ab-desk-v2';
const APPS: AppId[] = ['me', 'finder', 'terminal', 'dsc', 'notes', 'preview', 'polywa', 'mail', 'learn', 'trash', 'about'];

export type Wall = 0 | 1 | 2;
export type Theme = 'light' | 'dark';

export interface Saved { wins: Win[]; lang?: Lang; booted?: boolean; calm?: boolean; wall?: Wall; theme?: Theme }

export function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Saved;
    const wins = Array.isArray(v.wins) ? v.wins.filter((w) => APPS.includes(w.id) && [w.x, w.y, w.w, w.h, w.z].every(Number.isFinite)) : [];
    return { ...v, wins };
  } catch {
    return null;
  }
}

export function save(patch: Partial<Saved>) {
  try {
    const prev = loadSaved() ?? { wins: [] };
    localStorage.setItem(KEY, JSON.stringify({ ...prev, ...patch }));
  } catch {
    /* private mode or storage full: the desktop just won't remember */
  }
}

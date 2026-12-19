'use client';
import { createContext, useContext } from 'react';
import type { AppId, Copy, Lang } from './content';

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
  /** Where the classic view lives in the current language. */
  classicHref: string;
  /** Asks for the visitor's name, logs it, then downloads the CV (shared by Preview, the label and Terminal). */
  downloadCv: () => void;
}

export const DeskContext = createContext<DeskApi | null>(null);

export function useDesk(): DeskApi {
  const v = useContext(DeskContext);
  if (!v) throw new Error('useDesk outside the desktop');
  return v;
}

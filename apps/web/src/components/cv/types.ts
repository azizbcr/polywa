import type { AppId, Content, Lang } from './content';

/** What every app window receives from the desktop (or the phone home screen). */
export interface AppProps {
  c: Content;
  lang: Lang;
  open: (id: AppId) => void;
  setLang: (l: Lang) => void;
  /** Phone: full-screen, one column. */
  compact?: boolean;
}

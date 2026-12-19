'use client';
import dynamic from 'next/dynamic';
import type { AppId } from '../content';

/** Each app is its own chunk, loaded when its window opens (the desktop shell stays small). */
const Loading = () => <div className="ab-app ab-loading" aria-busy="true" />;

const Me = dynamic(() => import('./Me'), { ssr: false, loading: Loading });
const Dsc = dynamic(() => import('./Dsc'), { ssr: false, loading: Loading });
const Finder = dynamic(() => import('./Finder'), { ssr: false, loading: Loading });
const Terminal = dynamic(() => import('./Terminal'), { ssr: false, loading: Loading });
const Notes = dynamic(() => import('./Notes'), { ssr: false, loading: Loading });
const Preview = dynamic(() => import('./Preview'), { ssr: false, loading: Loading });
const PolywaApp = dynamic(() => import('./Small').then((m) => m.PolywaApp), { ssr: false, loading: Loading });
const Mail = dynamic(() => import('./Small').then((m) => m.Mail), { ssr: false, loading: Loading });
const Learn = dynamic(() => import('./Small').then((m) => m.Learn), { ssr: false, loading: Loading });
const Trash = dynamic(() => import('./Small').then((m) => m.Trash), { ssr: false, loading: Loading });
const About = dynamic(() => import('./Small').then((m) => m.About), { ssr: false, loading: Loading });

export function AppBody({ id }: { id: AppId }) {
  switch (id) {
    case 'me': return <Me />;
    case 'dsc': return <Dsc />;
    case 'finder': return <Finder />;
    case 'terminal': return <Terminal />;
    case 'notes': return <Notes />;
    case 'preview': return <Preview />;
    case 'polywa': return <PolywaApp />;
    case 'mail': return <Mail />;
    case 'learn': return <Learn />;
    case 'trash': return <Trash />;
    case 'about': return <About />;
  }
}

/** Warm the chunk on hover/focus so the window has content by the time it finishes opening. */
export function preload(id: AppId) {
  const m: Partial<Record<AppId, () => Promise<unknown>>> = {
    me: () => import('./Me'), dsc: () => import('./Dsc'), finder: () => import('./Finder'), terminal: () => import('./Terminal'), notes: () => import('./Notes'), preview: () => import('./Preview'),
  };
  void (m[id] ?? (() => import('./Small')))().catch(() => {});
}

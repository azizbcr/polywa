'use client';
import { useEffect, useRef, useState } from 'react';
import { fmt, useNow } from './Chrome';
import type { Copy, Lang } from './content';
import { Avatar, Mark } from './Icons';
import { reduced } from './motion';

/** Start-up: the mark and a filling bar on black, once per visitor (about a second and a half). */
export function Boot({ onDone, skip }: { onDone: () => void; skip: string }) {
  useEffect(() => {
    const t = setTimeout(onDone, reduced() ? 500 : 1700);
    const k = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) onDone(); };
    window.addEventListener('keydown', k);
    return () => { clearTimeout(t); window.removeEventListener('keydown', k); };
  }, [onDone]);
  return (
    <div className="ab-boot" role="status" aria-live="polite">
      <div className="ab-boot-mark"><Mark color="#fff" accent="#fff" /></div>
      <div className="ab-boot-bar" aria-hidden><span /></div>
      <button type="button" className="ab-boot-skip" onClick={onDone}>{skip}</button>
    </div>
  );
}

/** The lock screen: big Istanbul clock, the owner's name, one click (or Enter) to log in. */
export function LockScreen({ c, lang, onUnlock }: { c: Copy; lang: Lang; onUnlock: () => void }) {
  const now = useNow();
  const [leaving, setLeaving] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const go = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onUnlock, reduced() ? 120 : 620);
  };
  useEffect(() => {
    btn.current?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="ab-lock" data-leaving={leaving || undefined} onClick={go}>
      <div className="ab-lock-time" aria-hidden={!now}>
        <p className="ab-lock-date">{now ? fmt(now, lang, { weekday: 'long', day: 'numeric', month: 'long' }) : '\u00a0'}</p>
        <p className="ab-lock-clock">{now ? fmt(now, lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : '\u00a0'}</p>
      </div>
      <div className="ab-lock-user">
        <Avatar size={84} />
        <p className="ab-lock-name">{c.name}</p>
        <button ref={btn} type="button" className="ab-lock-go" onClick={(e) => { e.stopPropagation(); go(); }}>
          <span>{c.os.lockGo}</span>
          <svg viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M6.5 10h7M10.5 7l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <p className="ab-lock-hint">{c.os.lockHint}</p>
      </div>
    </div>
  );
}

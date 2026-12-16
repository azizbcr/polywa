'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Button to progress: while `busy`, a bar grows along the bottom edge of the button itself
 * (fast at first, then easing towards 85 % because the real duration is unknown). When the work
 * ends it runs to 100 % and fades, so the press, the wait and the result read as one motion.
 */
export function ProgressButton({ busy, disabled, className = '', children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy: boolean }) {
  const [done, setDone] = useState(false);
  const was = useRef(busy);
  useEffect(() => {
    if (was.current && !busy) {
      setDone(true);
      const id = setTimeout(() => setDone(false), 450);
      was.current = busy;
      return () => clearTimeout(id);
    }
    was.current = busy;
  }, [busy]);
  return (
    <button {...rest} disabled={disabled || busy} aria-busy={busy || undefined} data-busy={busy || undefined} data-done={done || undefined} className={`relative overflow-hidden ${className}`}>
      {children}
      <span aria-hidden className="btn-progress" />
    </button>
  );
}

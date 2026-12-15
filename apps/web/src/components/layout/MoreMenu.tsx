'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from '@/i18n/navigation';

/** <details> dropdown that closes itself on navigation, outside click and Escape. */
export function MoreMenu({ summary, children, className = 'relative' }: { summary: React.ReactNode; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    // Escape closes the menu and returns focus to its button (keyboard users).
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ref.current?.open) {
        ref.current.open = false;
        ref.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);
  return (
    <details ref={ref} className={`group ${className}`}>
      {summary}
      {children}
    </details>
  );
}

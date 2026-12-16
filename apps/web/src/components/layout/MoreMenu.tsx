'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from '@/i18n/navigation';

/**
 * <details> dropdown that closes itself on navigation, outside click and Escape.
 * Opening is origin-aware: the panel (.menu-pop) scales out of the button that opened it,
 * so a full-width panel visibly grows from "All sections", a phone sheet from the menu icon.
 */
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

  // Open by hand (instead of the native toggle) so the panel can be measured and its
  // transform-origin pinned under the button in the same frame, before the first paint.
  const onClick = (e: React.MouseEvent<HTMLDetailsElement>) => {
    const d = ref.current;
    const btn = d?.querySelector(':scope > summary');
    if (!d || !btn || !btn.contains(e.target as Node)) return;
    e.preventDefault();
    if (d.open) return void (d.open = false);
    d.open = true;
    const panel = d.querySelector<HTMLElement>(':scope > .menu-pop');
    if (!panel) return;
    const b = btn.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    panel.style.setProperty('--pop-x', `${Math.round(b.left + b.width / 2 - p.left)}px`);
    panel.style.setProperty('--pop-y', `${Math.round(Math.max(0, b.bottom - p.top))}px`);
  };

  return (
    <details ref={ref} className={`group ${className}`} onClick={onClick}>
      {summary}
      {children}
    </details>
  );
}

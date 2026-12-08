'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from '@/i18n/navigation';

/** <details> dropdown that closes itself on navigation and on outside click. */
export function MoreMenu({ summary, children }: { summary: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  return (
    <details ref={ref} className="group relative">
      {summary}
      {children}
    </details>
  );
}

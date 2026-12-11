import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

/** Card link for "go to this tool/guide" calls to action. */
export function RuledLink({ href, title, body, className = '' }: { href: string; title: ReactNode; body?: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3.5 transition-colors hover:border-primary/60 ${className}`}>
      <span className="min-w-0">
        <span className="block font-display text-lg font-semibold text-fg group-hover:text-primary">{title}</span>
        {body && <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{body}</span>}
      </span>
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 text-teal transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </Link>
  );
}

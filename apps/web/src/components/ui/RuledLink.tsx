import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

/** A plain, left-ruled link block for "go to this tool/guide" calls to action. */
export function RuledLink({ href, title, body, className = '' }: { href: string; title: ReactNode; body?: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-l-2 border-primary py-1 pl-4 ${className}`}>
      <span className="min-w-0">
        <span className="block font-display text-lg font-semibold text-fg group-hover:text-primary group-hover:underline group-hover:underline-offset-4">{title}</span>
        {body && <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{body}</span>}
      </span>
      <span aria-hidden className="text-xl text-fg-muted group-hover:text-primary">›</span>
    </Link>
  );
}

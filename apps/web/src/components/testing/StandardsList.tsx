import type { StandardRef } from '@polywa/content';
import { pick } from '@/lib/content/locale';

const BODY_STYLE: Record<StandardRef['body'], string> = {
  ISO: 'bg-primary/10 text-primary border-primary/30',
  ASTM: 'bg-teal/10 text-teal border-teal/40',
  IEC: 'bg-fg/5 text-fg border-border',
  UL: 'bg-fg/5 text-fg border-border',
};

/** Verified standard references: code badge, official title, our one-line note, catalogue link. */
export function StandardsList({ items, locale, compact = false }: { items: StandardRef[]; locale: string; compact?: boolean }) {
  return (
    <ul className={`grid gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
      {items.map((s) => (
        <li key={s.code}>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary/60">
            <span className="flex items-center gap-2">
              <span className={`rounded-sm border px-1.5 py-0.5 text-xs font-bold tracking-wide ${BODY_STYLE[s.body]}`}>{s.body}</span>
              <span className="font-mono text-base font-medium text-fg group-hover:text-primary">{s.code}</span>
              <span aria-hidden className="ml-auto text-sm text-fg-muted group-hover:text-primary">↗</span>
            </span>
            <span className="mt-2 text-label leading-snug text-fg-muted">{s.title}</span>
            <span className="mt-2 text-base leading-snug text-fg">{pick(s.covers, locale)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

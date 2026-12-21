import { Link } from '@/i18n/navigation';
import { Reveal } from './Reveal';

export interface LogEntry {
  time: string;
  where: string;
  q: string;
  tool: string;
  a: string;
  formula?: string;
  std?: string;
  href: string;
}

/**
 * "Sahadan sorular": six questions people who work with polymers ask, as a log book, not as cards. A time axis runs down the left
 * and draws itself as the section comes into view (a chart-recorder roll); each row is a number and who asks, the
 * question in the engineer's words, and the tool in the app that answers it, with its formula and standard.
 */
export function FieldLog({ entries, open }: { entries: LogEntry[]; open: string }) {
  return (
    <Reveal as="ol" className="relative" threshold={0.1}>
      {/* the recorder line: runs down the whole log once it scrolls into view */}
      <span aria-hidden className="recorder-line absolute bottom-0 left-[calc(6.75rem-1px)] top-0 hidden w-[2px] bg-primary sm:block lg:left-[calc(9.25rem-1px)]" />
      {entries.map((e, i) => (
        <li key={i} className="group relative grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-3 border-t border-border py-8 sm:grid-cols-[5.5rem_minmax(0,1fr)] lg:grid-cols-[8rem_minmax(0,1.1fr)_minmax(0,1fr)] lg:py-10">
          <div className="flex items-baseline gap-3 sm:block">
            <span className="font-mono text-sm font-medium text-fg">{e.time}</span>
            <p className="font-mono text-xs text-fg-muted sm:mt-1">{e.where}</p>
            {/* tick on the recorder line */}
            <span aria-hidden className="absolute left-[6.5rem] top-[2.35rem] hidden size-2 rotate-45 bg-primary sm:block lg:left-[9rem] lg:top-[2.85rem]" />
          </div>
          <p className="font-display text-[1.625rem] font-bold leading-[1.12] text-fg lg:text-[2rem]">“{e.q}”</p>
          <div className="sm:col-start-2 lg:col-start-3">
            <Link href={e.href} className="link-arrow inline-flex items-baseline gap-2 font-display text-xl font-bold text-primary">
              <span className="link-rule">{e.tool}</span> <span className="arr" aria-hidden>→</span>
              <span className="sr-only">{open}</span>
            </Link>
            <p className="mt-2 max-w-[52ch] leading-relaxed text-fg-muted">{e.a}</p>
            {(e.formula || e.std) && (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm">
                {e.formula && <code className="bg-surface-muted px-2 py-1 text-fg">{e.formula}</code>}
                {e.std && <span className="text-steel">{e.std}</span>}
              </p>
            )}
          </div>
        </li>
      ))}
    </Reveal>
  );
}

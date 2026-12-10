import { Fragment, type ReactNode } from 'react';
import { GLOSSARY } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { findTerms } from '@/lib/content/term-matcher';

type Labels = { open: string; close: string };

/**
 * Renders text with glossary terms as small buttons. A click opens a native popover with the
 * short definition, so the reader can check a term and carry on without leaving the page.
 */
export function TermText({ text, locale, seen, idPrefix, labels }: { text: string; locale: string; seen: Set<string>; idPrefix: string; labels: Labels }) {
  const loc = locale === 'tr' ? 'tr' : 'en';
  const hits = findTerms(text, loc, seen);
  if (hits.length === 0) return <>{text}</>;
  const out: ReactNode[] = [];
  let pos = 0;
  hits.forEach((h, i) => {
    const g = GLOSSARY.find((x) => x.slug === h.slug)!;
    const id = `${idPrefix}-${h.slug}`;
    out.push(<Fragment key={`t${i}`}>{text.slice(pos, h.start)}</Fragment>);
    out.push(
      <Fragment key={`h${i}`}>
        <button
          type="button"
          popoverTarget={id}
          className="cursor-help rounded-sm text-left text-inherit underline decoration-teal decoration-dotted decoration-2 underline-offset-4 hover:bg-teal/10 hover:text-teal focus-visible:outline-2 focus-visible:outline-teal"
        >
          {text.slice(h.start, h.end)}
        </button>
        <span
          id={id}
          popover="auto"
          className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl border border-teal/40 bg-surface p-5 text-left text-fg shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-[2px]"
        >
          <span className="flex items-start justify-between gap-4">
            <span className="font-display text-lg font-bold">{g.term[loc]}</span>
            <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label={labels.close} className="-mr-1 -mt-1 rounded px-2 text-xl leading-none text-fg-muted hover:text-fg">
              ×
            </button>
          </span>
          <span className="mt-2 block text-[15px] leading-relaxed text-fg-muted">{g.definition[loc]}</span>
          <Link href={`/glossary/${g.slug}`} className="mt-4 inline-block text-sm font-semibold text-teal hover:underline">
            {labels.open}
          </Link>
        </span>
      </Fragment>,
    );
    pos = h.end;
  });
  out.push(<Fragment key="end">{text.slice(pos)}</Fragment>);
  return <>{out}</>;
}

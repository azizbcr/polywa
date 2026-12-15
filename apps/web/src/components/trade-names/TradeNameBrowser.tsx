'use client';

import { useMemo, useState } from 'react';
import { foldSearch } from '@polywa/content';
import { Link } from '@/i18n/navigation';

export interface TradeCard {
  slug: string;
  name: string;
  owner: string;
  kind: string;
  note: string | null;
  stockShapes: boolean;
  polymers: { slug: string; abbreviation: string; name: string }[];
  /** Sourced grades of this brand in Polywa. */
  grades: { code: string; polymerSlug: string; filler: string | null }[];
}

type Filter = 'all' | 'resin' | 'shapes' | 'withGrades';

export function TradeNameBrowser({
  cards,
  labels,
}: {
  cards: TradeCard[];
  labels: { search: string; placeholder: string; all: string; resin: string; shapes: string; withGrades: string; none: string; sourcedGrades: string; count: string };
}) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const index = useMemo(
    () => cards.map((c) => ({ c, text: foldSearch([c.name, c.owner, c.kind, ...c.polymers.flatMap((p) => [p.abbreviation, p.name]), ...c.grades.map((g) => g.code)].join(' ')) })),
    [cards],
  );
  const fq = foldSearch(q);
  const shown = index
    .filter(({ c }) => filter === 'all' || (filter === 'shapes' ? c.stockShapes : filter === 'resin' ? !c.stockShapes : c.grades.length > 0))
    .filter(({ text }) => !fq || fq.split(' ').every((w) => text.includes(w)))
    .map(({ c }) => c);

  const chip = (f: Filter, text: string) => (
    <button
      key={f}
      type="button"
      onClick={() => setFilter(f)}
      aria-pressed={filter === f}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${filter === f ? 'border-accent/60 bg-accent/15 text-fg' : 'border-border text-fg-muted hover:border-primary hover:text-fg'}`}
    >
      {text}
    </button>
  );

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
        <span className="sr-only">{labels.search}</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={labels.placeholder}
          className="w-full bg-transparent text-fg outline-none placeholder:text-fg-muted"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {chip('all', labels.all)}
        {chip('resin', labels.resin)}
        {chip('shapes', labels.shapes)}
        {chip('withGrades', labels.withGrades)}
        <span className="ml-auto text-sm text-fg-muted tnum">{labels.count.replace('{count}', String(shown.length))}</span>
      </div>
      {shown.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-5 text-sm text-fg-muted">{labels.none}</p>
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <li key={c.slug} id={c.slug} className="scroll-mt-24 rounded-2xl border border-border bg-surface p-5 target:border-accent">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-fg">{c.name}</h3>
                <span className="text-right text-xs text-fg-muted">{c.owner}</span>
              </div>
              <p className="mt-1 text-sm text-fg-muted">{c.kind}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {c.polymers.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/polymers/${p.slug}`} title={p.name} className="inline-block rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-fg hover:border-primary hover:text-primary">
                      {p.abbreviation}
                    </Link>
                  </li>
                ))}
              </ul>
              {c.grades.length > 0 && (
                <div className="mt-3 border-t border-border pt-3">
                  <p className="text-xs font-semibold text-accent">{labels.sourcedGrades}</p>
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {c.grades.map((g) => (
                      <li key={g.code}>
                        <Link href={`/polymers/${g.polymerSlug}#grades`} className="text-fg hover:text-primary">{g.code}</Link>
                        {g.filler && <span className="ml-1.5 text-xs text-fg-muted">· {g.filler}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {c.note && <p className="mt-3 text-xs leading-relaxed text-fg-muted">{c.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

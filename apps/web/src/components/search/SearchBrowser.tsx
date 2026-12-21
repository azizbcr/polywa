'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { foldSearch, matchesSearch } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { IconSearch } from '@/components/layout/Icons';
import type { SearchEntry, SearchKind } from '@/lib/search-index';

const KIND_ORDER: SearchKind[] = ['polymer', 'chemical', 'tradeName', 'calculator', 'test', 'process', 'defect', 'additive', 'recycling', 'quality', 'term'];
const MAX_PER_KIND = 8;

/** Global search over static content. Titles that start with the query come first within each kind. */
export function SearchBrowser({ entries, initialQuery }: { entries: SearchEntry[]; initialQuery: string }) {
  const t = useTranslations('search');
  const [q, setQ] = useState(initialQuery);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const groups = useMemo(() => {
    const fq = foldSearch(q);
    if (!fq) return [];
    const hits = entries.filter((e) => matchesSearch(q, e.search));
    const starts = (e: SearchEntry) => (foldSearch(e.title).startsWith(fq) ? 0 : 1);
    return KIND_ORDER.map((kind) => ({ kind, items: hits.filter((e) => e.kind === kind).sort((a, b) => starts(a) - starts(b)) })).filter((g) => g.items.length > 0);
  }, [entries, q]);

  const onChange = (v: string) => {
    setQ(v);
    const url = new URL(window.location.href);
    if (v.trim()) url.searchParams.set('q', v);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  };

  return (
    <div className="space-y-5">
      <label className="flex items-center gap-2 rounded-md border border-fg/30 bg-surface px-4 py-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
        <IconSearch className="size-5 shrink-0 text-fg-muted" />
        <span className="sr-only">{t('label')}</span>
        <input ref={input} type="search" value={q} onChange={(e) => onChange(e.target.value)} placeholder={t('placeholder')} className="min-w-0 flex-1 bg-transparent text-base text-fg placeholder:text-fg-muted focus:outline-none" />
      </label>
      {!foldSearch(q) && <p className="text-sm text-fg-muted">{t('hint')}</p>}
      {foldSearch(q) && groups.length === 0 && <p className="text-fg-muted">{t('none', { q })}</p>}
      {groups.map((g) => (
        <section key={g.kind}>
          <h2 className="mb-2 text-xs font-semibold text-fg-muted">
            {t(`kinds.${g.kind}`)} <span className="font-normal">({g.items.length})</span>
          </h2>
          <ul className="divide-y divide-border border-b border-border border-t-2 border-t-fg">
            {g.items.slice(0, MAX_PER_KIND).map((e) => (
              <li key={e.href}>
                <Link href={e.href} className="block px-4 py-3 hover:bg-surface-muted">
                  <span className="block font-semibold text-fg">{e.title}</span>
                  {e.subtitle && <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{e.subtitle}</span>}
                </Link>
              </li>
            ))}
          </ul>
          {g.items.length > MAX_PER_KIND && <p className="mt-1 text-xs text-fg-muted">{t('more', { count: g.items.length - MAX_PER_KIND })}</p>}
        </section>
      ))}
    </div>
  );
}

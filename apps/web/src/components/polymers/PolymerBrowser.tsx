'use client';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { matchesSearch } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { IconSearch } from '@/components/layout/Icons';
import { Plaque } from './Plaque';

export interface BrowserItem {
  slug: string;
  abbreviation: string;
  name: string;
  structureClass: string;
  morphology: string;
  categorySlug: string;
  highlight: string | null;
  /** Folded search text: abbreviation, EN + TR names, everyday aliases (see @polywa/content search). */
  search: string;
}

const MORPH_ORDER = ['amorphous', 'semi_crystalline', 'variable'];

/** Search + category and morphology filters + a catalogue list (grouped by category when unfiltered). */
export function PolymerBrowser({ items, categories }: { items: BrowserItem[]; categories: { slug: string; name: string }[] }) {
  const t = useTranslations('materials');
  const tp = useTranslations('polymers');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [morph, setMorph] = useState<string | null>(null);
  const morphs = useMemo(() => MORPH_ORDER.filter((m) => items.some((i) => i.morphology === m)), [items]);
  const shown = useMemo(() => {
    return items.filter((p) => (!cat || p.categorySlug === cat) && (!morph || p.morphology === morph) && matchesSearch(q, p.search));
  }, [items, q, cat, morph]);
  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${active ? 'border-teal/60 bg-teal/15 text-teal' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'}`;

  // With no filter the list reads like a catalogue: one ruled section per category.
  const grouped = !cat && !morph && !q.trim();
  const sections = grouped
    ? categories.map((c) => ({ key: c.slug, title: c.name, items: shown.filter((p) => p.categorySlug === c.slug) })).filter((g) => g.items.length > 0)
    : [{ key: 'all', title: null as string | null, items: shown }];

  const row = (p: BrowserItem) => (
    <li key={p.slug}>
      <Link href={`/polymers/${p.slug}`} className="group flex h-full gap-4 rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-primary/60">
        <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="sm" className="mt-0.5" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[17px] font-bold leading-tight text-fg group-hover:text-primary">{p.name || p.abbreviation}</span>
            <span className="text-sm font-medium text-fg-muted">{p.abbreviation}</span>
          </span>
          <span className="mt-0.5 block text-[13px] text-fg-muted">
            {tp(`structureClass.${p.structureClass}` as 'structureClass.thermoplastic')}
            {p.morphology !== 'not_applicable' && <>, {tp(`morphologyValues.${p.morphology}` as 'morphologyValues.amorphous').toLocaleLowerCase()}</>}
          </span>
          {p.highlight && <span className="mt-1.5 block text-sm leading-snug text-fg line-clamp-2">{p.highlight}</span>}
        </span>
      </Link>
    </li>
  );

  return (
    <div className="space-y-6">
      <div className="sticky top-14 z-20 -mx-4 space-y-3 border-b border-border bg-bg/95 px-4 pb-3 pt-2 backdrop-blur lg:top-16 lg:mx-0 lg:px-0">
        <label className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3.5 py-2.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
          <IconSearch className="size-5 text-fg-muted" />
          <span className="sr-only">{t('search')}</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className="min-w-0 flex-1 bg-transparent text-fg placeholder:text-fg-muted focus:outline-none" />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          <button type="button" onClick={() => setCat(null)} className={chip(cat === null)} aria-pressed={cat === null}>{t('all')}</button>
          {categories.map((c) => (
            <button key={c.slug} type="button" onClick={() => setCat(cat === c.slug ? null : c.slug)} className={chip(cat === c.slug)} aria-pressed={cat === c.slug}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label={tp('morphology')}>
          <span className="shrink-0 text-sm text-fg-muted">{tp('morphology')}:</span>
          {morphs.map((m) => (
            <button key={m} type="button" onClick={() => setMorph(morph === m ? null : m)} className={chip(morph === m)} aria-pressed={morph === m}>
              {tp(`morphologyValues.${m}` as 'morphologyValues.amorphous')}
            </button>
          ))}
          <span className="ml-auto hidden shrink-0 text-sm text-fg-muted lg:inline">{t('count', { count: shown.length })}</span>
        </div>
      </div>
      <p className="text-sm text-fg-muted lg:hidden">{t('count', { count: shown.length })}</p>
      {shown.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface py-10 text-center text-fg-muted">{t('empty')}</p>
      ) : (
        <div className="space-y-10">
          {sections.map((g) => (
            <section key={g.key} aria-label={g.title ?? undefined}>
              {g.title && (
                <h2 className="flex items-baseline justify-between border-b border-border pb-2 font-display text-xl font-bold text-fg">
                  {g.title}
                  <span className="font-sans text-sm font-normal text-fg-muted tnum">{g.items.length}</span>
                </h2>
              )}
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{g.items.map(row)}</ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

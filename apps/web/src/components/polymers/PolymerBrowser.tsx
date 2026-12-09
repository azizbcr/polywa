'use client';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { matchesSearch } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { IconSearch } from '@/components/layout/Icons';
import { CLASS_COLOR } from './classes';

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

/** Search + category chips + structure (morphology) chips + card grid, app style. */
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
    `shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${active ? 'border-navy bg-navy text-white dark:border-white dark:bg-white dark:text-navy' : 'border-border bg-surface text-fg hover:border-primary'}`;

  const small = (active: boolean) =>
    `shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${active ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg hover:border-primary'}`;

  return (
    <div className="space-y-4">
      <div className="sticky top-14 z-20 -mx-4 space-y-3 bg-bg/95 px-4 pb-3 pt-1 backdrop-blur lg:top-16 lg:mx-0 lg:px-0">
        <label className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-2.5 focus-within:border-primary">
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
          <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">{tp('morphology')}</span>
          {morphs.map((m) => (
            <button key={m} type="button" onClick={() => setMorph(morph === m ? null : m)} className={small(morph === m)} aria-pressed={morph === m}>
              {tp(`morphologyValues.${m}` as 'morphologyValues.amorphous')}
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-fg-muted">{t('count', { count: shown.length })}</p>
      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-fg-muted">{t('empty')}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/polymers/${p.slug}`}
                className="group flex h-full gap-3.5 rounded-2xl border border-border bg-surface p-3.5 transition hover:-translate-y-0.5 hover:border-[var(--cls)] hover:shadow-md"
                style={{ ['--cls' as string]: CLASS_COLOR[p.structureClass] ?? 'var(--pw-border)' }}
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[var(--cls)] font-display text-[15px] font-extrabold tracking-[-0.015em] text-white">
                  {p.abbreviation}
                </span>
                <span className="min-w-0">
                  <span className="block font-display font-bold leading-tight text-fg group-hover:text-primary">{p.name || p.abbreviation}</span>
                  <span className="mt-0.5 block text-xs font-medium text-fg-muted">{tp(`structureClass.${p.structureClass}` as 'structureClass.thermoplastic')}{p.morphology !== 'not_applicable' && <> · {tp(`morphologyValues.${p.morphology}` as 'morphologyValues.amorphous')}</>}</span>
                  {p.highlight && <span className="mt-1 block text-sm leading-snug text-fg-muted line-clamp-2">{p.highlight}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

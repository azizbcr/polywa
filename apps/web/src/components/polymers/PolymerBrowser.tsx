'use client';
import { useMemo, useState, type ReactNode } from 'react';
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
  /** 1 most used, 2 common, 3 specialist (editorial, @polywa/content polymer-usage). */
  tier: 1 | 2 | 3;
  /** A few applications, only for the most used tier (shown on its tiles). */
  uses: string[] | null;
  /** Folded search text: abbreviation, EN + TR names, everyday aliases (see @polywa/content search). */
  search: string;
}

const MORPH_ORDER = ['amorphous', 'semi_crystalline', 'variable'];

/**
 * Search + filters over the polymer list. Items arrive sorted by usage. Unfiltered, the page reads in three
 * tiers: numbered tiles for the most used, a ruled list per family for the common ones, and a closed list
 * of specialist grades at the bottom. Any filter or search shows one flat list in the same order.
 */
export function PolymerBrowser({ items, categories, band }: { items: BrowserItem[]; categories: { slug: string; name: string }[]; band?: ReactNode }) {
  const t = useTranslations('materials');
  const tp = useTranslations('polymers');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [morph, setMorph] = useState<string | null>(null);
  const [rareOpen, setRareOpen] = useState(false);
  const morphs = useMemo(() => MORPH_ORDER.filter((m) => items.some((i) => i.morphology === m)), [items]);
  const shown = useMemo(() => {
    return items.filter((p) => (!cat || p.categorySlug === cat) && (!morph || p.morphology === morph) && matchesSearch(q, p.search));
  }, [items, q, cat, morph]);
  const chip = (active: boolean) =>
    `shrink-0 rounded-sm border px-3.5 py-2 text-sm font-medium transition-colors ${active ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-border bg-surface text-fg hover:border-fg'}`;

  const filtered = !!cat || !!morph || !!q.trim();
  const top = items.filter((p) => p.tier === 1);
  const byFamily = (tier: 2 | 3) =>
    categories.map((c) => ({ key: c.slug, title: c.name, items: items.filter((p) => p.tier === tier && p.categorySlug === c.slug) })).filter((g) => g.items.length > 0);
  const common = byFamily(2);
  const rare = byFamily(3);
  const rareCount = items.filter((p) => p.tier === 3).length;

  const classLine = (p: BrowserItem) => (
    <>
      {tp(`structureClass.${p.structureClass}` as 'structureClass.thermoplastic')}
      {p.morphology !== 'not_applicable' && <>, {tp(`morphologyValues.${p.morphology}` as 'morphologyValues.amorphous').toLocaleLowerCase()}</>}
    </>
  );

  const row = (p: BrowserItem) => (
    <li key={p.slug}>
      <Link href={`/polymers/${p.slug}`} className="group flex h-full gap-4 border-b border-border py-4 transition-colors">
        <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="sm" className="mt-0.5" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-ui font-bold leading-tight text-fg group-hover:text-primary">{p.name || p.abbreviation}</span>
            <span className="text-sm font-medium text-fg-muted">{p.abbreviation}</span>
            {filtered && p.tier === 1 && <span className="font-mono text-[0.6875rem] text-primary">{t('topTag')}</span>}
          </span>
          <span className="mt-0.5 block text-label text-fg-muted">{classLine(p)}</span>
          {p.highlight && <span className="mt-1.5 block text-sm leading-snug text-fg line-clamp-2">{p.highlight}</span>}
        </span>
      </Link>
    </li>
  );

  const sectionHead = (id: string, n: string, title: string, lead: string, count: number) => (
    <div className="mb-8 grid grid-cols-[minmax(0,1fr)] gap-3 border-t-2 border-fg pt-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
      <h2 id={id} className="flex items-baseline gap-4 font-display text-[2rem] font-extrabold leading-tight text-fg lg:text-[2.5rem]">
        <span className="font-mono text-base font-normal text-primary">{n}</span>
        {title}
      </h2>
      <p className="max-w-[46ch] text-fg-muted lg:justify-self-end lg:text-right">
        {lead} <span className="font-mono text-sm tnum">· {count}</span>
      </p>
    </div>
  );

  return (
    <div className="space-y-12 lg:space-y-16">
      <div className="space-y-3 border-b border-border pb-4">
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

      {filtered ? (
        <div className="space-y-4">
          <p className="text-sm text-fg-muted lg:hidden">{t('count', { count: shown.length })}</p>
          {shown.length === 0 ? (
            <p className="border-y border-border py-10 text-center text-fg-muted">{t('empty')}</p>
          ) : (
            <ul className="grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">{shown.map(row)}</ul>
          )}
        </div>
      ) : (
        <>
          <section aria-labelledby="top-h">
            {sectionHead('top-h', '01', t('topTitle'), t('topLead'), top.length)}
            <ol className="grid grid-cols-[minmax(0,1fr)] gap-px bg-border ring-1 ring-border sm:grid-cols-2 lg:grid-cols-4">
              {top.map((p, i) => (
                <li key={p.slug} className="bg-bg">
                  <Link href={`/polymers/${p.slug}`} className="group relative flex h-full flex-col gap-4 p-5 transition-colors hover:bg-surface lg:p-6">
                    <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-[var(--dur-2)] ease-[var(--ease-out)] group-hover:scale-x-100" />
                    <span className="flex items-start justify-between gap-3">
                      <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="md" />
                      <span className="font-mono text-sm text-fg-muted tnum">{String(i + 1).padStart(2, '0')}</span>
                    </span>
                    <span>
                      <span className="block font-display text-xl font-extrabold leading-tight text-fg group-hover:text-primary">{p.name || p.abbreviation}</span>
                      <span className="mt-1 block text-label text-fg-muted">{p.abbreviation} · {classLine(p)}</span>
                    </span>
                    {p.uses && p.uses.length > 0 && (
                      <span className="mt-auto block border-t border-border pt-3">
                        <span className="block font-mono text-[0.6875rem] text-fg-muted">{t('usedFor')}</span>
                        <span className="mt-1 block text-sm leading-snug text-fg">{p.uses.join(' · ')}</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          {band}

          <section aria-labelledby="common-h">
            {sectionHead('common-h', '02', t('commonTitle'), t('commonLead'), common.reduce((n, g) => n + g.items.length, 0))}
            <div className="space-y-10">
              {common.map((g) => (
                <div key={g.key}>
                  <h3 className="flex items-baseline justify-between border-b border-fg pb-2 font-display text-lg font-bold text-fg">
                    {g.title}
                    <span className="font-mono text-sm font-normal text-fg-muted tnum">{g.items.length}</span>
                  </h3>
                  <ul className="grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">{g.items.map(row)}</ul>
                </div>
              ))}
            </div>
          </section>

          {rareCount > 0 && (
            <section aria-labelledby="rare-h">
              {sectionHead('rare-h', '03', t('rareTitle'), t('rareLead'), rareCount)}
              <button
                type="button"
                onClick={() => setRareOpen((o) => !o)}
                aria-expanded={rareOpen}
                aria-controls="rare-list"
                className="inline-flex items-center gap-3 border border-fg px-5 py-3 font-semibold text-fg transition-colors hover:bg-fg hover:text-bg"
              >
                {rareOpen ? t('rareHide') : t('rareShow', { count: rareCount })}
                <span aria-hidden className={`transition-transform duration-[var(--dur-2)] ${rareOpen ? 'rotate-180' : ''}`}>↓</span>
              </button>
              {/* Always in the HTML (links stay crawlable); only hidden until opened. */}
              <div id="rare-list" hidden={!rareOpen} className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {rare.map((g) => (
                    <div key={g.key}>
                      <h3 className="flex items-baseline justify-between border-b border-fg pb-2 text-sm font-semibold text-fg">
                        {g.title}
                        <span className="font-mono font-normal text-fg-muted tnum">{g.items.length}</span>
                      </h3>
                      <ul className="divide-y divide-border">
                        {g.items.map((p) => (
                          <li key={p.slug}>
                            <Link href={`/polymers/${p.slug}`} className="group grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3 py-2 text-sm">
                              <span className="truncate font-mono text-fg-muted group-hover:text-primary">{p.abbreviation}</span>
                              <span className="truncate text-fg group-hover:text-primary">{p.name || p.abbreviation}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

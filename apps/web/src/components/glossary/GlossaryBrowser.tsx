'use client';
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { matchesSearch } from '@polywa/content';
import { Link } from '@/i18n/navigation';

export interface GlossaryEntry {
  slug: string;
  term: string;
  otherTerm: string;
  definition: string;
  category: string;
  categoryLabel: string;
  related: { slug: string; term: string }[];
  haystack: string;
}

export function GlossaryBrowser({ entries, locale }: { entries: GlossaryEntry[]; locale: string }) {
  const t = useTranslations('glossary');
  const tc = useTranslations('content');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const categories = useMemo(() => [...new Map(entries.map((e) => [e.category, e.categoryLabel])).entries()], [entries]);
  const shown = entries.filter((e) => (!cat || e.category === cat) && matchesSearch(q, e.haystack));

  // Group by first letter in the reader's alphabet (Ç, Ğ, İ, Ö, Ş, Ü stay separate in Turkish).
  const groups = shown.reduce<[string, GlossaryEntry[]][]>((acc, e) => {
    const letter = e.term.charAt(0).toLocaleUpperCase(locale);
    const last = acc[acc.length - 1];
    if (last && last[0] === letter) last[1].push(e);
    else acc.push([letter, [e]]);
    return acc;
  }, []);

  const chip = (active: boolean) =>
    `rounded-sm border px-3 py-1.5 text-sm transition-colors ${active ? 'border-ink bg-ink font-semibold text-white dark:border-white dark:bg-white dark:text-ink' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'}`;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="block max-w-xl">
          <span className="sr-only">{tc('search')}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-fg placeholder:text-fg-muted/70 focus:border-primary"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={tc('all')}>
          <button type="button" className={chip(cat === null)} aria-pressed={cat === null} onClick={() => setCat(null)}>{tc('all')}</button>
          {categories.map(([key, label]) => (
            <button key={key} type="button" className={chip(cat === key)} aria-pressed={cat === key} onClick={() => setCat(cat === key ? null : key)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="text-fg-muted">{tc('noResults', { q })}</p>
      ) : (
        <div className="space-y-8">
          {groups.map(([letter, items]) => (
            <section key={letter} aria-labelledby={`g-${letter}`} className="grid gap-3 sm:grid-cols-[3rem_1fr]">
              <h2 id={`g-${letter}`} className="font-display text-4xl font-bold leading-none text-fg sm:sticky sm:top-24 sm:self-start">{letter}</h2>
              <dl className="divide-y divide-border border-y border-border">
                {items.map((e) => (
                  <div key={e.slug} id={e.slug} className="scroll-mt-6 py-4 target:bg-primary/5">
                    <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <Link href={`/glossary/${e.slug}`} className="font-display text-lg font-semibold text-fg hover:text-primary hover:underline">{e.term}</Link>
                      {e.otherTerm.toLocaleLowerCase(locale) !== e.term.toLocaleLowerCase(locale) && (
                        <span className="text-sm text-fg-muted" lang={locale === 'tr' ? 'en' : 'tr'}>{e.otherTerm}</span>
                      )}
                      <span className="ml-auto text-xs text-fg-muted">{e.categoryLabel}</span>
                    </dt>
                    <dd className="mt-1 max-w-[56ch] text-fg">{e.definition}</dd>
                    {e.related.length > 0 && (
                      <dd className="mt-2 text-sm text-fg-muted">
                        {t('related')}:{' '}
                        {e.related.map((r, i) => (
                          <span key={r.slug}>
                            {i > 0 && ', '}
                            <a href={`#${r.slug}`} onClick={() => { setQ(''); setCat(null); }} className="text-primary underline decoration-1 underline-offset-2 hover:decoration-2">{r.term}</a>
                          </span>
                        ))}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

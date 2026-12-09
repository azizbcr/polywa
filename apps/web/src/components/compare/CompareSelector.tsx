'use client';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { MAX_SELECTION } from '@/lib/compare/compare';
import { SeriesKey } from './series';

export interface Option {
  slug: string;
  abbreviation: string;
  name: string;
  group: string;
}

/** Selection lives in the URL (?p=pp,abs) so a comparison can be bookmarked and shared. */
export function CompareSelector({ options, selected }: { options: Option[]; selected: string[] }) {
  const t = useTranslations('compare');
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (next: string[]) =>
    start(() => router.replace({ pathname: '/compare', query: next.length ? { p: next.join(',') } : {} }, { scroll: false }));

  const bySlug = new Map(options.map((o) => [o.slug, o]));
  const free = options.filter((o) => !selected.includes(o.slug));
  const groups = [...new Set(free.map((o) => o.group))];
  const full = selected.length >= MAX_SELECTION;

  return (
    <div className={`flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface p-3 ${pending ? 'opacity-70' : ''}`} aria-busy={pending}>
      {selected.map((slug, i) => {
        const o = bySlug.get(slug);
        if (!o) return null;
        return (
          <span key={slug} className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface-muted py-1 pl-2 pr-1 text-sm">
            <SeriesKey slot={i} />
            <span className="font-semibold">{o.abbreviation}</span>
            <span className="hidden text-fg-muted sm:inline">{o.name}</span>
            <button
              type="button"
              onClick={() => go(selected.filter((s) => s !== slug))}
              aria-label={t('remove', { name: o.abbreviation })}
              className="rounded-sm px-1.5 text-fg-muted hover:bg-surface hover:text-fg"
            >
              ×
            </button>
          </span>
        );
      })}
      {full ? (
        <span className="text-sm text-fg-muted">{t('limit', { max: MAX_SELECTION })}</span>
      ) : (
        <label className="flex min-w-0 basis-full items-center gap-2 text-sm text-fg-muted sm:basis-auto">
          <span className="shrink-0">{t('pick')}</span>
          <select
            value=""
            onChange={(e) => e.target.value && go([...selected, e.target.value])}
            className="w-full min-w-0 rounded-sm border border-border bg-surface px-2 py-1 text-fg sm:w-auto sm:max-w-xs"
          >
            <option value="">{t('pickPlaceholder')}</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {free.filter((o) => o.group === g).map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.abbreviation} · {o.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      {selected.length > 0 && (
        <button type="button" onClick={() => go([])} className="ml-auto text-sm text-primary hover:underline">
          {t('clear')}
        </button>
      )}
    </div>
  );
}

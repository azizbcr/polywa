import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { PolymerListItem } from '@/lib/content/polymers';
import { CLASS_COLOR, CLASS_ORDER } from './classes';

/**
 * The signature view of Polywa: every polymer as an element-style tile, one row per family,
 * coloured by structure class. Rendered on the home page and on /polymers.
 */
export async function PolymerChart({ items, compact = false }: { items: PolymerListItem[]; compact?: boolean }) {
  const t = await getTranslations('polymers');
  const tx = await getTranslations('polymersExtra');
  const groups = Object.values(
    items.reduce<Record<string, { name: string; order: number; items: PolymerListItem[] }>>((acc, p) => {
      (acc[p.categorySlug] ??= { name: p.categoryName, order: p.categoryOrder, items: [] }).items.push(p);
      return acc;
    }, {}),
  ).sort((a, b) => a.order - b.order);
  const present = CLASS_ORDER.filter((c) => items.some((p) => p.structureClass === c));

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {groups.map((g) => (
          <section key={g.name} className="grid gap-2 md:grid-cols-[11rem_1fr] md:items-start">
            <h3 className="pt-1 font-display text-sm font-semibold text-fg-muted">{g.name}</h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-1.5">
              {g.items.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/polymers/${p.slug}`}
                    title={p.name}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-sm border border-border bg-surface px-2 pb-1.5 pt-2.5 transition-colors hover:border-[var(--cls)] hover:bg-surface-muted"
                    style={{ ['--cls' as string]: CLASS_COLOR[p.structureClass] ?? 'var(--pw-border)' }}
                  >
                    <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--cls)]" />
                    <span className="font-display text-xl font-semibold leading-none tracking-tight text-fg">{p.abbreviation}</span>
                    {!compact && <span className="mt-1.5 line-clamp-2 text-[11px] leading-tight text-fg-muted">{p.name}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
        <dt className="font-medium text-fg">{tx('legend')}</dt>
        {present.map((c) => (
          <dd key={c} className="flex items-center gap-1.5">
            <span aria-hidden className="inline-block size-2.5 rounded-[2px]" style={{ background: CLASS_COLOR[c] }} />
            {t(`structureClass.${c}` as 'structureClass.thermoplastic')}
          </dd>
        ))}
      </dl>
    </div>
  );
}

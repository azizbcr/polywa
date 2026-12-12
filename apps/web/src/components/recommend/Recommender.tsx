'use client';
import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { EXAMPLE_QUERIES, NEED_PROPERTIES, RECOMMENDER_NEEDS, parseNeeds, recommend, unmatchedWords, type FitLevel, type RecommendResult } from '@polywa/content';
import type { EvidenceItem } from '@/lib/content/evidence';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { Plaque } from '@/components/polymers/Plaque';
import { IconRecommend } from '@/components/layout/Icons';
import { Val } from '@/components/units/Val';

export interface RecPolymer {
  slug: string;
  abbreviation: string;
  name: string;
  structureClass: string;
}

const FIT_STYLE: Record<FitLevel | 'none', string> = {
  strong: 'bg-success/12 text-success',
  grades: 'bg-primary/10 text-primary',
  weak: 'bg-danger/10 text-danger',
  none: 'bg-surface-muted text-fg-muted',
};
const FIT_MARK: Record<FitLevel | 'none', string> = { strong: '●', grades: '○', weak: '✕', none: '–' };

const STATUS_STYLE: Record<EvidenceItem['status'], string> = {
  verified: 'text-success',
  in_review: 'text-warning',
  unverified: 'text-warning',
  disputed: 'text-danger',
};

export function Recommender({ polymers, evidence = {}, initialQuery, initialNeeds = [] }: { polymers: RecPolymer[]; evidence?: Record<string, EvidenceItem[]>; initialQuery: string; initialNeeds?: string[] }) {
  const t = useTranslations('recommend');
  const tp = useTranslations('polymers');
  const locale = useLocale();
  const [text, setText] = useState(initialQuery);
  const [needs, setNeeds] = useState<string[]>(() => {
    const parsed = new Set([...initialNeeds, ...parseNeeds(initialQuery)]);
    return RECOMMENDER_NEEDS.map((n) => n.key).filter((k) => parsed.has(k));
  });
  const bySlug = useMemo(() => new Map(polymers.map((p) => [p.slug, p])), [polymers]);
  const results = useMemo(() => recommend(needs, polymers.map((p) => p.slug)), [needs, polymers]);
  const needLabel = (k: string) => {
    const n = RECOMMENDER_NEEDS.find((x) => x.key === k);
    return n ? pick(n.label, locale) : k;
  };

  const onText = (v: string) => {
    setText(v);
    setNeeds(parseNeeds(v));
    const url = new URL(window.location.href);
    if (v.trim()) url.searchParams.set('q', v);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  };
  const toggle = (k: string) => setNeeds((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : RECOMMENDER_NEEDS.map((n) => n.key).filter((x) => x === k || cur.includes(x))));

  const groups: { key: RecommendResult['group']; title: string }[] = [
    { key: 'all', title: t('groupAll') },
    { key: 'grades', title: t('groupGrades') },
    { key: 'partial', title: t('groupPartial') },
    { key: 'conflict', title: t('groupConflict') },
  ];
  const compareSlugs = results.slice(0, 4).map((r) => r.slug);
  const wantedKeys = new Set(needs.flatMap((n) => NEED_PROPERTIES[n] ?? []));
  const evidenceFor = (slug: string) => (evidence[slug] ?? []).filter((e) => wantedKeys.has(e.key));
  const caveats = RECOMMENDER_NEEDS.filter((n) => needs.includes(n.key) && n.caveat);
  const unknown = unmatchedWords(text);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
      {/* Input */}
      <div className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-xl bg-navy p-5 text-white ring-1 ring-inset ring-teal/30">
          <label htmlFor="rec-q" className="text-sm font-semibold text-white/80">{t('inputLabel')}</label>
          <textarea
            id="rec-q"
            rows={3}
            value={text}
            onChange={(e) => onText(e.target.value)}
            placeholder={t('placeholder')}
            className="mt-2 w-full resize-none rounded-lg bg-white/5 px-3.5 py-2.5 text-[15px] text-white ring-1 ring-inset ring-white/15 placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-teal"
          />
          <p className="mt-3 text-xs font-semibold text-white/60">{t('examples')}</p>
          <div className="-mx-4 mt-1.5 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {EXAMPLE_QUERIES.map((q) => (
              <button key={q.en} type="button" onClick={() => onText(pick(q, locale))} className="shrink-0 rounded-sm border border-white/20 px-2.5 py-1 text-left text-xs text-white/85 hover:border-white/50 hover:text-white">
                {pick(q, locale)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="border-b border-fg/80 pb-2 font-display text-lg font-bold text-fg">{t('needsTitle')}</h2>
          <p className="mt-2 text-xs text-fg-muted">{t('needsHint')}</p>
          <div className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {RECOMMENDER_NEEDS.map((n) => {
              const on = needs.includes(n.key);
              return (
                <button
                  key={n.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(n.key)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-sm transition-colors ${on ? 'border-teal/60 bg-teal/15 font-semibold text-teal' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'}`}
                >
                  {pick(n.label, locale)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-5">
        {needs.length === 0 ? (
          <div className="flex flex-col items-start border-y border-border py-10 text-fg-muted">
            <IconRecommend className="size-8 text-fg-muted" />
            <p className="mt-3 max-w-md text-lg text-fg">{t('noNeeds')}</p>
            {unknown.length > 0 && <p className="mt-2 max-w-sm text-sm">{t('unknownWords', { words: unknown.join(', ') })}</p>}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-fg">
                {t('results')} <span className="text-fg-muted">({results.length})</span>
              </h2>
              {compareSlugs.length >= 2 && (
                <Link href={{ pathname: '/compare', query: { p: compareSlugs.join(',') } }} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:opacity-90">
                  {t('compareTop')}: {compareSlugs.map((s) => bySlug.get(s)?.abbreviation ?? s).join(', ')}
                </Link>
              )}
            </div>
            {unknown.length > 0 && (
              <p className="border-l-[3px] border-border bg-surface-muted/60 px-3.5 py-2.5 text-sm text-fg-muted">{t('unknownWords', { words: unknown.join(', ') })}</p>
            )}
            {caveats.map((n) => (
              <p key={n.key} className="border-l-[3px] border-warning bg-warning/8 px-3.5 py-2.5 text-sm text-fg">
                <span className="font-semibold">{pick(n.label, locale)}: </span>
                {pick(n.caveat!, locale)}
              </p>
            ))}
            {results.length === 0 && <p className="text-fg-muted">{t('none')}</p>}
            {groups.map((g) => {
              const rows = results.filter((r) => r.group === g.key);
              if (!rows.length) return null;
              // Open the best non-empty group (and 'grades' too when it directly follows 'all').
              const firstGroup = results[0]?.group;
              const open = g.key === firstGroup || (g.key === 'grades' && firstGroup === 'all');
              return (
                <details key={g.key} open={open} className="group/g space-y-2.5">
                  <summary className="flex cursor-pointer list-none items-center gap-2 border-b border-fg/80 pb-2 font-display text-lg font-bold text-fg [&::-webkit-details-marker]:hidden">
                    <span aria-hidden className="transition-transform group-open/g:rotate-90">›</span>
                    {g.title} <span className="font-sans text-sm font-normal text-fg-muted">({rows.length})</span>
                  </summary>
                  <ul className="grid xl:grid-cols-2 xl:gap-x-8">
                    {rows.map((r) => {
                      const p = bySlug.get(r.slug);
                      if (!p) return null;
                      return (
                        <li key={r.slug} className="border-b border-border">
                          <Link href={`/polymers/${r.slug}`} className="group flex h-full gap-4 py-4">
                            <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="sm" className="mt-0.5" />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-baseline justify-between gap-2">
                                <span className="font-display text-[17px] font-bold leading-tight text-fg group-hover:text-primary">{p.name}</span>
                                <span className="shrink-0 text-xs text-fg-muted">{t('metOf', { met: r.met, total: needs.length })}</span>
                              </span>
                              <span className="mt-2 flex flex-wrap gap-1">
                                {needs.map((k) => {
                                  const lv = r.fits[k] ?? 'none';
                                  return (
                                    <span key={k} title={t(`fit.${lv}`)} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${FIT_STYLE[lv]}`}>
                                      <span aria-hidden>{FIT_MARK[lv]}</span>
                                      {needLabel(k)}
                                      <span className="sr-only">: {t(`fit.${lv}`)}</span>
                                    </span>
                                  );
                                })}
                              </span>
                              {evidenceFor(r.slug).length > 0 && (
                                <span className="mt-2.5 block border-t border-border pt-2">
                                  <span className="block text-[11px] font-semibold text-fg-muted">{t('evidenceTitle')}</span>
                                  <span className="mt-1 block space-y-1">
                                    {evidenceFor(r.slug).map((e, i) => (
                                      <span key={i} className="block text-xs leading-snug text-fg">
                                        <span className="text-fg-muted">{e.name}: </span>
                                        <span className="tnum font-semibold"><Val value={e} unit={e.unit} locale={locale} /></span>
                                        <span className="text-fg-muted"> · {e.grade ?? tp('generic')}</span>
                                        {e.conditions && <span className="text-fg-muted"> · {e.conditions}</span>}
                                        <span className={`ml-1 ${STATUS_STYLE[e.status]}`}>· {tp(`verification.${e.status}` as 'verification.verified')}</span>
                                      </span>
                                    ))}
                                  </span>
                                </span>
                              )}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              );
            })}
            <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
              {(['strong', 'grades', 'weak', 'none'] as const).map((lv) => (
                <div key={lv} className="flex items-center gap-1">
                  <dt className={`rounded-md px-1.5 ${FIT_STYLE[lv]}`} aria-hidden>{FIT_MARK[lv]}</dt>
                  <dd>{t(`fit.${lv}`)}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <section className="rounded-lg bg-surface-muted p-5 text-sm">
          <h3 className="font-display font-bold text-fg">{t('how')}</h3>
          <p className="mt-1 text-fg-muted">{t('howBody')}</p>
          <p className="mt-2 font-medium text-fg">{t('numericNote')}</p>
          <p className="mt-2 text-xs text-fg-muted">{t('draft')}</p>
        </section>
      </div>
    </div>
  );
}

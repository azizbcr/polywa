'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { APPLICATION_PRESETS, EXAMPLE_QUERIES, NEED_PROPERTIES, POLYMER_FIT_REASONS, RECOMMENDER_NEEDS, parseQuery, recommend, tradeOffs, unmatchedWords, type FitLevel, type RecommendResult } from '@polywa/content';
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
  strong: 'bg-success/[0.07] text-success',
  grades: 'bg-warning/10 text-warning',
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

const GROUP_LIMIT = 8;
const ORDER = RECOMMENDER_NEEDS.map((n) => n.key);
const sortNeeds = (keys: string[]) => ORDER.filter((k) => keys.includes(k));

export function Recommender({ polymers, evidence = {}, initialQuery, initialNeeds = [] }: { polymers: RecPolymer[]; evidence?: Record<string, EvidenceItem[]>; initialQuery: string; initialNeeds?: string[] }) {
  const t = useTranslations('recommend');
  const tp = useTranslations('polymers');
  const locale = useLocale();
  const [text, setText] = useState(initialQuery);
  // Needs from the text plus any ticked on the home page's quick form (?need=...).
  const [needs, setNeeds] = useState<string[]>(() => sortNeeds([...new Set([...initialNeeds, ...parseQuery(initialQuery).needs])]));
  const [nice, setNice] = useState<string[]>(() => parseQuery(initialQuery).nice.filter((k) => !initialNeeds.includes(k)));
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const parsed = useMemo(() => parseQuery(text), [text]);
  const bySlug = useMemo(() => new Map(polymers.map((p) => [p.slug, p])), [polymers]);
  const results = useMemo(() => recommend(needs, polymers.map((p) => p.slug), nice), [needs, nice, polymers]);
  const needLabel = (k: string) => {
    const n = RECOMMENDER_NEEDS.find((x) => x.key === k);
    return n ? pick(n.label, locale) : k;
  };

  const onText = (v: string) => {
    setText(v);
    const q = parseQuery(v);
    setNeeds(q.needs);
    setNice(q.nice);
    setExpanded({});
    const url = new URL(window.location.href);
    if (v.trim()) url.searchParams.set('q', v);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  };
  // off -> must -> nice-to-have -> off
  const cycle = (k: string) => {
    if (!needs.includes(k)) setNeeds((cur) => sortNeeds([...cur, k]));
    else if (!nice.includes(k)) setNice((cur) => [...cur, k]);
    else {
      setNeeds((cur) => cur.filter((x) => x !== k));
      setNice((cur) => cur.filter((x) => x !== k));
    }
  };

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
  const presetLabel = (key: string) => APPLICATION_PRESETS.find((a) => a.key === key)?.label;
  // "How I read it": one chip per word of the query, with the needs it produced.
  const readAs = useMemo(() => {
    const m = new Map<string, { term: string; app?: string; needs: string[] }>();
    for (const x of parsed.terms) {
      const e = m.get(x.term) ?? { term: x.term, app: x.via === 'keyword' ? undefined : x.via, needs: [] };
      e.needs.push(x.need);
      m.set(x.term, e);
    }
    return [...m.values()];
  }, [parsed]);
  let openWhy = 3; // reasons open for the first few candidates only

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
      {/* Input */}
      <div className="min-w-0 space-y-4 lg:sticky lg:top-24">
        <div className="rounded-xl bg-navy p-5 text-white ring-1 ring-inset ring-teal/30">
          <label htmlFor="rec-q" className="text-sm font-semibold text-white/80">{t('inputLabel')}</label>
          <textarea
            id="rec-q"
            rows={3}
            value={text}
            onChange={(e) => onText(e.target.value)}
            placeholder={t('placeholder')}
            className="mt-2 w-full resize-none rounded-lg bg-white/5 px-3.5 py-2.5 text-[15px] text-white ring-1 ring-inset ring-white/15 placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-teal"
          />
          {readAs.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-white/60">{t('readAs')}</p>
              <ul className="mt-1.5 space-y-1 text-xs text-white/85">
                {readAs.map((r) => (
                  <li key={r.term} className="break-words">
                    <span className="rounded-sm bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-teal">{r.term}</span>
                    {r.app && <span className="text-white/60"> ({pick(presetLabel(r.app)!, locale)})</span>}
                    <span aria-hidden className="text-white/50"> → </span>
                    {r.needs.map((n) => `${needLabel(n)}${nice.includes(n) ? ` (${t('niceLabel')})` : ''}`).join(', ')}
                  </li>
                ))}
              </ul>
              {parsed.skipped.length > 0 && <p className="mt-1.5 text-xs text-white/60">{t('skipped', { needs: parsed.skipped.map(needLabel).join(', ') })}</p>}
            </div>
          )}
          <p className="mt-3 text-xs font-semibold text-white/60">{t('examples')}</p>
          <div className="-mx-5 mt-1.5 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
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
              const isNice = on && nice.includes(n.key);
              return (
                <button
                  key={n.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => cycle(n.key)}
                  className={`shrink-0 rounded-sm border px-3 py-1 text-sm transition-colors ${
                    isNice ? 'border-dashed border-teal/60 text-teal' : on ? 'border-ink bg-ink font-semibold text-white dark:border-white dark:bg-white dark:text-ink' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'
                  }`}
                >
                  {pick(n.label, locale)}
                  {on && <span className="ml-1 text-[10px] font-normal opacity-75">{isNice ? t('niceLabel') : t('mustLabel')}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="min-w-0 space-y-5">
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
                <Link href={{ pathname: '/compare', query: { p: compareSlugs.join(',') } }} className="max-w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:opacity-90">
                  {t('compareTop')}: {compareSlugs.map((s) => bySlug.get(s)?.abbreviation ?? s).join(', ')}
                </Link>
              )}
            </div>
            {unknown.length > 0 && (
              <p className="rounded-sm border border-border bg-surface-muted/60 px-3.5 py-2.5 text-sm text-fg-muted">{t('unknownWords', { words: unknown.join(', ') })}</p>
            )}
            {caveats.map((n) => (
              <p key={n.key} className="rounded-sm border border-warning/40 bg-warning/[0.09] px-3.5 py-2.5 text-sm text-fg">
                <span className="font-semibold">{pick(n.label, locale)}: </span>
                {pick(n.caveat!, locale)}
              </p>
            ))}
            {results.length === 0 && <p className="text-fg-muted">{t('none')}</p>}
            {groups.map((g) => {
              const all = results.filter((r) => r.group === g.key);
              if (!all.length) return null;
              const rows = expanded[g.key] ? all : all.slice(0, GROUP_LIMIT);
              // Open the best non-empty group (and 'grades' too when it directly follows 'all').
              const firstGroup = results[0]?.group;
              const open = g.key === firstGroup || (g.key === 'grades' && firstGroup === 'all');
              return (
                <details key={g.key} open={open} className="group/g space-y-2.5">
                  <summary className="flex cursor-pointer list-none items-center gap-2 border-b border-fg/80 pb-2 font-display text-lg font-bold text-fg [&::-webkit-details-marker]:hidden">
                    <span aria-hidden className="transition-transform group-open/g:rotate-90">›</span>
                    {g.title} <span className="font-sans text-sm font-normal text-fg-muted">({all.length})</span>
                  </summary>
                  <ul className="grid xl:grid-cols-2 xl:gap-x-8">
                    {rows.map((r) => {
                      const p = bySlug.get(r.slug);
                      if (!p) return null;
                      const why = open && openWhy-- > 0;
                      return (
                        <li key={r.slug} className="min-w-0 border-b border-border">
                          {candidate(r, p, why, evidenceFor(r.slug))}
                        </li>
                      );
                    })}
                  </ul>
                  {all.length > rows.length && (
                    <button type="button" onClick={() => setExpanded((e) => ({ ...e, [g.key]: true }))} className="text-sm font-semibold text-primary hover:underline">
                      {t('showMore', { n: all.length - rows.length })}
                    </button>
                  )}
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
          <p className="mt-1 max-w-[72ch] text-fg-muted">{t('howBody')}</p>
          <p className="mt-2 max-w-[72ch] font-medium text-fg">{t('numericNote')}</p>
          <p className="mt-2 text-xs text-fg-muted">{t('draft')}</p>
        </section>
      </div>
    </div>
  );

  // A plain render helper (not a component) so open/closed state survives re-renders while typing.
  function candidate(r: RecommendResult, p: RecPolymer, openWhy: boolean, evidence: EvidenceItem[]) {
    const reasons = POLYMER_FIT_REASONS[r.slug] ?? {};
    const offs = tradeOffs(r.slug, needs).slice(0, 2);
    const line = (k: string): ReactNode => {
      const fr = reasons[k];
      const lv = fr?.level ?? 'none';
      return (
        <li key={k} className="flex items-start gap-2 text-xs leading-snug">
          <span aria-hidden className={`mt-px shrink-0 rounded px-1 ${FIT_STYLE[lv]}`}>{FIT_MARK[lv]}</span>
          <span className="min-w-0">
            <span className="font-semibold text-fg">{needLabel(k)}{nice.includes(k) ? ` (${t('niceLabel')})` : ''}: </span>
            {fr ? (
              <>
                <span className="text-fg">{fr.why.length ? fr.why.map((w) => pick(w, locale)).join(' · ') : t(`fit.${lv}`)}</span>
                <span className="text-fg-muted"> · {t(`src.${fr.source}`)}</span>
                {fr.hint && (
                  <span className="mt-0.5 block text-warning">
                    {t('gradeHint')}: {pick(fr.hint.text, locale)}
                    {fr.hint.see && bySlug.get(fr.hint.see) && (
                      <>
                        {' '}
                        <Link href={`/polymers/${fr.hint.see}`} className="font-semibold underline-offset-2 hover:underline">
                          {t('seeAlso')} {bySlug.get(fr.hint.see)!.abbreviation} →
                        </Link>
                      </>
                    )}
                  </span>
                )}
              </>
            ) : (
              <span className="text-fg-muted">{t('fit.none')}</span>
            )}
          </span>
        </li>
      );
    };
    return (
      <div className="flex h-full gap-4 py-4">
        <Link href={`/polymers/${r.slug}`} className="shrink-0" aria-hidden tabIndex={-1}>
          <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="sm" className="mt-0.5" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <Link href={`/polymers/${r.slug}`} className="font-display text-[17px] font-bold leading-tight text-fg hover:text-primary">{p.name}</Link>
            <span className="shrink-0 text-xs text-fg-muted">{t('metOf', { met: r.met, total: needs.length })}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {needs.map((k) => {
              const lv = r.fits[k] ?? 'none';
              return (
                <span key={k} title={t(`fit.${lv}`)} className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${FIT_STYLE[lv]} ${nice.includes(k) ? 'opacity-70' : ''}`}>
                  <span aria-hidden>{FIT_MARK[lv]}</span>
                  {needLabel(k)}
                  <span className="sr-only">: {t(`fit.${lv}`)}</span>
                </span>
              );
            })}
          </div>
          <details open={openWhy} className="group/w mt-2.5">
            <summary className="cursor-pointer list-none text-[11px] font-semibold text-fg-muted hover:text-fg [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="mr-1 inline-block transition-transform group-open/w:rotate-90">›</span>
              {t('why')}
            </summary>
            <ul className="mt-1.5 space-y-1.5">{needs.map(line)}</ul>
            {offs.length > 0 && (
              <p className="mt-2 text-xs leading-snug text-fg-muted">
                <span className="font-semibold text-warning">{t('tradeOffs')}: </span>
                {offs.map((o) => pick(o, locale)).join(' · ')}
              </p>
            )}
          </details>
          {evidence.length > 0 && (
            <div className="mt-2.5 border-t border-border pt-2">
              <span className="block text-[11px] font-semibold text-fg-muted">{t('evidenceTitle')}</span>
              <span className="mt-1 block space-y-1">
                {evidence.map((e, i) => (
                  <span key={i} className="block break-words text-xs leading-snug text-fg">
                    <span className="text-fg-muted">{e.name}: </span>
                    <span className="tnum font-semibold"><Val value={e} unit={e.unit} locale={locale} /></span>
                    <span className="text-fg-muted"> · {e.grade ?? tp('generic')}</span>
                    {e.conditions && <span className="text-fg-muted"> · {e.conditions}</span>}
                    <span className={`ml-1 ${STATUS_STYLE[e.status]}`}>· {tp(`verification.${e.status}` as 'verification.verified')}</span>
                    {e.source && (
                      <span className="text-fg-muted">
                        {' · '}
                        {e.sourceUrl ? (
                          <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:text-primary hover:underline" title={e.source}>
                            {t('sourceLink')} ↗
                          </a>
                        ) : (
                          <span title={e.source}>{t('sourceLink')}: {e.source}</span>
                        )}
                      </span>
                    )}
                  </span>
                ))}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
}

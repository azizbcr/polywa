'use client';
import { useMemo, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  APPLICATION_PRESETS,
  CHEMICALS,
  CHEMICAL_GROUPS,
  CHEM_CAVEAT,
  CHEM_PREFIX,
  EXAMPLE_QUERIES,
  NEED_PROPERTIES,
  PROCESSING_DATA,
  RECOMMENDER_NEEDS,
  getProcessingData,
  isChemNeed,
  needLabel as needLabelOf,
  parseQuery,
  reasonFor,
  recommend,
  tradeOffs,
  unmatchedWords,
  type FitLevel,
  type RecommendResult,
} from '@polywa/content';
import type { EvidenceItem } from '@/lib/content/evidence';
import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/content/locale';
import { Plaque } from '@/components/polymers/Plaque';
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

/** The needs, grouped the way an engineer reads a requirement sheet. */
const NEED_GROUPS: { key: 'mech' | 'env' | 'func' | 'proc'; needs: string[] }[] = [
  { key: 'mech', needs: ['impact', 'stiffness', 'wear', 'dimensional', 'flexibility'] },
  { key: 'env', needs: ['heat', 'weathering', 'flame', 'chemical', 'oil_fuel', 'sterilization'] },
  { key: 'func', needs: ['transparency', 'electrical', 'barrier', 'low_density', 'food_contact'] },
  { key: 'proc', needs: ['high_flow', 'no_drying', 'low_cost', 'recyclable', 'bio'] },
];
/** Everyday chemicals offered as one-tap starters. */
const STARTER_CHEMICALS = ['acetone', 'petrol', 'motor-oil', 'sulfuric-acid', 'sodium-hydroxide', 'sodium-hypochlorite', 'ethanol', 'sea-water'];

const GROUP_LIMIT = 8;
const MATRIX_ROWS = 10;
const ORDER = RECOMMENDER_NEEDS.map((n) => n.key);
/** Catalogue order for the fixed needs, then chemicals in the order they were added. */
const sortNeeds = (keys: string[]) => [...ORDER.filter((k) => keys.includes(k)), ...keys.filter((k) => isChemNeed(k))];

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
  const slugs = useMemo(() => polymers.map((p) => p.slug), [polymers]);
  const results = useMemo(() => recommend(needs, slugs, nice), [needs, nice, slugs]);
  const needLabel = (k: string) => pick(needLabelOf(k), locale);
  /** Level words that fit the need: chemical ratings and drying advice read differently from family fits. */
  const fitText = (k: string, lv: FitLevel | 'none') => (isChemNeed(k) ? t(`chemFit.${lv}`) : k === 'no_drying' ? t(`dryFit.${lv}`) : t(`fit.${lv}`));

  const setQuery = (v: string) => {
    setText(v);
    const q = parseQuery(v);
    setNeeds(q.needs);
    setNice(q.nice);
    setExpanded({});
    const url = new URL(window.location.href);
    if (v.trim()) url.searchParams.set('q', v);
    else url.searchParams.delete('q');
    url.searchParams.delete('need');
    window.history.replaceState(null, '', url);
  };
  // off -> must -> nice to have -> off
  const cycle = (k: string) => {
    if (!needs.includes(k)) setNeeds((cur) => sortNeeds([...cur, k]));
    else if (!nice.includes(k)) setNice((cur) => [...cur, k]);
    else remove(k);
  };
  const remove = (k: string) => {
    setNeeds((cur) => cur.filter((x) => x !== k));
    setNice((cur) => cur.filter((x) => x !== k));
  };
  const addChemical = (slug: string) => {
    const k = `${CHEM_PREFIX}${slug}`;
    if (slug && !needs.includes(k)) setNeeds((cur) => sortNeeds([...cur, k]));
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
  const caveats: { key: string; label: string; text: string }[] = [
    ...RECOMMENDER_NEEDS.filter((n) => needs.includes(n.key) && n.caveat).map((n) => ({ key: n.key, label: pick(n.label, locale), text: pick(n.caveat!, locale) })),
    ...(needs.some(isChemNeed) ? [{ key: 'chem', label: t('chemTitle'), text: pick(CHEM_CAVEAT, locale) }] : []),
  ];
  const unknown = unmatchedWords(text);
  const presetLabel = (key: string) => APPLICATION_PRESETS.find((a) => a.key === key)?.label;
  // "How I read it": one chip per word of the query, with the needs it produced.
  const readAs = useMemo(() => {
    const m = new Map<string, { term: string; app?: string; needs: string[] }>();
    for (const x of parsed.terms) {
      const e = m.get(x.term) ?? { term: x.term, app: x.via === 'keyword' || x.via === 'chemical' ? undefined : x.via, needs: [] };
      e.needs.push(x.need);
      m.set(x.term, e);
    }
    return [...m.values()];
  }, [parsed]);
  // Start screen: the first candidates of each use, computed live from the same matcher.
  const presetPreview = useMemo(
    () => APPLICATION_PRESETS.map((a) => ({ a, top: recommend(a.needs, slugs).slice(0, 3).map((r) => bySlug.get(r.slug)?.abbreviation ?? r.slug) })),
    [slugs, bySlug],
  );
  const chemNeeds = needs.filter(isChemNeed);
  let openWhy = 3; // reasons open for the first few candidates only

  const chip = (k: string) => {
    const on = needs.includes(k);
    const isNice = on && nice.includes(k);
    return (
      <button
        key={k}
        type="button"
        aria-pressed={on}
        onClick={() => cycle(k)}
        className={`min-h-9 rounded-sm border px-2.5 py-1 text-left text-sm transition-colors ${
          isNice ? 'border-dashed border-primary text-primary' : on ? 'border-ink bg-ink font-semibold text-paper dark:border-fg dark:bg-fg dark:text-bg' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'
        }`}
      >
        {needLabel(k)}
        {on && <span className="ml-1.5 text-xs font-normal opacity-80">{isNice ? t('niceLabel') : t('mustLabel')}</span>}
      </button>
    );
  };

  return (
    <div className="space-y-8">
      {/* Query band */}
      <section className="bg-navy text-white">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:p-8">
          <div className="min-w-0">
            <label htmlFor="rec-q" className="font-display text-title font-bold">{t('inputLabel')}</label>
            <textarea
              id="rec-q"
              rows={2}
              value={text}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('placeholder')}
              className="mt-3 w-full resize-none rounded-sm bg-white/[0.06] px-4 py-3 text-lg text-white ring-1 ring-inset ring-white/20 placeholder:text-white/55 focus:outline-none focus:ring-2 focus:ring-teal"
            />
            <p className="mt-3 text-xs font-semibold text-white/70">{t('examples')}</p>
            <div className="-mx-5 mt-1.5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {EXAMPLE_QUERIES.map((q) => (
                <button key={q.en} type="button" onClick={() => setQuery(pick(q, locale))} className="min-h-9 shrink-0 rounded-sm border border-white/25 px-2.5 py-1 text-left text-sm text-white/90 hover:border-white/60 hover:text-white">
                  {pick(q, locale)}
                </button>
              ))}
            </div>
          </div>
          <div className="min-w-0 border-t border-white/15 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="text-xs font-semibold text-white/70">{t('readAs')}</p>
            {readAs.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-sm text-white/90">
                {readAs.map((r) => (
                  <li key={r.term} className="break-words">
                    <span className="rounded-sm bg-white/10 px-1.5 py-0.5 font-mono text-xs text-teal">{r.term}</span>
                    {r.app && <span className="text-white/65"> ({pick(presetLabel(r.app)!, locale)})</span>}
                    <span aria-hidden className="text-white/50"> → </span>
                    {r.needs.map((n) => `${needLabel(n)}${nice.includes(n) ? ` (${t('niceLabel')})` : ''}`).join(', ')}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-white/65">{t('readAsEmpty')}</p>
            )}
            {parsed.skipped.length > 0 && <p className="mt-2 text-xs text-white/65">{t('skipped', { needs: parsed.skipped.map(needLabel).join(', ') })}</p>}
            {unknown.length > 0 && <p className="mt-2 text-xs text-white/65">{t('unknownWords', { words: unknown.join(', ') })}</p>}
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
              {[
                [polymers.length, t('statPolymers')],
                [CHEMICALS.length, t('statChemicals')],
                [PROCESSING_DATA.length, t('statProcessing')],
              ].map(([n, l]) => (
                <div key={String(l)}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="tnum font-display text-title font-bold text-teal">{n}</dd>
                  <dd className="text-xs leading-snug text-white/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
        {/* Needs */}
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-24">
          <div>
            <h2 className="border-b-2 border-ink pb-2 font-display text-lg font-bold text-fg dark:border-fg">{t('needsTitle')}</h2>
            <p className="mt-2 text-xs text-fg-muted">{t('needsHint')}</p>
          </div>
          {NEED_GROUPS.map((g) => (
            <div key={g.key}>
              <h3 className="text-xs font-semibold text-fg-muted">{t(`groups.${g.key}`)}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">{g.needs.map(chip)}</div>
            </div>
          ))}
          <div>
            <h3 className="text-xs font-semibold text-fg-muted">{t('chemTitle')}</h3>
            {chemNeeds.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{chemNeeds.map(chip)}</div>}
            <label className="mt-2 block text-sm text-fg">
              <span className="sr-only">{t('chemAdd')}</span>
              <select value="" onChange={(e) => addChemical(e.target.value)} className="min-h-10 w-full rounded-sm border border-border bg-surface px-2.5 py-2 text-sm text-fg focus:border-primary focus:outline-none">
                <option value="">{t('chemAdd')}</option>
                {CHEMICAL_GROUPS.map((cg) => (
                  <optgroup key={cg.slug} label={pick(cg.name, locale)}>
                    {CHEMICALS.filter((c) => c.group === cg.slug).map((c) => (
                      <option key={c.slug} value={c.slug} disabled={needs.includes(`${CHEM_PREFIX}${c.slug}`)}>{pick(c.name, locale)}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <p className="mt-1.5 text-xs text-fg-muted">{t('chemHint')}</p>
          </div>
          {needs.length > 0 && (
            <button type="button" onClick={() => setQuery('')} className="text-sm font-semibold text-primary hover:underline">{t('clear')}</button>
          )}
        </aside>

        {/* Results or start screen */}
        <div className="min-w-0 space-y-6">
          {needs.length === 0 ? (
            <>
              <section aria-labelledby="rec-start">
                <h2 id="rec-start" className="font-display text-section font-bold text-fg">{t('startTitle')}</h2>
                <p className="mt-1 max-w-[65ch] text-fg-muted">{t('startLead')}</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {presetPreview.map(({ a, top }) => (
                    <li key={a.key}>
                      <button type="button" onClick={() => setQuery(pick(a.label, locale))} className="group flex h-full w-full flex-col rounded-md border border-border bg-surface p-4 text-left transition-colors hover:border-primary">
                        <span className="font-display text-lg font-bold text-fg group-hover:text-primary">{pick(a.label, locale)}</span>
                        <span className="mt-1 text-sm leading-snug text-fg-muted">{a.needs.map(needLabel).join(' · ')}</span>
                        <span className="mt-auto pt-3 text-xs text-fg-muted">
                          {t('firstCandidates')}: <span className="font-mono font-semibold text-fg">{top.join(' · ')}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="rec-chem">
                <h2 id="rec-chem" className="font-display text-section font-bold text-fg">{t('chemStartTitle')}</h2>
                <p className="mt-1 max-w-[65ch] text-fg-muted">{t('chemStartLead')}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {STARTER_CHEMICALS.map((slug) => {
                    const c = CHEMICALS.find((x) => x.slug === slug);
                    return c ? (
                      <button key={slug} type="button" onClick={() => addChemical(slug)} className="min-h-9 rounded-sm border border-border bg-surface px-2.5 py-1 text-sm text-fg hover:border-primary hover:text-primary">
                        {pick(c.name, locale)}
                      </button>
                    ) : null;
                  })}
                </div>
              </section>
              <section aria-labelledby="rec-steps" className="border-t-2 border-ink pt-5 dark:border-fg">
                <h2 id="rec-steps" className="font-display text-section font-bold text-fg">{t('how')}</h2>
                <ol className="mt-4 grid gap-5 md:grid-cols-3">
                  {(['1', '2', '3'] as const).map((n) => (
                    <li key={n} className="border-t border-border pt-3">
                      <span className="tnum font-display text-title font-bold text-primary">0{n}</span>
                      <h3 className="mt-1 font-semibold text-fg">{t(`steps.${n}.title`)}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-fg-muted">{t(`steps.${n}.body`)}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-section font-bold text-fg">
                  {t('results')} <span className="text-fg-muted">({results.length})</span>
                </h2>
                {compareSlugs.length >= 2 && (
                  <Link href={{ pathname: '/compare', query: { p: compareSlugs.join(',') } }} className="max-w-full rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:opacity-90">
                    {t('compareTop')}: {compareSlugs.map((s) => bySlug.get(s)?.abbreviation ?? s).join(', ')}
                  </Link>
                )}
              </div>
              {caveats.map((c) => (
                <p key={c.key} className="border-l-[3px] border-warning bg-warning/[0.06] px-3.5 py-2.5 text-sm text-fg">
                  <span className="font-semibold">{c.label}: </span>
                  {c.text}
                </p>
              ))}
              {results.length === 0 && <p className="text-fg-muted">{t('none')}</p>}

              {results.length > 0 && (
                <section aria-labelledby="rec-matrix">
                  <h3 id="rec-matrix" className="font-display text-lg font-bold text-fg">{t('matrixTitle')}</h3>
                  <p className="mt-0.5 text-sm text-fg-muted">{t('matrixLead', { n: Math.min(MATRIX_ROWS, results.length) })}</p>
                  <div className="mt-3 overflow-x-auto border border-border bg-surface" role="region" aria-labelledby="rec-matrix" tabIndex={0}>
                    <table className="w-full border-separate border-spacing-0 text-sm">
                      <thead>
                        <tr>
                          <th scope="col" className="sticky left-0 z-10 border-b-2 border-b-fg bg-surface px-3 py-2 text-left font-semibold text-fg-muted">{t('matrixPolymer')}</th>
                          {needs.map((k) => (
                            <th key={k} scope="col" className="min-w-24 border-b-2 border-b-fg px-2 py-2 text-left align-bottom text-xs font-semibold leading-tight text-fg-muted">
                              {needLabel(k)}
                              {nice.includes(k) && <span className="block font-normal">({t('niceLabel')})</span>}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.slice(0, MATRIX_ROWS).map((r) => (
                          <tr key={r.slug}>
                            <th scope="row" className="sticky left-0 z-10 border-b border-border bg-surface px-3 py-1.5 text-left">
                              <Link href={`/polymers/${r.slug}`} className="font-mono font-semibold text-fg hover:text-primary" title={bySlug.get(r.slug)?.name}>{bySlug.get(r.slug)?.abbreviation ?? r.slug}</Link>
                            </th>
                            {needs.map((k) => {
                              const lv = r.fits[k] ?? 'none';
                              return (
                                <td key={k} className="border-b border-border px-2 py-1.5">
                                  <span title={fitText(k, lv)} className={`inline-flex min-w-7 items-center justify-center rounded-sm px-1.5 py-0.5 text-xs font-semibold ${FIT_STYLE[lv]}`}>
                                    <span aria-hidden>{FIT_MARK[lv]}</span>
                                    <span className="sr-only">{fitText(k, lv)}</span>
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {groups.map((g) => {
                const all = results.filter((r) => r.group === g.key);
                if (!all.length) return null;
                const rows = expanded[g.key] ? all : all.slice(0, GROUP_LIMIT);
                // Open the best non-empty group (and 'grades' too when it directly follows 'all').
                const firstGroup = results[0]?.group;
                const open = g.key === firstGroup || (g.key === 'grades' && firstGroup === 'all');
                return (
                  <details key={g.key} open={open} className="group/g space-y-2.5">
                    <summary className="flex cursor-pointer list-none items-center gap-2 border-b-2 border-ink pb-2 font-display text-lg font-bold text-fg dark:border-fg [&::-webkit-details-marker]:hidden">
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
                    <dt className={`rounded-sm px-1.5 ${FIT_STYLE[lv]}`} aria-hidden>{FIT_MARK[lv]}</dt>
                    <dd>{t(`fit.${lv}`)}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <section className="rounded-md bg-surface-muted p-5 text-sm">
            <h3 className="font-display font-bold text-fg">{t('sourcesTitle')}</h3>
            <p className="mt-1 text-fg-muted">{t('howBody')}</p>
            <p className="mt-2 font-medium text-fg">{t('numericNote')}</p>
            <p className="mt-2 text-xs text-fg-muted">{t('draft')}</p>
          </section>
        </div>
      </div>
    </div>
  );

  // A plain render helper (not a component) so open/closed state survives re-renders while typing.
  function candidate(r: RecommendResult, p: RecPolymer, openWhy: boolean, evidence: EvidenceItem[]) {
    const offs = tradeOffs(r.slug, needs).slice(0, 2);
    const hasProcessing = !!getProcessingData(r.slug);
    const line = (k: string): ReactNode => {
      const fr = reasonFor(r.slug, k);
      const lv = fr?.level ?? 'none';
      return (
        <li key={k} className="flex items-start gap-2 text-xs leading-snug">
          <span aria-hidden className={`mt-px shrink-0 rounded-sm px-1 ${FIT_STYLE[lv]}`}>{FIT_MARK[lv]}</span>
          <span className="min-w-0">
            <span className="font-semibold text-fg">{needLabel(k)}{nice.includes(k) ? ` (${t('niceLabel')})` : ''}: </span>
            {fr ? (
              <>
                {fr.source === 'table' && <span className="font-semibold text-fg">{fitText(k, lv)}. </span>}
                <span className="text-fg">{fr.why.length ? fr.why.map((w) => pick(w, locale)).join(' · ') : fitText(k, lv)}</span>
                <span className="text-fg-muted"> · {t(`src.${fr.source}`)}</span>
                {fr.link && (
                  <>
                    {' '}
                    <Link href={fr.link} className="font-semibold text-primary underline-offset-2 hover:underline">{t('openTable')} →</Link>
                  </>
                )}
                {fr.hint && (
                  <span className="mt-0.5 block text-primary">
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
              <span className="text-fg-muted">{fitText(k, 'none')}</span>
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
            <Link href={`/polymers/${r.slug}`} className="font-display text-lg font-bold leading-tight text-fg hover:text-primary">{p.name}</Link>
            <span className="shrink-0 text-xs text-fg-muted">{t('metOf', { met: r.met, total: needs.length })}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {needs.map((k) => {
              const lv = r.fits[k] ?? 'none';
              return (
                <span key={k} title={fitText(k, lv)} className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium ${FIT_STYLE[lv]} ${nice.includes(k) ? 'opacity-70' : ''}`}>
                  <span aria-hidden>{FIT_MARK[lv]}</span>
                  {needLabel(k)}
                  <span className="sr-only">: {fitText(k, lv)}</span>
                </span>
              );
            })}
          </div>
          <details open={openWhy} className="group/w mt-2.5">
            <summary className="cursor-pointer list-none text-xs font-semibold text-fg-muted hover:text-fg [&::-webkit-details-marker]:hidden">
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
              <span className="block text-xs font-semibold text-fg-muted">{t('evidenceTitle')}</span>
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
          {hasProcessing && (
            <Link href={`/polymers/${r.slug}#values`} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">{t('processingLink')} →</Link>
          )}
        </div>
      </div>
    );
  }
}

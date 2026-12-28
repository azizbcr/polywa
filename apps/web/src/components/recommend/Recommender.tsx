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
  const [editing, setEditing] = useState(false);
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

  const fitShort = (k: string, lv: FitLevel | 'none') => (isChemNeed(k) ? t(`chemFit.${lv}`) : k === 'no_drying' ? t(`dryFit.${lv}`) : t(`fitShort.${lv}`));
  const top = results.slice(0, 3);
  const others = results.slice(3);
  const groupTitle = (g: RecommendResult['group']) => groups.find((x) => x.key === g)?.title ?? '';

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Query band: type, and see what was understood */}
      <section className="bg-navy text-white">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:p-8">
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
              {EXAMPLE_QUERIES.slice(0, 4).map((q) => (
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
          </div>
        </div>
      </section>

      {/* Picked needs; the full list opens only on demand */}
      <section aria-labelledby="rec-picked" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="rec-picked" className={needs.length ? 'mr-1 font-display text-lg font-bold text-fg' : 'sr-only'}>{t('picked')}</h2>
          {needs.map(chip)}
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing((v) => !v)}
            className="min-h-9 rounded-sm border border-dashed border-border px-2.5 py-1 text-sm font-semibold text-primary hover:border-primary"
          >
            {editing ? t('closeNeeds') : `+ ${t('addNeed')}`}
          </button>
        </div>
        {needs.length > 0 && (
          <p className="flex flex-wrap items-center gap-x-3 text-xs text-fg-muted">
            {t('chipHelp')}
            <button type="button" onClick={() => setQuery('')} className="font-semibold text-primary hover:underline">{t('clear')}</button>
          </p>
        )}
        {editing && (
          <div className="grid gap-5 rounded-md border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3">
            {NEED_GROUPS.map((g) => (
              <div key={g.key}>
                <h3 className="text-xs font-semibold text-fg-muted">{t(`groups.${g.key}`)}</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">{g.needs.map(chip)}</div>
              </div>
            ))}
            <div>
              <h3 className="text-xs font-semibold text-fg-muted">{t('chemTitle')}</h3>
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
          </div>
        )}
      </section>

      {needs.length === 0 ? (
        <section aria-labelledby="rec-start" className="space-y-4">
          <h2 id="rec-start" className="border-b-2 border-ink pb-2 font-display text-section font-bold text-fg dark:border-fg">{t('startOr')}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {presetPreview.map(({ a, top: first }) => (
              <li key={a.key}>
                <button type="button" onClick={() => setQuery(pick(a.label, locale))} className="group flex h-full w-full flex-col rounded-md border border-border bg-surface p-4 text-left transition-colors hover:border-primary">
                  <span className="font-display text-lg font-bold text-fg group-hover:text-primary">{pick(a.label, locale)}</span>
                  <span className="mt-auto pt-2 text-xs text-fg-muted">
                    {t('firstCandidates')}: <span className="font-mono font-semibold text-fg">{first.join(' · ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div>
            <h3 className="font-semibold text-fg">{t('chemStartTitle')}</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {STARTER_CHEMICALS.map((slug) => {
                const c = CHEMICALS.find((x) => x.slug === slug);
                return c ? (
                  <button key={slug} type="button" onClick={() => addChemical(slug)} className="min-h-9 rounded-sm border border-border bg-surface px-2.5 py-1 text-sm text-fg hover:border-primary hover:text-primary">
                    {pick(c.name, locale).split(' (')[0]}
                  </button>
                ) : null;
              })}
            </div>
          </div>
        </section>
      ) : results.length === 0 ? (
        <p className="text-fg-muted">{t('none')}</p>
      ) : (
        <>
          <section aria-labelledby="rec-top" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-2 dark:border-fg">
              <h2 id="rec-top" className="font-display text-section font-bold text-fg">{t('topTitle')}</h2>
              {compareSlugs.length >= 2 && (
                <Link href={{ pathname: '/compare', query: { p: compareSlugs.join(',') } }} className="mb-1 rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:opacity-90">
                  {t('compareTop')}
                </Link>
              )}
            </div>
            <ol className="grid gap-4 lg:grid-cols-3">
              {top.map((r, i) => {
                const p = bySlug.get(r.slug);
                return p ? (
                  <li key={r.slug} className="flex min-w-0 flex-col rounded-md border border-border bg-surface p-4">
                    {topCard(r, p, i + 1)}
                  </li>
                ) : null;
              })}
            </ol>
          </section>

          {others.length > 0 && (
            <details className="group/o">
              <summary className="flex cursor-pointer list-none items-center gap-2 border-b border-border pb-2 font-display text-lg font-bold text-fg [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="transition-transform group-open/o:rotate-90">›</span>
                {t('othersTitle')} <span className="font-sans text-sm font-normal text-fg-muted">({others.length})</span>
              </summary>
              <ul>
                {(expanded.others ? others : others.slice(0, 20)).map((r) => {
                  const p = bySlug.get(r.slug);
                  return p ? (
                    <li key={r.slug} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2.5">
                      <Link href={`/polymers/${r.slug}`} className="min-w-0 flex-1 basis-56 font-semibold text-fg hover:text-primary">
                        <span className="font-mono">{p.abbreviation}</span> <span className="font-normal text-fg-muted">{p.name}</span>
                      </Link>
                      <span className="flex flex-wrap gap-1">
                        {needs.map((k) => {
                          const lv = r.fits[k] ?? 'none';
                          return (
                            <span key={k} title={`${needLabel(k)}: ${fitShort(k, lv)}`} className={`rounded-sm px-1.5 py-0.5 text-xs ${FIT_STYLE[lv]}`}>
                              <span aria-hidden>{FIT_MARK[lv]}</span> {needLabel(k)}
                              <span className="sr-only">: {fitShort(k, lv)}</span>
                            </span>
                          );
                        })}
                      </span>
                    </li>
                  ) : null;
                })}
              </ul>
              {!expanded.others && others.length > 20 && (
                <button type="button" onClick={() => setExpanded((e) => ({ ...e, others: true }))} className="mt-2 text-sm font-semibold text-primary hover:underline">
                  {t('showMore', { n: others.length - 20 })}
                </button>
              )}
            </details>
          )}
        </>
      )}

      <details className="rounded-md bg-surface-muted p-5 text-sm">
        <summary className="cursor-pointer font-display font-bold text-fg">{t('notesTitle')}</summary>
        <div className="mt-2 space-y-2">
          {needs.length > 0 &&
            caveats.map((c) => (
              <p key={c.key} className="text-fg">
                <span className="font-semibold">{c.label}: </span>
                {c.text}
              </p>
            ))}
          <p className="text-fg-muted">{t('howBody')}</p>
          <p className="font-medium text-fg">{t('numericNote')}</p>
          <p className="text-xs text-fg-muted">{t('draft')}</p>
        </div>
      </details>
    </div>
  );

  function topCard(r: RecommendResult, p: RecPolymer, rank: number) {
    const ev = evidenceFor(r.slug);
    return (
      <>
        <div className="flex items-start gap-3">
          <Link href={`/polymers/${r.slug}`} className="shrink-0" aria-hidden tabIndex={-1}>
            <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="sm" />
          </Link>
          <div className="min-w-0">
            <span className="tnum text-xs font-semibold text-primary">0{rank}</span>
            <Link href={`/polymers/${r.slug}`} className="block font-display text-lg font-bold leading-tight text-fg hover:text-primary">{p.name}</Link>
            <span className="text-xs text-fg-muted">{groupTitle(r.group)}</span>
          </div>
        </div>
        <ul className="mt-3 space-y-1.5">
          {needs.map((k) => {
            const lv = r.fits[k] ?? 'none';
            return (
              <li key={k} className="flex items-start gap-2 text-sm">
                <span aria-hidden className={`mt-0.5 shrink-0 rounded-sm px-1 text-xs ${FIT_STYLE[lv]}`}>{FIT_MARK[lv]}</span>
                <span className="min-w-0">
                  <span className="text-fg">{needLabel(k)}</span>
                  <span className="text-fg-muted"> · {fitShort(k, lv)}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <details className="group/w mt-auto pt-3">
          <summary className="cursor-pointer list-none text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="mr-1 inline-block transition-transform group-open/w:rotate-90">›</span>
            {t('details')}
          </summary>
          {candidate(r, ev)}
        </details>
      </>
    );
  }

  // A plain render helper (not a component) so open/closed state survives re-renders while typing.
  function candidate(r: RecommendResult, evidence: EvidenceItem[]) {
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
      <div className="mt-2">
        <div>
            <ul className="mt-1.5 space-y-1.5">{needs.map(line)}</ul>
            {offs.length > 0 && (
              <p className="mt-2 text-xs leading-snug text-fg-muted">
                <span className="font-semibold text-warning">{t('tradeOffs')}: </span>
                {offs.map((o) => pick(o, locale)).join(' · ')}
              </p>
            )}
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

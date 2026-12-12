'use client';
import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { EXAMPLE_QUERIES, NEED_PROPERTIES, PROCESSES, RECOMMENDER_NEEDS, parseNeeds, rankPolymers, unmatchedWords, type FitLevel, type FitReason, type RankedResult, type StructureClass } from '@polywa/content';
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
const FIT_MARK: Record<FitLevel | 'none', string> = { strong: '✓', grades: '○', weak: '✕', none: '–' };
const CLASSES: StructureClass[] = ['thermoplastic', 'thermoset', 'elastomer', 'thermoplastic_elastomer'];
const PAGE = 20;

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
  const order = RECOMMENDER_NEEDS.map((n) => n.key);
  const [text, setText] = useState(initialQuery);
  const [needs, setNeeds] = useState<string[]>(() => {
    const parsed = new Set([...initialNeeds, ...parseNeeds(initialQuery)]);
    return order.filter((k) => parsed.has(k));
  });
  const [must, setMust] = useState<string[]>([]);
  const [process, setProcess] = useState('');
  const [cls, setCls] = useState<StructureClass | ''>('');
  const [shown, setShown] = useState(PAGE);
  const bySlug = useMemo(() => new Map(polymers.map((p) => [p.slug, p])), [polymers]);
  const ranked = useMemo(
    () => rankPolymers(needs, { must: must.filter((m) => needs.includes(m)), process: process || undefined, classes: cls ? [cls] : undefined }).filter((r) => bySlug.has(r.slug)),
    [needs, must, process, cls, bySlug],
  );
  const results = ranked.filter((r) => !r.excluded);
  const excluded = ranked.filter((r) => r.excluded);
  const needLabel = (k: string) => {
    const n = RECOMMENDER_NEEDS.find((x) => x.key === k);
    return n ? pick(n.label, locale) : k;
  };

  const onText = (v: string) => {
    setText(v);
    setNeeds(parseNeeds(v));
    setShown(PAGE);
    const url = new URL(window.location.href);
    if (v.trim()) url.searchParams.set('q', v);
    else url.searchParams.delete('q');
    url.searchParams.delete('need');
    window.history.replaceState(null, '', url);
  };
  // off -> wanted -> must -> off
  const cycle = (k: string) => {
    setShown(PAGE);
    if (!needs.includes(k)) return setNeeds((cur) => order.filter((x) => x === k || cur.includes(x)));
    if (!must.includes(k)) return setMust((cur) => [...cur, k]);
    setMust((cur) => cur.filter((x) => x !== k));
    setNeeds((cur) => cur.filter((x) => x !== k));
  };

  const compareSlugs = results.slice(0, 4).map((r) => r.slug);
  const wantedKeys = new Set(needs.flatMap((n) => NEED_PROPERTIES[n] ?? []));
  const evidenceFor = (slug: string) => (evidence[slug] ?? []).filter((e) => wantedKeys.has(e.key));
  const caveats = RECOMMENDER_NEEDS.filter((n) => needs.includes(n.key) && n.caveat);
  const unknown = unmatchedWords(text);
  const sel = 'rounded-sm border border-border bg-surface px-2.5 py-2 text-sm text-fg focus:border-primary focus:outline-none';

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[23rem_minmax(0,1fr)] lg:items-start">
      {/* Input */}
      <div className="space-y-5 lg:sticky lg:top-20">
        <div className="bg-ink p-5 text-white">
          <label htmlFor="rec-q" className="font-display text-lg font-bold">{t('inputLabel')}</label>
          <textarea
            id="rec-q"
            rows={3}
            value={text}
            onChange={(e) => onText(e.target.value)}
            placeholder={t('placeholder')}
            className="mt-2 w-full resize-none rounded-sm bg-white px-3.5 py-2.5 text-[15px] text-[#16191D] placeholder:text-[#6B7480] focus:outline-none focus:ring-2 focus:ring-[#F7782A]"
          />
          <p className="mt-3 text-xs font-semibold text-white/70">{t('examples')}</p>
          <div className="-mx-4 mt-1.5 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {EXAMPLE_QUERIES.map((q) => (
              <button key={q.en} type="button" onClick={() => onText(pick(q, locale))} className="shrink-0 rounded-sm border border-white/25 px-2.5 py-1 text-left text-xs text-white/90 hover:border-[#F7782A] hover:text-white">
                {pick(q, locale)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-fg">{t('needsTitle')}</h2>
          <span aria-hidden className="mt-1.5 block h-[3px] w-10 bg-orange" />
          <p className="mt-2 text-xs leading-relaxed text-fg-muted">{t('tapHint')}</p>
          <div className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            {RECOMMENDER_NEEDS.map((n) => {
              const on = needs.includes(n.key);
              const req = on && must.includes(n.key);
              return (
                <button
                  key={n.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => cycle(n.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-3 py-1.5 text-sm transition-colors ${req ? 'border-primary bg-primary font-semibold text-on-primary' : on ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-border bg-surface text-fg hover:border-primary hover:text-primary'}`}
                >
                  {pick(n.label, locale)}
                  {req && <span className="rounded-sm bg-white/20 px-1 text-[11px] font-bold">{t('mustTag')}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <fieldset>
          <legend className="font-display text-xl font-bold text-fg">{t('filters')}</legend>
          <span aria-hidden className="mt-1.5 block h-[3px] w-10 bg-orange" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-fg-muted">
              {t('process')}
              <select value={process} onChange={(e) => { setProcess(e.target.value); setShown(PAGE); }} className={`mt-1 block w-full ${sel}`}>
                <option value="">{t('anyProcess')}</option>
                {PROCESSES.map((p) => <option key={p.slug} value={p.slug}>{pick(p.name, locale)}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-fg-muted">
              {t('classLabel')}
              <select value={cls} onChange={(e) => { setCls(e.target.value as StructureClass | ''); setShown(PAGE); }} className={`mt-1 block w-full ${sel}`}>
                <option value="">{t('classAll')}</option>
                {CLASSES.map((c) => <option key={c} value={c}>{tp(`structureClass.${c}` as 'structureClass.thermoplastic')}</option>)}
              </select>
            </label>
          </div>
        </fieldset>
      </div>

      {/* Results */}
      <div className="space-y-5">
        {needs.length === 0 ? (
          <div className="flex flex-col items-start border-y border-border py-10 text-fg-muted">
            <IconRecommend className="size-9 text-orange" />
            <p className="mt-3 max-w-md text-lg text-fg">{t('noNeeds')}</p>
            {unknown.length > 0 && <p className="mt-2 max-w-sm text-sm">{t('unknownWords', { words: unknown.join(', ') })}</p>}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl font-bold text-fg">
                {t('results')} <span className="text-fg-muted">({results.length})</span>
              </h2>
              {compareSlugs.length >= 2 && (
                <Link href={{ pathname: '/compare', query: { p: compareSlugs.join(',') } }} className="rounded-sm bg-ink px-4 py-2.5 font-display text-[15px] font-semibold text-white hover:bg-black dark:bg-primary dark:text-on-primary">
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
            <ol className="space-y-3">
              {results.slice(0, shown).map((r, i) => (
                <ResultCard key={r.slug} r={r} i={i} p={bySlug.get(r.slug)!} needs={needs} must={must} needLabel={needLabel} evidence={evidenceFor(r.slug)} />
              ))}
            </ol>
            {results.length > shown && (
              <button type="button" onClick={() => setShown((n) => n + PAGE)} className="w-full rounded-sm border border-border bg-surface py-3 font-semibold text-primary hover:border-primary">
                {t('showMore', { count: Math.min(PAGE, results.length - shown) })}
              </button>
            )}
            {excluded.length > 0 && (
              <details className="group/x border-t border-border pt-3">
                <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-lg font-bold text-fg [&::-webkit-details-marker]:hidden">
                  <span aria-hidden className="transition-transform group-open/x:rotate-90">›</span>
                  {t('excludedTitle')} <span className="font-sans text-sm font-normal text-fg-muted">({excluded.length})</span>
                </summary>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {excluded.map((r) => {
                    const p = bySlug.get(r.slug)!;
                    const why = needs.filter((n) => must.includes(n) && r.fits[n]?.level === 'weak').map(needLabel).join(', ');
                    return (
                      <li key={r.slug}>
                        <Link href={`/polymers/${r.slug}`} title={why} className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1 text-sm text-fg hover:border-primary">
                          <span className="font-semibold">{p.abbreviation}</span>
                          <span className="text-xs text-danger">✕ {why}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            )}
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
        <section className="border-t-4 border-orange bg-surface p-5 text-sm ring-1 ring-border">
          <h3 className="font-display text-lg font-bold text-fg">{t('how')}</h3>
          <p className="mt-1 text-fg-muted">{t('howBody')}</p>
          <p className="mt-2 text-fg-muted">{t('scoreHint')}</p>
          <p className="mt-2 font-medium text-fg">{t('numericNote')}</p>
          <p className="mt-2 text-xs text-fg-muted">{t('draft')}</p>
        </section>
      </div>
    </div>
  );
}

/** One ranked candidate: rank, name, fit bar and the reason for every chosen need. */
function ResultCard({ r, i, p, needs, must, needLabel, evidence }: { r: RankedResult; i: number; p: RecPolymer; needs: string[]; must: string[]; needLabel: (k: string) => string; evidence: EvidenceItem[] }) {
  const t = useTranslations('recommend');
  const tp = useTranslations('polymers');
  const locale = useLocale();
  const top = i === 0;
  const reason = (f: FitReason | null) => (f?.text ? pick(f.text, locale) : t(`fit.${f?.level ?? 'none'}`));
  return (
    <li className={`bg-surface ring-1 ring-border ${top ? 'border-l-4 border-orange' : ''}`}>
      <div className="flex gap-4 p-4 sm:p-5">
        <span className={`grid size-10 shrink-0 place-items-center font-display text-lg font-bold tnum ${top ? 'bg-primary text-on-primary' : 'bg-surface-muted text-fg'}`} aria-label={t('rank', { n: i + 1 })}>{i + 1}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <Link href={`/polymers/${r.slug}`} className="group flex items-center gap-3">
              <Plaque abbreviation={p.abbreviation} structureClass={p.structureClass} size="sm" />
              <span>
                {top && <span className="block text-xs font-semibold text-primary">{t('bestMatch')}</span>}
                <span className="font-display text-xl font-bold leading-tight text-fg group-hover:text-primary">{p.name}</span>
              </span>
            </Link>
            <div className="w-36 shrink-0" title={t('scoreHint')}>
              <div className="flex items-baseline justify-between text-xs text-fg-muted">
                <span>{t('score')}</span>
                <span className="font-display text-lg font-bold text-fg tnum">%{r.score}</span>
              </div>
              <div className="mt-1 h-2 bg-surface-muted">
                <div className="h-full bg-primary" style={{ width: `${r.score}%` }} />
              </div>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5">
            {needs.map((k) => {
              const f = r.fits[k];
              const lv = f?.level ?? 'none';
              return (
                <li key={k} className="flex gap-2 text-sm leading-snug">
                  <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-sm text-[11px] font-bold ${FIT_STYLE[lv]}`}>{FIT_MARK[lv]}</span>
                  <span className="min-w-0">
                    <span className="font-semibold text-fg">{needLabel(k)}{must.includes(k) && <span className="ml-1 text-xs font-semibold text-primary">({t('mustTag')})</span>}: </span>
                    <span className="text-fg-muted">{reason(f)}</span>
                    {f && <span className="ml-1.5 text-[11px] text-fg-muted/80">· {f.source === 'overview' ? t('fromOverview') : t('fromCurated')}</span>}
                    <span className="sr-only"> ({t(`fit.${lv}`)})</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {evidence.length > 0 && (
            <div className="mt-3 border-t border-border pt-2">
              <p className="text-[11px] font-semibold text-fg-muted">{t('evidenceTitle')}</p>
              <div className="mt-1 space-y-1">
                {evidence.map((e, j) => (
                  <p key={j} className="text-xs leading-snug text-fg">
                    <span className="text-fg-muted">{e.name}: </span>
                    <span className="tnum font-semibold"><Val value={e} unit={e.unit} locale={locale} /></span>
                    <span className="text-fg-muted"> · {e.grade ?? tp('generic')}</span>
                    {e.conditions && <span className="text-fg-muted"> · {e.conditions}</span>}
                    <span className={`ml-1 ${STATUS_STYLE[e.status]}`}>· {tp(`verification.${e.status}` as 'verification.verified')}</span>
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

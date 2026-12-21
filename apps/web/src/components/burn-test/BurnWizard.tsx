'use client';
import { useMemo, useRef, useState } from 'react';
import { BURN_QUESTIONS, burnWarnings, scoreBurnTest, type BurnAnswers } from '@polywa/content';
import { BurnSceneSvg, BURN_CSS } from './BurnScene';
import { Cite } from './Cite';
import { PolymerCard, UI } from './PolymerCard';

type L = 'en' | 'tr';
const N = BURN_QUESTIONS.length;

/** Step-by-step burn test: one question per step, big option cards, top three matches at the end. */
export function BurnWizard({ locale }: { locale: L }) {
  const u = UI[locale];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<BurnAnswers>({});
  const top = useRef<HTMLDivElement>(null);
  const done = step >= N;
  const q = BURN_QUESTIONS[Math.min(step, N - 1)];

  const ranked = useMemo(() => scoreBurnTest(answers), [answers]);
  const warnings = useMemo(() => burnWarnings(answers), [answers]);
  const answeredCount = Object.entries(answers).filter(([, v]) => v !== 'unsure' && !(Array.isArray(v) && v.length === 0)).length;

  const go = (n: number) => {
    setStep(n);
    top.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const pick = (key: string) => {
    setAnswers((a) => ({ ...a, [q.key]: key }));
    go(step + 1);
  };
  const toggle = (key: string) =>
    setAnswers((a) => {
      const cur = Array.isArray(a[q.key]) ? (a[q.key] as string[]) : [];
      return { ...a, [q.key]: cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key] };
    });
  const restart = () => {
    setAnswers({});
    go(0);
  };

  const progress = Math.round((Math.min(step, N) / N) * 100);
  const selected = answers[q.key];

  return (
    <div ref={top} className="scroll-mt-24 overflow-hidden rounded-md border border-border bg-surface">
      <style>{BURN_CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
        <p className="text-sm font-semibold text-fg-muted tnum" aria-live="polite">{done ? u.resultTitle : u.step(step + 1, N)}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0} className="min-h-11 rounded-sm border border-border px-3 text-sm font-semibold hover:border-fg disabled:opacity-40">
            ← {u.back}
          </button>
          <button type="button" onClick={restart} className="min-h-11 rounded-sm border border-border px-3 text-sm font-semibold hover:border-fg">
            {u.restart}
          </button>
        </div>
      </div>
      <div className="h-1.5 bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <div className="h-full bg-primary transition-[width] duration-300 ease-out" style={{ width: `${progress}%` }} />
      </div>

      {!done ? (
        <fieldset key={q.key} className="p-4 sm:p-6">
          <legend className="float-left w-full">
            <span className="block font-display text-2xl font-bold sm:text-3xl">
              {q.title[locale]}
              {q.cite && <Cite n={q.cite} />}
            </span>
            {q.hint && <span className="mt-1 block text-fg-muted">{q.hint[locale]}</span>}
          </legend>
          <div className={`clear-both grid gap-3 pt-5 ${q.options.some((o) => o.scene) ? 'grid-cols-2' : ''} ${q.options.length > 4 ? 'sm:grid-cols-2 lg:grid-cols-3' : q.options.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {q.options.map((o) => {
              const on = q.multi ? Array.isArray(selected) && selected.includes(o.key) : selected === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => (q.multi ? toggle(o.key) : pick(o.key))}
                  className={`group flex min-h-16 flex-col overflow-hidden rounded-sm border-2 text-left transition-colors ${on ? 'border-primary' : 'border-border hover:border-fg'}`}
                >
                  {o.scene && <BurnSceneSvg scene={o.scene} className="block aspect-[3/2] w-full" />}
                  <span className="flex flex-1 items-center gap-3 px-3 py-3 text-sm font-semibold leading-snug sm:px-4 sm:text-base">
                    {q.multi && <span aria-hidden className={`grid size-5 shrink-0 place-items-center border-2 ${on ? 'border-primary bg-primary text-white' : 'border-fg-muted'}`}>{on ? '✓' : ''}</span>}
                    {o.label[locale]}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {q.multi ? (
              <button type="button" onClick={() => go(step + 1)} className="min-h-11 rounded-sm bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-accent">
                {u.seeResult}
              </button>
            ) : (
              <button type="button" onClick={() => pick('unsure')} aria-pressed={selected === 'unsure'} className={`min-h-11 rounded-sm border-2 border-dashed px-4 text-sm font-semibold ${selected === 'unsure' ? 'border-primary' : 'border-border hover:border-fg'}`}>
                {u.unsure}
              </button>
            )}
          </div>
        </fieldset>
      ) : (
        <Result locale={locale} ranked={ranked} warnings={warnings} answeredCount={answeredCount} answers={answers} />
      )}
    </div>
  );
}

function Result({ locale, ranked, warnings, answeredCount, answers }: { locale: L; ranked: ReturnType<typeof scoreBurnTest>; warnings: ReturnType<typeof burnWarnings>; answeredCount: number; answers: BurnAnswers }) {
  const u = UI[locale];
  const top3 = ranked.slice(0, 3);
  const pair = new Set([top3[0].polymer.slug, top3[1].polymer.slug]);
  const tie = top3[0].percent === top3[1].percent && pair.has('ldpe') && pair.has('hdpe');
  if (answeredCount < 2) return <p className="p-6 text-fg-muted">{u.noAnswers}</p>;
  return (
    <div className="grid gap-8 p-4 sm:p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <p className="text-fg-muted">{u.resultLead}</p>
        <div className="mt-4 border-2 border-primary p-4 sm:p-6">
          <p className="mb-3 font-mono text-4xl font-bold text-primary tnum dark:text-teal">{locale === 'tr' ? `%${top3[0].percent}` : `${top3[0].percent}%`} <span className="font-sans text-base font-semibold text-fg-muted">{u.match}</span></p>
          {tie && <p className="mb-4 bg-surface-muted px-4 py-3 text-sm">{u.tieLdpeHdpe}</p>}
          <PolymerCard p={top3[0].polymer} locale={locale} warnings={warnings} big />
        </div>
      </div>
      <div className="space-y-6">
        <ol className="space-y-4">
          {top3.map((r, i) => (
            <li key={r.polymer.slug}>
              <div className="flex items-baseline justify-between gap-3">
                <span className={`font-display font-bold ${i === 0 ? 'text-xl' : 'text-lg'}`}>{i + 1}. {r.polymer.abbr}</span>
                <span className="font-mono text-sm font-semibold tnum">{locale === 'tr' ? `%${r.percent}` : `${r.percent}%`}</span>
              </div>
              <div className="mt-1.5 h-3 bg-surface-muted">
                <div className={`h-full ${i === 0 ? 'bg-primary' : 'bg-fg-muted/60'}`} style={{ width: `${r.percent}%` }} />
              </div>
            </li>
          ))}
        </ol>
        <div>
          <p className="text-sm font-semibold">{u.answered}</p>
          <ul className="mt-2 divide-y divide-border border-y border-border text-sm">
            {BURN_QUESTIONS.map((q) => {
              const a = answers[q.key];
              const keys = a === undefined ? [] : Array.isArray(a) ? a : [a];
              if (keys.length === 0) return null;
              const label = keys.map((k) => (k === 'unsure' ? u.unsure : q.options.find((o) => o.key === k)?.label[locale])).join(', ');
              return (
                <li key={q.key} className="flex justify-between gap-4 py-2">
                  <span className="text-fg-muted">{q.title[locale]}</span>
                  <span className="text-right font-medium">{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

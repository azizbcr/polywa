'use client';

import { useEffect, useState } from 'react';

export type EightDStepView = { step: string; name: string; points: string[] };
export type EightDLabels = { prev: string; next: string; play: string; pause: string };

/**
 * 8D as a clickable stepper: D0…D8 along a progress rail. Play walks through the steps; the active
 * step shows what the team did. D3 (containment) and D4 (root cause) are highlighted as the key gates.
 */
export function EightDFlow({ steps, labels }: { steps: EightDStepView[]; labels: EightDLabels }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % steps.length), 3800);
    return () => clearInterval(t);
  }, [playing, steps.length]);
  const s = steps[i];
  const key = (k: string) => k === 'D3' || k === 'D4';

  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      <div className="-mx-2 overflow-x-auto px-2 pb-2">
        <ol className="relative flex min-w-[36rem] justify-between">
          <span aria-hidden className="absolute left-5 right-5 top-5 h-1 rounded bg-white/10" />
          <span aria-hidden className="absolute left-5 right-5 top-5 h-1 origin-left rounded bg-[#F7782A] transition-transform duration-500 ease-[cubic-bezier(0.45,0,0.55,1)]" style={{ transform: `scaleX(${i / (steps.length - 1)})` }} />
          {steps.map((x, k) => {
            const on = k === i;
            const past = k < i;
            return (
              <li key={x.step} className="relative z-10 flex w-16 flex-col items-center">
                <button
                  type="button"
                  aria-current={on ? 'step' : undefined}
                  onClick={() => { setI(k); setPlaying(false); }}
                  className={`grid size-10 place-items-center rounded-full border-2 font-display text-sm font-bold transition ${on ? 'scale-110 border-[#F7782A] bg-[#F7782A] text-[#16191D] shadow-[0_0_0_6px_rgb(34_211_238/0.18)]' : past ? 'border-[#8FB3D1] bg-[#8FB3D1] text-[#16191D]' : key(x.step) ? 'border-[#FBBF24] bg-[#16191D] text-[#FBBF24]' : 'border-white/25 bg-[#16191D] text-[#C9D3DF]'}`}
                >
                  {x.step}
                </button>
                <span className={`mt-2 text-center text-[11px] leading-tight ${on ? 'font-semibold text-white' : 'text-[#93A3B5]'}`}>{x.name}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div key={i} className="ed-in mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <p className="font-display text-xl font-bold">
          <span className="text-[#F7782A]">{s.step}</span> · {s.name}
        </p>
        <ul className="mt-3 space-y-2">
          {s.points.map((p) => (
            <li key={p} className="flex gap-2.5 text-[15px] leading-relaxed text-[#E8EEF5]">
              <span aria-hidden className="mt-2 inline-block size-1.5 shrink-0 rounded-full bg-[#F7782A]" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={i === 0} onClick={() => { setI(i - 1); setPlaying(false); }} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[#C9D3DF] hover:border-white/40 disabled:opacity-40">← {labels.prev}</button>
        <button type="button" disabled={i === steps.length - 1} onClick={() => { setI(i + 1); setPlaying(false); }} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[#C9D3DF] hover:border-white/40 disabled:opacity-40">{labels.next} →</button>
        <button type="button" onClick={() => setPlaying(!playing)} className="rounded-lg bg-[#F7782A] px-4 py-2 text-sm font-bold text-[#16191D]">{playing ? (
          <><svg aria-hidden viewBox="0 0 16 16" className="mr-1.5 inline size-3.5 align-[-2px]" fill="currentColor"><rect x="3" y="2" width="3.5" height="12" /><rect x="9.5" y="2" width="3.5" height="12" /></svg>{labels.pause}</>
        ) : (
          <><svg aria-hidden viewBox="0 0 16 16" className="mr-1.5 inline size-3.5 align-[-2px]" fill="currentColor"><path d="M4 2v12l10-6z" /></svg>{labels.play}</>
        )}</button>
      </div>
      <style>{`.ed-in{animation:ed-in .4s ease-out}@keyframes ed-in{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}`}</style>
    </figure>
  );
}

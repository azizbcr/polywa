'use client';

import { useState } from 'react';

export type FiveWhyChain = { kind: 'occurrence' | 'escape' | 'systemic'; title: string; question: string; whys: string[]; action: string };
export type FiveWhyLabels = { askWhy: string; showAll: string; reset: string; action: string };

const TONE = { occurrence: '#F87171', escape: '#FBBF24', systemic: '#A78BFA' } as const;

/** 5 Why chains as tabs; each "Why?" press reveals the next answer, ending with the action on the root cause. */
export function FiveWhy({ chains, labels }: { chains: FiveWhyChain[]; labels: FiveWhyLabels }) {
  const [tab, setTab] = useState(0);
  const [shown, setShown] = useState(1);
  const c = chains[tab];
  const done = shown > c.whys.length;
  const tone = TONE[c.kind];

  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      {chains.length > 1 && (
        <div role="tablist" className="mb-4 flex flex-wrap gap-2">
          {chains.map((x, i) => (
            <button
              key={x.kind}
              role="tab"
              aria-selected={i === tab}
              onClick={() => { setTab(i); setShown(1); }}
              className="rounded-full border px-3 py-1.5 text-sm font-semibold transition"
              style={i === tab ? { background: TONE[x.kind], borderColor: TONE[x.kind], color: '#16191D' } : { borderColor: 'rgb(255 255 255 / 0.15)', color: '#C9D3DF' }}
            >
              {x.title}
            </button>
          ))}
        </div>
      )}
      <p className="rounded-lg border px-4 py-3 font-display text-lg font-bold" style={{ borderColor: `${tone}80`, background: `${tone}14`, color: tone }}>{c.question}</p>
      <ol className="mt-3 space-y-2">
        {c.whys.slice(0, shown).map((w, i) => (
          <li key={`${tab}-${i}`} className="fw-in flex items-start gap-3" style={{ marginLeft: `${Math.min(i, 4) * 14}px` }}>
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold" style={{ borderColor: tone, color: tone }}>{i + 1}</span>
            <span className="flex-1 rounded-lg border border-white/10 bg-[#16191D] px-3 py-2 text-[15px] leading-relaxed">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-[#93A3B5]">{labels.askWhy}</span> {w}
            </span>
          </li>
        ))}
      </ol>
      {done && (
        <div className="fw-in mt-4 rounded-xl border border-[#34D399]/50 bg-[#34D399]/10 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#34D399]">{labels.action}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-white">{c.action}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {!done ? (
          <>
            <button type="button" onClick={() => setShown(shown + 1)} className="rounded-lg px-4 py-2 text-sm font-bold text-[#16191D]" style={{ background: tone }}>
              {labels.askWhy} ↓
            </button>
            <button type="button" onClick={() => setShown(c.whys.length + 1)} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[#C9D3DF] hover:border-white/40">{labels.showAll}</button>
          </>
        ) : (
          <button type="button" onClick={() => setShown(1)} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-[#C9D3DF] hover:border-white/40">↺ {labels.reset}</button>
        )}
      </div>
      <style>{`.fw-in{animation:fw-in .35s ease-out}@keyframes fw-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}`}</style>
    </figure>
  );
}

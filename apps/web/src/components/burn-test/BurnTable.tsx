'use client';
import { Fragment, useState } from 'react';
import { BURN_POLYMERS } from '@polywa/content';
import { Cite, CitedText } from './Cite';
import { PolymerCard, fmtDensity } from './PolymerCard';

type L = 'en' | 'tr';

const HEAD = {
  tr: ['Malzeme', 'Yoğunluk (g/cm³)', 'Tutuşma', 'Alevden çekince', 'Damlama', 'Alev', 'Duman', 'Koku', 'Tm / Tg (°C)', 'Kaynak'],
  en: ['Material', 'Density (g/cm³)', 'Ignition', 'Out of the flame', 'Dripping', 'Flame', 'Smoke', 'Smell', 'Tm / Tg (°C)', 'Source'],
};
const strip = (t: string) => t.replace(/\s*(?:\[\d\])+/g, '');
const CELLS = ['ignite', 'remove', 'drip', 'flame', 'smoke', 'smell'] as const;

/** Quick-reference table of every polymer; rows open the detail card. Cards on phones. */
export function BurnTable({ locale }: { locale: L }) {
  const [open, setOpen] = useState<string | null>(null);
  const h = HEAD[locale];
  const toggle = (slug: string) => setOpen((o) => (o === slug ? null : slug));
  const thermal = (p: (typeof BURN_POLYMERS)[number]) => `${p.thermal.kind === 'tm' ? 'Tm' : 'Tg'} ${p.thermal.text}`;

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-t-2 border-ink text-left text-sm dark:border-white">
          <thead>
            <tr className="border-b border-border text-fg-muted">
              {h.map((c) => <th key={c} scope="col" className="px-2 py-2.5 font-semibold align-bottom">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {BURN_POLYMERS.map((p) => (
              <Fragment key={p.slug}>
                <tr className={`cursor-pointer border-b border-border align-top transition-colors hover:bg-surface-muted ${open === p.slug ? 'bg-surface-muted' : ''}`} onClick={() => toggle(p.slug)}>
                  <th scope="row" className="px-2 py-3">
                    <button type="button" aria-expanded={open === p.slug} className="text-left font-display text-base font-bold text-fg hover:text-primary" onClick={(e) => { e.stopPropagation(); toggle(p.slug); }}>
                      {p.abbr}
                    </button>
                  </th>
                  <td className="px-2 py-3 font-mono tnum whitespace-nowrap">{fmtDensity(p, locale)}</td>
                  {CELLS.map((c) => <td key={c} className="px-2 py-3"><CitedText text={p.cells[c][locale]} /></td>)}
                  <td className="px-2 py-3 font-mono tnum whitespace-nowrap">{thermal(p)}</td>
                  <td className="px-2 py-3" onClick={(e) => e.stopPropagation()}><Cite n={p.sources} className="ml-0" /></td>
                </tr>
                {open === p.slug && (
                  <tr className="border-b border-border">
                    <td colSpan={h.length} className="bg-surface px-4 py-6"><PolymerCard p={p} locale={locale} /></td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phone / tablet cards */}
      <ul className="border-t-2 border-ink lg:hidden dark:border-white">
        {BURN_POLYMERS.map((p) => (
          <li key={p.slug} className="border-b border-border">
            <button type="button" aria-expanded={open === p.slug} onClick={() => toggle(p.slug)} className="flex w-full items-baseline justify-between gap-3 py-4 text-left">
              <span>
                <span className="block font-display text-xl font-bold">{p.abbr}</span>
                <span className="text-sm text-fg-muted">{strip(p.cells.smell[locale])} · {strip(p.cells.flame[locale])}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 font-mono text-sm tnum text-fg-muted">
                {fmtDensity(p, locale)}
                <svg aria-hidden viewBox="0 0 20 20" className={`size-5 text-primary transition-transform ${open === p.slug ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 8 5 5 5-5" /></svg>
              </span>
            </button>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pb-4 text-sm">
              {CELLS.map((c, i) => (
                <div key={c}>
                  <dt className="text-fg-muted">{h[i + 2]}</dt>
                  <dd><CitedText text={p.cells[c][locale]} /></dd>
                </div>
              ))}
              <div>
                <dt className="text-fg-muted">{h[8]}</dt>
                <dd className="font-mono tnum">{thermal(p)}</dd>
              </div>
              <div>
                <dt className="text-fg-muted">{h[9]}</dt>
                <dd><Cite n={p.sources} className="ml-0" /></dd>
              </div>
            </dl>
            {open === p.slug && <div className="pb-6"><PolymerCard p={p} locale={locale} /></div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

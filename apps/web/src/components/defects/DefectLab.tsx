'use client';

import { useId, useState } from 'react';
import { DefectCloseup, type CloseupDefect } from './DefectCloseup';

export type DefectLabLabels = {
  good: string;
  yours: string;
  param: string;
  low: string;
  high: string;
  states: [string, string, string];
  note: string;
};

/**
 * Good part next to "your setting": one slider moves a setting from low to high and the close-up on
 * the right grows or shrinks the defect. `up` says which end makes it worse. No numbers on purpose:
 * the right value depends on the material, mould and machine, so the slider only shows the direction.
 */
export function DefectLab({ variant, up, labels }: { variant: CloseupDefect; up: boolean; labels: DefectLabLabels }) {
  const [v, setV] = useState(up ? 80 : 20);
  const s = up ? v / 100 : 1 - v / 100;
  const id = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const state = s < 0.2 ? 0 : s < 0.5 ? 1 : 2;
  const tone = ['border-success/50 bg-success/15 text-success', 'border-warning/50 bg-warning/15 text-warning', 'border-primary/50 bg-primary/10 text-primary'][state];
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="overflow-hidden rounded-lg border border-border bg-[#1E2329]">
          <DefectCloseup variant={variant} s={0} id={`${id}g`} label={labels.good} />
          <figcaption className="border-t border-white/10 px-3 py-2 text-sm font-semibold text-white">{labels.good}</figcaption>
        </figure>
        <figure className="overflow-hidden rounded-lg border border-border bg-[#1E2329]">
          <DefectCloseup variant={variant} s={s} id={`${id}y`} label={`${labels.yours}: ${labels.states[state]}`} />
          <figcaption className="flex items-center justify-between gap-2 border-t border-white/10 px-3 py-2 text-sm font-semibold text-white">
            <span>{labels.yours}</span>
            <span aria-live="polite" className={`rounded-sm border px-2 py-0.5 text-xs ${tone}`}>{labels.states[state]}</span>
          </figcaption>
        </figure>
      </div>
      <label className="block">
        <span className="text-sm font-semibold text-fg">{labels.param}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={v}
          onChange={(e) => setV(Number(e.target.value))}
          aria-valuetext={`${labels.param}: ${v < 34 ? labels.low : v > 66 ? labels.high : '–'}; ${labels.states[state]}`}
          className="mt-2 block h-11 w-full cursor-pointer accent-primary"
        />
        <span className="flex justify-between text-xs text-fg-muted"><span>{labels.low}</span><span>{labels.high}</span></span>
      </label>
      <p className="text-sm text-fg-muted">{labels.note}</p>
    </div>
  );
}

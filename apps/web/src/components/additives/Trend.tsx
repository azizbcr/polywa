import type { EffectTrend } from '@polywa/content';

const MARK: Record<EffectTrend, string> = { up: '↑', down: '↓', mixed: '↕', little: '·' };
/** Neutral colours on purpose: "up" is not always good (density, viscosity) and "down" not always bad. */
const TONE: Record<EffectTrend, string> = {
  up: 'bg-primary/10 text-primary ring-primary/25',
  down: 'bg-navy/8 text-fg ring-border dark:bg-white/10',
  mixed: 'bg-warning/10 text-fg ring-warning/30',
  little: 'bg-surface-muted text-fg-muted ring-border',
};

export function TrendMark({ trend, label }: { trend: EffectTrend; label: string }) {
  return (
    <span title={label} aria-label={label} className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full font-display text-base font-bold ring-1 ${TONE[trend]}`}>
      {MARK[trend]}
    </span>
  );
}

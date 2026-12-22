import type { ResistanceVerdict } from '@polywa/content';

/** Sign + tint, so the meaning never rests on colour alone. Decorative: always pair it with a text label. */
const MARK: Record<ResistanceVerdict, { sign: string; cls: string }> = {
  resistant: { sign: '+', cls: 'border-success/45 bg-success/10 text-success' },
  limited: { sign: '○', cls: 'border-warning/45 bg-warning/10 text-warning' },
  depends: { sign: '±', cls: 'border-info/45 bg-info/10 text-info' },
  not: { sign: '−', cls: 'border-danger/45 bg-danger/10 text-danger' },
  none: { sign: '·', cls: 'border-transparent text-fg-muted' },
};

export function LevelMark({ verdict, size = 'sm' }: { verdict: ResistanceVerdict; size?: 'sm' | 'lg' }) {
  const m = MARK[verdict];
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-sm border font-mono font-medium ${size === 'lg' ? 'size-14 text-3xl' : 'size-7 text-base'} ${m.cls}`}>
      {m.sign}
    </span>
  );
}

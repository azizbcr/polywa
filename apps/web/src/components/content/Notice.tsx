/**
 * Inline status note. Each tone has its own hue, a full hairline border and a leading glyph,
 * so the meaning never rests on colour alone. Info is steel blue (orange stays for actions).
 */
const TONES = {
  warning: { box: 'border-warning/45 bg-warning/8', icon: 'text-warning' },
  info: { box: 'border-info/40 bg-info/[0.10]', icon: 'text-info' },
  danger: { box: 'border-danger/45 bg-danger/8', icon: 'text-danger' },
} as const;

const glyph = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

function ToneIcon({ tone, className }: { tone: keyof typeof TONES; className: string }) {
  if (tone === 'info') return <svg {...glyph} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></svg>;
  if (tone === 'danger') return <svg {...glyph} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.01" /></svg>;
  return <svg {...glyph} className={className}><path d="M12 3.5 2.5 20h19z" /><path d="M12 10v4.5M12 17.5v.01" /></svg>;
}

export function Notice({ tone = 'warning', children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  const s = TONES[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'note'} className={`flex items-start gap-2.5 rounded-sm border px-4 py-3 text-sm leading-relaxed text-fg ${s.box}`}>
      <ToneIcon tone={tone} className={`mt-0.5 shrink-0 ${s.icon}`} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

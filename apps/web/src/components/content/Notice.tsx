export function Notice({ tone = 'warning', children }: { tone?: 'warning' | 'info' | 'danger'; children: React.ReactNode }) {
  const styles = {
    warning: 'border-warning/45 bg-warning/8 text-fg',
    info: 'border-border bg-surface text-fg',
    danger: 'border-danger/45 bg-danger/8 text-danger',
  }[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'note'} className={`rounded-sm border px-4 py-3 text-sm leading-relaxed ${styles}`}>
      {children}
    </div>
  );
}

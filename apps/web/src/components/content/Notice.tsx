export function Notice({ tone = 'warning', children }: { tone?: 'warning' | 'info' | 'danger'; children: React.ReactNode }) {
  const styles = {
    warning: 'border-warning/40 bg-warning/10 text-warning',
    info: 'border-primary/30 bg-primary/5 text-fg',
    danger: 'border-danger/40 bg-danger/10 text-danger',
  }[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'note'} className={`rounded-xl border px-3.5 py-2.5 text-sm ${styles}`}>
      {children}
    </div>
  );
}

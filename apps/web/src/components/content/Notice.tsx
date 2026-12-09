export function Notice({ tone = 'warning', children }: { tone?: 'warning' | 'info' | 'danger'; children: React.ReactNode }) {
  const styles = {
    warning: 'border-warning bg-warning/8 text-fg',
    info: 'border-primary bg-primary/5 text-fg',
    danger: 'border-danger bg-danger/8 text-danger',
  }[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'note'} className={`border-l-[3px] px-3.5 py-2.5 text-sm ${styles}`}>
      {children}
    </div>
  );
}

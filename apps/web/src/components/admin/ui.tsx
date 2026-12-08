// Small form primitives for the admin area (server-component friendly).
export const inputCls = 'w-full rounded-sm border border-border bg-surface px-2 py-1.5 text-sm text-fg';

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-xs font-medium text-fg-muted">{label}</span>
      {children}
      {hint && <span className="mt-0.5 block text-xs text-fg-muted">{hint}</span>}
    </label>
  );
}

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-border bg-surface p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-fg-muted">{title}</h2>
      {children}
    </section>
  );
}

export function SubmitButton({ children, tone = 'primary' }: { children: React.ReactNode; tone?: 'primary' | 'secondary' | 'danger' }) {
  const cls = {
    primary: 'bg-primary text-on-primary',
    secondary: 'border border-border text-fg hover:bg-surface-muted',
    danger: 'border border-danger/40 text-danger hover:bg-danger/10',
  }[tone];
  return <button className={`rounded-sm px-3 py-1.5 text-sm font-medium ${cls}`}>{children}</button>;
}

export function Flash({ saved, error, savedText, errorText }: { saved?: string; error?: string; savedText: string; errorText: (m: string) => string }) {
  if (error) return <p role="alert" className="rounded-sm border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{errorText(error)}</p>;
  if (saved) return <p role="status" className="rounded-sm border border-success/40 bg-success/10 px-3 py-2 text-sm text-success">{savedText}</p>;
  return null;
}

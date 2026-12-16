/** Shown instantly when a material is tapped, while the detail page loads. */
export default function Loading() {
  return (
    <div className="space-y-6 motion-safe:animate-pulse" aria-busy="true" aria-live="polite">
      <div className="h-4 w-32 rounded bg-surface-muted" />
      <div className="flex items-start gap-4">
        <div className="size-20 shrink-0 rounded-sm bg-surface-muted" />
        <div className="flex-1 space-y-3">
          <div className="h-8 w-2/3 rounded bg-surface-muted" />
          <div className="h-4 w-1/3 rounded bg-surface-muted" />
          <div className="h-4 w-full max-w-2xl rounded bg-surface-muted" />
        </div>
      </div>
      <div className="h-20 rounded-md bg-surface-muted" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-24 rounded-md bg-surface-muted" />)}
      </div>
    </div>
  );
}

/** Shown while search results load. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 motion-safe:animate-pulse" aria-busy="true" aria-live="polite">
      <div className="h-9 w-40 rounded-sm bg-surface-muted" />
      <div className="h-12 rounded-sm bg-surface-muted" />
      <div className="divide-y divide-border border-y border-border">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="space-y-2 py-4">
            <div className="h-5 w-1/3 rounded-sm bg-surface-muted" />
            <div className="h-4 w-3/4 rounded-sm bg-surface-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

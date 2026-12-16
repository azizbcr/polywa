/** Shown while the comparison loads its materials and values. Same footprint as the page, so nothing jumps. */
export default function Loading() {
  return (
    <div className="space-y-6 motion-safe:animate-pulse" aria-busy="true" aria-live="polite">
      <div className="h-9 w-64 rounded-sm bg-surface-muted" />
      <div className="h-4 w-full max-w-xl rounded-sm bg-surface-muted" />
      <div className="h-12 rounded-sm bg-surface-muted" />
      <div className="space-y-px overflow-hidden rounded-md border border-border">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-11 bg-surface-muted" />)}
      </div>
    </div>
  );
}

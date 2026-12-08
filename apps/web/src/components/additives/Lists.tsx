/** Marked bullet list used by additive and recycling pages. */
export function MarkList({ items, mark, tone }: { items: string[]; mark: string; tone: string }) {
  return (
    <ul className="space-y-1.5">
      {items.map((s) => <li key={s} className="flex gap-2"><span aria-hidden className={`${tone} w-3 shrink-0 font-semibold`}>{mark}</span><span>{s}</span></li>)}
    </ul>
  );
}

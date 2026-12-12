import type { ReactNode } from 'react';

/** Dark-friendly data table with a sticky first column and horizontal scroll on phones. */
export function QualityTableView({ caption, head, rows, cell }: { caption: string; head: string[]; rows: string[][]; cell?: (text: string, r: number, c: number) => ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface">
      <figcaption className="border-b border-border px-4 py-3 text-sm font-semibold text-fg">{caption}</figcaption>
      <div className="overflow-x-auto">
        <table className={`w-full border-collapse text-left text-sm ${head.length > 2 ? 'min-w-[34rem]' : ''}`}>
          <thead>
            <tr className="bg-surface-muted/60">
              {head.map((h, i) => (
                <th key={h + i} scope="col" className={`whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-fg-muted ${i === 0 ? 'sticky left-0 bg-surface-muted' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="q-row border-t border-border align-top transition-colors hover:bg-primary/5" style={{ animationDelay: `${ri * 60}ms` }}>
                {r.map((c, ci) => (
                  <td key={ci} className={`px-4 py-2.5 leading-relaxed text-fg ${ci === 0 ? 'sticky left-0 bg-surface font-semibold' : ''}`}>
                    {cell ? cell(c, ri, ci) : c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style>{`.q-row{animation:q-row .5s ease-out both}@keyframes q-row{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </figure>
  );
}

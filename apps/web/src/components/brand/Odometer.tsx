/**
 * A number that rolls into place like a mechanical counter on a test machine. Each digit is a 0-9
 * column moved by CSS (`.odo-col`) once a parent <Reveal> marks itself `data-in`. Screen readers get
 * the plain number; the columns are hidden from them. Width never changes (tabular figures).
 */
export function Odometer({ value, className = '', stagger = 90 }: { value: number; className?: string; stagger?: number }) {
  const digits = String(value).split('');
  return (
    <span className={`font-mono ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="odo">
        {digits.map((d, i) => (
          <span key={i} className="odo-col" style={{ ['--d' as string]: d, ['--delay' as string]: `${i * stagger}ms` }}>
            {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
          </span>
        ))}
      </span>
    </span>
  );
}

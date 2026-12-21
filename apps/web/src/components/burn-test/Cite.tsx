/** Source markers like [1][3]: small superscripts that jump to the numbered list at the bottom of the page. */
export function Cite({ n, className = '' }: { n: number[]; className?: string }) {
  return (
    <sup className={`ml-0.5 whitespace-nowrap font-mono text-[0.7em] font-semibold ${className}`}>
      {n.map((k) => (
        <a key={k} href={`#kaynak-${k}`} className="text-primary hover:underline dark:text-teal" aria-label={`Kaynak ${k}`}>
          [{k}]
        </a>
      ))}
    </sup>
  );
}

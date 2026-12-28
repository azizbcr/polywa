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

/** Text with inline markers like "Drips [2][3]": the markers become the same superscript links. */
export function CitedText({ text }: { text: string }) {
  const parts = text.split(/((?:\[\d\])+)/);
  return (
    <>
      {parts.map((p, i) =>
        /^\[\d\]/.test(p) ? <Cite key={i} n={[...p.matchAll(/\[(\d)\]/g)].map((m) => Number(m[1]))} /> : p,
      )}
    </>
  );
}

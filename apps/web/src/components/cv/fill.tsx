import { FILL } from './content';

/** Renders text, showing every [DOLDURULACAK] as a visible dashed tag so the gaps can't be missed. */
export function Filled({ text }: { text: string }) {
  if (!text.includes(FILL)) return <>{text}</>;
  const parts = text.split(FILL);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className="ab-fill-tag">{FILL}</span>}
        </span>
      ))}
    </>
  );
}

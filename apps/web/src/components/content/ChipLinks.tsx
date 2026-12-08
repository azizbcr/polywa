import { Link } from '@/i18n/navigation';

export function ChipLinks({ label, items }: { label: string; items: { href: string; text: string; title?: string }[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="mb-2 font-display text-base font-semibold text-fg">{label}</h2>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} title={i.title} className="inline-block rounded-sm border border-border bg-surface px-2.5 py-1 text-sm text-fg hover:border-primary hover:text-primary">
              {i.text}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

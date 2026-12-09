'use client';
import { Link, usePathname } from '@/i18n/navigation';

const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

/** Bottom-bar tab (mobile): icon over label, active tab gets a tinted pill behind the icon. */
export function BottomTab({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  const active = isActive(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`group flex min-w-0 flex-1 flex-col items-center gap-0.5 pb-1 pt-2 text-[11px] font-medium leading-tight transition-colors ${active ? 'text-primary' : 'text-fg-muted hover:text-fg'}`}
    >
      <span className={`flex h-7 w-12 items-center justify-center rounded-md transition-colors ${active ? 'bg-primary/12' : 'group-hover:bg-surface-muted'}`}>{children}</span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </Link>
  );
}

/** Top tab (desktop): text only, the current section carries a short bar along the bottom edge. */
export function TopTab({ href, label }: { href: string; label: string }) {
  const active = isActive(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`relative flex h-full items-center whitespace-nowrap px-3 text-[15px] font-medium transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-sm ${active ? 'text-white after:bg-[var(--pw-brand-teal)]' : 'text-white/70 hover:text-white after:bg-transparent'}`}
    >
      {label}
    </Link>
  );
}

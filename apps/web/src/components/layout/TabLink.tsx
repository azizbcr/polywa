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
      <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? 'bg-primary/12' : 'group-hover:bg-surface-muted'}`}>{children}</span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </Link>
  );
}

/** Top tab (desktop). */
export function TopTab({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  const active = isActive(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active ? 'bg-white text-navy' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
    >
      {children}
      {label}
    </Link>
  );
}

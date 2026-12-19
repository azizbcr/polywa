'use client';
import { Link, usePathname } from '@/i18n/navigation';
import { STRIP } from './nav';

const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

/** Strip tabs can nest (/processes and /processes/troubleshooting): only the longest matching one is active. */
const isActiveStrip = (pathname: string, href: string) =>
  isActive(pathname, href) && !STRIP.some((s) => s.href.length > href.length && isActive(pathname, s.href));

/** Bottom-bar tab (mobile): icon over label, active tab gets a tinted pill behind the icon. */
export function BottomTab({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  const active = isActive(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`group flex min-w-0 flex-1 flex-col items-center gap-0.5 pb-1 pt-2 text-xs font-medium leading-tight transition-colors ${active ? 'text-primary' : 'text-fg-muted hover:text-fg'}`}
    >
      <span className={`glide-bg flex h-7 w-12 items-center justify-center rounded-md transition-colors ${active ? 'bg-primary/12' : 'group-hover:bg-surface-muted'}`}>{children}</span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </Link>
  );
}

/** Top tab (desktop, on the orange strip): the current section is a solid ink block. */
export function TopTab({ href, label }: { href: string; label: string }) {
  const active = isActiveStrip(usePathname(), href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`glide-bg flex h-full items-center whitespace-nowrap px-4 font-display text-ui font-semibold text-white transition-colors ${active ? 'bg-ink' : 'hover:bg-black/15'}`}
    >
      {label}
    </Link>
  );
}

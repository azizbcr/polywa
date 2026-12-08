'use client';
import { Link, usePathname } from '@/i18n/navigation';

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex shrink-0 items-center gap-2 rounded-sm px-3 py-2 text-sm transition-colors ${active ? 'bg-white/12 font-medium text-white' : 'text-white/80 hover:bg-white/8 hover:text-white'}`}
    >
      {children}
    </Link>
  );
}

import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { NavLink } from './NavLink';
import { AccountMenu } from './AccountMenu';

export async function AppShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('nav');
  const th = await getTranslations('home');
  const live = [
    { href: '/', label: t('home'), icon: '⌂' },
    { href: '/polymers', label: t('polymers'), icon: '⬡' },
    { href: '/calculators', label: t('calculate'), icon: '∑' },
  ];
  // Not built yet: shown as plain text with their phase so nothing looks clickable that isn't.
  const planned = [
    { label: t('learn'), phase: 1 },
    { label: t('dictionary'), phase: 1 },
    { label: t('workspace'), phase: 1 },
    { label: t('assistant'), phase: 2 },
  ];
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">
        {t('skipToContent')}
      </a>
      <aside className="border-b border-border bg-navy text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-3 lg:block lg:px-5 lg:py-5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            POLYWA
          </Link>
          <p className="hidden text-xs text-white/70 lg:mt-1 lg:block">{th('tagline')}</p>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-col lg:px-3 lg:pb-0">
          {live.map((l) => (
            <NavLink key={l.href} href={l.href}>
              <span aria-hidden className="w-4 text-center">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
          <div className="hidden lg:mt-6 lg:block">
            {planned.map((p) => (
              <div key={p.label} className="flex items-center justify-between rounded-sm px-3 py-1.5 text-sm text-white/55">
                <span>{p.label}</span>
                <span className="text-[10px] uppercase tracking-wide">{t('plannedPhase', { phase: p.phase })}</span>
              </div>
            ))}
          </div>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-end gap-2 border-b border-border bg-surface px-4 py-2 lg:px-8">
          <LocaleSwitcher />
          <ThemeToggle />
          <AccountMenu />
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

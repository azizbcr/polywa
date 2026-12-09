import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';
import { BottomTab, TopTab } from './TabLink';
import { IconMore, IconSearch } from './Icons';
import { SearchHotkey } from '@/components/search/SearchHotkey';
import { MORE, TABS } from './nav';
import { MoreMenu } from './MoreMenu';

/**
 * App frame. Phones: compact top bar + fixed bottom tab bar (app style).
 * Desktop: navy top bar with the same tabs, plus a "More" menu for the other tools.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('nav');
  const tt = await getTranslations('tabs');
  const th = await getTranslations('home2');

  const moreMenu = (
    <MoreMenu
      summary={
      <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white [&::-webkit-details-marker]:hidden">
        <IconMore className="size-5" />
        <span className="hidden lg:inline">{tt('more')}</span>
      </summary>
      }
    >
      <div className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-surface p-1.5 text-fg shadow-xl shadow-navy/10">
        <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-fg-muted">{tt('moreTitle')}</p>
        {MORE.map(({ key, href, Icon }) => (
          <Link key={key} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-surface-muted">
            <Icon className="size-5 text-primary" />
            {th(`tools.${key}`)}
          </Link>
        ))}
        <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-border px-3 pb-2 pt-3 lg:hidden">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </MoreMenu>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SearchHotkey />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">
        {t('skipToContent')}
      </a>
      <header className="print:hidden sticky top-0 z-30 bg-navy text-white shadow-sm shadow-navy/20">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 lg:h-16 lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
            <Logo />
            Polywa
          </Link>
          <nav aria-label={tt('mainNav')} className="ml-4 hidden items-center gap-1 md:flex">
            {TABS.map(({ key, href, Icon }) => (
              <TopTab key={key} href={href} label={tt(key)}>
                <Icon className="size-[18px]" />
              </TopTab>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 lg:flex [&_select]:border-white/20 [&_select]:bg-white/10 [&_select]:text-white [&_option]:text-fg">
              <LocaleSwitcher />
              <ThemeToggle />
            </div>
            <Link href="/search" aria-label={t('search')} title={`${t('search')} (Ctrl+K)`} className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white">
              <IconSearch className="size-5" />
            </Link>
            <AccountMenu />
            {moreMenu}
          </div>
        </div>
      </header>

      <main id="main" className="print:max-w-none print:p-0 mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 md:pb-12 lg:px-8 lg:pt-8">
        {children}
      </main>

      <nav
        aria-label={tt('tabNav')}
        className="print:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="mx-auto flex max-w-lg">
          {TABS.map(({ key, href, Icon }) => (
            <BottomTab key={key} href={href} label={tt(key)}>
              <Icon className="size-[22px]" />
            </BottomTab>
          ))}
        </div>
      </nav>
    </div>
  );
}

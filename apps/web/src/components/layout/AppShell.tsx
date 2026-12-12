import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher, LocaleToggle } from './LocaleSwitcher';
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
 * Desktop: ink top bar with text tabs, plus a "More" menu for the other tools. A footer states how data is handled.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('nav');
  const tt = await getTranslations('tabs');
  const th = await getTranslations('home2');
  const tf = await getTranslations('footer');

  const moreMenu = (
    <MoreMenu
      summary={
        <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white [&::-webkit-details-marker]:hidden">
          <IconMore className="size-5" />
          <span className="hidden lg:inline">{tt('more')}</span>
        </summary>
      }
    >
      <div className="absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-lg border border-border bg-surface py-1.5 text-fg shadow-lg shadow-black/10">
        <p className="px-4 pb-1 pt-2 text-xs font-semibold text-fg-muted">{tt('moreTitle')}</p>
        {MORE.map(({ key, href, Icon }) => (
          <Link key={key} href={href} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-surface-muted">
            <Icon className="size-[18px] text-fg-muted" />
            {th(`tools.${key}`)}
          </Link>
        ))}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 border-t border-border px-4 pb-1.5 pt-3">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </MoreMenu>
  );

  const footerCols = [
    { title: tf('reference'), links: [TABS[1], TABS[2], ...MORE.filter((m) => ['quality', 'markets', 'tradeNames', 'processes', 'additives', 'recycling', 'glossary'].includes(m.key))] },
    { title: tf('tools'), links: [TABS[3], TABS[4], ...MORE.filter((m) => ['calculators', 'formulations'].includes(m.key))] },
  ];
  const label = (key: string) => (TABS.some((x) => x.key === key) ? tt(key as 'home') : th(`tools.${key}` as 'tools.calculators'));

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <SearchHotkey />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">
        {t('skipToContent')}
      </a>
      <header className="print:hidden sticky top-0 z-30 border-b border-white/10 bg-navy/90 text-white backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 lg:h-16 lg:px-8">
          <Link href="/" className="mr-4 flex items-center gap-2.5" aria-label="Polywa">
            <Logo />
            <span className="font-display text-[21px] font-bold tracking-[-0.02em]">polywa<span className="text-teal">.</span></span>
          </Link>
          <nav aria-label={tt('mainNav')} className="hidden h-full items-stretch md:flex">
            {TABS.filter((x) => x.key !== 'home').map(({ key, href }) => (
              <TopTab key={key} href={href} label={tt(key)} />
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Link href="/search" aria-label={t('search')} title={`${t('search')} (Ctrl+K)`} className="rounded-sm p-2 text-white/75 hover:bg-white/10 hover:text-white">
              <IconSearch className="size-5" />
            </Link>
            <span className="hidden lg:block">
              <LocaleToggle />
            </span>
            <span className="mx-1 hidden sm:block">
              <AccountMenu />
            </span>
            {moreMenu}
          </div>
        </div>
      </header>

      <main id="main" className="print:max-w-none print:p-0 mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 md:pb-14 lg:px-8 lg:pt-10">
        {children}
      </main>

      <footer className="print:hidden border-t border-border bg-surface pb-24 md:pb-0">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div className="max-w-sm">
            <p className="flex items-center gap-2 font-display text-lg font-bold text-fg">
              <span className="text-navy dark:text-white">
                <Logo />
              </span>
              <span className="tracking-[-0.02em]">
                polywa<span className="text-accent">.</span>
              </span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">{tf('principles')}</p>
            <Link href="/editorial" className="mt-2 inline-block text-sm text-primary hover:underline">{tf('editorial')} →</Link>
          </div>
          {footerCols.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-sm font-semibold text-fg">{col.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.key}>
                    <Link href={l.href} className="text-fg-muted hover:text-primary">
                      {label(l.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-border">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-fg-muted lg:px-8">{tf('note')}</p>
        </div>
      </footer>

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

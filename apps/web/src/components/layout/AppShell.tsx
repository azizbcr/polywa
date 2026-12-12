import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher, LocaleToggle } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';
import { BottomTab, TopTab } from './TabLink';
import { IconBook, IconMore, IconQuality, IconRecommend, IconSearch } from './Icons';
import { SearchHotkey } from '@/components/search/SearchHotkey';
import { MORE, TABS } from './nav';
import { MoreMenu } from './MoreMenu';

/**
 * App frame. Phones: compact top bar + fixed bottom tab bar (app style).
 * Desktop: white corporate bar + orange sticky menu strip, plus a "More" menu. Dark footer with an orange CTA band.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('nav');
  const tt = await getTranslations('tabs');
  const th = await getTranslations('home2');
  const tf = await getTranslations('footer');
  const ts = await getTranslations('shell');

  const moreMenu = (tone: 'light' | 'dark') => (
    <MoreMenu
      summary={
        <summary className={`flex cursor-pointer list-none items-center gap-1.5 min-h-11 min-w-11 justify-center rounded-sm px-2.5 text-[15px] font-semibold transition-colors duration-200 ease-in-out [&::-webkit-details-marker]:hidden ${tone === 'light' ? 'text-white hover:bg-black/15 hover:text-white' : 'text-fg-muted hover:bg-surface-muted hover:text-fg'}`}>
          <IconMore className="size-5" />
          <span className="sr-only lg:not-sr-only">{tt('more')}</span>
        </summary>
      }
    >
      <div className="menu-pop absolute right-0 z-40 mt-2 w-64 overflow-hidden rounded-lg border border-border bg-surface py-1.5 text-fg shadow-lg shadow-black/10">
        <p className="px-4 pb-1 pt-2 text-xs font-semibold text-fg-muted">{tt('moreTitle')}</p>
        {MORE.map(({ key, href, Icon }) => (
          <Link key={key} href={href} className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 ease-in-out hover:bg-surface-muted focus-visible:bg-surface-muted">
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
      {/* White corporate bar: logo, two plain promises, the main call to action. Scrolls away. */}
      <header className="print:hidden border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 lg:h-[88px] lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 text-ink dark:text-white" aria-label="Polywa">
            <span className="flex size-9 items-center justify-center rounded-sm bg-ink text-white lg:size-11">
              <Logo />
            </span>
            <span className="font-display text-[26px] font-bold leading-none tracking-[-0.01em] lg:text-[30px]">polywa<span className="text-orange">.</span></span>
          </Link>
          <div className="ml-auto hidden items-center gap-8 lg:flex">
            {[
              { Icon: IconQuality, title: ts('info1'), sub: ts('info1Sub') },
              { Icon: IconBook, title: ts('info2'), sub: ts('info2Sub') },
            ].map(({ Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-3">
                <Icon className="size-8 text-orange" />
                <span className="leading-tight">
                  <span className="block text-[15px] font-semibold text-fg">{title}</span>
                  <span className="block text-sm text-fg-muted">{sub}</span>
                </span>
              </div>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-6">
            <Link href="/search" aria-label={t('search')} title={`${t('search')} (Ctrl+K)`} className="flex size-11 items-center justify-center rounded-sm text-fg-muted transition-colors duration-200 ease-in-out hover:bg-surface-muted hover:text-fg md:hidden">
              <IconSearch className="size-5" />
            </Link>
            <Link href="/recommend" className="hidden items-center rounded-sm bg-ink px-5 py-3 font-display text-[17px] font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-primary sm:inline-flex dark:bg-primary dark:text-on-primary">
              {ts('cta')}
            </Link>
            <span className="md:hidden">{moreMenu('dark')}</span>
          </div>
        </div>
      </header>
      {/* Orange menu strip: the section tabs. Sticks to the top while scrolling (desktop and tablet). */}
      <nav aria-label={tt('mainNav')} className="print:hidden sticky top-0 z-30 hidden bg-primary text-white shadow-[0_2px_0_rgba(0,0,0,0.08)] md:block">
        <div className="mx-auto flex h-14 max-w-6xl items-stretch px-4 lg:px-8">
          <div className="-ml-3 flex h-full items-stretch">
            {TABS.map(({ key, href }) => (
              <TopTab key={key} href={href} label={tt(key)} />
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Link href="/search" aria-label={t('search')} title={`${t('search')} (Ctrl+K)`} className="flex size-11 items-center justify-center rounded-sm text-white transition-colors duration-200 ease-in-out hover:bg-black/15">
              <IconSearch className="size-5" />
            </Link>
            <span className="hidden lg:block">
              <LocaleToggle />
            </span>
            <span className="mx-1 hidden sm:block">
              <AccountMenu />
            </span>
            {moreMenu('light')}
          </div>
        </div>
      </nav>

      <main id="main" className="print:max-w-none print:p-0 mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-5 md:pb-14 lg:px-8 lg:pt-10">
        {children}
      </main>

      <footer className="print:hidden bg-ink pb-24 text-white md:pb-0">
        {/* Orange call-to-action band on the footer's top edge. */}
        <div className="bg-primary">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center lg:px-8">
            <IconRecommend className="hidden size-11 shrink-0 sm:block" />
            <div className="flex-1">
              <p className="font-display text-2xl font-bold leading-tight lg:text-[28px]">{ts('footerCta')}</p>
              <p className="mt-1 text-[15px] text-white">{ts('footerCtaSub')}</p>
            </div>
            <Link href="/recommend" className="inline-flex self-start rounded-sm bg-ink px-6 py-3 font-display text-[17px] font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-black sm:self-auto">{ts('cta')}</Link>
          </div>
        </div>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8 lg:py-16">
          <div className="max-w-sm">
            <p className="flex items-center gap-2.5 font-display text-[26px] font-bold leading-none">
              <span className="flex size-9 items-center justify-center rounded-sm bg-white/10"><Logo /></span>
              <span>polywa<span className="text-orange">.</span></span>
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-white/70">{tf('principles')}</p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/editorial" className="inline-block py-1.5 font-semibold text-[#F7782A] hover:underline">{tf('editorial')}</Link>
              <Link href="/editorial#faq" className="inline-block py-1.5 font-semibold text-[#F7782A] hover:underline">{tf('faq')}</Link>
            </p>
          </div>
          {footerCols.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-display text-xl font-bold">{col.title}</p>
              <span aria-hidden className="mt-2 block h-[3px] w-10 bg-orange" />
              <ul className="mt-5 space-y-1 text-[15px]">
                {col.links.map((l) => (
                  <li key={l.key}>
                    <Link href={l.href} className="inline-block py-1.5 text-white/75 transition-colors duration-150 ease-in-out hover:text-white">
                      {label(l.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-white/10 bg-black/25">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-sm text-white/60 sm:flex-row sm:justify-between lg:px-8">
            <p>© {new Date().getFullYear()} {ts('rights')}</p>
            <p>{tf('note')}</p>
          </div>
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

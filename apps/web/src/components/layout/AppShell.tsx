import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LocaleSwitcher, LocaleToggle } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { AccountMenu } from './AccountMenu';
import { Logo } from './Logo';
import { BottomTab, TopTab } from './TabLink';
import { IconMore, IconRecommend, IconSearch } from './Icons';
import { SectionIndex } from './SectionIndex';
import { SearchHotkey } from '@/components/search/SearchHotkey';
import { SECTION_GROUPS, STRIP, TABS } from './nav';
import { MoreMenu } from './MoreMenu';

/**
 * App frame. Phones: compact top bar + fixed bottom tab bar (app style).
 * Desktop: white corporate bar + orange sticky menu strip, plus a "More" menu. Dark footer with an orange CTA band.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('nav');
  const tt = await getTranslations('tabs');
  const tf = await getTranslations('footer');
  const ts = await getTranslations('shell');
  const tsec = await getTranslations('sections');
  const locale = await getLocale();

  // Desktop: "All sections" opens a full-width panel under the orange strip with every section, described.
  const allMenu = (
    <MoreMenu
      className="static"
      summary={
        <summary className="flex h-full cursor-pointer list-none items-center gap-2 whitespace-nowrap px-4 font-display text-[17px] font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-black/15 group-open:bg-ink [&::-webkit-details-marker]:hidden">
          {tsec('all')}
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 transition-transform duration-200 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </summary>
      }
    >
      <div className="menu-pop absolute inset-x-0 top-full z-40 border-b border-border bg-surface text-fg shadow-[0_24px_48px_-24px_rgb(0_0_0/0.35)]">
        <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
          <SectionIndex variant="menu" />
          <div className="mt-6 flex items-center justify-end border-t border-border pt-4">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </MoreMenu>
  );

  // Phones: the menu button opens a full-height sheet with every section, described, plus language and theme.
  const phoneMenu = (
    <MoreMenu
      className="static"
      summary={
        <summary className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-sm text-fg transition-colors duration-200 ease-in-out hover:bg-surface-muted [&::-webkit-details-marker]:hidden">
          <IconMore className="size-5" />
          <span className="sr-only">{tsec('menu')}</span>
        </summary>
      }
    >
      <div className="menu-pop fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain border-t border-border bg-surface px-4 pb-28 pt-5 text-fg">
        <SectionIndex variant="menu" />
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </MoreMenu>
  );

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
          <form action={`/${locale}/search`} method="get" role="search" className="ml-auto hidden w-full max-w-sm items-center gap-2 rounded-sm border border-border bg-bg px-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary lg:flex">
            <IconSearch className="size-[18px] shrink-0 text-fg-muted" />
            <label htmlFor="hdr-q" className="sr-only">{tsec('search')}</label>
            <input id="hdr-q" name="q" type="search" autoComplete="off" placeholder={tsec('searchPlaceholder')} className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-fg placeholder:text-fg-muted focus:outline-none" />
            <kbd className="hidden rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px] text-fg-muted xl:block">Ctrl K</kbd>
          </form>
          <div className="ml-auto flex items-center gap-2 lg:ml-6">
            <Link href="/search" aria-label={t('search')} title={`${t('search')} (Ctrl+K)`} className="flex size-11 items-center justify-center rounded-sm text-fg-muted transition-colors duration-200 ease-in-out hover:bg-surface-muted hover:text-fg md:hidden">
              <IconSearch className="size-5" />
            </Link>
            <Link href="/recommend" className="hidden items-center rounded-sm bg-ink px-5 py-3 font-display text-[17px] font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-primary sm:inline-flex dark:bg-primary dark:text-on-primary">
              {ts('cta')}
            </Link>
            <span className="md:hidden">{phoneMenu}</span>
          </div>
        </div>
      </header>
      {/* Orange menu strip: the section tabs. Sticks to the top while scrolling (desktop and tablet). */}
      <nav aria-label={tt('mainNav')} className="print:hidden sticky top-0 z-30 hidden bg-primary text-white shadow-[0_2px_0_rgba(0,0,0,0.08)] md:block">
        <div className="mx-auto flex h-14 max-w-6xl items-stretch px-4 lg:px-8">
          <div className="-ml-4 flex h-full items-stretch">
            {STRIP.map(({ key, href, from }) => (
              <span key={key} className={`h-full ${from === 'md' ? 'flex' : from === 'lg' ? 'hidden lg:flex' : 'hidden xl:flex'}`}>
                <TopTab href={href} label={tsec(`items.${key}.title`)} />
              </span>
            ))}
            {allMenu}
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Link href="/search" aria-label={t('search')} title={`${t('search')} (Ctrl+K)`} className="flex size-11 items-center justify-center rounded-sm text-white transition-colors duration-200 ease-in-out hover:bg-black/15 lg:hidden">
              <IconSearch className="size-5" />
            </Link>
            <LocaleToggle />
            <span className="ml-1 hidden sm:block">
              <AccountMenu />
            </span>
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
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8 lg:py-16">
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
          {SECTION_GROUPS.map((g) => (
            <nav key={g.key} aria-label={tsec(`groups.${g.key}`)}>
              <p className="font-display text-xl font-bold">{tsec(`groups.${g.key}`)}</p>
              <span aria-hidden className="mt-2 block h-[3px] w-10 bg-orange" />
              <ul className="mt-5 space-y-1 text-[15px]">
                {g.items.map((l) => (
                  <li key={l.key}>
                    <Link href={l.href} className="inline-block py-1.5 text-white/75 transition-colors duration-150 ease-in-out hover:text-white">
                      {tsec(`items.${l.key}.title`)}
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

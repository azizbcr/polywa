'use client';
import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

const NAMES: Record<string, string> = { en: 'English', tr: 'Türkçe' };

export function LocaleSwitcher() {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  return (
    <label className="flex items-center gap-2 text-sm text-fg-muted">
      <span className="sr-only">{t('language')}</span>
      <select
        value={locale}
        onChange={(e) =>
          // @ts-expect-error -- pathname and params always match the current route
          router.replace({ pathname, params, query: Object.fromEntries(new URLSearchParams(window.location.search)) }, { locale: e.target.value })
        }
        className="rounded-sm border border-border bg-surface px-2 py-1 text-fg"
      >
        {routing.locales.map((l) => (
          <option key={l} value={l}>
            {NAMES[l] ?? l}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Compact header switch: shows the other language's code, e.g. "EN" on Turkish pages. */
export function LocaleToggle() {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const other = routing.locales.find((l) => l !== locale) ?? locale;
  return (
    <button
      type="button"
      lang={other}
      title={`${t('language')}: ${NAMES[other] ?? other}`}
      onClick={() =>
        // @ts-expect-error -- pathname and params always match the current route
        router.replace({ pathname, params, query: Object.fromEntries(new URLSearchParams(window.location.search)) }, { locale: other })
      }
      className="rounded-sm px-2 py-1.5 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white"
    >
      {other.toUpperCase()}
    </button>
  );
}

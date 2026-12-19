import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

/**
 * Namespaces every page's client components may read (header, account menu, search, unit toggle).
 * The root layout sends only these to the browser.
 */
export const SHELL_NAMESPACES = ['common', 'errors', 'search', 'auth', 'admin', 'units'] as const;

/** Picks the given namespaces (plus the shell ones) out of the full catalogue. */
export async function pickMessages(namespaces: readonly string[]) {
  const all = (await getMessages()) as Record<string, unknown>;
  const keys = [...new Set([...SHELL_NAMESPACES, ...namespaces])];
  return Object.fromEntries(keys.filter((n) => n in all).map((n) => [n, all[n]]));
}

/**
 * Wraps a page's interactive part with the extra translation namespaces it needs, so the big
 * catalogues (calculators, formulations, recommender…) only travel with the pages that use them.
 * A nested provider replaces its parent's messages, so the shell namespaces are included again.
 */
export async function ScopedMessages({ ns, children }: { ns: readonly string[]; children: React.ReactNode }) {
  return <NextIntlClientProvider messages={await pickMessages(ns)}>{children}</NextIntlClientProvider>;
}

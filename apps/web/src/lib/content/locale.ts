import type { Bi, Locale } from '@polywa/content';

export const asLocale = (l: string): Locale => (l === 'tr' ? 'tr' : 'en');
export const other = (l: Locale): Locale => (l === 'tr' ? 'en' : 'tr');
export const pick = <T,>(v: Bi<T>, l: string): T => v[asLocale(l)];

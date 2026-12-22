import { describe, expect, it } from 'vitest';
import { alternatesFor, clip, pageMeta } from './seo';
import sitemap, { sitemapPaths } from '../app/sitemap';
import robots from '../app/robots';

describe('seo', () => {
  it('points canonical and hreflang at the same page, not the home page', () => {
    const a = alternatesFor('tr', '/polymers/pp');
    expect(a.canonical).toBe('/tr/polymers/pp');
    expect(a.languages).toEqual({ en: '/en/polymers/pp', tr: '/tr/polymers/pp', 'x-default': '/tr/polymers/pp' });
  });

  it('clips long descriptions at a word boundary', () => {
    const long = 'word '.repeat(60);
    const c = clip(long, 160);
    expect(c.length).toBeLessThanOrEqual(160);
    expect(c.endsWith('…')).toBe(true);
    expect(clip('short text', 160)).toBe('short text');
  });

  it('marks private pages noindex', () => {
    expect(pageMeta('en', '/formulations/edit', { noindex: true }).robots).toEqual({ index: false, follow: false });
    expect(pageMeta('en', '/compare', {}).robots).toBeUndefined();
  });

  it('sitemap lists every public page in both languages, no duplicates, no private pages', () => {
    const paths = sitemapPaths();
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain('/polymers/abs');
    expect(paths).toContain('/quality');
    expect(paths).toContain('/privacy');
    expect(paths).toContain('/quality/8d');
    expect(paths.some((p) => /admin|auth|\/edit(\/|$)/.test(p))).toBe(false);
    const all = sitemap();
    // aziz's personal site sits outside the locale tree: the desktop and its classic view in TR and EN.
    const personal = all.filter((e) => /\/azizbicer(\/|$)/.test(e.url));
    expect(personal.map((e) => new URL(e.url).pathname).sort()).toEqual(['/azizbicer', '/azizbicer/classic', '/azizbicer/klasik']);
    const entries = all.filter((e) => !personal.includes(e));
    expect(entries.length).toBe(paths.length * 2);
    expect(entries.every((e) => /^https?:\/\/[^/]+\/(en|tr)(\/|$)/.test(e.url))).toBe(true);
  });

  it('robots blocks admin and auth and links the sitemap', () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0]! : r.rules;
    expect(rule.disallow).toEqual(expect.arrayContaining(['/tr/admin', '/en/auth']));
    expect(String(r.sitemap)).toMatch(/\/sitemap\.xml$/);
  });
});

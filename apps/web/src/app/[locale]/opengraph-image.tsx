import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';

// Share card for every page that has no card of its own: ink background, orange rule, the site promise.
export const alt = 'Polywa';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Rendered at build time, one card per language (also keeps the font files out of the runtime bundle).
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Barlow Condensed Bold (SIL OFL, assets/fonts); latin-ext carries the Turkish letters.
const font = (subset: string) => readFile(join(process.cwd(), 'assets/fonts', `barlow-condensed-${subset}-700-normal.woff`));

export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home2' });
  const tm = await getTranslations({ locale, namespace: 'meta' });
  const [latin, latinExt] = await Promise.all([font('latin'), font('latin-ext')]);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#16191D', color: '#fff', padding: '72px 80px', fontFamily: 'BarlowCondensed, BarlowCondensedExt' }}>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 64 }}>
          polywa<span style={{ color: '#F7782A' }}>.</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, lineHeight: 1.02, maxWidth: 980 }}>{t('heroTitle')}</div>
          <div style={{ marginTop: 28, width: 120, height: 8, background: '#F26B1D' }} />
          <div style={{ marginTop: 28, fontSize: 34, color: '#C9D0D8' }}>{tm('description')}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'BarlowCondensed', data: latin, weight: 700 }, { name: 'BarlowCondensedExt', data: latinExt, weight: 700 }] },
  );
}

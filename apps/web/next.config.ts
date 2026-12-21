import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  transpilePackages: ['@polywa/calc', '@polywa/content', '@polywa/i18n'],
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // aziz's personal CV page: static file in public/, served without a locale prefix.
  async redirects() {
    return [
      { source: '/:locale(tr|en)/burn-test', destination: '/:locale/plastic-id', permanent: true },
      { source: '/burn-test', destination: '/plastic-id', permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: '/azizbicer', destination: '/azizbicer.html' }];
  },
};

export default withNextIntl(config);

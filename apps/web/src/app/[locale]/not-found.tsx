import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { TABS } from '@/components/layout/nav';

export default async function NotFound() {
  const t = await getTranslations('notFound');
  const tt = await getTranslations('tabs');
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <p className="font-display text-6xl font-extrabold text-primary">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-fg">{t('title')}</h1>
      <p className="mt-2 text-fg-muted">{t('body')}</p>
      <ul className="mt-6 grid grid-cols-2 gap-2 text-sm">
        {TABS.map((tab) => (
          <li key={tab.href}>
            <Link href={tab.href} className="block rounded-md border border-border bg-surface px-3 py-2.5 font-semibold text-fg hover:border-primary hover:text-primary">
              {tt(tab.key as 'home')}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

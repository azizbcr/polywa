import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { listPolymers } from '@/lib/content/polymers';
import { Notice } from '@/components/content/Notice';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'polymers' });
  return { title: t('title') };
}

export default async function PolymersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('polymers');
  const tc = await getTranslations('common');
  const res = await listPolymers(locale);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-fg">{t('title')}</h1>
        <p className="mt-1 text-fg-muted">{t('subtitle')}</p>
      </header>
      {res.status === 'not_configured' && <Notice tone="info">{tc('backendNotConfigured')}</Notice>}
      {res.status === 'error' && <Notice tone="danger">{res.message}</Notice>}
      {res.status === 'ok' && (
        <>
          {res.data.some((p) => p.isDemo) && <Notice>{tc('demoBanner')}</Notice>}
          {Object.values(
            res.data.reduce<Record<string, { name: string; order: number; items: typeof res.data }>>((acc, p) => {
              (acc[p.categorySlug] ??= { name: p.categoryName, order: p.categoryOrder, items: [] }).items.push(p);
              return acc;
            }, {}),
          )
            .sort((a, b) => a.order - b.order)
            .map((group) => (
              <section key={group.name}>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-fg-muted">{group.name}</h2>
                <div className="overflow-x-auto rounded-md border border-border bg-surface">
                  <table className="w-full text-sm">
                    <thead className="bg-surface-muted text-left text-fg-muted">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t('abbreviation')}</th>
                        <th className="px-3 py-2 font-medium">{t('name')}</th>
                        <th className="px-3 py-2 font-medium">{t('class')}</th>
                        <th className="px-3 py-2 font-medium">{t('morphology')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((p) => (
                        <tr key={p.slug} className="border-t border-border hover:bg-surface-muted/50">
                          <td className="px-3 py-2 font-medium">
                            <Link href={`/polymers/${p.slug}`} className="text-primary hover:underline">
                              {p.abbreviation}
                            </Link>
                          </td>
                          <td className="px-3 py-2">{p.name}</td>
                          <td className="px-3 py-2 text-fg-muted">{t(`structureClass.${p.structureClass}` as 'structureClass.thermoplastic')}</td>
                          <td className="px-3 py-2 text-fg-muted">{t(`morphologyValues.${p.morphology}` as 'morphologyValues.amorphous')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
        </>
      )}
    </div>
  );
}

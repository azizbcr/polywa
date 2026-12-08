import { getFormatter, getTranslations } from 'next-intl/server';
import { supabaseForRequest } from '@/lib/supabase/server';
import { Notice } from '@/components/content/Notice';
import { Link } from '@/i18n/navigation';

type Row = { slug: string; abbreviation: string; status: string; is_demo: boolean; updated_at: string; polymer_properties: { count: number }[] };

export default async function AdminHome() {
  const t = await getTranslations('admin');
  const format = await getFormatter();
  // Runs as the signed-in editor: RLS returns drafts too because is_editor() is true.
  const db = await supabaseForRequest();
  const { data, error } = await db.from('polymers').select('slug, abbreviation, status, is_demo, updated_at, polymer_properties(count)').order('abbreviation');
  if (error) return <Notice tone="danger">{error.message}</Notice>;
  const rows = (data ?? []) as Row[];
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">{t('polymers')} ({rows.length})</h2>
      <div className="overflow-x-auto rounded-md border border-border bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-left text-fg-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Slug</th>
              <th className="px-3 py-2 font-medium">{t('status')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('values')}</th>
              <th className="px-3 py-2 font-medium">{t('updated')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className="border-t border-border">
                <td className="px-3 py-2 font-medium"><Link href={`/admin/polymers/${r.slug}`} className="text-primary hover:underline">{r.abbreviation}</Link> <span className="text-fg-muted">/{r.slug}</span>{r.is_demo && <span className="ml-2 rounded-sm border border-warning/40 px-1 text-[11px] text-warning">{t('demo')}</span>}</td>
                <td className="px-3 py-2">{t(`statusValues.${r.status}` as 'statusValues.draft')}</td>
                <td className="tnum px-3 py-2 text-right">{r.polymer_properties[0]?.count ?? 0}</td>
                <td className="px-3 py-2 text-fg-muted">{format.dateTime(new Date(r.updated_at), { dateStyle: 'medium' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

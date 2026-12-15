import { supabaseForRequest } from '@/lib/supabase/server';
import { Panel } from '@/components/admin/ui';
import { Notice } from '@/components/content/Notice';

// Who downloaded the CV on /azizbicer. RLS returns rows to admins only.
export default async function CvDownloadsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const tr = locale === 'tr';
  const db = await supabaseForRequest();
  const { data, error } = await db
    .from('cv_downloads')
    .select('id, name, company, lang, created_at')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) {
    return (
      <Notice tone="info">
        {tr
          ? 'CV indirme listesi okunamadı. polywa_step14_cv_downloads.sql dosyası SQL Editor’da çalıştırıldı mı?'
          : 'Could not read the CV download list. Has polywa_step14_cv_downloads.sql been run in the SQL Editor?'}{' '}
        ({error.message})
      </Notice>
    );
  }
  const fmt = new Intl.DateTimeFormat(tr ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul' });
  return (
    <Panel title={`${tr ? 'CV indirenler' : 'CV downloads'} (${data?.length ?? 0})`}>
      {!data?.length ? (
        <p className="text-sm text-fg-muted">{tr ? 'Henüz kimse indirmedi.' : 'No downloads yet.'}</p>
      ) : (
        <ul className="divide-y divide-border text-sm">
          {data.map((d) => (
            <li key={d.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>
                <span className="font-medium">{d.name}</span>
                {d.company && <span className="text-fg-muted"> · {d.company}</span>}
                <span className="ml-2 text-xs text-fg-muted">[{d.lang.toUpperCase()}]</span>
              </span>
              <span className="text-fg-muted">{fmt.format(new Date(d.created_at))}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

import { getTranslations } from 'next-intl/server';
import { supabaseForRequest } from '@/lib/supabase/server';
import { createSource } from '@/lib/admin/actions';
import { Field, Flash, Panel, SubmitButton, inputCls } from '@/components/admin/ui';
import { Notice } from '@/components/content/Notice';

const TYPES = ['manufacturer_tds', 'peer_reviewed', 'standard', 'book', 'industry_document', 'other'] as const;

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function SourcesPage({ params, searchParams }: Params) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations('admin');
  const db = await supabaseForRequest();
  const { data, error } = await db.from('sources').select('id, source_type, title, publisher, publication_year, document_revision, url, status, is_demo').order('created_at', { ascending: false });
  if (error) return <Notice tone="danger">{error.message}</Notice>;
  return (
    <div className="space-y-6">
      <Flash saved={sp.saved} error={sp.error} savedText={t('form.saved')} errorText={(m) => t('errors.generic', { message: m })} />
      <Panel title={`${t('nav.sources')} (${data?.length ?? 0})`}>
        {!data?.length ? (
          <p className="text-sm text-fg-muted">{t('form.noSources')}</p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {data.map((s) => (
              <li key={s.id} className="py-2">
                <span className="font-medium">{s.title}</span>
                <span className="text-fg-muted"> · {t(`sourceTypes.${s.source_type}` as 'sourceTypes.other')}{s.publisher ? ` · ${s.publisher}` : ''}{s.publication_year ? ` · ${s.publication_year}` : ''}{s.document_revision ? ` · rev. ${s.document_revision}` : ''}</span>
                <span className="ml-2 text-xs text-fg-muted">[{t(`statusValues.${s.status}` as 'statusValues.draft')}]</span>
                {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="ml-2 text-primary hover:underline">↗</a>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title={t('form.create')}>
        <form action={createSource} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="locale" value={locale} />
          <Field label={t('form.sourceType')}>
            <select name="source_type" required className={inputCls}>
              {TYPES.map((x) => <option key={x} value={x}>{t(`sourceTypes.${x}`)}</option>)}
            </select>
          </Field>
          <Field label={t('form.title')}><input name="title" required className={inputCls} /></Field>
          <Field label={t('form.authors')}><input name="authors" className={inputCls} /></Field>
          <Field label={t('form.publisher')}><input name="publisher" className={inputCls} /></Field>
          <Field label={t('form.year')}><input name="publication_year" inputMode="numeric" className={inputCls} /></Field>
          <Field label={t('form.revision')}><input name="document_revision" className={inputCls} /></Field>
          <Field label={t('form.doi')}><input name="doi" placeholder="10.xxxx/..." className={inputCls} /></Field>
          <Field label={t('form.isbn')}><input name="isbn" className={inputCls} /></Field>
          <Field label={t('form.url')}><input name="url" type="url" className={inputCls} /></Field>
          <Field label={t('form.accessed')}><input name="accessed_at" type="date" className={inputCls} /></Field>
          <div className="sm:col-span-2"><Field label={t('form.notes')}><textarea name="notes" rows={2} className={inputCls} /></Field></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="publish" /> {t('form.publishSource')}</label>
          <div className="sm:col-span-2"><SubmitButton>{t('form.create')}</SubmitButton></div>
        </form>
      </Panel>
    </div>
  );
}

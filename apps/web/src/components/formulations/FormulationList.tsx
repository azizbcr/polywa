'use client';
import { useCallback, useEffect, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Notice } from '@/components/content/Notice';
import { duplicate, type FormulationStore } from '@/lib/formulations/store';
import type { FormulationSummary } from '@/lib/formulations/model';
import { useStores } from './useStores';
import { HoldButton } from '@/components/motion/HoldButton';
import { ProgressButton } from '@/components/motion/ProgressButton';

const btn = 'rounded-sm border border-border px-2 py-1 text-xs text-fg hover:bg-surface-muted disabled:opacity-50';

type Loaded = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ok'; items: FormulationSummary[] };

function useList(store: FormulationStore | null) {
  const [state, setState] = useState<Loaded>({ status: 'loading' });
  const reload = useCallback(async () => {
    if (!store) return;
    try {
      setState({ status: 'ok', items: await store.list() });
    } catch (e) {
      setState({ status: 'error', message: (e as Error).message });
    }
  }, [store]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { state, reload };
}

export function FormulationList() {
  const t = useTranslations('formulations');
  const stores = useStores();
  const ready = stores.status === 'ready' ? stores : null;
  const account = useList(ready?.account ?? null);
  const local = useList(ready?.local ?? null);
  const [flash, setFlash] = useState<string | null>(null);

  if (!ready) return <p className="text-sm text-fg-muted">{t('loading')}</p>;

  const localItems = local.state.status === 'ok' ? local.state.items : [];
  const copyToAccount = ready.account
    ? async (id: string) => {
        const rec = await ready.local.get(id);
        if (!rec) return;
        await ready.account!.save(undefined, rec.content, { note: t('sectionLocal') });
        await account.reload();
        setFlash(t('copiedToAccount'));
      }
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted">{ready.account ? t('storageAccount') : t('storageLocal')}</p>
        <Link href="/formulations/edit" className="rounded-sm bg-primary px-3 py-1.5 text-sm font-medium text-on-primary">
          {t('new')}
        </Link>
      </div>
      {flash && <Notice tone="info">{flash}</Notice>}

      {ready.account && (
        <Section title={t('sectionAccount')} store={ready.account} list={account} src="account" />
      )}
      {(!ready.account || localItems.length > 0) && (
        <Section
          title={ready.account ? t('sectionLocal') : null}
          hint={ready.account ? t('localHint') : null}
          store={ready.local}
          list={local}
          src="local"
          onCopy={copyToAccount}
        />
      )}
    </div>
  );
}

function Section({
  title,
  hint,
  store,
  list,
  src,
  onCopy,
}: {
  title: string | null;
  hint?: string | null;
  store: FormulationStore;
  list: ReturnType<typeof useList>;
  src: 'account' | 'local';
  onCopy?: (id: string) => Promise<void>;
}) {
  const t = useTranslations('formulations');
  const tb = useTranslations('basis');
  const format = useFormatter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // busy = "<id>:<action>" so only the pressed button shows progress; the row's other buttons lock.
  const run = async (id: string, act: string, fn: () => Promise<unknown>) => {
    setBusy(`${id}:${act}`);
    setError(null);
    try {
      await fn();
      await list.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const rowBusy = (id: string) => !!busy?.startsWith(`${id}:`);
  const href = (id: string) => (src === 'local' ? `/formulations/edit?id=${id}&src=local` : `/formulations/edit?id=${id}`);

  return (
    <section className="space-y-2">
      {title && <h2 className="font-display text-xl font-semibold">{title}</h2>}
      {hint && <p className="text-sm text-fg-muted">{hint}</p>}
      {list.state.status === 'loading' && (
        <div aria-busy="true" className="space-y-px overflow-hidden rounded-md border border-border motion-safe:animate-pulse">
          <span className="sr-only">{t('loading')}</span>
          {[0, 1, 2].map((i) => <div key={i} className="h-11 bg-surface-muted" />)}
        </div>
      )}
      {list.state.status === 'error' && (
        <Notice tone="danger">
          {t('loadFailed', { message: list.state.message })} {src === 'account' && t('migrationHint')}
        </Notice>
      )}
      {error && <Notice tone="danger">{error}</Notice>}
      {list.state.status === 'ok' && list.state.items.length === 0 && (
        <p className="rounded-md border border-dashed border-border bg-surface p-4 text-sm text-fg-muted">{t('empty')}</p>
      )}
      {list.state.status === 'ok' && list.state.items.length > 0 && (
        <div className="handoff overflow-x-auto rounded-md border border-border bg-surface">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="bg-surface-muted text-left text-fg-muted">
              <tr>
                <th className="px-3 py-2 font-medium">{t('col.name')}</th>
                <th className="px-3 py-2 font-medium">{t('col.basis')}</th>
                <th className="px-3 py-2 text-right font-medium">{t('col.components')}</th>
                <th className="px-3 py-2 text-right font-medium">{t('col.version')}</th>
                <th className="px-3 py-2 font-medium">{t('col.updated')}</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {list.state.items.map((f) => (
                <tr key={f.id} className="border-t border-border align-middle">
                  <td className="px-3 py-2">
                    <Link href={href(f.id)} className="font-medium text-primary hover:underline">{f.name}</Link>
                  </td>
                  <td className="px-3 py-2 text-fg-muted">{tb(f.basis)}</td>
                  <td className="tnum px-3 py-2 text-right">{f.componentCount}</td>
                  <td className="tnum px-3 py-2 text-right">{t('history.version', { version: f.currentVersion })}</td>
                  <td className="px-3 py-2 text-fg-muted">{format.dateTime(new Date(f.updatedAt), { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap justify-end gap-1">
                      {onCopy && (
                        <ProgressButton type="button" className={btn} busy={busy === `${f.id}:copy`} disabled={rowBusy(f.id)} onClick={() => run(f.id, 'copy', () => onCopy(f.id))}>
                          {t('copyToAccount')}
                        </ProgressButton>
                      )}
                      <ProgressButton type="button" className={btn} busy={busy === `${f.id}:dup`} disabled={rowBusy(f.id)} onClick={() => run(f.id, 'dup', () => duplicate(store, f.id, `${f.name} (${t('copySuffix')})`.slice(0, 120)))}>
                        {t('duplicate')}
                      </ProgressButton>
                      <HoldButton className={`${btn} border-danger/50 text-danger`} hint={t('holdToDelete')} disabled={rowBusy(f.id)} onConfirm={() => run(f.id, 'del', () => store.remove(f.id))}>
                        {t('delete')}
                      </HoldButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

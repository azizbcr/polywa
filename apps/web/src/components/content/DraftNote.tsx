import { getTranslations } from 'next-intl/server';

/** Shown on every page that renders starter content still awaiting editorial review. */
export async function DraftNote() {
  const t = await getTranslations('content');
  return (
    <p className="flex items-start gap-2 border-l-2 border-warning bg-warning/8 px-3 py-2 text-sm text-fg-muted">
      <span className="shrink-0 font-semibold text-warning">{t('draft')}</span>
      <span>{t('draftNote')}</span>
    </p>
  );
}

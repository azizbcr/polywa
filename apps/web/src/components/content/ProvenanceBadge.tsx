import { getTranslations } from 'next-intl/server';

const TONE: Record<string, string> = {
  verified: 'border-success/40 text-success',
  in_review: 'border-warning/40 text-warning',
  unverified: 'border-warning/40 text-warning',
  disputed: 'border-danger/40 text-danger',
  deprecated: 'border-border text-fg-muted line-through',
};

export async function ProvenanceBadge({ status, generic }: { status: string; generic: boolean }) {
  const t = await getTranslations('polymers');
  return (
    <span className="inline-flex gap-1">
      <span className={`rounded-sm border px-1.5 py-0.5 text-[11px] font-medium ${TONE[status] ?? ''}`}>{t(`verification.${status}` as 'verification.verified')}</span>
      <span className="rounded-sm border border-border px-1.5 py-0.5 text-[11px] text-fg-muted">{generic ? t('generic') : t('grade')}</span>
    </span>
  );
}

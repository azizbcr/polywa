import { getTranslations } from 'next-intl/server';
import type { ReviewState } from '@polywa/content';
import { Link } from '@/i18n/navigation';

/**
 * Editorial status of a page's starter text. Quiet by design: the facts stay honest (not yet reviewed),
 * but the note no longer looks like a warning. 'reviewed' items show a check instead.
 * Links to /editorial, which explains how review and sourcing work.
 */
export async function DraftNote({ review = 'draft' }: { review?: ReviewState }) {
  const t = await getTranslations('content');
  const reviewed = review === 'reviewed';
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${reviewed ? 'border-success/40 text-success' : 'border-border text-fg-muted'}`}
      >
        <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${reviewed ? 'bg-success' : 'bg-accent'}`} />
        {reviewed ? t('reviewed') : t('inReview')}
      </span>
      <span>{reviewed ? t('reviewedNote') : t('inReviewNote')}</span>
      <Link href="/editorial" className="text-primary underline underline-offset-2">{t('howWeWork')}</Link>
    </p>
  );
}

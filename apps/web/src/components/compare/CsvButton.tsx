'use client';
import { useTranslations } from 'next-intl';

/** Downloads a CSV prepared on the server (the comparison table as shown). */
export function CsvButton({ csv, fileName }: { csv: string; fileName: string }) {
  const t = useTranslations('compare');
  const download = () => {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <button type="button" onClick={download} className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-semibold text-fg hover:border-primary hover:text-primary">
      {t('csv.download')}
    </button>
  );
}

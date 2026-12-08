'use client';
import { useEffect, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { compute, type FormulationContent } from '@/lib/formulations/model';

/** Print-only summary (hidden on screen). The browser's "Save as PDF" turns it into a PDF. */
export function PrintSheet({ content, version }: { content: FormulationContent; version: number | null }) {
  const t = useTranslations('formulations');
  const tAll = useTranslations();
  const format = useFormatter();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    window.addEventListener('beforeprint', update);
    return () => window.removeEventListener('beforeprint', update);
  }, []);

  const { composition, batch } = compute(content);
  if (!composition.ok) return null;
  const num = (n: number | null | undefined) => (n === null || n === undefined || !Number.isFinite(n) ? '—' : format.number(n, { maximumSignificantDigits: 6 }));
  const b = batch?.ok ? batch.value : null;
  const unit = content.batch.unit;
  const cell = 'border border-black/30 px-2 py-1';

  return (
    <article className="hidden text-black print:block">
      <header className="mb-4 border-b border-black/40 pb-2">
        <p className="text-xs">Polywa · {t('title')}</p>
        <h1 className="text-2xl font-semibold">{content.name || '—'}</h1>
        {content.description && <p className="text-sm">{content.description}</p>}
        <p className="mt-1 text-xs">
          {version !== null && <>{t('history.version', { version })} · </>}
          {tAll(`basis.${content.basis}`)}
          {now && <> · {t('printedOn', { date: format.dateTime(now, { dateStyle: 'medium', timeStyle: 'short' }) })}</>}
        </p>
      </header>

      {b && (
        <p className="mb-2 text-sm">
          {t('batch.mass')}: {num(content.batch.batchMass)} {unit} · {t('batch.count')}: {num(content.batch.numberOfBatches ?? 1)} · {t('batch.loss')}: {num(content.batch.lossPercent ?? 0)} %
          {content.batch.resolution !== null && <> · {t('batch.resolution')}: {num(content.batch.resolution)} {unit}</>}
        </p>
      )}

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="text-left">
            <th className={cell}>{t('componentName')}</th>
            <th className={`${cell} text-right`}>{t('csv.amount')} ({content.basis === 'phr' ? 'phr' : '%'})</th>
            <th className={`${cell} text-right`}>%</th>
            <th className={`${cell} text-right`}>phr</th>
            {b && <th className={`${cell} text-right`}>{t('batch.perBatch')} ({unit})</th>}
            {b && <th className={`${cell} text-right`}>{t('batch.total')} ({unit})</th>}
            <th className={cell}>{t('note')}</th>
          </tr>
        </thead>
        <tbody>
          {content.components.map((c, i) => (
            <tr key={i}>
              <td className={cell}>{c.label}{c.isResin && ` (${tAll('common.resin')})`}</td>
              <td className={`${cell} text-right tnum`}>{num(c.amount)}</td>
              <td className={`${cell} text-right tnum`}>{num(composition.value[i]?.percentOfTotal)}</td>
              <td className={`${cell} text-right tnum`}>{num(composition.value[i]?.phr)}</td>
              {b && <td className={`${cell} text-right tnum`}>{num(b.lines[i]?.perBatch)}</td>}
              {b && <td className={`${cell} text-right tnum`}>{num(b.lines[i]?.total)}</td>}
              <td className={cell}>{c.note ?? ''}</td>
            </tr>
          ))}
        </tbody>
        {b && (
          <tfoot>
            <tr className="font-semibold">
              <td className={cell} colSpan={4}>{t('batch.charge')} / {t('batch.totalCharge')}</td>
              <td className={`${cell} text-right tnum`}>{num(b.chargePerBatch)}</td>
              <td className={`${cell} text-right tnum`}>{num(b.totalCharge)}</td>
              <td className={cell} />
            </tr>
          </tfoot>
        )}
      </table>
      <p className="mt-4 text-xs">{t('disclaimer')}</p>
    </article>
  );
}

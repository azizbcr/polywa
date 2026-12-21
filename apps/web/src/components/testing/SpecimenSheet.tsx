import { getTranslations } from 'next-intl/server';
import { SPECIMEN_GEOMETRY_SOURCES } from '@polywa/content';
import { BarFromA1Drawing, DogBoneDrawing, PlatesDrawing, type SpecimenLabels } from './SpecimenDrawing';

async function drawingLabels() {
  const t = await getTranslations('specimenPrep.drawings');
  const keys = ['overall', 'parallel', 'gauge', 'grips', 'narrow', 'ends', 'thickness', 'topView', 'sideView', 'gripZone', 'flow', 'mm', 'scale'] as const;
  return { t, labels: Object.fromEntries(keys.map((k) => [k, t(k)])) as SpecimenLabels };
}

/** Just the ISO A1 tensile bar (used on the tensile test page). */
export async function TensileBarFigure() {
  const { t, labels } = await drawingLabels();
  return <DogBoneDrawing kind="isoA1" labels={labels} title={t('isoA1')} caption={t('isoA1Caption')} />;
}

/** All dimensioned specimen drawings with the sources line (specimen preparation guide). */
export async function SpecimenSheet() {
  const { t, labels } = await drawingLabels();
  return (
    <section id="drawings" aria-labelledby="drawings-h" className="scroll-mt-24 space-y-5">
      <div>
        <h2 id="drawings-h" className="font-display text-section font-bold text-fg">{t('title')}</h2>
        <p className="mt-2 max-w-[60ch] text-base text-fg-muted">{t('lead')}</p>
      </div>
      <DogBoneDrawing kind="isoA1" labels={labels} title={t('isoA1')} caption={t('isoA1Caption')} />
      <div className="grid gap-5">
        <BarFromA1Drawing labels={{ ...labels, b2: t('b2') }} title={t('b2Title')} caption={t('b2Caption')} />
        <PlatesDrawing labels={{ mm: t('mm'), thickness: t('thickness'), square: t('square'), scale: t('scale') }} title={t('dTitle')} caption={t('dCaption')} />
      </div>
      <DogBoneDrawing kind="astmTypeI" labels={labels} title={t('astm')} caption={t('astmCaption')} />
      <p className="max-w-[70ch] text-sm text-fg-muted">
        {t('radiusNote')} {t('sources')}:{' '}
        {SPECIMEN_GEOMETRY_SOURCES.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ' · '}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-teal hover:underline">{s.label}</a>
          </span>
        ))}
      </p>
    </section>
  );
}

/** The B2 bar cut from A1 (flexural, Izod, Charpy, HDT pages). */
export async function BarFigure() {
  const { t, labels } = await drawingLabels();
  return <BarFromA1Drawing labels={{ ...labels, b2: t('b2') }} title={t('b2Title')} caption={t('b2Caption')} />;
}

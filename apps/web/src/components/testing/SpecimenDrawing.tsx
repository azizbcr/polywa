import { SPECIMEN_GEOMETRY, type SpecimenDims } from '@polywa/content';

/**
 * Scaled technical drawings of standard specimens (1 SVG unit = 1 mm).
 * Every number printed comes from SPECIMEN_GEOMETRY in @polywa/content. The fillet radius is only
 * used to shape the outline and is never labelled (not confirmed for the current editions).
 * Server-safe, no client JS.
 */

export type SpecimenLabels = {
  overall: string;
  parallel: string;
  gauge: string;
  grips: string;
  narrow: string;
  ends: string;
  thickness: string;
  topView: string;
  sideView: string;
  gripZone: string;
  flow: string;
  mm: string;
  scale: string;
};

const INK = 'var(--color-fg)';
const DIM = 'var(--color-primary)';
const MUTED = 'var(--color-fg-muted)';
const FS = 3.6;

/** Outline of a dumbbell centred on (0,0): ends width b2, narrow b1, parallel l1, overall l3, fillet radius r. */
function dogBonePath(d: SpecimenDims, r: number) {
  const dy = (d.ends - d.narrow) / 2;
  const dx = Math.sqrt(r * r - (r - dy) * (r - dy));
  const xp = d.parallel / 2;
  const xe = d.overall / 2;
  const yn = d.narrow / 2;
  const ye = d.ends / 2;
  const f = (n: number) => n.toFixed(2);
  return [
    `M${f(-xe)} ${f(-ye)}`,
    `H${f(-xp - dx)}`,
    `A${r} ${r} 0 0 1 ${f(-xp)} ${f(-yn)}`,
    `H${f(xp)}`,
    `A${r} ${r} 0 0 1 ${f(xp + dx)} ${f(-ye)}`,
    `H${f(xe)}`,
    `V${f(ye)}`,
    `H${f(xp + dx)}`,
    `A${r} ${r} 0 0 1 ${f(xp)} ${f(yn)}`,
    `H${f(-xp)}`,
    `A${r} ${r} 0 0 1 ${f(-xp - dx)} ${f(ye)}`,
    `H${f(-xe)}`,
    'Z',
  ].join(' ');
}

function Arrowheads({ id }: { id: string }) {
  return (
    <defs>
      <marker id={`${id}-a`} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 1 L10 5 L0 9 z" fill={DIM} />
      </marker>
      <pattern id={`${id}-h`} width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="2.4" stroke={MUTED} strokeWidth="0.5" />
      </pattern>
    </defs>
  );
}

/** Horizontal dimension line with extension lines from yFrom to y. */
function HDim({ id, x1, x2, y, yFrom, text }: { id: string; x1: number; x2: number; y: number; yFrom: number; text: string }) {
  const up = y < yFrom;
  const ext = up ? -1.5 : 1.5;
  return (
    <g>
      <line x1={x1} y1={yFrom} x2={x1} y2={y + ext} stroke={DIM} strokeWidth="0.25" />
      <line x1={x2} y1={yFrom} x2={x2} y2={y + ext} stroke={DIM} strokeWidth="0.25" />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={DIM} strokeWidth="0.35" markerStart={`url(#${id}-a)`} markerEnd={`url(#${id}-a)`} />
      <text x={(x1 + x2) / 2} y={y - 1.2} textAnchor="middle" fontSize={FS} fill={INK} className="font-mono" paintOrder="stroke" stroke="var(--color-surface)" strokeWidth="1.6">{text}</text>
    </g>
  );
}

/** Vertical dimension line at x between y1 and y2, text to the right. */
function VDim({ id, x, y1, y2, xFrom, text, anchor = 'start' }: { id: string; x: number; y1: number; y2: number; xFrom: number; text: string; anchor?: 'start' | 'end' }) {
  const ext = x > xFrom ? 1.5 : -1.5;
  return (
    <g>
      <line x1={xFrom} y1={y1} x2={x + ext} y2={y1} stroke={DIM} strokeWidth="0.25" />
      <line x1={xFrom} y1={y2} x2={x + ext} y2={y2} stroke={DIM} strokeWidth="0.25" />
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={DIM} strokeWidth="0.35" markerStart={`url(#${id}-a)`} markerEnd={`url(#${id}-a)`} />
      <text x={x + (anchor === 'start' ? 2 : -2)} y={(y1 + y2) / 2 + FS * 0.35} textAnchor={anchor} fontSize={FS} fill={INK} className="font-mono" paintOrder="stroke" stroke="var(--color-surface)" strokeWidth="1.6">{text}</text>
    </g>
  );
}

/** Dumbbell (dog-bone) tensile bar, top view plus side view, every labelled length to scale. */
export function DogBoneDrawing({ kind, labels, title, caption }: { kind: 'isoA1' | 'astmTypeI'; labels: SpecimenLabels; title: string; caption?: string }) {
  const d = SPECIMEN_GEOMETRY[kind];
  const r = kind === 'isoA1' ? 24 : 76; // shape only, not labelled
  const id = `sd-${kind}`;
  const xe = d.overall / 2;
  const ye = d.ends / 2;
  const yn = d.narrow / 2;
  const L = labels;
  const mm = (n: number | string) => `${n} ${L.mm}`;
  // layout (mm): top view centred at y=0, side view below
  const sideY = ye + 30;
  const tVis = 4; // side view drawn 4 mm thick for both (ASTM thickness is a range)
  const vb = { x: -xe - 16, y: -ye - 34, w: d.overall + 52, h: ye * 2 + 34 + 30 + 22 };
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <span className="font-display text-lg font-bold text-fg">{title}</span>
        <span className="font-mono text-xs text-fg-muted">{L.scale}<span className="md:hidden"> · ← →</span></span>
      </figcaption>
      <div className="overflow-x-auto [contain:inline-size]"><svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img" aria-label={`${title}: ${L.overall} ${mm(d.overall)}, ${L.parallel} ${mm(d.parallel)}, ${L.gauge} ${mm(d.gauge)}, ${L.grips} ${mm(d.grips)}, ${L.narrow} ${mm(d.narrow)}, ${L.ends} ${mm(d.ends)}, ${L.thickness} ${mm(d.thickness)}`} className="mx-auto block w-full min-w-[640px] max-w-[860px] px-2 py-3">
        <Arrowheads id={id} />
        {/* grip zones: from each end to the grip line */}
        <rect x={-xe} y={-ye} width={xe - d.grips / 2} height={d.ends} fill={`url(#${id}-h)`} />
        <rect x={d.grips / 2} y={-ye} width={xe - d.grips / 2} height={d.ends} fill={`url(#${id}-h)`} />
        <path d={dogBonePath(d, r)} fill="color-mix(in oklab, var(--color-primary) 10%, transparent)" stroke={INK} strokeWidth="0.45" strokeLinejoin="round" />
        {/* centre line */}
        <line x1={-xe - 6} y1={0} x2={xe + 6} y2={0} stroke={MUTED} strokeWidth="0.2" strokeDasharray="4 1.2 0.8 1.2" />
        {/* gauge marks */}
        {[-1, 1].map((s) => (
          <line key={s} x1={(s * d.gauge) / 2} y1={-yn - 1.2} x2={(s * d.gauge) / 2} y2={yn + 1.2} stroke={DIM} strokeWidth="0.5" />
        ))}
        {/* grip lines */}
        {[-1, 1].map((s) => (
          <line key={s} x1={(s * d.grips) / 2} y1={-ye - 1} x2={(s * d.grips) / 2} y2={ye + 1} stroke={MUTED} strokeWidth="0.3" strokeDasharray="1.2 0.8" />
        ))}
        <text x={-xe + (xe - d.grips / 2) / 2} y={ye + 5.5} textAnchor="middle" fontSize={FS * 0.8} fill={MUTED}>{L.gripZone}</text>
        <text x={xe - (xe - d.grips / 2) / 2} y={ye + 5.5} textAnchor="middle" fontSize={FS * 0.8} fill={MUTED}>{L.gripZone}</text>

        {/* dimensions above */}
        <HDim id={id} x1={-d.grips / 2} x2={d.grips / 2} y={-ye - 8} yFrom={-ye - 1} text={`L ${L.grips} ${mm(d.grips)}`} />
        <HDim id={id} x1={-xe} x2={xe} y={-ye - 22} yFrom={-ye} text={`l3 ${L.overall} ${mm(d.overall)}`} />
        {/* dimensions below */}
        <HDim id={id} x1={-d.gauge / 2} x2={d.gauge / 2} y={yn + 6} yFrom={yn + 1.2} text={`L0 ${L.gauge} ${mm(d.gauge)}`} />
        <HDim id={id} x1={-d.parallel / 2} x2={d.parallel / 2} y={ye + 13} yFrom={yn} text={`l1 ${L.parallel} ${mm(d.parallel)}`} />
        {/* widths */}
        <VDim id={id} x={xe + 5} y1={-ye} y2={ye} xFrom={xe} text={`b2 ${mm(d.ends)}`} />
        <VDim id={id} x={-d.gauge / 2 + 10} y1={-yn} y2={yn} xFrom={-d.gauge / 2 + 10} text={`b1 ${mm(d.narrow)}`} />

        <text x={-xe - 14} y={-ye - 28} fontSize={FS * 0.85} fill={MUTED} fontWeight="600">{L.topView}</text>

        {/* side view */}
        <text x={-xe - 14} y={sideY - 6} fontSize={FS * 0.85} fill={MUTED} fontWeight="600">{L.sideView}</text>
        <rect x={-xe} y={sideY} width={d.overall} height={tVis} fill="color-mix(in oklab, var(--color-primary) 10%, transparent)" stroke={INK} strokeWidth="0.45" />
        <VDim id={id} x={xe + 5} y1={sideY} y2={sideY + tVis} xFrom={xe} text={`h ${mm(d.thickness)}`} />
        {/* flow direction */}
        <g transform={`translate(${-20} ${sideY + tVis + 8})`}>
          <line x1={0} y1={0} x2={40} y2={0} stroke={MUTED} strokeWidth="0.4" markerEnd={`url(#${id}-a)`} />
          <text x={20} y={5} textAnchor="middle" fontSize={FS * 0.8} fill={MUTED}>{L.flow}</text>
        </g>
      </svg></div>
      {caption && <p className="border-t border-border px-4 py-3 text-sm text-fg-muted">{caption}</p>}
    </figure>
  );
}

/** The B2 bar cut from the middle of an A1 specimen. */
export function BarFromA1Drawing({ labels, title, caption }: { labels: SpecimenLabels & { b2: string }; title: string; caption?: string }) {
  const a = SPECIMEN_GEOMETRY.isoA1;
  const b = SPECIMEN_GEOMETRY.isoB2;
  const id = 'sd-b2';
  const xe = a.overall / 2;
  const ye = a.ends / 2;
  const L = labels;
  const mm = (n: number) => `${n} ${L.mm}`;
  const sideY = ye + 22;
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3">
        <span className="font-display text-lg font-bold text-fg">{title}</span>
        <span className="font-mono text-xs text-fg-muted">{L.scale}<span className="md:hidden"> · ← →</span></span>
      </figcaption>
      <div className="overflow-x-auto [contain:inline-size]"><svg viewBox={`${-xe - 16} ${-ye - 22} ${a.overall + 52} ${ye * 2 + 22 + 22 + 14}`} role="img" aria-label={`${title}: ${mm(b.length)} × ${mm(b.width)} × ${mm(b.thickness)}`} className="mx-auto block w-full min-w-[640px] max-w-[860px] px-2 py-3">
        <Arrowheads id={id} />
        <path d={dogBonePath(a, 24)} fill="none" stroke={MUTED} strokeWidth="0.35" strokeDasharray="1.5 1" />
        <rect x={-b.length / 2} y={-b.width / 2} width={b.length} height={b.width} fill="color-mix(in oklab, var(--color-primary) 28%, transparent)" stroke={INK} strokeWidth="0.5" />
        {[-1, 1].map((s) => (
          <line key={s} x1={(s * b.length) / 2} y1={-ye - 2} x2={(s * b.length) / 2} y2={ye + 2} stroke={DIM} strokeWidth="0.3" strokeDasharray="0.8 0.8" />
        ))}
        <text x={0} y={1.5} textAnchor="middle" fontSize={FS} fill={INK} fontWeight="700">{L.b2}</text>
        <HDim id={id} x1={-b.length / 2} x2={b.length / 2} y={-ye - 7} yFrom={-b.width / 2} text={mm(b.length)} />
        <VDim id={id} x={xe + 5} y1={-b.width / 2} y2={b.width / 2} xFrom={b.length / 2} text={mm(b.width)} />
        <text x={-xe} y={ye + 6} fontSize={FS * 0.8} fill={MUTED}>A1</text>
        <text x={-xe - 14} y={sideY - 4} fontSize={FS * 0.85} fill={MUTED} fontWeight="600">{L.sideView}</text>
        <rect x={-b.length / 2} y={sideY} width={b.length} height={b.thickness} fill="color-mix(in oklab, var(--color-primary) 28%, transparent)" stroke={INK} strokeWidth="0.5" />
        <VDim id={id} x={xe + 5} y1={sideY} y2={sideY + b.thickness} xFrom={b.length / 2} text={`h ${mm(b.thickness)}`} />
      </svg></div>
      {caption && <p className="border-t border-border px-4 py-3 text-sm text-fg-muted">{caption}</p>}
    </figure>
  );
}

/** D1 / D2 square plates: only the thickness is a confirmed number, so the plate face carries no size. */
export function PlatesDrawing({ labels, title, caption }: { labels: { mm: string; thickness: string; square: string; scale: string }; title: string; caption?: string }) {
  const { d1, d2 } = SPECIMEN_GEOMETRY.isoD;
  const id = 'sd-d';
  const L = labels;
  const plate = (x: number, t: number, name: string) => (
    <g transform={`translate(${x} 0)`}>
      {/* isometric-ish square plate, thickness exaggerated x3 for visibility */}
      <path d="M0 20 L30 5 L60 20 L30 35 Z" fill="color-mix(in oklab, var(--color-primary) 18%, transparent)" stroke={INK} strokeWidth="0.45" />
      <path d={`M0 20 L30 35 L30 ${35 + t * 3} L0 ${20 + t * 3} Z`} fill="color-mix(in oklab, var(--color-primary) 34%, transparent)" stroke={INK} strokeWidth="0.45" />
      <path d={`M60 20 L30 35 L30 ${35 + t * 3} L60 ${20 + t * 3} Z`} fill="color-mix(in oklab, var(--color-primary) 26%, transparent)" stroke={INK} strokeWidth="0.45" />
      <text x={30} y={22} textAnchor="middle" fontSize={FS} fontWeight="700" fill={INK}>{name}</text>
      <line x1={66} y1={20} x2={66} y2={20 + t * 3} stroke={DIM} strokeWidth="0.35" markerStart={`url(#${id}-a)`} markerEnd={`url(#${id}-a)`} />
      <text x={68} y={22 + t * 1.5} fontSize={FS} fill={INK} className="font-mono">{`${t} ${L.mm}`}</text>
    </g>
  );
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-surface">
      <figcaption className="border-b border-border px-4 py-3 font-display text-lg font-bold text-fg">{title}</figcaption>
      <div className="overflow-x-auto [contain:inline-size]"><svg viewBox="-6 0 186 50" role="img" aria-label={`${title}: D1 ${d1} ${L.mm}, D2 ${d2} ${L.mm} ${L.thickness}`} className="mx-auto block w-full min-w-[640px] max-w-[860px] px-2 py-3">
        <Arrowheads id={id} />
        {plate(0, d1, 'D1')}
        {plate(92, d2, 'D2')}
        <text x={90} y={48} textAnchor="middle" fontSize={FS * 0.8} fill={MUTED}>{L.square}</text>
      </svg></div>
      {caption && <p className="border-t border-border px-4 py-3 text-sm text-fg-muted">{caption}</p>}
    </figure>
  );
}

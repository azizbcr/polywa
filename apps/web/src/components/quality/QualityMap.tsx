import { Link } from '@/i18n/navigation';

type Node = { key: string; href: string; label: string; tone: 'blue' | 'cyan' | 'amber' | 'red' | 'green' };

const TONE = { blue: '#8FB3D1', cyan: '#F7782A', amber: '#FBBF24', red: '#F87171', green: '#34D399' };

/**
 * The quality loop of a part as a clickable flow: requirements → APQP → FMEA → control plan → MSA →
 * SPC/Cpk → PPAP → series → complaint → 8D, and back into the FMEA. Desktop: SVG with moving dashes;
 * phones: a vertical list with the same order.
 */
export function QualityMap({ labels, locale }: { labels: Record<string, string>; locale: string }) {
  const nodes: Node[] = [
    { key: 'customer', href: '/quality/iso-9001', label: labels.customer, tone: 'blue' },
    { key: 'apqp', href: '/quality/apqp', label: labels.apqp, tone: 'blue' },
    { key: 'fmea', href: '/quality/fmea', label: labels.fmea, tone: 'cyan' },
    { key: 'cp', href: '/quality/control-plan', label: labels.cp, tone: 'cyan' },
    { key: 'msa', href: '/quality/msa', label: labels.msa, tone: 'cyan' },
    { key: 'spc', href: '/quality/spc', label: labels.spc, tone: 'cyan' },
    { key: 'ppap', href: '/quality/ppap', label: labels.ppap, tone: 'green' },
    { key: 'series', href: '/quality/internal-audit', label: labels.series, tone: 'green' },
    { key: 'complaint', href: '/quality/is-is-not', label: labels.complaint, tone: 'red' },
    { key: 'eightD', href: '/quality/8d', label: labels.eightD, tone: 'amber' },
  ];
  // Desktop layout: top row left→right (0..4), bottom row right→left (5..9).
  const pos = (i: number) => (i < 5 ? { x: 20 + i * 194, y: 40 } : { x: 20 + (9 - i) * 194, y: 210 });
  const W = 172, H = 64;
  const conn = (a: number, b: number) => {
    const p = pos(a), q = pos(b);
    if (p.y === q.y) {
      const dir = q.x > p.x ? 1 : -1;
      const x1 = dir > 0 ? p.x + W : p.x;
      const x2 = dir > 0 ? q.x : q.x + W;
      return `M${x1},${p.y + H / 2} L${x2},${q.y + H / 2}`;
    }
    // row change on the right edge
    return `M${p.x + W},${p.y + H / 2} C${p.x + W + 40},${p.y + H / 2} ${q.x + W + 40},${q.y + H / 2} ${q.x + W},${q.y + H / 2}`;
  };
  const back = `M${pos(9).x + W / 2},${pos(9).y} C${pos(9).x + W / 2},${150} ${pos(2).x + W / 2},${170} ${pos(2).x + W / 2},${pos(2).y + H}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      <style>{CSS}</style>
      <svg viewBox="0 0 1000 300" className="hidden w-full md:block" role="group" aria-label={nodes.map((n) => n.label).join(' → ')}>
        <defs>
          <marker id="qm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#F7782A" />
          </marker>
          <marker id="qm-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#FBBF24" />
          </marker>
        </defs>
        {nodes.slice(0, -1).map((n, i) => (
          <path key={n.key} d={conn(i, i + 1)} fill="none" stroke="#F7782A" strokeOpacity="0.7" strokeWidth="2" strokeDasharray="6 6" className="qm-flow" markerEnd="url(#qm-arrow)" />
        ))}
        <path d={back} fill="none" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 6" className="qm-flow" markerEnd="url(#qm-arrow-a)" />
        <text x={(pos(9).x + pos(2).x) / 2 + W / 2} y={150} textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="600">{labels.loopBack}</text>
        <circle r="5" fill="#F7782A">
          <animateMotion dur="9s" repeatCount="indefinite" path={nodes.slice(0, -1).map((_, i) => conn(i, i + 1)).join(' ').replace(/ M/g, ' L')} />
        </circle>
        {nodes.map((n, i) => {
          const p = pos(i);
          return (
            <a key={n.key} href={`/${locale}${n.href}`} className="qm-node">
              <rect x={p.x} y={p.y} width={W} height={H} rx="12" fill="#16191D" stroke={TONE[n.tone]} strokeWidth="1.5" />
              <text x={p.x + 14} y={p.y + 22} fill={TONE[n.tone]} fontSize="11" fontWeight="700">{String(i + 1).padStart(2, '0')}</text>
              <text x={p.x + 14} y={p.y + 45} fill="#E8EEF5" fontSize="14.5" fontWeight="600">{n.label}</text>
            </a>
          );
        })}
      </svg>

      <ol className="space-y-2 md:hidden">
        {nodes.map((n, i) => (
          <li key={n.key} className="relative pl-9">
            {i < nodes.length - 1 && <span aria-hidden className="absolute left-[13px] top-8 h-[calc(100%-0.5rem)] w-px border-l-2 border-dashed border-[#F7782A]/40" />}
            <span aria-hidden className="absolute left-0 top-1.5 grid size-7 place-items-center rounded-full border text-[11px] font-bold" style={{ borderColor: TONE[n.tone], color: TONE[n.tone] }}>{i + 1}</span>
            <Link href={n.href} className="block rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[15px] font-semibold hover:border-[#F7782A]/60">{n.label}</Link>
          </li>
        ))}
        <li className="pl-9 text-sm font-semibold text-[#FBBF24]">↺ {labels.loopBack}</li>
      </ol>
    </div>
  );
}

const CSS = `
.qm-flow{animation:qm-flow 1.2s linear infinite}
@keyframes qm-flow{to{stroke-dashoffset:-12}}
.qm-node rect{transition:fill .2s}
.qm-node:hover rect,.qm-node:focus-visible rect{fill:#142235}
.qm-node{cursor:pointer;outline:none}
`;

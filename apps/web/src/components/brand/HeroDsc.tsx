import { Link } from '@/i18n/navigation';
import { dscGeometry, EVENTS, type DscGeometry } from './dsc';
import { PhoneFrame } from './PhoneFrame';
import { HeroCursor } from './HeroCursor';

/**
 * Home hero: a DSC trace plots itself and the headline "fills in" as the trace passes each thermal event.
 *
 * Timeline (CSS only, no JS needed): the trace draws at constant speed along its length from START for DUR
 * seconds. Line 1 of the headline fills when the pen reaches Tg, line 2 at cold crystallisation (Tcc),
 * the Tm label lands with the melting peak. The headline is fully legible from the first frame (dim, then
 * filled), so it is the LCP element straight away and nothing waits on the animation.
 * Reduced motion: the final frame (whole trace, labels, filled headline). Mobile gets a shorter plot
 * (its own geometry, so strokes never stretch) and no cursor. Cursor readout: HeroCursor, mouse only.
 */
const START = 0.25;
const DUR = 2.1;
const at = (f: number) => `${(START + DUR * f).toFixed(2)}s`;

const DESK = dscGeometry(1200, 330, { l: 44, r: 12, t: 30, b: 32 });
const MOB = dscGeometry(640, 360, { l: 34, r: 10, t: 30, b: 30 });

export interface HeroCopy {
  tag: string;
  sample: string;
  line1: string;
  line2: string;
  lead: string;
  cta: string;
  ctaSub: string;
  second: string;
  axisT: string;
  axisQ: string;
  ev: { tg: string; tcc: string; tm: string };
  note: string;
  phoneAlt: string;
  readout: { near: string };
}

function Trace({ g, copy, small = false }: { g: DscGeometry; copy: HeroCopy; small?: boolean }) {
  const { box } = g;
  const fs = small ? 15 : 14;
  const ev = [
    { key: 'tg' as const, t: EVENTS.tg, label: copy.ev.tg, dy: -1 },
    { key: 'tcc' as const, t: EVENTS.tcc, label: copy.ev.tcc, dy: -1 },
    { key: 'tm' as const, t: EVENTS.tm, label: copy.ev.tm, dy: 1 },
  ];
  const minor: number[] = [];
  for (let t = 20; t <= 300; t += 10) minor.push(t);
  return (
    <svg viewBox={`0 0 ${g.w} ${g.h}`} className="block h-auto w-full" role="img" aria-label={`${copy.tag}. ${copy.ev.tg}, ${copy.ev.tcc}, ${copy.ev.tm}.`}>
      {/* axes */}
      <g stroke="rgb(255 255 255 / 0.35)" strokeWidth="1" fill="none">
        <path d={`M${box.x0} ${box.y0 - 8}V${box.y1}H${box.x1}`} />
        {minor.map((t) => (
          <path key={t} d={`M${g.x(t)} ${box.y1}v${t % 40 === 0 ? 7 : 4}`} />
        ))}
      </g>
      <g fill="rgb(255 255 255 / 0.55)" fontFamily="var(--font-mono)" fontSize={fs}>
        {g.ticks.filter((t) => !small || t % 80 === 0 || t === 280).map((t) => (
          <text key={t} x={g.x(t)} y={box.y1 + (small ? 24 : 22)} textAnchor="middle">{t}</text>
        ))}
        <text x={box.x1} y={box.y1 - 8} textAnchor="end">{copy.axisT}</text>
        <text x={box.x0 + 8} y={box.y0 - 2}>{copy.axisQ}</text>
      </g>
      {/* event markers: steel leader + label, appear when the pen gets there */}
      {ev.map((e) => {
        const x = g.x(e.t);
        const y = g.y(e.t);
        // Tg and Tcc: label above on a leader. Tm: label to the left of the peak's tip, leader along it.
        const ly = e.dy < 0 ? Math.max(box.y0 + 22, y - (small ? 70 : 80)) : y;
        const labelY = e.dy < 0 ? ly - 8 : y + 5;
        const anchor = e.key === 'tm' ? 'end' : 'start';
        return (
          <g key={e.key} className="dsc-ev" style={{ ['--at' as string]: at(g.len[e.key]) }}>
            <path d={e.dy < 0 ? `M${x} ${y}V${ly}` : `M${x - 6} ${y}H${x - (small ? 30 : 36)}`} stroke="var(--pw-steel-on-ink, #8DBBDD)" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx={x} cy={y} r={small ? 4 : 3.5} fill="#14171A" stroke="#8DBBDD" strokeWidth="1.5" />
            <text x={e.key === 'tm' ? x - (small ? 36 : 42) : x + 8} y={labelY} textAnchor={anchor} fill="#DCE8F2" fontFamily="var(--font-mono)" fontSize={fs + 1}>{e.label}</text>
          </g>
        );
      })}
      <path d={g.path} className="dsc-trace" fill="none" stroke="#F7782A" strokeWidth={small ? 3 : 2.5} strokeLinejoin="round" strokeLinecap="round" style={{ ['--len' as string]: g.total.toFixed(1) }} />
      {/* pen: rides the trace while it draws (SMIL follows the same path at the same constant speed) */}
      <circle r={small ? 6 : 5} fill="#F7782A" stroke="#14171A" strokeWidth="2" className="dsc-pen">
        <animateMotion dur={`${DUR}s`} begin={`${START}s`} fill="freeze" path={g.path} />
      </circle>
    </svg>
  );
}

export function HeroDsc({ copy }: { copy: HeroCopy }) {
  const cta = (
    <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
      <Link href="/download" className="btn-brand inline-flex min-h-12 items-center gap-3 bg-[#B94207] px-6 font-display text-lg font-bold text-white [--btn-hover:#F3F4F6] hover:text-[#14171A] focus-visible:text-[#14171A]">
        <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3v10m-4-4 4 4 4-4M4 17h12" /></svg>
        {copy.cta}
      </Link>
      <Link href="/tools" className="link-arrow link-rule font-semibold text-white">
        {copy.second} <span className="arr" aria-hidden>→</span>
      </Link>
    </div>
  );
  return (
    <section aria-labelledby="hero-h" className="relative mx-[calc(50%-50vw)] -mt-5 overflow-hidden bg-[#14171A] text-white lg:-mt-10">
      <div aria-hidden className="graticule-ink absolute inset-0" />
      <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-x-14 px-4 pt-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:px-8 lg:pb-14 lg:pt-10">
        <div className="relative z-10">
          {/* Sample label, like the tag on a DSC pan: what is being measured and how. */}
          <p className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 border border-white/15 px-3 py-1.5 font-mono text-[0.8125rem] text-white/70">
            <span aria-hidden className="size-2 bg-[#F7782A]" />
            <span>{copy.tag}</span>
            <span className="text-white/40">/</span>
            <span>{copy.sample}</span>
          </p>
          {/* Desktop: the trace sits above the headline, so the eye follows the pen down into the words. */}
          <figure className="relative -mx-2 mt-4 hidden lg:block">
            <Trace g={DESK} copy={copy} />
            <HeroCursor w={DESK.w} h={DESK.h} pad={{ l: 44, r: 12, t: 30, b: 32 }} near={copy.readout.near} labels={copy.ev} />
          </figure>
          <h1 id="hero-h" className="wide mt-6 font-display text-[clamp(2.9rem,11.5vw,6.25rem)] font-extrabold leading-[0.92] lg:mt-4">
            <span className="dsc-fill block w-fit" style={{ ['--at' as string]: at(DESK.len.tg) }}>{copy.line1}</span>
            <span className="dsc-fill block w-fit" style={{ ['--at' as string]: at(DESK.len.tcc) }}>{copy.line2}</span>
          </h1>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-white/80">{copy.lead}</p>
          {cta}
          <p className="mt-3 font-mono text-[0.8125rem] text-white/55">{copy.ctaSub}</p>
          <p className="mt-6 hidden max-w-[80ch] font-mono text-[0.75rem] leading-relaxed text-white/45 lg:block">{copy.note}</p>
        </div>
        {/* Desktop: the real app beside the headline. */}
        <div className="relative z-10 hidden lg:block lg:pt-2">
          <PhoneFrame src="/app/calc-mfr.webp" alt={copy.phoneAlt} sizes="272px" className="w-full" />
        </div>
      </div>

      {/* Phones: the trace under the call to action, then the app peeks up from the bottom edge. */}
      <figure className="relative mx-auto mt-8 max-w-6xl px-2 lg:hidden">
        <Trace g={MOB} copy={copy} small />
        <figcaption className="px-2 pb-4 pt-1 font-mono text-[0.75rem] leading-relaxed text-white/55">{copy.note}</figcaption>
      </figure>
      <div className="relative mx-auto mt-2 h-[80vw] max-h-[380px] w-[64vw] max-w-[300px] overflow-hidden lg:hidden">
        <PhoneFrame src="/app/calc-mfr.webp" alt={copy.phoneAlt} sizes="64vw" />
      </div>
    </section>
  );
}

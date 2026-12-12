'use client';

import { useId, useState } from 'react';

export type CpkLabels = {
  title: string; lead: string; mean: string; sigma: string; lsl: string; usl: string; target: string;
  outside: string; verdictGood: string; verdictMid: string; verdictBad: string; centre: string; note: string;
};

const LSL = 0;
const USL = 12;
const TARGET = 6;

/** Standard normal CDF (Abramowitz–Stegun 7.1.26 approximation of erf). */
function phi(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z / Math.SQRT2));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

/**
 * Interactive capability picture: a normal curve between fixed specification limits. Sliders move
 * the mean and the spread; Cp, Cpk and the expected share outside the limits update live.
 */
export function CpkExplorer({ labels, locale }: { labels: CpkLabels; locale: string }) {
  const [mean, setMean] = useState(7.4);
  const [sigma, setSigma] = useState(1.3);
  const id = useId();
  const cp = (USL - LSL) / (6 * sigma);
  const cpk = Math.min(USL - mean, mean - LSL) / (3 * sigma);
  const outside = phi((LSL - mean) / sigma) + (1 - phi((USL - mean) / sigma));
  const ppm = outside * 1e6;
  const nf = new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const nf0 = new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', { maximumFractionDigits: 0 });
  const tone = cpk >= 1.67 ? 'good' : cpk >= 1.33 ? 'mid' : 'bad';
  const toneColor = { good: '#34D399', mid: '#FBBF24', bad: '#F87171' }[tone];
  const verdict = { good: labels.verdictGood, mid: labels.verdictMid, bad: labels.verdictBad }[tone];

  // Drawing: x from -3 to 15 units across 40..600 px.
  const X0 = -3, X1 = 15, W0 = 30, W1 = 610, BASE = 210, H = 165;
  const sx = (x: number) => W0 + ((x - X0) / (X1 - X0)) * (W1 - W0);
  const peak = 1 / (sigma * Math.sqrt(2 * Math.PI));
  const maxPeak = 1 / (0.62 * Math.sqrt(2 * Math.PI));
  const sy = (y: number) => Math.max(36, BASE - (y / maxPeak) * H);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 240; i++) {
    const x = X0 + ((X1 - X0) * i) / 240;
    const y = peak * Math.exp(-((x - mean) ** 2) / (2 * sigma * sigma));
    pts.push([sx(x), sy(y)]);
  }
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const area = (from: number, to: number) => {
    const sel = pts.filter(([x]) => x >= sx(from) && x <= sx(to));
    if (sel.length < 2) return '';
    return `M${sel[0][0].toFixed(1)},${BASE} ${sel.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} L${sel[sel.length - 1][0].toFixed(1)},${BASE} Z`;
  };

  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_0%,#142235_0%,#0A0F16_75%)] p-4 text-white sm:p-6">
      <figcaption>
        <p className="font-display text-xl font-bold">{labels.title}</p>
        <p className="mt-1 text-sm text-[#93A3B5]">{labels.lead}</p>
      </figcaption>
      <svg viewBox="0 0 640 240" className="mt-4 block w-full" role="img" aria-label={`Cp ${nf.format(cp)}, Cpk ${nf.format(cpk)}`}>
        <path d={area(X0, LSL)} fill="#F87171" fillOpacity="0.45" />
        <path d={area(USL, X1)} fill="#F87171" fillOpacity="0.45" />
        <path d={area(LSL, USL)} fill={toneColor} fillOpacity="0.16" />
        <path d={line} fill="none" stroke={toneColor} strokeWidth="2.5" style={{ transition: 'stroke .3s' }} />
        <line x1={W0} x2={W1} y1={BASE} y2={BASE} stroke="#93A3B5" strokeOpacity="0.5" />
        {[
          { x: LSL, t: labels.lsl, c: '#F87171' },
          { x: USL, t: labels.usl, c: '#F87171' },
          { x: TARGET, t: labels.target, c: '#93A3B5' },
        ].map((l) => (
          <g key={l.t}>
            <line x1={sx(l.x)} x2={sx(l.x)} y1={30} y2={BASE} stroke={l.c} strokeWidth="2" strokeDasharray={l.x === TARGET ? '4 4' : undefined} />
            <text x={sx(l.x)} y={24} textAnchor="middle" fill={l.c} fontSize="17" fontWeight="700">{l.t}</text>
          </g>
        ))}
        <line x1={sx(mean)} x2={sx(mean)} y1={sy(peak)} y2={BASE} stroke="#E8EEF5" strokeWidth="1.5" />
        <text x={sx(mean)} y={BASE + 18} textAnchor="middle" fill="#E8EEF5" fontSize="16">μ</text>
        <line x1={sx(mean - 3 * sigma)} x2={sx(mean + 3 * sigma)} y1={BASE + 26} y2={BASE + 26} stroke="#22D3EE" strokeWidth="2" />
        <text x={sx(mean + 3 * sigma) + 6} y={BASE + 30} fill="#22D3EE" fontSize="15">±3σ</text>
      </svg>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          { k: 'Cp', v: nf.format(cp), c: '#E8EEF5' },
          { k: 'Cpk', v: nf.format(cpk), c: toneColor },
          { k: labels.outside, v: `${nf0.format(ppm)} ppm`, c: ppm > 63 ? '#F87171' : '#E8EEF5' },
        ].map((m) => (
          <div key={m.k} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <p className="text-xs text-[#93A3B5]">{m.k}</p>
            <p className="mt-0.5 font-display text-2xl font-bold tabular-nums" style={{ color: m.c }}>{m.v}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm font-semibold" style={{ color: toneColor }}>
        <span aria-hidden className="inline-block size-2.5 rounded-full" style={{ background: toneColor }} />
        {verdict}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label htmlFor={`${id}-m`} className="block text-sm text-[#C9D3DF]">
          {labels.mean}
          <input id={`${id}-m`} type="range" min={2} max={10} step={0.1} value={mean} onChange={(e) => setMean(Number(e.target.value))} className="mt-2 block w-full accent-[#22D3EE]" />
        </label>
        <label htmlFor={`${id}-s`} className="block text-sm text-[#C9D3DF]">
          {labels.sigma}
          <input id={`${id}-s`} type="range" min={0.5} max={2.6} step={0.05} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} className="mt-2 block w-full accent-[#22D3EE]" />
        </label>
        <button type="button" onClick={() => setMean(TARGET)} className="rounded-lg border border-[#22D3EE]/50 px-4 py-2 text-sm font-semibold text-[#22D3EE] hover:bg-[#22D3EE]/10">
          {labels.centre}
        </button>
      </div>
      <p className="mt-4 text-xs text-[#93A3B5]">{labels.note}</p>
    </figure>
  );
}

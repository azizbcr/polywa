import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';
import { PhaseCaption, phaseCss } from './PhaseCaption';

export type PressMachineLabels = { title: string; does: string; watch: string; hint: string; stages: string[] };

const SPOTS: Record<'compression' | 'transfer', Record<string, MachineSpot>> = {
  compression: {
    cylinder: { box: [344, 18, 312, 60], dot: [688, 30] },
    platens: { box: [338, 196, 324, 34], dot: [688, 214] },
    mould: { box: [396, 98, 208, 98], dot: [620, 132] },
    charge: { box: [30, 150, 176, 112], dot: [118, 138] },
    ejectors: { box: [432, 236, 136, 28], dot: [586, 252] },
    deflash: { box: [790, 120, 190, 142], dot: [884, 108] },
  },
  transfer: {
    clamp: { box: [344, 18, 312, 60], dot: [688, 30] },
    pot: { box: [480, 76, 40, 52], dot: [458, 112] },
    plunger: { box: [480, 44, 40, 40], dot: [546, 66] },
    runners: { box: [470, 160, 60, 20], dot: [500, 194] },
    cavities: { box: [400, 160, 200, 32], dot: [620, 176] },
    cull: { box: [790, 120, 190, 142], dot: [884, 108] },
  },
};

/** Cycle windows (percent). Compression: charge, close, flow, cure, open. Transfer: inserts+close, load, transfer, cure, eject. */
const WINDOWS: Record<'compression' | 'transfer', [number, number][]> = {
  compression: [[0, 16], [16, 30], [30, 44], [44, 80], [80, 100]],
  transfer: [[0, 14], [14, 26], [26, 46], [46, 80], [80, 100]],
};
const CYCLE = 9;
const HOT = '#F0A030';
const CURED = '#5B9BFF';

/**
 * A downstroke hydraulic press with heated platens, in two set-ups. Compression: a weighed charge drops into the
 * open cavity, the platen closes fast then slowly, the charge spreads to fill the cavity and squeezes out a little
 * flash, breathes once, cures (amber to blue), the press opens and ejector pins lift the part, which goes on to a
 * deflashing drum. Transfer: lead frames with chips sit in the closed mould, a preheated tablet sits in the pot,
 * the plunger pushes it through the runner into two cavities, the parts cure, and the strip comes out with runner
 * and cull, which are broken off at the degating station. CSS keyframes only.
 */
export function PressMachine({ parts, labels, mode }: { parts: MachinePart[]; labels: PressMachineLabels; mode: 'compression' | 'transfer' }) {
  const tr = mode === 'transfer';
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS[mode]}
      viewBox="0 0 1000 280"
      className={`pm pm-${mode}`}
      art={
        <>
          <style>{CSS + phaseCss('pm', WINDOWS[mode], CYCLE) + (tr ? TRANSFER_CSS : COMPRESSION_CSS)}</style>
          <defs>
            <linearGradient id="pm-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6A7B91" />
              <stop offset="0.5" stopColor="#3F4D5F" />
              <stop offset="1" stopColor="#26313F" />
            </linearGradient>
            <linearGradient id="pm-tool" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8DA0B6" />
              <stop offset="1" stopColor="#56677D" />
            </linearGradient>
          </defs>

          <PhaseCaption prefix="pm" stages={labels.stages} x={30} y={30} />
          <path d="M14 264H990" stroke="#263244" />

          {/* left station: weighed charges (compression) or tablet preheater (transfer) */}
          {tr ? (
            <g>
              <rect x="40" y="176" width="150" height="66" rx="6" fill="#1A2330" stroke="#6B7C92" />
              <rect className="pm-preheat" x="48" y="184" width="134" height="50" rx="4" fill="#FF6A1A" />
              {[64, 92, 120, 148].map((x) => (
                <rect key={x} x={x} y="202" width="20" height="22" rx="3" fill={HOT} stroke="#7C4A10" />
              ))}
              <path d="M60 242V256M170 242V256" stroke="#3A4859" strokeWidth="4" />
            </g>
          ) : (
            <g>
              <rect x="44" y="232" width="140" height="12" rx="3" fill="url(#pm-steel)" stroke="#6B7C92" />
              <path d="M70 244V256M158 244V256" stroke="#3A4859" strokeWidth="4" />
              <rect x="78" y="226" width="72" height="6" rx="2" fill="#8DA0B6" />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={84 + (i % 2) * 4} y={206 - i * 20} width="60" height="18" rx="3" fill={HOT} stroke="#7C4A10" opacity={1 - i * 0.2} />
              ))}
              <rect x="150" y="238" width="22" height="4" rx="1" fill="#22D3EE" />
            </g>
          )}

          {/* press frame: tie bars and bed */}
          <path d="M340 40V236M660 40V236" stroke="#5A6B81" strokeWidth="6" />
          <rect x="330" y="236" width="340" height="26" rx="4" fill="url(#pm-steel)" stroke="#6B7C92" />

          {/* moving upper platen with rods, heaters and the upper tool */}
          <g className="pm-platen">
            <path d="M370 30V80M630 30V80" stroke="#C9D3DF" strokeWidth="8" />
            <rect x="344" y="80" width="312" height="20" rx="3" fill="url(#pm-steel)" stroke="#6B7C92" />
            {[372, 412, 452, 548, 588, 628].map((x) => (
              <rect key={x} className="pm-heater" x={x} y="87" width="18" height="6" rx="2" fill="#FF6A1A" />
            ))}
            {tr ? (
              <g>
                <rect x="400" y="100" width="200" height="24" fill="url(#pm-tool)" stroke="#6B7C92" />
                {/* pot, cut away, with the tablet and the transfer plunger */}
                <rect x="489" y="80" width="22" height="44" fill="#0A0F16" stroke="#2A3545" />
                <rect className="pm-tablet" x="491" y="100" width="18" height="23" rx="2" fill={HOT} />
                <g className="pm-plunger">
                  <rect x="496" y="38" width="8" height="46" fill="#C9D3DF" />
                  <rect x="490" y="80" width="20" height="8" rx="1" fill="#E8EEF5" />
                </g>
                <rect x="482" y="50" width="36" height="30" rx="4" fill="url(#pm-steel)" stroke="#8DA0B6" />
              </g>
            ) : (
              <g>
                <rect x="400" y="100" width="200" height="8" fill="url(#pm-tool)" stroke="#6B7C92" />
                <rect x="421" y="108" width="158" height="16" fill="url(#pm-tool)" stroke="#6B7C92" />
              </g>
            )}
          </g>

          {/* crown and main cylinders */}
          <rect x="330" y="20" width="340" height="22" rx="4" fill="url(#pm-steel)" stroke="#6B7C92" />
          {[356, 616].map((x) => (
            <rect key={x} x={x} y="42" width="28" height="30" rx="3" fill="url(#pm-steel)" stroke="#8DA0B6" />
          ))}
          {/* pressure gauge */}
          <circle cx="702" cy="56" r="17" fill="#0E131A" stroke="#6B7C92" />
          <path d="M690 64A15 15 0 1 1 714 64" fill="none" stroke="#263244" strokeWidth="3" />
          <path className="pm-needle" style={{ transformOrigin: '702px 56px' }} d="M702 56L691 64" stroke="#F0A030" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M670 34H700V39" fill="none" stroke="#3A4859" strokeWidth="3" />

          {/* lower tool, ejector pins, lower platen */}
          {tr ? (
            <g>
              <rect x="400" y="168" width="200" height="38" fill="url(#pm-tool)" stroke="#6B7C92" />
              <rect x="414" y="168" width="60" height="16" fill="#0A0F16" />
              <rect x="526" y="168" width="60" height="16" fill="#0A0F16" />
              <rect x="474" y="168" width="52" height="5" fill="#0A0F16" />
            </g>
          ) : (
            <g>
              <rect x="400" y="160" width="200" height="46" fill="url(#pm-tool)" stroke="#6B7C92" />
              <rect x="421" y="160" width="158" height="26" fill="#0A0F16" />
            </g>
          )}
          <g className="pm-pins">
            {(tr ? [441, 553] : [445, 497, 549]).map((x) => (
              <rect key={x} x={x} y={tr ? 184 : 186} width="6" height="56" fill="#C9D3DF" />
            ))}
          </g>
          <rect x="338" y="206" width="324" height="20" rx="3" fill="url(#pm-steel)" stroke="#6B7C92" />
          {[372, 412, 452, 548, 588, 628].map((x) => (
            <rect key={x} className="pm-heater" x={x} y="213" width="18" height="6" rx="2" fill="#FF6A1A" />
          ))}

          {/* the material */}
          {tr ? (
            <g className="pm-strip">
              <rect className="pm-cav pm-cav-l" x="414" y="168" width="60" height="16" fill={HOT} />
              <rect className="pm-cav pm-cav-r" x="526" y="168" width="60" height="16" fill={HOT} />
              <rect className="pm-runner" x="474" y="168" width="52" height="5" fill={HOT} />
              <rect className="pm-cull" x="489" y="162" width="22" height="6" fill={HOT} />
              <path d="M404 178H596" stroke="#A9B8C9" strokeWidth="2" />
              {[436, 548].map((x) => (
                <g key={x}>
                  <rect x={x} y="172" width="16" height="6" fill="#1E293B" stroke="#64748B" />
                  <path d={`M${x} 174Q${x - 7} 170 ${x - 10} 178M${x + 16} 174Q${x + 23} 170 ${x + 26} 178`} fill="none" stroke="#FCD34D" strokeWidth="1" />
                </g>
              ))}
            </g>
          ) : (
            <g>
              <rect className="pm-charge" x="470" y="168" width="60" height="18" rx="2" fill={HOT} />
              <rect className="pm-flash" x="402" y="161" width="19" height="3" fill={HOT} />
              <rect className="pm-flash" x="579" y="161" width="19" height="3" fill={HOT} />
            </g>
          )}

          {/* right station: deflashing drum (compression) or degating (transfer) */}
          {tr ? (
            <g>
              <rect x="800" y="226" width="170" height="10" rx="3" fill="url(#pm-steel)" stroke="#6B7C92" />
              <path d="M816 236V256M954 236V256" stroke="#3A4859" strokeWidth="4" />
              <g>
                <path d="M812 204H958" stroke="#A9B8C9" strokeWidth="2" />
                <rect x="822" y="196" width="40" height="14" rx="2" fill={CURED} />
                <rect x="908" y="196" width="40" height="14" rx="2" fill={CURED} />
              </g>
              <g className="pm-degate">
                <rect x="862" y="196" width="46" height="5" fill={CURED} />
                <rect x="876" y="190" width="18" height="6" fill={CURED} />
              </g>
              <path d="M885 150V180" stroke="#6B7C92" strokeWidth="5" />
              <path className="pm-breaker" d="M872 180H898" stroke="#C9D3DF" strokeWidth="6" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <circle cx="885" cy="196" r="54" fill="#1A2330" stroke="#6B7C92" strokeWidth="2" />
              <g className="pm-drum" style={{ transformOrigin: '885px 196px' }}>
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <path key={a} d="M885 146V158" stroke="#6B7C92" strokeWidth="3" transform={`rotate(${a} 885 196)`} />
                ))}
              </g>
              <g className="pm-tumble" style={{ transformOrigin: '885px 196px' }}>
                {[[862, 214], [890, 222], [904, 200]].map(([x, y], i) => (
                  <rect key={i} x={x - 16} y={y - 5} width="32" height="10" rx="2" fill={CURED} transform={`rotate(${i * 25 - 20} ${x} ${y})`} />
                ))}
              </g>
              {[0, 1, 2].map((k) => (
                <circle key={k} className="pm-chip" style={{ animationDelay: `${k * 0.3}s` }} cx={872 + k * 12} cy="246" r="2" fill={HOT} />
              ))}
              <path d="M840 250L832 262M930 250L938 262" stroke="#3A4859" strokeWidth="4" />
            </g>
          )}
        </>
      }
    />
  );
}

const T = `${CYCLE}s`;
const CSS = `
.pm .pm-heater{animation:pm-heater 1.8s ease-in-out infinite alternate}
@keyframes pm-heater{from{fill:#B4461A}to{fill:#FFB020}}
.pm .pm-preheat{animation:pm-preheat 2s ease-in-out infinite alternate}
@keyframes pm-preheat{from{opacity:.05}to{opacity:.22}}
@media (prefers-reduced-motion: reduce){.pm *{animation:none!important}}
`;
const COMPRESSION_CSS = `
.pm .pm-platen{animation:pm-platen ${T} linear infinite}
@keyframes pm-platen{0%,16%{transform:translateY(0)}26%{transform:translateY(36px)}32%,52%{transform:translateY(44px)}55%{transform:translateY(38px)}58%,80%{transform:translateY(44px)}90%,100%{transform:translateY(0)}}
.pm .pm-needle{animation:pm-needle ${T} linear infinite}
@keyframes pm-needle{0%,24%{transform:rotate(0)}32%,52%{transform:rotate(150deg)}55%{transform:rotate(40deg)}58%,80%{transform:rotate(150deg)}86%,100%{transform:rotate(0)}}
.pm .pm-charge{transform-box:fill-box;transform-origin:50% 100%;animation:pm-charge ${T} linear infinite}
@keyframes pm-charge{0%,2%{opacity:0;transform:translate(-150px,-34px)}5%{opacity:1}10%{transform:translate(0,-34px)}13%{transform:none}26%{transform:none;fill:${HOT}}40%{transform:scale(2.633,1);fill:${HOT}}56%{fill:${HOT};transform:scale(2.633,1)}66%{fill:${CURED};transform:scale(2.633,1)}86%{transform:scale(2.633,1) translateY(0);opacity:1;fill:${CURED}}94%{transform:scale(2.633,1) translateY(-30px);opacity:1}100%{transform:scale(2.633,1) translateY(-30px);opacity:0;fill:${CURED}}}
.pm .pm-flash{animation:pm-flash ${T} linear infinite}
@keyframes pm-flash{0%,34%{opacity:0;fill:${HOT}}42%{opacity:1}56%{fill:${HOT}}66%{fill:${CURED};opacity:1}86%,100%{opacity:0;fill:${CURED}}}
.pm .pm-pins{animation:pm-pins ${T} linear infinite}
@keyframes pm-pins{0%,86%{transform:translateY(0)}94%,97%{transform:translateY(-30px)}100%{transform:translateY(0)}}
.pm .pm-drum,.pm .pm-tumble{animation:pm-rot 3.5s linear infinite}
@keyframes pm-rot{to{transform:rotate(360deg)}}
.pm .pm-chip{animation:pm-chip 1.2s linear infinite}
@keyframes pm-chip{0%{opacity:0;transform:translateY(-8px)}30%{opacity:1}100%{opacity:0;transform:translateY(10px)}}
`;
const TRANSFER_CSS = `
.pm .pm-platen{animation:pm-platen ${T} linear infinite}
@keyframes pm-platen{0%,4%{transform:translateY(0)}10%{transform:translateY(36px)}14%,80%{transform:translateY(44px)}90%,100%{transform:translateY(0)}}
.pm .pm-plunger{animation:pm-plunger ${T} linear infinite}
@keyframes pm-plunger{0%,26%{transform:translateY(0)}44%,82%{transform:translateY(31px)}92%,100%{transform:translateY(0)}}
.pm .pm-tablet{transform-box:fill-box;transform-origin:50% 100%;animation:pm-tablet ${T} linear infinite}
@keyframes pm-tablet{0%,14%{opacity:0;transform:translateY(-14px)}20%{opacity:1;transform:none}26%{transform:scaleY(1)}44%,100%{transform:scaleY(0);opacity:1}}
.pm .pm-needle{animation:pm-needle ${T} linear infinite}
@keyframes pm-needle{0%,8%{transform:rotate(0)}14%,80%{transform:rotate(110deg)}86%,100%{transform:rotate(0)}}
.pm .pm-cull{animation:pm-col ${T} linear infinite}
.pm .pm-runner{transform-box:fill-box;transform-origin:center;animation:pm-runner ${T} linear infinite}
@keyframes pm-runner{0%,28%{opacity:0;transform:scaleX(0);fill:${HOT}}33%{opacity:1;transform:scaleX(1)}56%{fill:${HOT}}66%,100%{fill:${CURED};opacity:1;transform:scaleX(1)}}
.pm .pm-cav{transform-box:fill-box;animation:pm-cav ${T} linear infinite}
.pm .pm-cav-l{transform-origin:100% 50%}
.pm .pm-cav-r{transform-origin:0% 50%}
@keyframes pm-cav{0%,32%{transform:scaleX(0);fill:${HOT}}44%{transform:scaleX(1)}56%{fill:${HOT}}66%,100%{fill:${CURED};transform:scaleX(1)}}
@keyframes pm-col{0%,38%{opacity:0;fill:${HOT}}44%{opacity:1}56%{fill:${HOT}}66%,100%{fill:${CURED};opacity:1}}
.pm .pm-strip{animation:pm-strip ${T} linear infinite}
@keyframes pm-strip{0%,88%{transform:translateY(0);opacity:1}94%,97%{transform:translateY(-26px);opacity:1}100%{transform:translateY(-26px);opacity:0}}
.pm .pm-pins{animation:pm-pins ${T} linear infinite}
@keyframes pm-pins{0%,88%{transform:translateY(0)}94%,97%{transform:translateY(-26px)}100%{transform:translateY(0)}}
.pm .pm-breaker{animation:pm-breaker 3s linear infinite}
@keyframes pm-breaker{0%,40%{transform:translateY(0)}50%,60%{transform:translateY(12px)}70%,100%{transform:translateY(0)}}
.pm .pm-degate{animation:pm-degate 3s linear infinite}
@keyframes pm-degate{0%,50%{transform:translateY(0);opacity:1}85%{transform:translateY(40px);opacity:0}100%{transform:translateY(0);opacity:0}}
`;

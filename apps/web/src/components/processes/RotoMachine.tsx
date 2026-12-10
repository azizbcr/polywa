import type { MachinePart, MachineSpot } from './MachineExplorer';
import { MachineExplorer } from './MachineExplorer';
import { PhaseCaption, phaseCss } from './PhaseCaption';

export type RotoMachineLabels = { title: string; does: string; watch: string; hint: string; stages: string[] };

const SPOTS: Record<string, MachineSpot> = {
  powder: { box: [24, 84, 104, 174], dot: [76, 74] },
  mould: { box: [158, 116, 134, 100], dot: [302, 124] },
  arm: { box: [166, 44, 632, 24], dot: [600, 56] },
  oven: { box: [344, 70, 232, 192], dot: [556, 92] },
  probe: { box: [868, 56, 126, 108], dot: [930, 182] },
  cooling: { box: [624, 70, 232, 192], dot: [836, 92] },
  unload: { box: [150, 236, 150, 30], dot: [312, 252] },
};

/** Cycle windows (percent): load, heat and stick, melt and densify, cool, demould. */
const WINDOWS: [number, number][] = [[0, 14], [14, 38], [38, 58], [58, 86], [86, 100]];
const CYCLE = 12;
const L = 225;
const Y = 166;
const TO_OVEN = 235;
const TO_COOL = 515;

/**
 * One arm of a carousel rotomoulding machine: powder is poured into the open mould at the load station, the arm
 * carries the closed mould into the oven where it turns about two axes (rotation plus a periodic squash for the
 * second axis) while the loose powder pool shrinks and a melt skin builds up on the wall, then into the cooling
 * chamber where fans and mist cool the skin, and back to the station where the lid opens and the part is lifted
 * out. The internal air temperature curve draws itself in step. CSS keyframes only.
 */
export function RotoMachine({ parts, labels }: { parts: MachinePart[]; labels: RotoMachineLabels }) {
  return (
    <MachineExplorer
      parts={parts}
      labels={labels}
      spots={SPOTS}
      viewBox="0 0 1000 280"
      className="rm"
      art={
        <>
          <style>{CSS + phaseCss('rm', WINDOWS, CYCLE)}</style>
          <defs>
            <linearGradient id="rm-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7A8BA1" />
              <stop offset="0.5" stopColor="#4A5869" />
              <stop offset="1" stopColor="#2A3545" />
            </linearGradient>
            <linearGradient id="rm-oven" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2A1D18" />
              <stop offset="1" stopColor="#4A2414" />
            </linearGradient>
            <linearGradient id="rm-cool" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#13263A" />
              <stop offset="1" stopColor="#0F1E2E" />
            </linearGradient>
          </defs>

          <PhaseCaption prefix="rm" stages={labels.stages} x={30} y={30} />
          <path d="M14 264H990" stroke="#263244" />

          {/* pulveriser: hopper, disc mill, powder bin */}
          <path d="M42 92H110L96 120H56Z" fill="#2B3747" stroke="#6B7C92" />
          <circle cx="62" cy="100" r="3" fill="#9CB6D3" />
          <circle cx="76" cy="104" r="3" fill="#9CB6D3" />
          <circle cx="90" cy="99" r="3" fill="#9CB6D3" />
          <rect x="52" y="120" width="48" height="46" rx="5" fill="url(#rm-steel)" stroke="#6B7C92" />
          <g className="rm-disc" style={{ transformOrigin: '76px 143px' }}>
            <circle cx="76" cy="143" r="14" fill="#2A3545" stroke="#A9B8C9" />
            <path d="M76 129V157M62 143H90M66 133L86 153M86 133L66 153" stroke="#A9B8C9" strokeOpacity="0.6" />
          </g>
          <path d="M70 166V198H82V166" fill="#2B3747" stroke="#6B7C92" />
          <path className="rm-fines" d="M76 170V214" stroke="#E8EEF5" strokeWidth="3" strokeDasharray="1 5" strokeLinecap="round" />
          <path d="M36 214H116V256H36Z" fill="#1A2330" stroke="#6B7C92" />
          <path d="M42 256Q76 222 110 256Z" fill="#C9D3DF" fillOpacity="0.85" />

          {/* rail of the carousel arm */}
          <rect x="168" y="54" width="628" height="6" rx="3" fill="#2B3747" stroke="#6B7C92" />

          {/* load / unload station */}
          <rect x="160" y="250" width="130" height="8" rx="3" fill="#2B3747" stroke="#6B7C92" />
          <path d="M150 84H184M150 84V250" stroke="#3A4859" strokeWidth="3" />
          <path d="M186 80H222L210 98H198Z" fill="#2B3747" stroke="#6B7C92" />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} className="rm-drop" style={{ animationDelay: `${k * 0.12}s` }} cx={200 + (k % 2) * 8} cy="102" r="2.6" fill="#E8EEF5" />
          ))}

          {/* oven body (back) */}
          <rect x="350" y="76" width="220" height="180" rx="8" fill="url(#rm-oven)" stroke="#7C4A30" />
          <rect className="rm-heat" x="356" y="82" width="208" height="168" rx="6" fill="#FF6A1A" />
          {[380, 420, 460, 500, 540].map((x, i) => (
            <path key={x} className="rm-flame" style={{ animationDelay: `${i * 0.17}s`, transformOrigin: `${x}px 250px` }} d={`M${x - 7} 250Q${x} 228 ${x + 7} 250Z`} fill="#FFB020" />
          ))}
          {[0, 1, 2].map((k) => (
            <path key={k} className="rm-wave" style={{ animationDelay: `${k * 0.35}s` }} d={`M${372 + k * 80} 236q6 -10 0 -20q-6 -10 0 -20`} fill="none" stroke="#FFB020" strokeOpacity="0.35" strokeWidth="2" />
          ))}

          {/* cooling chamber (back) */}
          <rect x="630" y="76" width="220" height="180" rx="8" fill="url(#rm-cool)" stroke="#2F5577" />
          {[652, 828].map((x) => (
            <g key={x}>
              <circle cx={x} cy="110" r="18" fill="#0E131A" stroke="#4C7BA6" />
              <g className="rm-fan" style={{ transformOrigin: `${x}px 110px` }}>
                {[0, 120, 240].map((a) => (
                  <path key={a} d={`M${x} 110q12 -4 14 -14q-10 2 -14 14Z`} transform={`rotate(${a} ${x} 110)`} fill="#7DD3FC" fillOpacity="0.8" />
                ))}
              </g>
            </g>
          ))}
          {[0, 1, 2, 3].map((k) => (
            <path key={k} className="rm-mist" style={{ animationDelay: `${k * 0.2}s` }} d={k < 2 ? `M672 ${120 + k * 22}L${712 + k * 6} ${150 + k * 18}` : `M808 ${120 + (k - 2) * 22}L${768 - (k - 2) * 6} ${150 + (k - 2) * 18}`} stroke="#7DD3FC" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
          ))}

          {/* the travelling arm: trolley, spindle, probe, mould */}
          <g transform={`translate(${L} ${Y})`}>
            <g className="rm-travel">
              <rect x="-24" y="-114" width="48" height="12" rx="3" fill="url(#rm-steel)" stroke="#6B7C92" />
              <path d="M0 -102V0" stroke="#5A6B81" strokeWidth="5" />
              {/* internal air temperature probe on the spindle */}
              <rect x="-9" y="-84" width="18" height="14" rx="3" fill="#0E131A" stroke="#22D3EE" />
              <path d="M0 -84V-94" stroke="#22D3EE" strokeWidth="1.5" />
              <path className="rm-radio" d="M6 -96q5 4 0 9M10 -99q9 7 0 15" fill="none" stroke="#22D3EE" strokeWidth="1.5" />
              {/* loose powder pool (stays at the bottom) */}
              <ellipse className="rm-pool" cx="0" cy="10" rx="30" ry="5" fill="#E8EEF5" />
              <g className="rm-tilt">
                <g className="rm-spin">
                  <path className="rm-lower" d="M-60 0V22Q-60 40 -42 40H42Q60 40 60 22V0Z" fill="url(#rm-steel)" stroke="#8DA0B6" fillOpacity="0.55" />
                  <path className="rm-lid" d="M-60 0V-22Q-60 -40 -42 -40H42Q60 -40 60 -22V0Z" fill="url(#rm-steel)" stroke="#8DA0B6" fillOpacity="0.55" />
                  <rect className="rm-hot" x="-60" y="-40" width="120" height="80" rx="18" fill="#FF6A1A" />
                  <rect className="rm-skin" x="-54" y="-34" width="108" height="68" rx="14" fill="#5B9BFF" fillOpacity="0" stroke="#FF8A2A" strokeWidth="5" />
                  <path d="M-66 0H66" stroke="#C9D3DF" strokeWidth="2" />
                </g>
              </g>
            </g>
          </g>

          {/* oven and chamber fronts (frames only, so the mould shows through) */}
          <rect x="350" y="76" width="220" height="180" rx="8" fill="none" stroke="#C2410C" strokeOpacity="0.7" strokeWidth="2" />
          <rect x="630" y="76" width="220" height="180" rx="8" fill="none" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="2" />

          {/* internal air temperature, drawn in step */}
          <rect x="876" y="62" width="112" height="96" rx="6" fill="#0E131A" stroke="#263244" />
          <path d="M886 72V148H980" fill="none" stroke="#3A4859" />
          <path d="M886 140L906 122L914 118L922 106L934 90L944 82L952 92L962 116L980 134" fill="none" stroke="#263244" strokeWidth="2.5" />
          <path className="rm-curve" pathLength="100" d="M886 140L906 122L914 118L922 106L934 90L944 82L952 92L962 116L980 134" fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeDasharray="100" />
          <circle cx="944" cy="82" r="3" fill="#F0A030" className="rm-peak" />
        </>
      }
    />
  );
}

const T = `${CYCLE}s`;
const CSS = `
.rm .rm-disc,.rm .rm-fan{animation:rm-rot .9s linear infinite}
.rm .rm-fan{animation-duration:.6s}
@keyframes rm-rot{to{transform:rotate(360deg)}}
.rm .rm-fines{animation:rm-fines 1s linear infinite}
@keyframes rm-fines{to{stroke-dashoffset:-12}}
.rm .rm-drop{animation:rm-drop ${T} linear infinite}
@keyframes rm-drop{0%,2%{opacity:0;transform:translateY(0)}3%{opacity:1}8%{opacity:1;transform:translateY(58px)}9%,100%{opacity:0;transform:translateY(58px)}}
.rm .rm-travel{animation:rm-travel ${T} ease-in-out infinite}
@keyframes rm-travel{0%,10%{transform:translateX(0)}14%,56%{transform:translateX(${TO_OVEN}px)}60%,82%{transform:translateX(${TO_COOL}px)}88%,100%{transform:translateX(0)}}
.rm .rm-spin{animation:rm-spin ${T} linear infinite}
@keyframes rm-spin{0%,14%{transform:rotate(0)}82%,100%{transform:rotate(720deg)}}
.rm .rm-tilt{animation:rm-tilt ${T} ease-in-out infinite}
@keyframes rm-tilt{0%,14%{transform:scaleY(1)}22%{transform:scaleY(.55)}31%{transform:scaleY(1)}40%{transform:scaleY(.55)}49%{transform:scaleY(1)}58%{transform:scaleY(.55)}67%{transform:scaleY(1)}75%{transform:scaleY(.55)}82%,100%{transform:scaleY(1)}}
.rm .rm-lid{animation:rm-lid ${T} ease-in-out infinite}
@keyframes rm-lid{0%,7%{transform:translate(62px,-46px)}11%,86%{transform:translate(0,0)}91%,100%{transform:translate(62px,-46px)}}
.rm .rm-pool{transform-box:fill-box;transform-origin:center;animation:rm-pool ${T} linear infinite}
@keyframes rm-pool{0%,3%{opacity:0;transform:scaleX(.3)}9%,20%{opacity:.9;transform:scaleX(1)}34%{opacity:.6;transform:scaleX(.5)}44%,100%{opacity:0;transform:scaleX(.1)}}
.rm .rm-skin{transform-box:view-box;animation:rm-skin ${T} linear infinite}
@keyframes rm-skin{0%,18%{opacity:0;stroke:#FF8A2A;transform:translateY(0);fill-opacity:0}40%,58%{opacity:1;stroke:#FF8A2A;fill-opacity:0}80%{stroke:#9CB6D3;fill-opacity:.15}88%{opacity:1;stroke:#9CB6D3;fill-opacity:.15;transform:translateY(0)}97%{opacity:1;transform:translateY(-46px)}100%{opacity:0;stroke:#9CB6D3;transform:translateY(-46px)}}
.rm .rm-hot{animation:rm-hot ${T} linear infinite}
@keyframes rm-hot{0%,14%{opacity:0}44%,56%{opacity:.32}76%,100%{opacity:0}}
.rm .rm-heat{animation:rm-heat 2.4s ease-in-out infinite alternate}
@keyframes rm-heat{from{opacity:.04}to{opacity:.13}}
.rm .rm-flame{animation:rm-flame .5s ease-in-out infinite alternate}
@keyframes rm-flame{from{transform:scaleY(.7);fill:#FF6A1A}to{transform:scaleY(1.15);fill:#FFB020}}
.rm .rm-wave{animation:rm-wave 1.6s linear infinite}
@keyframes rm-wave{0%{opacity:0;transform:translateY(0)}40%{opacity:1}100%{opacity:0;transform:translateY(-50px)}}
.rm .rm-mist{animation:rm-mist .9s linear infinite}
@keyframes rm-mist{to{stroke-dashoffset:-16}}
.rm .rm-radio{animation:rm-radio ${T} linear infinite}
@keyframes rm-radio{0%,14%{opacity:0}16%,84%{opacity:1}86%,100%{opacity:0}}
.rm .rm-curve{animation:rm-curve ${T} linear infinite}
@keyframes rm-curve{0%,14%{stroke-dashoffset:100}58%{stroke-dashoffset:42}86%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:100}}
.rm .rm-peak{animation:rm-peak ${T} linear infinite}
@keyframes rm-peak{0%,52%{opacity:0}56%,96%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.rm *{animation:none!important}.rm .rm-skin{opacity:1}}
`;

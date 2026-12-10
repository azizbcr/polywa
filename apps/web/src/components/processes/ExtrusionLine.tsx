'use client';

import { useState } from 'react';

export type ExtrusionLinePart = { key: string; name: string; does: string; watch: string };
export type ExtrusionLineLabels = { title: string; does: string; watch: string; zones: [string, string, string]; hint: string };

/** Bounding boxes (viewBox units) used to highlight the selected section, and where its number sits. */
const SPOTS: Record<string, { box: [number, number, number, number]; dot: [number, number] }> = {
  hopper: { box: [62, 24, 96, 112], dot: [168, 42] },
  barrel: { box: [80, 108, 444, 94], dot: [436, 92] },
  screw: { box: [90, 130, 428, 50], dot: [62, 155] },
  screen: { box: [518, 122, 18, 66], dot: [527, 104] },
  die: { box: [532, 118, 56, 74], dot: [566, 104] },
  calibrator: { box: [604, 106, 120, 98], dot: [664, 90] },
  bath: { box: [730, 106, 116, 98], dot: [788, 90] },
  puller: { box: [852, 110, 68, 90], dot: [886, 92] },
  cutter: { box: [926, 78, 50, 92], dot: [982, 100] },
};

/**
 * Side view of a pipe extrusion line, left to right: hopper, barrel with turning screw (feed, compression and
 * metering zones), screen pack, die, vacuum calibrator, spray bath, haul-off belts and saw. The melt glows
 * from the barrel to the bath and cools to steel blue. Each section has a numbered button; picking one
 * outlines it and explains it below. Motion is CSS only and stops with reduced motion.
 */
export function ExtrusionLine({ parts, labels }: { parts: ExtrusionLinePart[]; labels: ExtrusionLineLabels }) {
  const [active, setActive] = useState(parts[0]?.key ?? 'hopper');
  const part = parts.find((p) => p.key === active) ?? parts[0];
  const idx = parts.findIndex((p) => p.key === active);
  const hl = SPOTS[active];

  return (
    <figure className="el overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(130%_100%_at_50%_30%,#142235_0%,#0A0F16_75%)]">
      <style>{CSS}</style>
      <svg viewBox="0 0 1000 260" role="img" aria-label={`${labels.title}: ${parts.map((p) => p.name).join(', ')}`} className="block w-full">
        <defs>
          <linearGradient id="el-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5A6B81" />
            <stop offset="0.5" stopColor="#3A4859" />
            <stop offset="1" stopColor="#222D3B" />
          </linearGradient>
          <linearGradient id="el-channel" x1="90" y1="0" x2="516" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3B4757" />
            <stop offset="0.35" stopColor="#5B4A44" />
            <stop offset="0.62" stopColor="#E0612A" />
            <stop offset="1" stopColor="#FFA43C" />
          </linearGradient>
          <linearGradient id="el-extrudate" x1="586" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FF9A3C" />
            <stop offset="0.12" stopColor="#F06A2A" />
            <stop offset="0.38" stopColor="#8A5A62" />
            <stop offset="0.6" stopColor="#4B6A8C" />
            <stop offset="1" stopColor="#6E8FB2" />
          </linearGradient>
          <linearGradient id="el-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22D3EE" stopOpacity="0.05" />
            <stop offset="1" stopColor="#22D3EE" stopOpacity="0.22" />
          </linearGradient>
          <clipPath id="el-bore">
            <rect x="92" y="132" width="424" height="46" />
          </clipPath>
          <filter id="el-glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* floor line */}
        <path d="M20 232H990" stroke="#263244" strokeWidth="1" />

        {/* hopper + throat */}
        <path d="M66 28H154L124 96H96Z" fill="url(#el-steel)" stroke="#6B7C92" strokeWidth="1" />
        <rect x="98" y="96" width="24" height="16" fill="#2B3747" />
        <g fill="#C9D3DF">
          {[[88, 44], [104, 40], [120, 46], [136, 42], [96, 58], [112, 56], [128, 60], [104, 72], [118, 74], [110, 86]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" opacity="0.85" />
          ))}
        </g>
        <g className="el-drop" fill="#C9D3DF">
          <circle cx="110" cy="100" r="3" />
          <circle cx="106" cy="92" r="2.6" style={{ animationDelay: '0.3s' }} />
        </g>

        {/* barrel */}
        <rect x="80" y="120" width="444" height="70" rx="6" fill="url(#el-steel)" stroke="#6B7C92" strokeWidth="1" />
        {/* heater bands */}
        {[150, 232, 314, 396, 470].map((x, i) => (
          <rect key={x} className="el-heat" style={{ animationDelay: `${i * 0.35}s` }} x={x} y="112" width="36" height="86" rx="4" fill="#4A2F24" stroke="#8A4A2E" strokeWidth="1" />
        ))}
        {/* bore with melt channel */}
        <rect x="92" y="132" width="424" height="46" fill="url(#el-channel)" />
        <g clipPath="url(#el-bore)">
          <g className="el-pellets" fill="#C9D3DF" opacity="0.75">
            {[100, 122, 144, 166, 188, 210, 232, 254].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={i % 2 ? 138 : 172} r="3" />
                <circle cx={x + 10} cy={i % 2 ? 171 : 139} r="3" />
              </g>
            ))}
          </g>
          {/* screw root: deep channel in feed, shallow in metering */}
          <path d="M80 149H240L380 141H520V169H380L240 161H80Z" fill="url(#el-steel)" />
          <g className="el-flights">
            {Array.from({ length: 19 }, (_, i) => 60 + i * 26).map((x) => (
              <path key={x} d={`M${x} 132L${x + 12} 178`} stroke="#8DA0B6" strokeWidth="4" strokeLinecap="round" />
            ))}
          </g>
        </g>
        {/* zone brackets */}
        <g fontSize="11" fill="#93A3B5" textAnchor="middle" fontFamily="var(--font-text), system-ui, sans-serif">
          <path d="M94 200V205H238V200" stroke="#5B9BFF" fill="none" />
          <text x="166" y="222">{labels.zones[0]}</text>
          <path d="M242 200V205H378V200" stroke="#F0A030" fill="none" />
          <text x="310" y="222">{labels.zones[1]}</text>
          <path d="M382 200V205H514V200" stroke="#FF7A3C" fill="none" />
          <text x="448" y="222">{labels.zones[2]}</text>
        </g>

        {/* screen pack */}
        <rect x="520" y="126" width="12" height="58" fill="#2B3747" stroke="#6B7C92" strokeWidth="1" />
        {[129, 135, 141, 147, 153, 159, 165, 171, 177].map((y) => (
          <path key={y} d={`M521 ${y}H531`} stroke="#93A3B5" strokeWidth="1" />
        ))}

        {/* die */}
        <path d="M532 120L586 138V172L532 190Z" fill="url(#el-steel)" stroke="#6B7C92" strokeWidth="1" />
        <path d="M532 146L586 148V162L532 164Z" fill="#E86A2A" opacity="0.85" />

        {/* extrudate (pipe, side view) */}
        <rect x="586" y="143" width="414" height="24" fill="url(#el-extrudate)" />
        <rect x="586" y="143" width="414" height="3" fill="#ffffff" opacity="0.12" />
        <path className="el-move" d="M586 155H1000" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="3 21" />
        <path d="M586 155H700" stroke="#FFB020" strokeWidth="10" opacity="0.25" filter="url(#el-glow)" />

        {/* vacuum calibrator */}
        <rect x="606" y="108" width="116" height="94" rx="6" fill="url(#el-water)" stroke="#2F5D74" strokeWidth="1.2" />
        <rect x="606" y="138" width="22" height="34" fill="#3A4859" opacity="0.9" />
        {[[640, 196], [672, 198], [700, 194], [656, 192], [688, 197]].map(([x, y], i) => (
          <circle key={x} className="el-bubble" style={{ animationDelay: `${i * 0.45}s` }} cx={x} cy={y} r="2.4" fill="none" stroke="#7DD3FC" strokeWidth="1" />
        ))}
        <text x="664" y="124" fontSize="10" fill="#7DD3FC" textAnchor="middle" fontFamily="var(--font-mono), monospace">−p</text>

        {/* spray bath */}
        <rect x="732" y="108" width="112" height="94" rx="6" fill="url(#el-water)" stroke="#2F5D74" strokeWidth="1.2" />
        {[748, 770, 792, 814, 834].map((x, i) => (
          <g key={x} className="el-spray" style={{ animationDelay: `${i * 0.18}s` }}>
            <path d={`M${x} 116v6`} stroke="#7DD3FC" strokeWidth="1.6" strokeLinecap="round" />
            <path d={`M${x - 4} 124v5`} stroke="#7DD3FC" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        ))}
        <path d="M736 190H840" stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1.2" className="el-wave" />

        {/* haul-off belts */}
        {[118, 170].map((y) => (
          <g key={y}>
            <rect x="854" y={y} width="64" height="22" rx="11" fill="#1C2532" stroke="#6B7C92" strokeWidth="1" />
            <rect x="858" y={y + 4} width="56" height="14" rx="7" fill="none" stroke="#93A3B5" strokeWidth="2.4" strokeDasharray="3 4" className={y === 118 ? 'el-tread' : 'el-tread-r'} />
          </g>
        ))}

        {/* saw */}
        <g className="el-saw-arm">
          <path d="M951 82V98" stroke="#6B7C92" strokeWidth="3" />
          <g className="el-saw" style={{ transformOrigin: '951px 116px' }}>
            <circle cx="951" cy="116" r="17" fill="#2B3747" stroke="#C9D3DF" strokeWidth="1.5" strokeDasharray="3 2.4" />
            <circle cx="951" cy="116" r="4" fill="#93A3B5" />
          </g>
        </g>

        {/* highlight of the selected section */}
        {hl && (
          <rect
            key={active}
            className="el-hl"
            x={hl.box[0]}
            y={hl.box[1]}
            width={hl.box[2]}
            height={hl.box[3]}
            rx="8"
            fill="#22D3EE"
            fillOpacity="0.06"
            stroke="#22D3EE"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        )}

        {/* numbered buttons */}
        {parts.map((p, i) => {
          const s = SPOTS[p.key];
          if (!s) return null;
          const on = p.key === active;
          return (
            <g
              key={p.key}
              role="button"
              tabIndex={0}
              aria-label={p.name}
              aria-pressed={on}
              onClick={() => setActive(p.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActive(p.key);
                }
              }}
              className="el-dot cursor-pointer outline-none"
            >
              {!on && <circle cx={s.dot[0]} cy={s.dot[1]} r="15" className="el-ping" fill="#22D3EE" opacity="0" />}
              <circle cx={s.dot[0]} cy={s.dot[1]} r="11" fill={on ? '#22D3EE' : '#0E131A'} stroke="#22D3EE" strokeWidth="1.6" />
              <text x={s.dot[0]} y={s.dot[1] + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill={on ? '#06111F' : '#22D3EE'} fontFamily="var(--font-mono), monospace">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className="border-t border-white/10 bg-[#0E131A]/80 p-4 sm:p-5">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-3" role="tablist" aria-label={labels.title}>
          {parts.map((p, i) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={p.key === active}
              onClick={() => setActive(p.key)}
              className={`shrink-0 rounded-full border px-3 py-1 text-sm transition ${p.key === active ? 'border-teal bg-teal/15 text-teal' : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'}`}
            >
              <span className="mr-1.5 font-mono text-xs opacity-70">{i + 1}</span>
              {p.name}
            </button>
          ))}
        </div>
        {part && (
          <div key={part.key} className="el-card grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" role="tabpanel">
            <div>
              <p className="font-display text-xl font-bold text-white">
                <span className="mr-2 font-mono text-base text-teal">{idx + 1}</span>
                {part.name}
              </p>
              <p className="mt-1 text-xs font-semibold text-teal">{labels.does}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-white/85">{part.does}</p>
            </div>
            <div className="rounded-lg border border-[#F0A030]/30 bg-[#F0A030]/[0.07] p-3.5">
              <p className="text-xs font-semibold text-[#F5B544]">{labels.watch}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-white/85">{part.watch}</p>
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-white/45">{labels.hint}</p>
      </figcaption>
    </figure>
  );
}

const CSS = `
.el .el-drop circle{animation:el-drop 1.1s linear infinite}
@keyframes el-drop{0%{transform:translateY(-10px);opacity:0}25%{opacity:1}100%{transform:translateY(30px);opacity:0}}
.el .el-heat{animation:el-heat 2.4s ease-in-out infinite}
@keyframes el-heat{0%,100%{fill:#4A2F24}50%{fill:#7A3A22}}
.el .el-flights{animation:el-flights .7s linear infinite}
@keyframes el-flights{to{transform:translateX(26px)}}
.el .el-pellets{animation:el-pellets 1.4s linear infinite}
@keyframes el-pellets{to{transform:translateX(22px)}}
.el .el-move{animation:el-move .8s linear infinite}
@keyframes el-move{to{stroke-dashoffset:-24}}
.el .el-bubble{animation:el-bubble 2.2s ease-in infinite}
@keyframes el-bubble{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(-60px);opacity:0}}
.el .el-spray{animation:el-spray .9s linear infinite}
@keyframes el-spray{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(18px);opacity:0}}
.el .el-wave{animation:el-wave 1.6s ease-in-out infinite alternate}
@keyframes el-wave{to{transform:translateY(-3px)}}
.el .el-tread{animation:el-tread .5s linear infinite}
.el .el-tread-r{animation:el-tread .5s linear infinite reverse}
@keyframes el-tread{to{stroke-dashoffset:-7}}
.el .el-saw{animation:el-saw .6s linear infinite}
@keyframes el-saw{to{transform:rotate(360deg)}}
.el .el-saw-arm{animation:el-cut 3.2s ease-in-out infinite}
@keyframes el-cut{0%,60%,100%{transform:translateY(-14px)}72%,82%{transform:translateY(12px)}}
.el .el-hl{animation:el-hl .35s ease-out}
@keyframes el-hl{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}
.el .el-hl{transform-box:fill-box;transform-origin:center}
.el .el-ping{animation:el-ping 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes el-ping{0%{opacity:.35;transform:scale(.7)}70%,100%{opacity:0;transform:scale(1.5)}}
.el .el-dot:focus-visible circle:last-of-type{stroke-width:3}
.el .el-card{animation:el-card .3s ease-out}
@keyframes el-card{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.el *{animation:none!important}}
`;

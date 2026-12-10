/**
 * Looping cross-section of one injection moulding cycle that ends in flash: the mould closes, the screw pushes
 * melt through the sprue into the cavity, melt squeezes out along the parting line, the part cools and is
 * ejected with thin fins where the mould halves meet. Pure SVG + CSS keyframes (no JS); with reduced motion
 * it shows the ejected part only.
 */
export function FlashAnimation({ labels, className = '' }: { labels: { title: string; close: string; inject: string; flash: string; eject: string; fin: string }; className?: string }) {
  const steps = [labels.close, labels.inject, labels.flash, labels.eject];
  return (
    <figure className={`fa overflow-hidden rounded-xl border border-white/10 bg-[#0B1017] ${className}`}>
      <style>{CSS}</style>
      <svg viewBox="0 0 480 230" role="img" aria-label={`${labels.title}: ${steps.join(', ')}`} className="block w-full">
        <defs>
          <linearGradient id="fa-steel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B4A5E" />
            <stop offset="1" stopColor="#243041" />
          </linearGradient>
          <linearGradient id="fa-hot" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#F97316" />
            <stop offset="1" stopColor="#FBBF24" />
          </linearGradient>
          <pattern id="fa-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke="#FFFFFF" strokeOpacity="0.04" />
          </pattern>
        </defs>
        <rect width="480" height="230" fill="url(#fa-grid)" />

        {/* Injection unit: barrel, heater bands, screw, nozzle. */}
        <rect x="14" y="94" width="140" height="32" rx="4" fill="url(#fa-steel)" stroke="#4B5B70" />
        {[34, 64, 94, 124].map((x) => <rect key={x} x={x} y="90" width="14" height="40" rx="2" fill="#7C2D12" opacity="0.75" />)}
        <g className="fa-screw">
          <rect x="20" y="104" width="112" height="12" rx="2" fill="#1A2330" />
          <path d="M28 104l8 12M44 104l8 12M60 104l8 12M76 104l8 12M92 104l8 12M108 104l8 12" stroke="#5B6B80" strokeWidth="3" />
        </g>
        <path d="M154 100h12l8 6v8l-8 6h-12z" fill="url(#fa-steel)" stroke="#4B5B70" />

        {/* Fixed mould half with sprue and the left half of the cavity. */}
        <rect x="174" y="34" width="76" height="152" rx="3" fill="url(#fa-steel)" stroke="#4B5B70" />
        <rect x="174" y="106" width="40" height="8" fill="#0B1017" />
        <rect x="212" y="78" width="38" height="64" fill="#0B1017" />
        <rect className="fa-sprue" x="174" y="106" width="40" height="8" fill="url(#fa-hot)" />

        {/* Moving mould half with the right half of the cavity. */}
        <g className="fa-moving">
          <rect x="250" y="34" width="76" height="152" rx="3" fill="url(#fa-steel)" stroke="#4B5B70" />
          <rect x="250" y="78" width="38" height="64" fill="#0B1017" />
          <rect x="326" y="96" width="34" height="28" rx="2" fill="#1A2330" stroke="#4B5B70" />
        </g>

        {/* The moulding: melt fills from the gate, cools, then leaves with the moving half and is ejected. */}
        <g className="fa-part">
          <g className="fa-flash" fill="#FBBF24">
            <path d="M248.5 78V62l1.5-4 1.5 4V78z" />
            <path d="M248.5 142v16l1.5 4 1.5-4V142z" />
            <path d="M244 78l-3-5h18l-3 5z" opacity="0.6" />
            <path d="M244 142l-3 5h18l-3-5z" opacity="0.6" />
          </g>
          <rect className="fa-cold" x="212" y="78" width="76" height="64" rx="3" fill="#22D3EE" />
          <rect className="fa-melt" x="212" y="78" width="76" height="64" rx="3" fill="url(#fa-hot)" />
        </g>

        {/* Callout on the fins once the part is out. */}
        <g className="fa-callout">
          <circle className="fa-ring" cx="307" cy="79" r="9" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <circle className="fa-ring" cx="314" cy="176" r="9" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <path d="M316 72l20-22h26" fill="none" stroke="#FBBF24" strokeWidth="1.5" />
          <text x="340" y="44" fill="#FBBF24" fontSize="14" fontWeight="700" fontFamily="var(--font-display, sans-serif)">{labels.fin}</text>
        </g>

        {/* Parting line marker. */}
        <path d="M250 24v8M250 188v8" stroke="#93A3B5" strokeDasharray="2 3" />
      </svg>
      <figcaption className="relative h-11 border-t border-white/10 px-4 text-sm text-white/80">
        {steps.map((s, i) => (
          <span key={s} className={`fa-cap fa-cap${i} absolute inset-x-4 top-1/2 flex -translate-y-1/2 items-center gap-2`}>
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-semibold text-teal">{i + 1}</span>
            {s}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

const D = '8s';
const CSS = `
.fa .fa-moving,.fa .fa-part,.fa .fa-screw,.fa .fa-sprue,.fa .fa-melt,.fa .fa-cold,.fa .fa-flash,.fa .fa-callout,.fa .fa-ring,.fa .fa-cap{animation-duration:${D};animation-iteration-count:infinite;animation-timing-function:ease-in-out;transform-box:fill-box}
.fa .fa-moving{animation-name:fa-moving}
@keyframes fa-moving{0%,2%{transform:translateX(120px)}14%,58%{transform:translateX(0)}68%,100%{transform:translateX(120px)}}
.fa .fa-screw{animation-name:fa-screw}
@keyframes fa-screw{0%,15%{transform:translateX(0)}40%,58%{transform:translateX(22px)}75%,100%{transform:translateX(0)}}
.fa .fa-sprue{transform-origin:left center;animation-name:fa-sprue}
@keyframes fa-sprue{0%,15%{transform:scaleX(0);opacity:1}20%,56%{transform:scaleX(1);opacity:1}62%,100%{transform:scaleX(1);opacity:0}}
.fa .fa-melt{transform-origin:left center;animation-name:fa-melt}
@keyframes fa-melt{0%,19%{transform:scaleX(0);opacity:1}38%,50%{transform:scaleX(1);opacity:1}58%,100%{transform:scaleX(1);opacity:0}}
.fa .fa-cold{transform-origin:left center;animation-name:fa-cold}
@keyframes fa-cold{0%,49%{opacity:0}57%,100%{opacity:1}}
.fa .fa-flash{animation-name:fa-flash}
@keyframes fa-flash{0%,36%{opacity:0}44%,100%{opacity:1}}
.fa .fa-part{animation-name:fa-part}
@keyframes fa-part{0%,58%{transform:translateX(0);opacity:1}68%,70%{transform:translateX(120px);opacity:1}80%,92%{transform:translate(60px,16px) rotate(-5deg);opacity:1}97%{transform:translate(60px,16px) rotate(-5deg);opacity:0}98%,100%{transform:translateX(0);opacity:0}}
.fa .fa-callout{animation-name:fa-callout}
@keyframes fa-callout{0%,78%{opacity:0}82%,92%{opacity:1}96%,100%{opacity:0}}
.fa .fa-ring{transform-origin:center;animation-name:fa-ring;animation-duration:1.2s}
@keyframes fa-ring{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.6);opacity:0}}
.fa .fa-cap{opacity:0;animation-name:fa-cap}
.fa .fa-cap0{animation-name:fa-cap0}.fa .fa-cap1{animation-name:fa-cap1}.fa .fa-cap2{animation-name:fa-cap2}.fa .fa-cap3{animation-name:fa-cap3}
@keyframes fa-cap0{0%,13%{opacity:1}15%,100%{opacity:0}}
@keyframes fa-cap1{0%,13%{opacity:0}15%,35%{opacity:1}37%,100%{opacity:0}}
@keyframes fa-cap2{0%,35%{opacity:0}37%,57%{opacity:1}59%,100%{opacity:0}}
@keyframes fa-cap3{0%,57%{opacity:0}59%,97%{opacity:1}99%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){
.fa *{animation:none!important}
.fa .fa-moving{transform:translateX(120px)}
.fa .fa-part{transform:translate(60px,16px) rotate(-5deg)}
.fa .fa-melt,.fa .fa-sprue,.fa .fa-cap0,.fa .fa-cap1,.fa .fa-cap2{opacity:0}
.fa .fa-cap3,.fa .fa-callout{opacity:1}
}
`;

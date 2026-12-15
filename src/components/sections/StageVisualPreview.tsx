import type { ReactNode } from 'react';

export type PlannerPresetId = 'individual' | 'startup' | 'food' | 'expansion' | 'digital';

/**
 * Compact navy + gold 3D-styled SVG visual for each Interactive Stage Planner preset.
 * Pure inline SVG for instant paint and zero bundle/network overhead.
 */
export function StageVisualPreview({ presetId }: { presetId: PlannerPresetId }) {
  return (
    <div
      className="relative flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-champagne/35 bg-gradient-to-br from-[#0D213D] via-[#081529] to-[#050E1C] p-2 shadow-[inset_0_1px_0_rgba(232,202,140,0.22),0_12px_28px_-10px_rgba(0,0,0,0.65)] sm:h-24 sm:w-44"
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-champagne/15 blur-xl" />
      <svg viewBox="0 0 180 96" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id="svp-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3DA9E" />
            <stop offset="55%" stopColor="#C9A66B" />
            <stop offset="100%" stopColor="#8F6E36" />
          </linearGradient>
          <linearGradient id="svp-navy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3D6B" />
            <stop offset="100%" stopColor="#0B192E" />
          </linearGradient>
        </defs>

        {presetId === 'individual' && (
          <g>
            {/* Tax Paper / Invoice */}
            <rect x="94" y="14" width="60" height="68" rx="6" fill="#F6F0E1" stroke="url(#svp-gold)" strokeWidth="2" />
            <rect x="102" y="22" width="44" height="11" rx="2" fill="#0F243E" />
            <rect x="102" y="40" width="38" height="4" rx="2" fill="#2A4469" opacity="0.45" />
            <rect x="102" y="50" width="32" height="4" rx="2" fill="#2A4469" opacity="0.35" />
            <circle cx="136" cy="66" r="9" fill="#0F766E" opacity="0.18" stroke="#0F766E" strokeWidth="1.5" />
            <path d="M132 66l3 3 5-6" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

            {/* Calculator */}
            <rect x="26" y="34" width="44" height="50" rx="6" fill="url(#svp-navy)" stroke="url(#svp-gold)" strokeWidth="1.8" />
            <rect x="32" y="41" width="32" height="12" rx="2.5" fill="#07111F" stroke="#5A8AC2" strokeWidth="0.9" />
            <text x="48" y="50" textAnchor="middle" fill="#E8CA8C" fontFamily="monospace" fontSize="6.5" fontWeight="700">18% TAX</text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={33 + c * 11} y={57 + r * 7.5} width="8" height="5" rx="1.2" fill={r === 2 && c === 2 ? 'url(#svp-gold)' : '#264978'} />
              )),
            )}

            {/* Primary Floating GST Emblem */}
            <rect x="48" y="10" width="66" height="28" rx="9" fill="#0A1A30" stroke="url(#svp-gold)" strokeWidth="2.2" />
            <text x="81" y="29" textAnchor="middle" fill="url(#svp-gold)" fontFamily="sans-serif" fontSize="15" fontWeight="900" letterSpacing="1.5">GST</text>
          </g>
        )}

        {presetId === 'startup' && (
          <g>
            {/* Sidewalk Base */}
            <rect x="22" y="76" width="136" height="9" rx="4" fill="#0A1A30" stroke="url(#svp-gold)" strokeWidth="1.5" />
            {/* Storefront & Office Facade */}
            <rect x="34" y="28" width="112" height="48" rx="4" fill="url(#svp-navy)" stroke="url(#svp-gold)" strokeWidth="1.8" />
            {/* Signboard */}
            <rect x="44" y="12" width="92" height="18" rx="4" fill="#09182D" stroke="url(#svp-gold)" strokeWidth="1.8" />
            <text x="90" y="24" textAnchor="middle" fill="#E8CA8C" fontFamily="monospace" fontSize="8" fontWeight="700">REGD. OFFICE</text>
            {/* Awning */}
            <path d="M30 34h120l-6 10H36z" fill="url(#svp-gold)" />
            {/* Display Windows & Double Door */}
            <rect x="42" y="50" width="26" height="20" rx="2.5" fill="#FFE6AE" fillOpacity="0.88" stroke="url(#svp-gold)" strokeWidth="1.2" />
            <rect x="112" y="50" width="26" height="20" rx="2.5" fill="#FFE6AE" fillOpacity="0.88" stroke="url(#svp-gold)" strokeWidth="1.2" />
            <rect x="76" y="48" width="28" height="28" rx="2.5" fill="#7AB3EF" fillOpacity="0.45" stroke="url(#svp-gold)" strokeWidth="1.5" />
            <line x1="90" y1="48" x2="90" y2="76" stroke="url(#svp-gold)" strokeWidth="1.2" />
          </g>
        )}

        {presetId === 'food' && (
          <g>
            {/* Swiggy Floating Tile */}
            <g transform="translate(18 16) rotate(-7)">
              <rect x="0" y="0" width="46" height="46" rx="11" fill="#FC8019" stroke="url(#svp-gold)" strokeWidth="2.2" />
              <path d="M23 11a9 9 0 0 1 9 9c0 6.5-9 15-9 15s-9-8.5-9-15a9 9 0 0 1 9-9z" fill="#FFFFFF" />
              <circle cx="23" cy="20" r="3.4" fill="#FC8019" />
            </g>

            {/* Zomato Floating Tile */}
            <g transform="translate(116 14) rotate(7)">
              <rect x="0" y="0" width="46" height="46" rx="11" fill="#E23744" stroke="url(#svp-gold)" strokeWidth="2.2" />
              <text x="23" y="30" textAnchor="middle" fill="#FFFFFF" fontFamily="Georgia, serif" fontStyle="italic" fontSize="22" fontWeight="900">Z</text>
            </g>

            {/* Center Mobile Onboarding UI + Approval Stamp */}
            <rect x="68" y="10" width="44" height="76" rx="9" fill="#0B1B33" stroke="url(#svp-gold)" strokeWidth="2.2" />
            <rect x="74" y="20" width="32" height="16" rx="3.5" fill="#163259" stroke="#FC8019" strokeWidth="1.2" />
            <rect x="74" y="41" width="32" height="16" rx="3.5" fill="#163259" stroke="#E23744" strokeWidth="1.2" />
            <rect x="75" y="64" width="30" height="12" rx="4" fill="url(#svp-gold)" />
            <text x="90" y="72.5" textAnchor="middle" fill="#07111F" fontFamily="monospace" fontSize="6.2" fontWeight="800">FSSAI ✓</text>

            {/* Permit Stamp Badge */}
            <g transform="translate(46 66)">
              <circle cx="0" cy="0" r="14" fill="#0A1A30" stroke="url(#svp-gold)" strokeWidth="1.8" />
              <path d="M-5 0l3.5 3.5L6-4" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}

        {presetId === 'expansion' && (
          <g>
            {/* Globe */}
            <circle cx="116" cy="40" r="24" fill="url(#svp-navy)" stroke="url(#svp-gold)" strokeWidth="2" />
            <ellipse cx="116" cy="40" rx="11" ry="24" stroke="#7BA7D4" strokeWidth="1.2" opacity="0.6" />
            <line x1="92" y1="40" x2="140" y2="40" stroke="#7BA7D4" strokeWidth="1.2" opacity="0.6" />
            {/* Directional Export / Import Arrows */}
            <path d="M134 18h18m0 0-5-5m5 5-5 5" stroke="#E8CA8C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M98 62H80m0 0 5-5m-5 5 5 5" stroke="#73A8E8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Shipping Container & Cargo Box */}
            <rect x="92" y="63" width="44" height="22" rx="3" fill="#14325A" stroke="url(#svp-gold)" strokeWidth="1.6" />
            <rect x="140" y="66" width="22" height="19" rx="3" fill="#C9A66B" stroke="#0B192E" strokeWidth="1.4" />

            {/* Primary Trademark ® & ™ Visual */}
            <circle cx="48" cy="46" r="26" fill="#0A1A30" stroke="url(#svp-gold)" strokeWidth="3" />
            <text x="48" y="56" textAnchor="middle" fill="url(#svp-gold)" fontFamily="Georgia, serif" fontSize="30" fontWeight="900">R</text>
            <rect x="58" y="12" width="28" height="16" rx="4" fill="#0D223D" stroke="url(#svp-gold)" strokeWidth="1.5" />
            <text x="72" y="23" textAnchor="middle" fill="#E8CA8C" fontFamily="sans-serif" fontSize="9.5" fontWeight="800">TM</text>
          </g>
        )}

        {presetId === 'digital' && (
          <g>
            {/* Laptop with Website UI */}
            <rect x="24" y="18" width="84" height="54" rx="5" fill="#0B1B33" stroke="url(#svp-gold)" strokeWidth="2" />
            <rect x="30" y="24" width="72" height="42" rx="2.5" fill="#071324" />
            <rect x="33" y="27" width="66" height="8" rx="2" fill="#163259" />
            <rect x="35" y="38" width="38" height="16" rx="2" fill="#1A3A66" />
            <rect x="35" y="57" width="24" height="6" rx="2" fill="url(#svp-gold)" />
            <rect x="76" y="38" width="21" height="25" rx="2" fill="#112A4C" stroke="#C9A66B" strokeWidth="0.9" />
            {/* Laptop Base */}
            <path d="M16 74h100l-5 8H21z" fill="url(#svp-gold)" />

            {/* Mobile Website Screen */}
            <rect x="120" y="26" width="36" height="56" rx="6" fill="#0B1B33" stroke="url(#svp-gold)" strokeWidth="2" />
            <rect x="125" y="34" width="26" height="24" rx="3" fill="#14325A" />
            <rect x="126" y="65" width="24" height="9" rx="3" fill="url(#svp-gold)" />

            {/* Floating ™ Badge */}
            <rect x="100" y="10" width="26" height="15" rx="4" fill="#0A1A30" stroke="url(#svp-gold)" strokeWidth="1.5" />
            <text x="113" y="20.5" textAnchor="middle" fill="#E8CA8C" fontFamily="sans-serif" fontSize="8.5" fontWeight="800">TM</text>
          </g>
        )}
      </svg>
    </div>
  );
}

/** Compact navy + gold icon badge per service slug inside the Interactive Stage Planner */
export function ServiceStageIcon({ slug }: { slug: string }) {
  let content: ReactNode;

  switch (slug) {
    case 'gst-registration':
      content = (
        <span className="font-mono text-[10px] font-black tracking-tight text-gold-bright">GST</span>
      );
      break;
    case 'income-tax-returns':
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M8 7h8M8 12h8M8 16h4" />
        </svg>
      );
      break;
    case 'trademark-registration':
      content = (
        <span className="font-serif text-xs font-black text-gold-bright">®</span>
      );
      break;
    case 'import-export-code':
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="1.9">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
      break;
    case 'swiggy-zomato-onboarding':
      content = (
        <span className="flex items-center gap-0.5 text-[9px] font-black">
          <span className="grid h-3.5 w-3.5 place-items-center rounded bg-[#FC8019] text-white">S</span>
          <span className="grid h-3.5 w-3.5 place-items-center rounded bg-[#E23744] font-serif italic text-white">Z</span>
        </span>
      );
      break;
    case 'website-designing':
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M2 20h20" />
        </svg>
      );
      break;
    case 'food-licence':
    case 'trade-licence':
    case 'labour-licence':
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M7 3h10l3 3v15H4V3z" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      );
      break;
    default:
      // Business Registration: Shop / Storefront / Office
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M3 9l2-5h14l2 5" />
          <path d="M4 9v11h16V9" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
  }

  return (
    <span
      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-champagne/30 bg-royal-navy/90 shadow-inner"
      aria-hidden="true"
    >
      {content}
    </span>
  );
}

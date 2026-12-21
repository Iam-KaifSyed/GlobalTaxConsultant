import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

export type PlannerPresetId = 'individual' | 'startup' | 'food' | 'expansion' | 'digital';

/**
 * Interactive 3D-turnaround preview card for each Interactive Stage Planner preset.
 * Drag with mouse to turn around 360°; double-click to reset.
 */
export function StageVisualPreview({ presetId }: { presetId: PlannerPresetId }) {
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    setRot({ x: 0, y: 0 });
  }, [presetId]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setRot((prev) => ({
      x: Math.max(-35, Math.min(35, prev.x - dy * 0.55)),
      y: prev.y + dx * 0.85,
    }));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={() => setRot({ x: 0, y: 0 })}
      title="Drag to turn around 360° (double-click to reset)"
      className="relative h-24 w-40 shrink-0 cursor-grab select-none [perspective:700px] active:cursor-grabbing sm:h-24 sm:w-44"
      aria-hidden="true"
    >
      <div
        className={`relative h-full w-full [transform-style:preserve-3d] ${
          dragging ? '' : 'transition-transform duration-500 ease-out'
        }`}
        style={{
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
        }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl border border-champagne/30 bg-gradient-to-br from-[#141B26] via-[#0C1119] to-[#070A0F] p-2 shadow-[inset_0_1px_0_rgba(227,197,134,0.18),0_12px_28px_-10px_rgba(0,0,0,0.68)]"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-champagne/12 blur-xl" />
          <svg viewBox="0 0 180 96" className="pointer-events-none h-full w-full" fill="none">
        <defs>
          <linearGradient id="svp-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EAD29B" />
            <stop offset="55%" stopColor="#C6A15B" />
            <stop offset="100%" stopColor="#85652E" />
          </linearGradient>
          <linearGradient id="svp-slate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#232C3A" />
            <stop offset="100%" stopColor="#10151E" />
          </linearGradient>
          <linearGradient id="svp-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <filter id="svp-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.45" />
          </filter>
        </defs>

        {presetId === 'individual' && (
          <g filter="url(#svp-shadow)">
            {/* Cotton-Rag Tax Invoice */}
            <rect x="94" y="14" width="60" height="68" rx="4" fill="#F5F1E6" stroke="url(#svp-gold)" strokeWidth="1.5" />
            <rect x="102" y="22" width="44" height="10" rx="1.5" fill="#141B25" />
            <rect x="102" y="39" width="38" height="3.5" rx="1.5" fill="#2A3545" opacity="0.45" />
            <rect x="102" y="48" width="32" height="3.5" rx="1.5" fill="#2A3545" opacity="0.32" />
            <circle cx="136" cy="66" r="8.5" fill="#13524A" opacity="0.14" stroke="#13524A" strokeWidth="1.4" />
            <path d="M132 66l3 3 5-6" stroke="#13524A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

            {/* Brushed Titanium Calculator */}
            <rect x="26" y="34" width="44" height="50" rx="5" fill="url(#svp-slate)" stroke="url(#svp-gold)" strokeWidth="1.5" />
            <rect x="32" y="41" width="32" height="12" rx="2" fill="#0B0F15" stroke="#47586E" strokeWidth="0.8" />
            <text x="48" y="49.5" textAnchor="middle" fill="#E3C586" fontFamily="monospace" fontSize="6.2" fontWeight="700">18% TAX</text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => (
                <rect key={`${r}-${c}`} x={33 + c * 11} y={57 + r * 7.5} width="8" height="4.8" rx="1" fill={r === 2 && c === 2 ? 'url(#svp-gold)' : '#2B3442'} />
              )),
            )}

            {/* Sculpted Slate & Brass GST Plaque */}
            <rect x="48" y="10" width="66" height="27" rx="6" fill="#111620" stroke="url(#svp-gold)" strokeWidth="1.8" />
            <text x="81" y="28.5" textAnchor="middle" fill="url(#svp-gold)" fontFamily="Georgia, serif" fontSize="14.5" fontWeight="700" letterSpacing="1.6">GST</text>
          </g>
        )}

        {presetId === 'startup' && (
          <g filter="url(#svp-shadow)">
            {/* Basalt Plinth */}
            <rect x="22" y="76" width="136" height="8" rx="2.5" fill="#0D1118" stroke="url(#svp-gold)" strokeWidth="1.3" />
            {/* Architectural Glass & Granite Facade */}
            <rect x="34" y="28" width="112" height="48" rx="2.5" fill="url(#svp-slate)" stroke="url(#svp-gold)" strokeWidth="1.4" />
            {/* Engraved Fascia Sign */}
            <rect x="44" y="12" width="92" height="17" rx="2.5" fill="#10151E" stroke="url(#svp-gold)" strokeWidth="1.4" />
            <text x="90" y="23.5" textAnchor="middle" fill="#E3C586" fontFamily="Georgia, serif" fontSize="7.8" fontWeight="700" letterSpacing="0.8">REGD. OFFICE</text>
            {/* Cantilevered Glass Canopy */}
            <path d="M30 34h120l-5 7H35z" fill="url(#svp-gold)" opacity="0.88" />
            {/* Recessed Display Windows & Glass Entrance */}
            <rect x="42" y="49" width="26" height="21" rx="1.5" fill="#10151E" stroke="url(#svp-gold)" strokeWidth="1.1" />
            <rect x="44" y="51" width="22" height="3.5" fill="#EAD29B" opacity="0.82" />
            <rect x="42" y="49" width="26" height="21" rx="1.5" fill="url(#svp-glass)" />
            <rect x="112" y="49" width="26" height="21" rx="1.5" fill="#10151E" stroke="url(#svp-gold)" strokeWidth="1.1" />
            <rect x="114" y="51" width="22" height="3.5" fill="#EAD29B" opacity="0.82" />
            <rect x="112" y="49" width="26" height="21" rx="1.5" fill="url(#svp-glass)" />
            <rect x="76" y="48" width="28" height="28" rx="1.5" fill="#1B2636" stroke="url(#svp-gold)" strokeWidth="1.3" />
            <rect x="76" y="48" width="28" height="28" rx="1.5" fill="url(#svp-glass)" />
            <line x1="90" y1="48" x2="90" y2="76" stroke="url(#svp-gold)" strokeWidth="1.1" />
          </g>
        )}

        {presetId === 'food' && (
          <g filter="url(#svp-shadow)">
            {/* Swiggy Anodized Plaque */}
            <g transform="translate(18 16) rotate(-7)">
              <rect x="0" y="0" width="46" height="46" rx="10" fill="#C95A10" stroke="url(#svp-gold)" strokeWidth="1.8" />
              <rect x="0" y="0" width="46" height="46" rx="10" fill="url(#svp-glass)" />
              <path d="M23 11a9 9 0 0 1 9 9c0 6.5-9 15-9 15s-9-8.5-9-15a9 9 0 0 1 9-9z" fill="#FAF7F0" />
              <circle cx="23" cy="20" r="3.4" fill="#C95A10" />
            </g>

            {/* Zomato Anodized Plaque */}
            <g transform="translate(116 14) rotate(7)">
              <rect x="0" y="0" width="46" height="46" rx="10" fill="#A61F2C" stroke="url(#svp-gold)" strokeWidth="1.8" />
              <rect x="0" y="0" width="46" height="46" rx="10" fill="url(#svp-glass)" />
              <text x="23" y="30" textAnchor="middle" fill="#FAF7F0" fontFamily="Georgia, serif" fontStyle="italic" fontSize="22" fontWeight="900">Z</text>
            </g>

            {/* Titanium Smartphone Onboarding UI */}
            <rect x="68" y="10" width="44" height="76" rx="8" fill="#121720" stroke="url(#svp-gold)" strokeWidth="1.8" />
            <rect x="74" y="20" width="32" height="16" rx="3" fill="#1A222E" stroke="#C95A10" strokeWidth="1" />
            <rect x="74" y="41" width="32" height="16" rx="3" fill="#1A222E" stroke="#A61F2C" strokeWidth="1" />
            <rect x="75" y="64" width="30" height="12" rx="3.5" fill="url(#svp-gold)" />
            <text x="90" y="72.5" textAnchor="middle" fill="#0A0D14" fontFamily="monospace" fontSize="6.2" fontWeight="800">FSSAI ✓</text>

            {/* Approval Seal */}
            <g transform="translate(46 66)">
              <circle cx="0" cy="0" r="13.5" fill="#111720" stroke="url(#svp-gold)" strokeWidth="1.6" />
              <path d="M-5 0l3.5 3.5L6-4" stroke="#5CB88A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}

        {presetId === 'expansion' && (
          <g filter="url(#svp-shadow)">
            {/* Atmospheric Globe */}
            <circle cx="116" cy="40" r="24" fill="url(#svp-slate)" stroke="url(#svp-gold)" strokeWidth="1.8" />
            <ellipse cx="116" cy="40" rx="11" ry="24" stroke="#859BB5" strokeWidth="1" opacity="0.55" />
            <line x1="92" y1="40" x2="140" y2="40" stroke="#859BB5" strokeWidth="1" opacity="0.55" />
            {/* Trade Route Arcs */}
            <path d="M96 24 Q120 8 144 26" stroke="#E3C586" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M90 54 Q116 68 140 50" stroke="#7D99B8" strokeWidth="1.6" strokeLinecap="round" fill="none" />

            {/* Steel Shipping Container & Birch Timber Crate */}
            <rect x="92" y="63" width="44" height="22" rx="2" fill="#1D2F3D" stroke="url(#svp-gold)" strokeWidth="1.4" />
            <rect x="140" y="66" width="22" height="19" rx="2" fill="#B89A72" stroke="#1C2129" strokeWidth="1.3" />

            {/* Sculpted ® & ™ Brass Medallions */}
            <circle cx="48" cy="46" r="25" fill="#121720" stroke="url(#svp-gold)" strokeWidth="2.5" />
            <text x="48" y="56" textAnchor="middle" fill="url(#svp-gold)" fontFamily="Georgia, serif" fontSize="29" fontWeight="900">R</text>
            <rect x="58" y="12" width="28" height="16" rx="3.5" fill="#141A24" stroke="url(#svp-gold)" strokeWidth="1.4" />
            <text x="72" y="23" textAnchor="middle" fill="#E3C586" fontFamily="Georgia, serif" fontSize="9.5" fontWeight="700">TM</text>
          </g>
        )}

        {presetId === 'digital' && (
          <g filter="url(#svp-shadow)">
            {/* Graphite Unibody Laptop */}
            <rect x="24" y="18" width="84" height="54" rx="4" fill="#171B22" stroke="url(#svp-gold)" strokeWidth="1.6" />
            <rect x="30" y="24" width="72" height="42" rx="2" fill="#0B0F16" />
            <rect x="33" y="27" width="66" height="8" rx="1.5" fill="#1A222E" />
            <rect x="35" y="38" width="38" height="16" rx="1.5" fill="#212B3A" />
            <rect x="35" y="57" width="24" height="6" rx="1.5" fill="url(#svp-gold)" />
            <rect x="76" y="38" width="21" height="25" rx="1.5" fill="#151C26" stroke="#C6A15B" strokeWidth="0.9" />
            <rect x="30" y="24" width="72" height="42" rx="2" fill="url(#svp-glass)" />
            {/* Aluminum Base */}
            <path d="M16 74h100l-5 7H21z" fill="url(#svp-gold)" />

            {/* Titanium Smartphone */}
            <rect x="120" y="26" width="36" height="56" rx="5.5" fill="#171B22" stroke="url(#svp-gold)" strokeWidth="1.6" />
            <rect x="125" y="34" width="26" height="24" rx="2.5" fill="#1A222E" />
            <rect x="126" y="65" width="24" height="9" rx="2.5" fill="url(#svp-gold)" />
            <rect x="120" y="26" width="36" height="56" rx="5.5" fill="url(#svp-glass)" />

            {/* Telemetry Pill */}
            <rect x="98" y="10" width="28" height="15" rx="3.5" fill="#131822" stroke="url(#svp-gold)" strokeWidth="1.3" />
            <text x="112" y="20.2" textAnchor="middle" fill="#E3C586" fontFamily="monospace" fontSize="7.5" fontWeight="700">99%</text>
          </g>
        )}
      </svg>
        </div>
        {/* Realistic Anodized Back Face when spun past 90° */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-champagne/35 bg-gradient-to-br from-[#161D28] via-[#0E131B] to-[#080B10] p-3 text-center shadow-[inset_0_1px_0_rgba(227,197,134,0.18)]"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-champagne">
            Global Tax Consultant
          </span>
          <span className="mt-1 font-serif text-xs italic text-ivory/85">
            Licences • Registrations • Tax
          </span>
        </div>
      </div>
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
    case 'iso-certification':
      content = (
        <span className="font-mono text-[10px] font-black tracking-tight text-gold-bright">ISO</span>
      );
      break;
    case 'private-limited-company-registration':
      content = (
        <span className="font-mono text-[9px] font-black tracking-tight text-gold-bright">PVT</span>
      );
      break;
    case 'llp-registration':
      content = (
        <span className="font-mono text-[10px] font-black tracking-tight text-gold-bright">LLP</span>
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
    case 'website-designing':
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M2 20h20" />
        </svg>
      );
      break;
    case 'digital-signature-certificate':
      content = (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-gold-bright" fill="none" stroke="currentColor" strokeWidth="1.9">
          <rect x="7" y="7" width="10" height="13" rx="2.5" />
          <path d="M9.5 7V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3" />
          <path d="m10 14 1.5 1.5L14.5 12" />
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

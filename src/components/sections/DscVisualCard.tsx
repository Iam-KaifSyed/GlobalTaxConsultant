import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { CornerUpLeft, FileCheck2, KeyRound, PenTool, RotateCcw, ShieldCheck, Usb } from 'lucide-react';

export type DscElementId = 'token' | 'certificate' | 'pen' | 'shield';

interface ElementMeta {
  id: DscElementId;
  label: string;
  caption: string;
}

export const DSC_ELEMENTS: ElementMeta[] = [
  {
    id: 'token',
    label: 'USB Token',
    caption: 'FIPS-compliant hardware USB token safeguarding private keys',
  },
  {
    id: 'certificate',
    label: 'Certificate',
    caption: 'CA-issued Class 3 X.509 certificate for verified digital identity',
  },
  {
    id: 'pen',
    label: 'E-Sign Pen',
    caption: 'Tamper-evident electronic signatures for forms, returns & bids',
  },
  {
    id: 'shield',
    label: 'Security Shield',
    caption: 'PIN-protected PKI encryption across MCA, tax & e-tender portals',
  },
];

interface ArtworkProps {
  activePart?: DscElementId | null;
  compact?: boolean;
  tilt?: { x: number; y: number };
}

/**
 * Shared colourful 3D-layered SVG scene featuring:
 * 1) 3D USB security token, 2) Digitally signed certificate,
 * 3) Electronic signature pen, and 4) Cryptographic security shield.
 */
export function DscArtwork({ activePart = null, compact = false, tilt = { x: 0, y: 0 } }: ArtworkProps) {
  const uid = useId().replace(/:/g, '');
  const dim = (id: DscElementId) => (activePart && activePart !== id ? 0.52 : 1);
  const boost = (id: DscElementId) => (activePart === id ? 1.04 : 1);

  const layerShift = (depth: number) => ({
    transform: `translate3d(${(tilt.y * depth * 0.45).toFixed(2)}px, ${(-tilt.x * depth * 0.45).toFixed(2)}px, 0)`,
    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
  });

  return (
    <div className="relative flex h-full w-full items-center justify-center select-none">
      {/* Ambient multi-hue glow behind the 3D elements */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full opacity-80 blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 25% 35%, rgba(56, 189, 248, 0.24), transparent 52%), radial-gradient(circle at 75% 30%, rgba(16, 185, 129, 0.24), transparent 50%), radial-gradient(circle at 55% 78%, rgba(227, 197, 134, 0.22), transparent 55%)',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 360 240"
        className={`relative z-10 h-auto w-full ${compact ? 'max-h-[210px]' : 'max-h-[260px]'}`}
        fill="none"
        role="img"
        aria-label="Colourful 3D illustration of a USB security token, digitally signed certificate, electronic signature pen and security shield"
      >
        <defs>
          <linearGradient id={`${uid}-bg-grid`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1A2639" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0B111C" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0C2" />
            <stop offset="45%" stopColor="#E3C586" />
            <stop offset="100%" stopColor="#9D7635" />
          </linearGradient>

          <linearGradient id={`${uid}-token-top`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="45%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>

          <linearGradient id={`${uid}-token-side`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          <linearGradient id={`${uid}-shield-left`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>

          <linearGradient id={`${uid}-shield-right`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>

          <linearGradient id={`${uid}-cert-paper`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="65%" stopColor="#F8F1DF" />
            <stop offset="100%" stopColor="#EADBC0" />
          </linearGradient>

          <linearGradient id={`${uid}-pen-body`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="45%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>

          <linearGradient id={`${uid}-ribbon`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>

          <filter id={`${uid}-drop`} x="-20%" y="-20%" width="140%" height="145%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#020617" floodOpacity="0.55" />
          </filter>
          <filter id={`${uid}-soft-glow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle 3D Isometric Desk / Base Grid */}
        <g opacity="0.55">
          <ellipse cx="180" cy="206" rx="145" ry="20" fill="#040812" opacity="0.65" />
          <path d="M44 196 L180 162 L316 196 L180 226 Z" fill={`url(#${uid}-bg-grid)`} stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1" />
          <path d="M90 196 L180 174 L270 196" stroke="#E3C586" strokeOpacity="0.18" strokeWidth="0.9" />
        </g>

        {/* 1. SECURITY SHIELD (Back-Right 3D Layer) */}
        <g
          style={{
            ...layerShift(0.6),
            opacity: dim('shield'),
            transformOrigin: '275px 96px',
          }}
          transform={`scale(${boost('shield')})`}
          filter={`url(#${uid}-drop)`}
        >
          {/* 3D Extruded Back Rim */}
          <path
            d="M276 28 L322 46 V98 C322 132 299 156 276 168 C253 156 230 132 230 98 V46 Z"
            transform="translate(4, 5)"
            fill="#042F2E"
            stroke="#064E3B"
            strokeWidth="1.5"
          />
          {/* Left & Right 3D Facets */}
          <path d="M276 28 L230 46 V98 C230 132 253 156 276 168 Z" fill={`url(#${uid}-shield-left)`} />
          <path d="M276 28 L322 46 V98 C322 132 299 156 276 168 Z" fill={`url(#${uid}-shield-right)`} />
          {/* Beveled Champagne-Gold Outer Frame */}
          <path
            d="M276 28 L322 46 V98 C322 132 299 156 276 168 C253 156 230 132 230 98 V46 Z"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Inner Crest Plate */}
          <path
            d="M276 42 L310 55 V96 C310 122 293 141 276 151 C259 141 242 122 242 96 V55 Z"
            fill="#052E2B"
            fillOpacity="0.45"
            stroke="#A7F3D0"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />
          {/* Padlock + Verified Check inside Shield */}
          <rect x="261" y="88" width="30" height="24" rx="5" fill={`url(#${uid}-gold)`} />
          <path d="M267 88 V79 A9 9 0 0 1 285 79 V88" stroke="#FFF0C2" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M270 100 L274.5 104.5 L283 95" stroke="#064E3B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Active Glow Ring */}
          {activePart === 'shield' && (
            <circle cx="276" cy="96" r="56" stroke="#34D399" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.85" />
          )}
        </g>

        {/* 2. DIGITALLY SIGNED CERTIFICATE (Center 3D Layer) */}
        <g
          style={{
            ...layerShift(1.0),
            opacity: dim('certificate'),
            transformOrigin: '185px 115px',
          }}
          filter={`url(#${uid}-drop)`}
        >
          <g transform="translate(106, 44) rotate(-5)">
            {/* 3D Card Thickness Shadow */}
            <rect x="4" y="6" width="154" height="114" rx="10" fill="#8C6D3F" />
            {/* Main Certificate Card */}
            <rect x="0" y="0" width="154" height="114" rx="10" fill={`url(#${uid}-cert-paper)`} stroke={`url(#${uid}-gold)`} strokeWidth="2.4" />
            {/* Inner Gold Filigree Frame */}
            <rect x="7" y="7" width="140" height="100" rx="6" stroke="#C6A15B" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3 2" />
            {/* Royal Navy Header Banner */}
            <rect x="14" y="14" width="126" height="22" rx="4" fill="#0F172A" />
            <text x="23" y="28.5" fill="#E3C586" fontFamily="monospace" fontSize="7.5" fontWeight="700" letterSpacing="1.1">
              DIGITAL CERTIFICATE
            </text>
            <circle cx="129" cy="25" r="4.5" fill="#10B981" />
            <path d="M126.8 25 L128.4 26.7 L131.5 23.4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

            {/* Certificate Micro-Content Lines */}
            <rect x="16" y="45" width="76" height="4.5" rx="2" fill="#1E293B" opacity="0.72" />
            <rect x="16" y="54" width="92" height="3.5" rx="1.75" fill="#475569" opacity="0.45" />
            <rect x="16" y="62" width="68" height="3.5" rx="1.75" fill="#475569" opacity="0.35" />

            {/* Class 3 X.509 Tag */}
            <rect x="16" y="72" width="56" height="13" rx="3" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="0.9" />
            <text x="44" y="81" textAnchor="middle" fill="#1D4ED8" fontFamily="monospace" fontSize="6.4" fontWeight="800">
              CLASS 3 • PKI
            </text>

            {/* Signature Line + Glowing Electronic Signature Flourish */}
            <line x1="16" y1="98" x2="94" y2="98" stroke="#94A3B8" strokeWidth="1" />
            <path
              d="M20 94 C25 84, 31 84, 34 93 C37 99, 43 86, 48 91 C52 95, 57 88, 63 92 C69 96, 77 90, 86 92"
              stroke="#2563EB"
              strokeWidth="2.2"
              strokeLinecap="round"
              filter={`url(#${uid}-soft-glow)`}
            />

            {/* Crimson & Gold Verification Wax Seal + Ribbons */}
            <g transform="translate(122, 80)">
              <path d="M-7 10 L-10 31 L-3 26 L2 31 L2 10 Z" fill={`url(#${uid}-ribbon)`} />
              <path d="M0 10 L0 31 L5 26 L11 31 L8 10 Z" fill="#E11D48" />
              <circle cx="0" cy="0" r="15" fill={`url(#${uid}-gold)`} stroke="#FFFBEB" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="10.5" fill="#9F1239" />
              <path d="M-4.2 0.2 L-1.2 3.4 L4.8 -3" stroke="#FFFBEB" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
          {activePart === 'certificate' && (
            <rect x="98" y="34" width="170" height="132" rx="14" stroke="#E3C586" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.9" />
          )}
        </g>

        {/* 3. COLOURFUL 3D USB SECURITY TOKEN (Front-Left 3D Layer) */}
        <g
          style={{
            ...layerShift(1.45),
            opacity: dim('token'),
            transformOrigin: '78px 136px',
          }}
          filter={`url(#${uid}-drop)`}
        >
          <g transform="translate(22, 86) rotate(-18)">
            {/* Lanyard Loop */}
            <circle cx="10" cy="40" r="7.5" stroke={`url(#${uid}-gold)`} strokeWidth="3" fill="#0F172A" />
            {/* 3D Extruded Bottom/Side Bevel */}
            <rect x="14" y="25" width="76" height="40" rx="9" fill={`url(#${uid}-token-side)`} />
            {/* Main Vibrant Cobalt-Cyan 3D Body */}
            <rect x="12" y="18" width="76" height="38" rx="9" fill={`url(#${uid}-token-top)`} stroke="#7DD3FC" strokeWidth="1.5" />
            {/* Brushed Gold Accent Band */}
            <rect x="24" y="18" width="8" height="38" fill={`url(#${uid}-gold)`} />
            {/* Glossy Top Specular Strip */}
            <rect x="18" y="22" width="64" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.22" />
            {/* Token Label & Glowing Emerald LED */}
            <text x="58" y="39" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontSize="8.2" fontWeight="800" letterSpacing="0.8">
              DSC USB
            </text>
            <text x="58" y="48" textAnchor="middle" fill="#BAE6FD" fontFamily="monospace" fontSize="5.5" fontWeight="700">
              TOKEN • PIN
            </text>
            <circle cx="77" cy="27" r="3" fill="#34D399" filter={`url(#${uid}-soft-glow)`} />

            {/* Brushed Steel & Gold USB-A Connector Plug */}
            <rect x="88" y="25" width="26" height="24" rx="2.5" fill={`url(#${uid}-steel)`} stroke="#475569" strokeWidth="1" />
            <rect x="88" y="45" width="26" height="5" rx="1" fill="#64748B" />
            {/* Recessed USB Port Windows + Gold Pins */}
            <rect x="97" y="29" width="6" height="5" rx="0.8" fill="#1E293B" />
            <rect x="97" y="38" width="6" height="5" rx="0.8" fill="#1E293B" />
            <rect x="106" y="28" width="6" height="17" rx="0.8" fill={`url(#${uid}-gold)`} opacity="0.85" />
          </g>
          {activePart === 'token' && (
            <circle cx="80" cy="128" r="54" stroke="#38BDF8" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.9" />
          )}
        </g>

        {/* 4. ELECTRONIC SIGNATURE PEN / STYLUS (Front-Right 3D Layer) */}
        <g
          style={{
            ...layerShift(1.75),
            opacity: dim('pen'),
            transformOrigin: '245px 145px',
          }}
          filter={`url(#${uid}-drop)`}
        >
          {/* Glowing Digital Ink Pulse at Nib Contact Point */}
          <circle cx="194" cy="139" r="7" fill="#38BDF8" fillOpacity="0.32" filter={`url(#${uid}-soft-glow)`} />
          <circle cx="194" cy="139" r="3" fill="#FDE68A" />

          <g transform="translate(194, 139) rotate(-42)">
            {/* Precision Gold Nib */}
            <path d="M0 0 L14 -5.5 L14 5.5 Z" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="0.7" />
            {/* Chrome Collar */}
            <rect x="14" y="-6.5" width="8" height="13" rx="1.5" fill={`url(#${uid}-steel)`} />
            {/* Vibrant Magenta-Violet-Blue 3D Stylus Barrel */}
            <rect x="22" y="-7.5" width="86" height="15" rx="4" fill={`url(#${uid}-pen-body)`} stroke="#F5D0FE" strokeOpacity="0.7" strokeWidth="1.1" />
            {/* Specular Highlight */}
            <rect x="25" y="-5" width="78" height="3.2" rx="1.6" fill="#FFFFFF" fillOpacity="0.34" />
            {/* Gold Grip Ring & Pocket Clip */}
            <rect x="44" y="-7.8" width="5" height="15.6" fill={`url(#${uid}-gold)`} />
            <rect x="74" y="-10.5" width="26" height="3.6" rx="1.8" fill={`url(#${uid}-gold)`} />
            {/* Tail Cap + Cyan Status Ring */}
            <rect x="104" y="-7.5" width="8" height="15" rx="3" fill="#0F172A" />
            <rect x="101" y="-7.5" width="3" height="15" fill="#22D3EE" />
          </g>
          {activePart === 'pen' && (
            <circle cx="242" cy="116" r="52" stroke="#F472B6" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.9" />
          )}
        </g>
      </svg>
    </div>
  );
}

/**
 * Interactive 3D-tilt + flip showcase card for the dedicated DSC service landing page.
 * Supports pointer 3D parallax, drag rotation, component spotlighting, and 180° flip.
 */
export function DscShowcaseCard({
  onEnquire,
}: {
  onEnquire?: () => void;
}) {
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [activePart, setActivePart] = useState<DscElementId | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const activeMeta = DSC_ELEMENTS.find((el) => el.id === activePart);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
      setRot((prev) => ({
        x: Math.max(-18, Math.min(18, prev.x - dy * 0.35)),
        y: Math.max(-28, Math.min(28, prev.y + dx * 0.45)),
      }));
      return;
    }
    if (flipped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const py = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setRot({ x: -py * 7, y: px * 10 });
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const onPointerLeave = () => {
    if (dragRef.current.active) return;
    setRot({ x: 0, y: 0 });
  };

  const handleEnquireClick = () => {
    if (onEnquire) {
      onEnquire();
      return;
    }
    const form = document.querySelector<HTMLElement>('[data-enquiry-form]');
    if (form) {
      const select = form.querySelector<HTMLSelectElement>('[name="service"]');
      if (select) select.value = 'Digital Signature Certificate (DSC)';
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const iconFor = (id: DscElementId) => {
    switch (id) {
      case 'token':
        return <Usb className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'certificate':
        return <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'pen':
        return <PenTool className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'shield':
        return <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />;
    }
  };

  const cardTransform = reducedMotion
    ? `rotateY(${flipped ? 180 : 0}deg)`
    : `rotateX(${flipped ? 0 : rot.x}deg) rotateY(${(flipped ? 180 : 0) + (flipped ? 0 : rot.y)}deg)`;

  return (
    <div
      className="relative mx-auto w-full max-w-[460px] [perspective:1200px]"
      style={{ perspective: '1200px', WebkitPerspective: '1200px' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
    >
      <div
        className={`flip-card-stage relative min-h-[410px] w-full [transform-style:preserve-3d] ${
          dragging ? '' : 'transition-transform duration-700'
        }`}
        style={{
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
          transform: cardTransform,
          WebkitTransform: cardTransform,
          transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        {/* FRONT FACE */}
        <div
          data-active={!flipped ? 'true' : 'false'}
          aria-hidden={flipped}
          className="flip-card-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-champagne/40 bg-gradient-to-br from-royal-navy via-midnight to-[#070B12] p-5 text-ivory shadow-[0_24px_55px_-14px_rgba(0,0,0,0.65)]"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(0deg) translateZ(1px)',
            WebkitTransform: 'rotateY(0deg) translateZ(1px)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-midnight/75 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
              Class 3 DSC • Interactive 3D
            </span>
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-champagne/35 bg-royal-navy/80 px-3 py-1.5 text-xs font-semibold text-gold-bright transition-colors hover:bg-champagne hover:text-btn-primary-fg"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Uses & Docs</span>
            </button>
          </div>

          <div className="my-1 cursor-grab active:cursor-grabbing">
            <DscArtwork activePart={activePart} tilt={reducedMotion ? { x: 0, y: 0 } : rot} />
          </div>

          <div>
            <p className="min-h-[2rem] text-center text-xs leading-snug text-muted-light">
              {activeMeta
                ? activeMeta.caption
                : 'Hover or tap an element below to inspect the token, certificate, e-pen and security shield.'}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Inspect DSC components">
              {DSC_ELEMENTS.map((item) => {
                const selected = activePart === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onMouseEnter={() => setActivePart(item.id)}
                    onMouseLeave={() => setActivePart(null)}
                    onClick={() => setActivePart((prev) => (prev === item.id ? null : item.id))}
                    className={`inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-all ${
                      selected
                        ? 'border-champagne bg-champagne text-btn-primary-fg shadow-subtle'
                        : 'border-dark-border bg-midnight/75 text-ivory/90 hover:border-champagne/55 hover:text-gold-bright'
                    }`}
                  >
                    {iconFor(item.id)}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* BACK FACE */}
        <div
          data-active={flipped ? 'true' : 'false'}
          aria-hidden={!flipped}
          className="flip-card-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-champagne/55 bg-midnight p-6 text-ivory shadow-large"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg) translateZ(1px)',
            WebkitTransform: 'rotateY(180deg) translateZ(1px)',
          }}
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-champagne/15 blur-2xl" />
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne">
                  Where Your DSC Works
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-ivory">
                  4 Core Statutory Uses
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFlipped(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-champagne/30 bg-royal-navy px-2.5 py-1.5 text-xs font-semibold text-gold-bright transition-colors hover:bg-champagne hover:text-btn-primary-fg"
              >
                <CornerUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D View</span>
              </button>
            </div>

            <ul className="mt-4 space-y-2 text-xs text-muted-light">
              <li className="flex items-start gap-2">
                <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
                <span><strong className="text-ivory">Business Registration:</strong> Company & LLP incorporation (MCA SPICe+ / FiLLiP)</span>
              </li>
              <li className="flex items-start gap-2">
                <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
                <span><strong className="text-ivory">Taxation:</strong> ITR e-verification, tax audit & GST portal filings</span>
              </li>
              <li className="flex items-start gap-2">
                <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
                <span><strong className="text-ivory">Statutory Filings:</strong> ROC annual forms, EPFO, DGFT/IEC & IP India</span>
              </li>
              <li className="flex items-start gap-2">
                <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
                <span><strong className="text-ivory">E-Tendering:</strong> GeM, CPPP & state government tender submissions</span>
              </li>
            </ul>

            <p className="mt-4 rounded-xl border border-dark-border bg-royal-navy/60 px-3 py-2 text-[11px] leading-relaxed text-muted-light">
              Application assistance only — DSCs are issued by CCA-licensed Certifying Authorities.
            </p>
          </div>

          <div className="relative z-10 mt-4 flex gap-2 border-t border-dark-border pt-4">
            <button
              type="button"
              onClick={handleEnquireClick}
              className="btn-primary !min-h-[42px] flex-1 !px-4 !py-2 text-xs"
            >
              Apply for DSC Guidance
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

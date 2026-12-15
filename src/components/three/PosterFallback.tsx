interface PosterProps {
  className?: string;
}

export function EmpirePosterFallback({ className = '' }: PosterProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="gtc-empire-bg" cx="52%" cy="46%" r="78%">
          <stop offset="0%" style={{ stopColor: 'var(--color-royal-navy)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--color-midnight)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-midnight)' }} />
        </radialGradient>
        <radialGradient id="gtc-empire-aura" cx="50%" cy="48%" r="45%">
          <stop offset="0%" style={{ stopColor: 'var(--color-champagne)', stopOpacity: 0.24 }} />
          <stop offset="65%" style={{ stopColor: 'var(--color-champagne)', stopOpacity: 0.05 }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-champagne)', stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="gtc-empire-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: 'var(--color-gold-bright)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--color-champagne)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-dark-gold-text)' }} />
        </linearGradient>
        {/* Realistic smoked architectural glass facade & subtle sky reflection */}
        <linearGradient id="gtc-empire-tower" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1D2838" />
          <stop offset="45%" stopColor="#121A26" />
          <stop offset="100%" stopColor="#090D14" />
        </linearGradient>
        <linearGradient id="gtc-glass-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="gtc-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#000000" floodOpacity="0.55" />
        </filter>
      </defs>
      <rect width="1600" height="1000" fill="url(#gtc-empire-bg)" />
      <rect width="1600" height="1000" fill="url(#gtc-empire-aura)" />

      {/* Architectural horizon rings (selective theme accent) */}
      <g fill="none" stroke="var(--color-champagne)">
        <ellipse cx="800" cy="640" rx="520" ry="130" strokeWidth="1.2" opacity="0.24" />
        <ellipse cx="800" cy="640" rx="390" ry="96" strokeWidth="1" opacity="0.38" />
        <ellipse
          cx="800"
          cy="500"
          rx="460"
          ry="180"
          strokeWidth="0.9"
          strokeDasharray="6 10"
          opacity="0.2"
          transform="rotate(-12 800 500)"
        />
      </g>

      {/* Central stepped corporate towers (smoked low-iron glass & basalt + selective brass trims) */}
      <g transform="translate(800 640)" filter="url(#gtc-soft-shadow)">
        <ellipse
          cx="0"
          cy="18"
          rx="280"
          ry="52"
          fill="#0A0D14"
          stroke="var(--color-champagne)"
          strokeOpacity="0.4"
          strokeWidth="1.4"
        />
        <rect x="-175" y="-230" width="90" height="230" rx="2" fill="url(#gtc-empire-tower)" stroke="#3D4B5E" strokeWidth="1.2" />
        <rect x="-175" y="-230" width="38" height="230" fill="url(#gtc-glass-sheen)" />
        <rect x="-175" y="-236" width="90" height="6" fill="url(#gtc-empire-bar)" />

        <rect x="-60" y="-360" width="120" height="360" rx="2" fill="url(#gtc-empire-tower)" stroke="var(--color-champagne)" strokeOpacity="0.65" strokeWidth="1.5" />
        <rect x="-60" y="-360" width="52" height="360" fill="url(#gtc-glass-sheen)" />
        <rect x="-42" y="-405" width="84" height="45" rx="1.5" fill="#141B25" stroke="var(--color-champagne)" strokeOpacity="0.72" />
        <line x1="0" y1="-455" x2="0" y2="-405" stroke="url(#gtc-empire-bar)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="0" cy="-460" r="4.5" fill="var(--color-gold-bright)" />

        <rect x="85" y="-270" width="90" height="270" rx="2" fill="url(#gtc-empire-tower)" stroke="#3D4B5E" strokeWidth="1.2" />
        <rect x="85" y="-270" width="38" height="270" fill="url(#gtc-glass-sheen)" />
        <rect x="85" y="-276" width="90" height="6" fill="url(#gtc-empire-bar)" />

        <g stroke="#9E8963" strokeOpacity="0.32" strokeWidth="1.5">
          <line x1="-38" y1="-330" x2="-38" y2="-25" />
          <line x1="0" y1="-330" x2="0" y2="-25" />
          <line x1="38" y1="-330" x2="38" y2="-25" />
        </g>

        <path d="M -290 10 C -180 -60 -90 -180 0 -240 C 110 -310 210 -330 310 -410" fill="none" stroke="url(#gtc-empire-bar)" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="310" cy="-410" r="6" fill="#F6F3EC" stroke="var(--color-champagne)" strokeWidth="2.5" />
      </g>

      {/* Floating Ledger Dossier (realistic cotton paper + dark leather folio + brass seal) */}
      <g transform="translate(420 430) rotate(-10)" filter="url(#gtc-soft-shadow)">
        <rect x="-58" y="-76" width="116" height="152" rx="6" fill="#141922" stroke="var(--color-champagne)" strokeWidth="1.6" />
        <rect x="-44" y="-62" width="88" height="124" rx="2.5" fill="#F6F2E8" />
        <rect x="-30" y="-44" width="60" height="6" rx="2" fill="#C6A15B" />
        <rect x="-30" y="-24" width="60" height="3.5" rx="1.5" fill="#2A3442" opacity="0.5" />
        <rect x="-30" y="-10" width="46" height="3.5" rx="1.5" fill="#2A3442" opacity="0.38" />
        <rect x="-30" y="4" width="54" height="3.5" rx="1.5" fill="#2A3442" opacity="0.38" />
        <circle cx="18" cy="34" r="13" fill="url(#gtc-empire-bar)" />
      </g>

      {/* Floating Compliance Shield (anodized gunmetal slate + brushed brass rim & check) */}
      <g transform="translate(1180 410) rotate(8)" filter="url(#gtc-soft-shadow)">
        <path d="M0 -72 L56 -48 C58 14 34 52 0 76 C-34 52 -58 14 -56 -48 Z" fill="#141923" stroke="url(#gtc-empire-bar)" strokeWidth="3.2" />
        <path d="M-18 4 L-4 18 L24 -16" fill="none" stroke="var(--color-gold-bright)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

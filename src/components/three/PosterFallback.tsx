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
        {/* Realistic architectural curtain-wall glass baseline */}
        <linearGradient id="gtc-empire-tower" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E3F6B" />
          <stop offset="100%" stopColor="#0B192E" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#gtc-empire-bg)" />
      <rect width="1600" height="1000" fill="url(#gtc-empire-aura)" />

      {/* Architectural horizon rings (selective theme accent) */}
      <g fill="none" stroke="var(--color-champagne)">
        <ellipse cx="800" cy="640" rx="520" ry="130" strokeWidth="1.5" opacity="0.28" />
        <ellipse cx="800" cy="640" rx="390" ry="96" strokeWidth="1.2" opacity="0.45" />
        <ellipse
          cx="800"
          cy="500"
          rx="460"
          ry="180"
          strokeWidth="1"
          strokeDasharray="6 10"
          opacity="0.25"
          transform="rotate(-12 800 500)"
        />
      </g>

      {/* Central stepped corporate towers (authentic glass & slate + selective accent trims) */}
      <g transform="translate(800 640)">
        <ellipse
          cx="0"
          cy="18"
          rx="280"
          ry="52"
          fill="#0B192E"
          stroke="var(--color-champagne)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <rect x="-175" y="-230" width="90" height="230" rx="4" fill="url(#gtc-empire-tower)" stroke="#385C8B" strokeWidth="1.5" />
        <rect x="-175" y="-236" width="90" height="8" fill="url(#gtc-empire-bar)" />

        <rect x="-60" y="-360" width="120" height="360" rx="4" fill="url(#gtc-empire-tower)" stroke="var(--color-champagne)" strokeOpacity="0.72" strokeWidth="1.8" />
        <rect x="-42" y="-405" width="84" height="45" rx="2" fill="#132B4C" stroke="var(--color-champagne)" strokeOpacity="0.82" />
        <line x1="0" y1="-455" x2="0" y2="-405" stroke="url(#gtc-empire-bar)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="0" cy="-462" r="6" fill="var(--color-gold-bright)" />

        <rect x="85" y="-270" width="90" height="270" rx="4" fill="url(#gtc-empire-tower)" stroke="#385C8B" strokeWidth="1.5" />
        <rect x="85" y="-276" width="90" height="8" fill="url(#gtc-empire-bar)" />

        <g stroke="#8D7247" strokeOpacity="0.36" strokeWidth="2">
          <line x1="-38" y1="-330" x2="-38" y2="-25" />
          <line x1="0" y1="-330" x2="0" y2="-25" />
          <line x1="38" y1="-330" x2="38" y2="-25" />
        </g>

        <path d="M -290 10 C -180 -60 -90 -180 0 -240 C 110 -310 210 -330 310 -410" fill="none" stroke="url(#gtc-empire-bar)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="310" cy="-410" r="8" fill="#F7F5EF" stroke="var(--color-champagne)" strokeWidth="3" />
      </g>

      {/* Floating Ledger Dossier (realistic paper + navy cover + gold seal) */}
      <g transform="translate(420 430) rotate(-10)">
        <rect x="-58" y="-76" width="116" height="152" rx="8" fill="#10243E" stroke="var(--color-champagne)" strokeWidth="2" />
        <rect x="-44" y="-62" width="88" height="124" rx="4" fill="#F7F5EF" />
        <rect x="-30" y="-44" width="60" height="7" rx="3" fill="#C9A66B" />
        <rect x="-30" y="-24" width="60" height="4" rx="2" fill="#233B59" opacity="0.5" />
        <rect x="-30" y="-10" width="46" height="4" rx="2" fill="#233B59" opacity="0.4" />
        <rect x="-30" y="4" width="54" height="4" rx="2" fill="#233B59" opacity="0.4" />
        <circle cx="18" cy="34" r="14" fill="#C9A66B" />
      </g>

      {/* Floating Compliance Shield (dark anodized plate + selective theme rim & check) */}
      <g transform="translate(1180 410) rotate(8)">
        <path d="M0 -72 L56 -48 C58 14 34 52 0 76 C-34 52 -58 14 -56 -48 Z" fill="#10243E" stroke="url(#gtc-empire-bar)" strokeWidth="4" />
        <path d="M-18 4 L-4 18 L24 -16" fill="none" stroke="var(--color-gold-bright)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

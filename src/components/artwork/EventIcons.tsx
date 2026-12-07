import React from 'react';

export const RamenIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="ramen-icon-bg" cx="50%" cy="42%" r="58%">
        <stop offset="0%" stopColor="#6b2b14" />
        <stop offset="68%" stopColor="#2e1108" />
        <stop offset="100%" stopColor="#160703" />
      </radialGradient>
      <linearGradient id="ramen-icon-bowl" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="52%" stopColor="#991b1b" />
        <stop offset="100%" stopColor="#450a0a" />
      </linearGradient>
      <linearGradient id="ramen-icon-broth" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#d97706" />
        <stop offset="50%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="ramen-icon-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>

    {/* Warm medallion backdrop */}
    <circle cx="32" cy="32" r="30" fill="url(#ramen-icon-bg)" stroke="url(#ramen-icon-gold)" strokeWidth="2.2" />
    <circle cx="32" cy="32" r="26.5" fill="none" stroke="#f5d08a" strokeWidth="0.9" opacity="0.4" />

    {/* Rising Ichiraku steam wisps */}
    <path
      d="M21 21 C18 15, 25 12, 22 7"
      fill="none"
      stroke="#fff7ed"
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="0.82"
    />
    <path
      d="M32 19 C29 12, 36 9, 33 4.5"
      fill="none"
      stroke="#fef3c7"
      strokeWidth="2.4"
      strokeLinecap="round"
      opacity="0.9"
    />
    <path
      d="M43 21 C40 15, 46 12, 44 7.5"
      fill="none"
      stroke="#fff7ed"
      strokeWidth="2.1"
      strokeLinecap="round"
      opacity="0.78"
    />

    {/* Nori seaweed sheet tucked at back-left */}
    <path
      d="M14 27 L22 18 L28 24 L20 31 Z"
      fill="#14532d"
      stroke="#052e16"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />

    {/* Broth surface */}
    <ellipse cx="32" cy="31" rx="21.5" ry="7.2" fill="url(#ramen-icon-broth)" stroke="#7c2d12" strokeWidth="1.5" />

    {/* Golden wavy noodles */}
    <path
      d="M17 31 Q22 27.5 27 31 Q32 34 37 30.5 Q42 28 46 31"
      fill="none"
      stroke="#fef08a"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M19 33.5 Q25 31 31 33.5 Q37 35.5 44 33"
      fill="none"
      stroke="#fde047"
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Half ajitama egg (left) */}
    <ellipse cx="23.5" cy="29.5" rx="5.2" ry="3.7" fill="#fffbeb" stroke="#b45309" strokeWidth="0.9" />
    <circle cx="23.5" cy="29.8" r="2.2" fill="#f59e0b" />

    {/* Narutomaki swirl (right) */}
    <circle cx="40.5" cy="29.5" r="4.8" fill="#fffbeb" stroke="#e11d48" strokeWidth="1" />
    <path
      d="M38.5 29.5 C38.5 27.6, 42.3 27.6, 42.3 29.5 C42.3 31.1, 39.8 31.4, 39.8 29.8"
      fill="none"
      stroke="#f43f5e"
      strokeWidth="1.35"
      strokeLinecap="round"
    />

    {/* Green scallion rings */}
    <circle cx="31.5" cy="28.2" r="1.4" fill="#4ade80" stroke="#14532d" strokeWidth="0.6" />
    <circle cx="34.5" cy="31.6" r="1.3" fill="#4ade80" stroke="#14532d" strokeWidth="0.6" />

    {/* Lacquered crimson bowl body */}
    <path
      d="M10.5 31 C11.5 47.5, 21 53.5, 32 53.5 C43 53.5, 52.5 47.5, 53.5 31 C47.5 35.5, 39.5 37.2, 32 37.2 C24.5 37.2, 16.5 35.5, 10.5 31 Z"
      fill="url(#ramen-icon-bowl)"
      stroke="#2a0606"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Ornamental gold band & classic spiral motif on bowl */}
    <path
      d="M14 39.5 Q32 44.5 50 39.5"
      fill="none"
      stroke="url(#ramen-icon-gold)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M27.5 46 C27.5 43.5, 32.5 43.5, 32.5 46 C32.5 48, 29.5 48.5, 29.5 46.5"
      fill="none"
      stroke="#fde68a"
      strokeWidth="1.3"
      strokeLinecap="round"
      opacity="0.9"
    />
    {/* Bowl foot */}
    <rect x="23" y="52.5" width="18" height="4.2" rx="1.6" fill="#450a0a" stroke="#d97706" strokeWidth="0.9" />

    {/* Bamboo chopsticks resting across rim */}
    <line x1="11" y1="26.5" x2="56.5" y2="20" stroke="#f5d08a" strokeWidth="2.1" strokeLinecap="round" />
    <line x1="12.5" y1="29.5" x2="57.5" y2="24" stroke="#d49e4f" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const SushiIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="sushi-icon-bg" cx="50%" cy="42%" r="58%">
        <stop offset="0%" stopColor="#1e3a4c" />
        <stop offset="68%" stopColor="#12212d" />
        <stop offset="100%" stopColor="#091016" />
      </radialGradient>
      <linearGradient id="sushi-icon-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="sushi-icon-board" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#d9a166" />
        <stop offset="55%" stopColor="#9c6230" />
        <stop offset="100%" stopColor="#5c3313" />
      </linearGradient>
      <linearGradient id="sushi-icon-salmon" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fdba74" />
        <stop offset="55%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#c2410c" />
      </linearGradient>
      <linearGradient id="sushi-icon-tuna" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fda4af" />
        <stop offset="55%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#881337" />
      </linearGradient>
    </defs>

    {/* Medallion frame */}
    <circle cx="32" cy="32" r="30" fill="url(#sushi-icon-bg)" stroke="url(#sushi-icon-gold)" strokeWidth="2.2" />
    <circle cx="32" cy="32" r="26.5" fill="none" stroke="#f5d08a" strokeWidth="0.9" opacity="0.4" />

    {/* Wooden Geta sushi tray */}
    <rect x="8.5" y="42" width="47" height="6.8" rx="1.8" fill="url(#sushi-icon-board)" stroke="#3b1d09" strokeWidth="1.5" />
    <line x1="10.5" y1="44" x2="53.5" y2="44" stroke="#fde68a" strokeWidth="0.9" opacity="0.55" />
    <rect x="14.5" y="48.8" width="6.2" height="5" rx="1" fill="#5c3313" stroke="#291206" strokeWidth="1.2" />
    <rect x="43.3" y="48.8" width="6.2" height="5" rx="1" fill="#5c3313" stroke="#291206" strokeWidth="1.2" />

    {/* Back Maki Roll (center-top) */}
    <g transform="translate(23, 14)">
      <rect x="0" y="5" width="18" height="12.5" rx="3" fill="#0f291e" stroke="#05130d" strokeWidth="1.3" />
      <ellipse cx="9" cy="5.5" rx="9" ry="4.4" fill="#fffbeb" stroke="#0f291e" strokeWidth="1.3" />
      <ellipse cx="9" cy="5.5" rx="4.2" ry="2.2" fill="#fb7185" />
      <circle cx="7.4" cy="5.2" r="1.2" fill="#4ade80" />
      <circle cx="11" cy="5.6" r="1" fill="#facc15" />
    </g>

    {/* Left Salmon Nigiri */}
    <g transform="translate(11, 29)">
      <rect x="2" y="5" width="17" height="8" rx="3.4" fill="#fffbeb" stroke="#a8a29e" strokeWidth="1" />
      <path
        d="M0.5 7.2 Q10.5 -1 20.5 7.2 Q19.5 10.2 10.5 9.2 Q1.5 10.2 0.5 7.2 Z"
        fill="url(#sushi-icon-salmon)"
        stroke="#7c2d12"
        strokeWidth="1.1"
      />
      {/* Salmon marbling stripes */}
      <path d="M5.5 3.6 L7.8 7.4 M10 2.8 L12.3 7.5 M14.5 3.8 L16.2 7.2" stroke="#ffedd5" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
    </g>

    {/* Right Tuna Nigiri with nori ribbon */}
    <g transform="translate(33, 29)">
      <rect x="2" y="5" width="17" height="8" rx="3.4" fill="#fffbeb" stroke="#a8a29e" strokeWidth="1" />
      <path
        d="M0.5 7.2 Q10.5 -1 20.5 7.2 Q19.5 10.2 10.5 9.2 Q1.5 10.2 0.5 7.2 Z"
        fill="url(#sushi-icon-tuna)"
        stroke="#4c0519"
        strokeWidth="1.1"
      />
      {/* Nori belt */}
      <rect x="8.6" y="2.4" width="3.8" height="10.8" rx="0.7" fill="#14532d" stroke="#052e16" strokeWidth="0.9" />
    </g>

    {/* Wasabi & pickled ginger accents on tray */}
    <path d="M29.5 41.5 Q32 37.5 34.5 41.5 Z" fill="#84cc16" stroke="#365314" strokeWidth="0.9" />
    <ellipse cx="14" cy="40.5" rx="2.8" ry="1.4" fill="#fbcfe8" stroke="#be185d" strokeWidth="0.6" />
  </svg>
);

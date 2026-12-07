import React from 'react';
import { ExpBookId } from '../../types/game';

interface ExpBookIconProps {
  bookId: ExpBookId;
  size?: number;
  className?: string;
}

interface BookPalette {
  tier: number;
  coverTop: string;
  coverBottom: string;
  spine: string;
  trim: string;
  ribbon: string;
  pageEdge: string;
  badgeBg: string;
  badgeStroke: string;
  numColor: string;
  glow: string;
}

const BOOK_PALETTES: Record<ExpBookId, BookPalette> = {
  exp_book_1: {
    tier: 1,
    coverTop: '#4d7c3f',
    coverBottom: '#1f3f1b',
    spine: '#7c4a1d',
    trim: '#d6a85a',
    ribbon: '#86efac',
    pageEdge: '#f3e7cb',
    badgeBg: '#163014',
    badgeStroke: '#86efac',
    numColor: '#ecfdf5',
    glow: 'rgba(74,222,128,0.28)',
  },
  exp_book_2: {
    tier: 2,
    coverTop: '#10b981',
    coverBottom: '#065f46',
    spine: '#064e3b',
    trim: '#6ee7b7',
    ribbon: '#fef08a',
    pageEdge: '#f5ebd1',
    badgeBg: '#042f2e',
    badgeStroke: '#34d399',
    numColor: '#ecfdf5',
    glow: 'rgba(16,185,129,0.34)',
  },
  exp_book_3: {
    tier: 3,
    coverTop: '#38bdf8',
    coverBottom: '#1d4ed8',
    spine: '#1e3a8a',
    trim: '#bae6fd',
    ribbon: '#fde047',
    pageEdge: '#f8f0da',
    badgeBg: '#0c234d',
    badgeStroke: '#7dd3fc',
    numColor: '#f0f9ff',
    glow: 'rgba(56,189,248,0.38)',
  },
  exp_book_4: {
    tier: 4,
    coverTop: '#c084fc',
    coverBottom: '#581c87',
    spine: '#3b0764',
    trim: '#f5d068',
    ribbon: '#e9d5ff',
    pageEdge: '#faf1dc',
    badgeBg: '#2e1065',
    badgeStroke: '#e879f9',
    numColor: '#faf5ff',
    glow: 'rgba(192,132,252,0.42)',
  },
  exp_book_5: {
    tier: 5,
    coverTop: '#fde047',
    coverBottom: '#b45309',
    spine: '#78350f',
    trim: '#fef9c3',
    ribbon: '#ef4444',
    pageEdge: '#fffbeb',
    badgeBg: '#451a03',
    badgeStroke: '#fde047',
    numColor: '#fef9c3',
    glow: 'rgba(250,204,21,0.46)',
  },
  exp_book_6: {
    tier: 6,
    coverTop: '#ef4444',
    coverBottom: '#7f1d1d',
    spine: '#450a0a',
    trim: '#facc15',
    ribbon: '#fde047',
    pageEdge: '#fef3c7',
    badgeBg: '#3b0707',
    badgeStroke: '#facc15',
    numColor: '#fef08a',
    glow: 'rgba(239,68,68,0.52)',
  },
};

export const ExpBookIcon: React.FC<ExpBookIconProps> = ({
  bookId,
  size = 44,
  className = '',
}) => {
  const p = BOOK_PALETTES[bookId] ?? BOOK_PALETTES.exp_book_1;
  const gradId = `exp-book-cover-${bookId}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="16" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.coverTop} />
          <stop offset="100%" stopColor={p.coverBottom} />
        </linearGradient>
      </defs>

      {/* Subtle radial aura */}
      <circle cx="32" cy="33" r="27" fill={p.glow} />

      {/* Back pages depth */}
      <path
        d="M15 12 C15 9.5 17 8 19.5 8 H49 C51.2 8 53 9.8 53 12 V51 C53 53.2 51.2 55 49 55 H19.5 C17 55 15 53.5 15 51 Z"
        fill="#1a0d07"
      />
      {/* Parchment page stack on right & bottom */}
      <rect x="47" y="11" width="5" height="41" rx="1.5" fill={p.pageEdge} stroke="#78562b" strokeWidth="1" />
      <path d="M18 51 H51 C51 53 49.6 54.5 47.6 54.5 H19.5 C17.6 54.5 16.5 53.3 16.5 52 Z" fill={p.pageEdge} stroke="#78562b" strokeWidth="1" />
      <line x1="49" y1="14" x2="49" y2="49" stroke="#bfa172" strokeWidth="0.9" />
      <line x1="20" y1="52.7" x2="47" y2="52.7" stroke="#bfa172" strokeWidth="0.9" />

      {/* Main Front Cover */}
      <rect
        x="13"
        y="9"
        width="36"
        height="43"
        rx="3"
        fill={`url(#${gradId})`}
        stroke={p.trim}
        strokeWidth="1.8"
      />

      {/* Bound Shinobi Spine with stitch ties */}
      <rect
        x="13"
        y="9"
        width="8.5"
        height="43"
        rx="2"
        fill={p.spine}
        stroke={p.trim}
        strokeWidth="1.3"
      />
      <line x1="13.5" y1="17" x2="21" y2="17" stroke={p.ribbon} strokeWidth="1.7" strokeLinecap="round" />
      <line x1="13.5" y1="26" x2="21" y2="26" stroke={p.ribbon} strokeWidth="1.7" strokeLinecap="round" />
      <line x1="13.5" y1="35" x2="21" y2="35" stroke={p.ribbon} strokeWidth="1.7" strokeLinecap="round" />
      <line x1="13.5" y1="44" x2="21" y2="44" stroke={p.ribbon} strokeWidth="1.7" strokeLinecap="round" />

      {/* Ornate Corner Accents */}
      <path d="M41 11 H47 V17" stroke={p.trim} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 50 H47 V44" stroke={p.trim} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Higher-tier shinobi crest rays for Lv.4..6 */}
      {p.tier >= 4 && (
        <g opacity="0.55" stroke={p.trim} strokeWidth="1.2">
          <line x1="35" y1="15" x2="35" y2="19" />
          <line x1="35" y1="42" x2="35" y2="46" />
          <line x1="23" y1="30.5" x2="26" y2="30.5" />
          <line x1="44" y1="30.5" x2="47" y2="30.5" />
        </g>
      )}
      {p.tier === 6 && (
        <path
          d="M35 13 L37.5 16.5 L35 18 L32.5 16.5 Z M35 48 L37.5 44.5 L35 43 L32.5 44.5 Z"
          fill={p.trim}
        />
      )}

      {/* Center Scroll Seal Medallion */}
      <circle
        cx="35"
        cy="30.5"
        r="11.5"
        fill={p.badgeBg}
        stroke={p.badgeStroke}
        strokeWidth="2"
      />
      <circle
        cx="35"
        cy="30.5"
        r="8.8"
        fill="none"
        stroke={p.trim}
        strokeWidth="0.9"
        strokeDasharray={p.tier >= 5 ? '2 1.5' : undefined}
        opacity="0.85"
      />

      {/* Bold Tier Number 1..6 */}
      <text
        x="35"
        y="35.5"
        textAnchor="middle"
        fill={p.numColor}
        fontSize="15.5"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {p.tier}
      </text>

      {/* Bottom Bookmark Ribbon */}
      <path
        d="M31 54.5 V60.5 L34.5 58 L38 60.5 V54.5 Z"
        fill={p.ribbon}
        stroke="#291704"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
};

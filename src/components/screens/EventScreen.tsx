import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { GAME_EVENTS, GameEventDef, GameEventId } from '../../data/eventsData';
import { GameState } from '../../types/game';
import { playSfx } from '../../utils/sound';
import { getFeatureUnlocks, UNLOCK_LABELS } from '../../utils/unlocks';
import { FightTheHeroScreen } from './FightTheHeroScreen';
import { MineScreen } from './MineScreen';
import { RamenSushiScreen } from './RamenSushiScreen';

const DRAG_THRESHOLD_PX = 6;

interface EventScreenProps {
  state: GameState;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

/**
 * Top-left gold/bronze spiral corner ornament matching the classic RPG event frame.
 */
const CornerSpiralOrnament: React.FC = () => (
  <svg
    viewBox="0 0 64 52"
    aria-hidden="true"
    className="pointer-events-none absolute top-0 left-0 w-[36px] h-[29px] z-20 select-none"
  >
    <defs>
      <linearGradient id="ev-corner-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fff2be" />
        <stop offset="45%" stopColor="#d8b058" />
        <stop offset="100%" stopColor="#7a561e" />
      </linearGradient>
      <linearGradient id="ev-corner-plate" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5e4321" />
        <stop offset="100%" stopColor="#26170b" />
      </linearGradient>
    </defs>
    {/* Dark tapered corner shield */}
    <path
      d="M0 0 H62 L44 12 L16 32 L0 50 Z"
      fill="url(#ev-corner-plate)"
      stroke="#140a04"
      strokeWidth="1.5"
    />
    {/* Metallic gold bevel rim */}
    <path
      d="M1 1 H58 L41 12 L14 31 L1 47 Z"
      fill="none"
      stroke="url(#ev-corner-gold)"
      strokeWidth="2.2"
    />
    {/* Classic Shinobi spiral / ricciolo motif */}
    <path
      d="M9 17 C9 9, 22 7, 25 14 C27 20, 21 25, 16 23 C12 22, 11 17, 14 15 C16.5 13.5, 19.5 15, 19 18 C18.6 19.6, 16.8 20, 16 18.8"
      fill="none"
      stroke="#f9e29c"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M27 7 C33 7, 38 6, 44 5"
      fill="none"
      stroke="#f3d47d"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.85"
    />
    <path
      d="M6 26 C6 31, 5 35, 4 39"
      fill="none"
      stroke="#f3d47d"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.85"
    />
  </svg>
);

/**
 * Full-bleed thematic artwork per event (automatically overridden if event.bannerImage is provided).
 */
const EventBannerArtwork: React.FC<{ event: GameEventDef }> = ({ event }) => {
  const [imageFailed, setImageFailed] = useState(false);

  if (event.bannerImage && !imageFailed) {
    return (
      <img
        src={event.bannerImage}
        alt={event.title}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setImageFailed(true)}
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />
    );
  }

  switch (event.id) {
    case 'ramen-sushi':
      return (
        <svg
          viewBox="0 0 420 186"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <defs>
            <linearGradient id="rs-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1b142c" />
              <stop offset="48%" stopColor="#451f19" />
              <stop offset="100%" stopColor="#26110c" />
            </linearGradient>
            <radialGradient id="rs-glow-l" cx="24%" cy="46%" r="36%">
              <stop offset="0%" stopColor="#ffdd8c" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#f97316" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="rs-glow-r" cx="82%" cy="62%" r="34%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7c2d12" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rs-lantern" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d9a066" />
              <stop offset="30%" stopColor="#fff7e1" />
              <stop offset="70%" stopColor="#ffedd5" />
              <stop offset="100%" stopColor="#c98548" />
            </linearGradient>
            <linearGradient id="rs-wood" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6b341c" />
              <stop offset="100%" stopColor="#35160a" />
            </linearGradient>
          </defs>

          {/* Inn interior & twilight backdrop */}
          <rect width="420" height="186" fill="url(#rs-bg)" />
          <rect width="420" height="186" fill="url(#rs-glow-l)" />
          <rect width="420" height="186" fill="url(#rs-glow-r)" />

          {/* Wooden shop eaves & beams */}
          <rect x="0" y="0" width="420" height="26" fill="#23120c" />
          <rect x="0" y="24" width="420" height="5" fill="#5e3018" />

          {/* Hanging Noren shop curtains */}
          <g opacity="0.92">
            <rect x="148" y="28" width="54" height="54" rx="2" fill="#f5e6c8" stroke="#854d27" strokeWidth="1.4" />
            <rect x="206" y="28" width="54" height="54" rx="2" fill="#f5e6c8" stroke="#854d27" strokeWidth="1.4" />
            <rect x="264" y="28" width="54" height="54" rx="2" fill="#f5e6c8" stroke="#854d27" strokeWidth="1.4" />
            <rect x="322" y="28" width="56" height="54" rx="2" fill="#f5e6c8" stroke="#854d27" strokeWidth="1.4" />
            {/* Stylized brush circles on curtains */}
            <circle cx="175" cy="54" r="14" fill="none" stroke="#b91c1c" strokeWidth="2.4" opacity="0.7" />
            <circle cx="233" cy="54" r="14" fill="none" stroke="#b91c1c" strokeWidth="2.4" opacity="0.7" />
            <circle cx="291" cy="54" r="14" fill="none" stroke="#b91c1c" strokeWidth="2.4" opacity="0.7" />
            <circle cx="350" cy="54" r="14" fill="none" stroke="#b91c1c" strokeWidth="2.4" opacity="0.7" />
          </g>

          {/* Wooden counter */}
          <rect x="0" y="138" width="420" height="48" fill="url(#rs-wood)" />
          <line x1="0" y1="138" x2="420" y2="138" stroke="#d99b52" strokeWidth="2" opacity="0.7" />

          {/* Large Ichiraku-style glowing chochin lantern (left) */}
          <g transform="translate(36, 20)">
            <line x1="40" y1="0" x2="40" y2="14" stroke="#1c0d07" strokeWidth="3" />
            <rect x="24" y="13" width="32" height="8" rx="2" fill="#1e120d" />
            <ellipse cx="40" cy="64" rx="34" ry="48" fill="url(#rs-lantern)" stroke="#7c3a14" strokeWidth="2" />
            {/* Lantern ribs */}
            <path d="M9 46 Q40 53 71 46" fill="none" stroke="#b46b37" strokeWidth="1" opacity="0.55" />
            <path d="M6 64 Q40 71 74 64" fill="none" stroke="#b46b37" strokeWidth="1" opacity="0.55" />
            <path d="M9 82 Q40 89 71 82" fill="none" stroke="#b46b37" strokeWidth="1" opacity="0.55" />
            {/* Brush stroke emblem */}
            <path d="M27 50 H53 M40 42 V84 M30 66 H50" stroke="#991b1b" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="24" y="108" width="32" height="8" rx="2" fill="#1e120d" />
          </g>

          {/* Secondary smaller warm lantern */}
          <g transform="translate(106, 36)" opacity="0.92">
            <rect x="13" y="4" width="20" height="5" rx="1.5" fill="#1e120d" />
            <ellipse cx="23" cy="36" rx="19" ry="30" fill="#fde68a" stroke="#9a3412" strokeWidth="1.6" />
            <path d="M16 30 H30 M23 23 V48" stroke="#b91c1c" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="13" y="63" width="20" height="5" rx="1.5" fill="#1e120d" />
          </g>

          {/* Steaming Ramen Bowl on counter (right) */}
          <g transform="translate(274, 108)">
            {/* Steam wisps */}
            <path d="M26 8 C20 -4, 34 -12, 26 -24" fill="none" stroke="#fff7ed" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
            <path d="M44 4 C38 -8, 52 -16, 44 -28" fill="none" stroke="#fff7ed" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
            <path d="M60 10 C55 -2, 66 -10, 60 -20" fill="none" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            {/* Broth & toppings */}
            <ellipse cx="44" cy="24" rx="38" ry="11" fill="#d97706" stroke="#7c2d12" strokeWidth="1.5" />
            {/* Narutomaki swirl */}
            <circle cx="58" cy="22" r="7.5" fill="#fffbeb" stroke="#ef4444" strokeWidth="1.2" />
            <path d="M55 22 C55 19, 61 19, 61 22 C61 24.5, 57 25, 57 22.5" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeLinecap="round" />
            {/* Egg half */}
            <ellipse cx="30" cy="23" rx="8" ry="5.5" fill="#fef3c7" />
            <circle cx="30" cy="23" r="3.4" fill="#f59e0b" />
            {/* Bowl body */}
            <path d="M6 24 C8 54, 24 62, 44 62 C64 62, 80 54, 82 24 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2" />
            <path d="M12 33 Q44 41 76 33" fill="none" stroke="#fbbf24" strokeWidth="2.2" opacity="0.85" />
            <rect x="28" y="60" width="32" height="6" rx="2" fill="#450a0a" />
            {/* Chopsticks */}
            <line x1="6" y1="15" x2="94" y2="6" stroke="#f5d08a" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="10" y1="20" x2="96" y2="12" stroke="#d49e4f" strokeWidth="2.3" strokeLinecap="round" />
          </g>

          {/* Sushi Geta tray (bottom-right accent) */}
          <g transform="translate(358, 146)">
            <rect x="0" y="14" width="50" height="7" rx="1.5" fill="#b47b44" stroke="#451a03" strokeWidth="1.2" />
            <rect x="6" y="21" width="6" height="5" fill="#78350f" />
            <rect x="38" y="21" width="6" height="5" fill="#78350f" />
            {/* Nigiri pieces */}
            <rect x="6" y="6" width="16" height="8" rx="3" fill="#fffbeb" />
            <path d="M5 8 Q14 2 23 8 Z" fill="#fb7185" />
            <rect x="27" y="6" width="16" height="8" rx="3" fill="#fffbeb" />
            <path d="M26 8 Q35 2 44 8 Z" fill="#fb923c" />
          </g>
        </svg>
      );

    case 'capture-pve-mine':
      return (
        <svg
          viewBox="0 0 420 186"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <defs>
            <linearGradient id="mine-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1b1512" />
              <stop offset="50%" stopColor="#332318" />
              <stop offset="100%" stopColor="#18120f" />
            </linearGradient>
            <radialGradient id="mine-torch-glow" cx="22%" cy="42%" r="40%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.82" />
              <stop offset="45%" stopColor="#ea580c" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mine-crystal-glow" cx="80%" cy="62%" r="36%">
              <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#d97706" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mine-crystal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>

          <rect width="420" height="186" fill="url(#mine-bg)" />
          <rect width="420" height="186" fill="url(#mine-torch-glow)" />
          <rect width="420" height="186" fill="url(#mine-crystal-glow)" />

          {/* Cavern rock strata */}
          <path d="M0 0 L110 0 L86 58 L54 110 L0 124 Z" fill="#291d16" />
          <path d="M290 0 L420 0 L420 130 L344 96 L316 48 Z" fill="#251a14" />
          <path d="M0 144 L120 128 L240 136 L340 124 L420 138 L420 186 L0 186 Z" fill="#1e1510" />

          {/* Mine tunnel arch & rails */}
          <path d="M126 186 L166 132 L254 132 L294 186" fill="#120c09" opacity="0.65" />
          <line x1="176" y1="136" x2="148" y2="186" stroke="#78716c" strokeWidth="2.5" />
          <line x1="244" y1="136" x2="272" y2="186" stroke="#78716c" strokeWidth="2.5" />
          <line x1="168" y1="150" x2="252" y2="150" stroke="#573a24" strokeWidth="3.2" />
          <line x1="159" y1="166" x2="261" y2="166" stroke="#573a24" strokeWidth="3.6" />
          <line x1="150" y1="181" x2="270" y2="181" stroke="#573a24" strokeWidth="4" />

          {/* Timber support beams */}
          <rect x="52" y="16" width="18" height="170" fill="#4e2e19" stroke="#241208" strokeWidth="2" />
          <rect x="352" y="16" width="18" height="170" fill="#4e2e19" stroke="#241208" strokeWidth="2" />
          <rect x="40" y="14" width="342" height="16" fill="#5c361e" stroke="#241208" strokeWidth="2" />

          {/* Wall Torch (left beam) */}
          <g transform="translate(74, 54)">
            <rect x="0" y="26" width="8" height="28" rx="1.5" fill="#78350f" stroke="#291206" strokeWidth="1.2" />
            <rect x="-2" y="22" width="12" height="6" rx="1" fill="#44403c" />
            <path d="M4 0 C12 9, 13 18, 4 24 C-5 18, -4 9, 4 0 Z" fill="#f97316" />
            <path d="M4 6 C8 12, 9 18, 4 22 C-1 18, 0 12, 4 6 Z" fill="#fef08a" />
          </g>

          {/* Glowing Gold/Amber Crystal Clusters (left & right) */}
          <g transform="translate(94, 114)">
            <polygon points="10,44 20,8 30,44" fill="url(#mine-crystal)" stroke="#78350f" strokeWidth="1.4" />
            <polygon points="24,46 38,16 48,46" fill="url(#mine-crystal)" stroke="#78350f" strokeWidth="1.4" />
            <polygon points="0,46 8,24 18,46" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
          </g>
          <g transform="translate(302, 92)">
            <polygon points="20,66 36,6 52,66" fill="url(#mine-crystal)" stroke="#78350f" strokeWidth="1.5" />
            <polygon points="44,68 62,24 76,68" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
            <polygon points="4,68 18,30 32,68" fill="#fde047" stroke="#78350f" strokeWidth="1.4" />
            <polygon points="62,68 78,40 90,68" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
          </g>

          {/* Crossed Pickaxe silhouette */}
          <g transform="translate(118, 58)" opacity="0.65">
            <line x1="0" y1="36" x2="30" y2="6" stroke="#a87645" strokeWidth="4" strokeLinecap="round" />
            <path d="M16 2 Q28 4 36 18" fill="none" stroke="#cbd5e1" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          {/* Sparkles */}
          <g fill="#fef9c3" opacity="0.9">
            <circle cx="338" cy="96" r="2.2" />
            <circle cx="364" cy="112" r="1.8" />
            <circle cx="114" cy="120" r="1.8" />
            <circle cx="290" cy="134" r="1.5" />
          </g>
        </svg>
      );

    case 'ninja-world-war':
      return (
        <svg
          viewBox="0 0 420 186"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <defs>
            <linearGradient id="nww-sky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0b132b" />
              <stop offset="48%" stopColor="#1e1b4b" />
              <stop offset="78%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#1c090d" />
            </linearGradient>
            <radialGradient id="nww-moon" cx="76%" cy="34%" r="32%">
              <stop offset="0%" stopColor="#fca5a5" stopOpacity="0.92" />
              <stop offset="32%" stopColor="#dc2626" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nww-storm" cx="22%" cy="30%" r="40%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="420" height="186" fill="url(#nww-sky)" />
          <rect width="420" height="186" fill="url(#nww-storm)" />
          <rect width="420" height="186" fill="url(#nww-moon)" />

          {/* Crimson war moon */}
          <circle cx="318" cy="58" r="34" fill="#ef4444" opacity="0.72" />
          <circle cx="318" cy="58" r="28" fill="#fca5a5" opacity="0.35" />

          {/* Storm clouds */}
          <path d="M0 44 Q65 24 135 46 Q205 64 275 40 Q350 18 420 42 L420 0 L0 0 Z" fill="#090d1a" opacity="0.65" />

          {/* Lightning bolts */}
          <path
            d="M86 4 L72 38 L88 42 L68 84"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.88"
          />
          <path
            d="M204 6 L192 34 L204 38 L188 70"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />

          {/* Distant mountain silhouettes */}
          <path
            d="M0 132 L58 92 L114 118 L178 86 L242 122 L306 94 L372 114 L420 88 L420 186 L0 186 Z"
            fill="#140d1d"
            opacity="0.85"
          />
          <path
            d="M0 150 L92 134 L182 148 L286 130 L420 144 L420 186 L0 186 Z"
            fill="#0b0812"
          />

          {/* Shinobi war banners on ridge */}
          <g stroke="#1e293b" strokeWidth="2.2">
            <line x1="62" y1="84" x2="58" y2="146" />
            <path d="M62 86 L92 92 L82 108 L60 105 Z" fill="#b91c1c" stroke="none" />
            <line x1="112" y1="96" x2="114" y2="148" />
            <path d="M112 98 L140 102 L132 116 L113 114 Z" fill="#1d4ed8" stroke="none" />
            <line x1="354" y1="88" x2="358" y2="146" />
            <path d="M354 90 L388 96 L376 112 L356 109 Z" fill="#991b1b" stroke="none" />
          </g>

          {/* Dynamic speed slash & flying kunai silhouettes */}
          <line x1="20" y1="154" x2="180" y2="76" stroke="#38bdf8" strokeWidth="1.5" opacity="0.45" />
          <line x1="240" y1="128" x2="404" y2="54" stroke="#f87171" strokeWidth="1.6" opacity="0.5" />

          {/* Rising battle embers */}
          <g fill="#fb923c" opacity="0.85">
            <circle cx="94" cy="134" r="2.1" />
            <circle cx="152" cy="122" r="1.7" />
            <circle cx="246" cy="140" r="2.2" />
            <circle cx="328" cy="126" r="1.9" />
            <circle cx="384" cy="138" r="1.6" />
          </g>
        </svg>
      );

    case 'konoha-forest':
      return (
        <svg
          viewBox="0 0 420 186"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <defs>
            <linearGradient id="kf-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#072216" />
              <stop offset="48%" stopColor="#0f3d26" />
              <stop offset="100%" stopColor="#05180f" />
            </linearGradient>
            <linearGradient id="kf-beam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bbf7d0" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#34d399" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="kf-canopy-glow" cx="56%" cy="22%" r="48%">
              <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="420" height="186" fill="url(#kf-bg)" />
          <rect width="420" height="186" fill="url(#kf-canopy-glow)" />

          {/* Distant misty giant trunks */}
          <g fill="#0c2f1d" opacity="0.82">
            <rect x="86" y="0" width="24" height="186" />
            <rect x="172" y="0" width="18" height="186" />
            <rect x="268" y="0" width="22" height="186" />
            <rect x="334" y="0" width="28" height="186" />
          </g>

          {/* Diagonal emerald sunbeams */}
          <polygon points="154,0 218,0 132,186 64,186" fill="url(#kf-beam)" />
          <polygon points="246,0 302,0 228,186 168,186" fill="url(#kf-beam)" />

          {/* Foreground ancient Konoha trees */}
          <path d="M0 0 L48 0 L58 186 L0 186 Z" fill="#182c1a" />
          <path d="M366 0 L420 0 L420 186 L354 186 Z" fill="#152617" />
          {/* Tree branches & canopy foliage */}
          <path d="M0 0 H420 V38 Q350 58 292 34 Q224 62 152 38 Q84 56 0 34 Z" fill="#092919" opacity="0.92" />
          <path d="M44 48 Q98 54 134 74" fill="none" stroke="#1d3520" strokeWidth="8" strokeLinecap="round" />
          <path d="M372 42 Q324 52 292 70" fill="none" stroke="#182e1b" strokeWidth="8" strokeLinecap="round" />

          {/* Lush forest floor */}
          <path d="M0 150 Q105 136 210 148 Q315 160 420 142 L420 186 L0 186 Z" fill="#071f13" />

          {/* Drifting Konoha leaves */}
          <g fill="#4ade80" stroke="#064e3b" strokeWidth="1" opacity="0.92">
            <path d="M116 62 Q128 52 138 62 Q128 72 116 62 Z" transform="rotate(-18 127 62)" />
            <path d="M236 44 Q246 36 256 44 Q246 52 236 44 Z" transform="rotate(24 246 44)" />
            <path d="M312 116 Q324 106 334 116 Q324 126 312 116 Z" transform="rotate(-28 323 116)" />
            <path d="M84 122 Q94 114 104 122 Q94 130 84 122 Z" transform="rotate(15 94 122)" />
          </g>

          {/* Woodland light motes */}
          <g fill="#d1fae5" opacity="0.85">
            <circle cx="164" cy="94" r="2" />
            <circle cx="212" cy="76" r="1.6" />
            <circle cx="274" cy="108" r="2.2" />
            <circle cx="136" cy="136" r="1.5" />
          </g>
        </svg>
      );

    case 'fight-the-hero':
      return (
        <svg
          viewBox="0 0 420 186"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <defs>
            <linearGradient id="fth-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1c0608" />
              <stop offset="45%" stopColor="#5b1113" />
              <stop offset="78%" stopColor="#34090c" />
              <stop offset="100%" stopColor="#140406" />
            </linearGradient>
            <radialGradient id="fth-aura" cx="28%" cy="48%" r="42%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.82" />
              <stop offset="35%" stopColor="#ef4444" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="fth-flame" cx="82%" cy="32%" r="36%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.58" />
              <stop offset="60%" stopColor="#b91c1c" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#450a0a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="fth-blade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>

          <rect width="420" height="186" fill="url(#fth-bg)" />
          <rect width="420" height="186" fill="url(#fth-aura)" />
          <rect width="420" height="186" fill="url(#fth-flame)" />

          {/* Blazing boss arena sun/ring behind hero crest */}
          <circle cx="114" cy="86" r="54" fill="none" stroke="#facc15" strokeWidth="2.5" opacity="0.42" />
          <circle cx="114" cy="86" r="42" fill="#991b1b" opacity="0.45" />
          <circle cx="114" cy="86" r="28" fill="#fbbf24" opacity="0.28" />

          {/* Cragged arena monoliths */}
          <path
            d="M0 140 L48 98 L94 128 L148 92 L204 134 L274 102 L346 130 L420 96 L420 186 L0 186 Z"
            fill="#1f0708"
            opacity="0.88"
          />
          <path
            d="M0 154 L108 138 L224 152 L332 136 L420 148 L420 186 L0 186 Z"
            fill="#120405"
          />

          {/* Crossed Legendary Shinobi Blades / Kunai Crest (left-center) */}
          <g transform="translate(114, 86)">
            <g transform="rotate(-38)">
              <polygon points="0,-54 9,-12 0,24 -9,-12" fill="url(#fth-blade)" stroke="#451a03" strokeWidth="1.6" />
              <rect x="-3" y="22" width="6" height="22" rx="1.5" fill="#7c2d12" stroke="#1c0a04" strokeWidth="1.2" />
              <circle cx="0" cy="48" r="5.5" fill="none" stroke="#facc15" strokeWidth="2.2" />
            </g>
            <g transform="rotate(38)">
              <polygon points="0,-54 9,-12 0,24 -9,-12" fill="url(#fth-blade)" stroke="#451a03" strokeWidth="1.6" />
              <rect x="-3" y="22" width="6" height="22" rx="1.5" fill="#7c2d12" stroke="#1c0a04" strokeWidth="1.2" />
              <circle cx="0" cy="48" r="5.5" fill="none" stroke="#facc15" strokeWidth="2.2" />
            </g>
            {/* Central impact flash */}
            <circle cx="0" cy="-4" r="9" fill="#fef08a" opacity="0.9" />
            <circle cx="0" cy="-4" r="4.5" fill="#ffffff" />
          </g>

          {/* Dynamic shockwave slashes */}
          <line x1="22" y1="146" x2="196" y2="38" stroke="#fde047" strokeWidth="2" opacity="0.45" />
          <line x1="210" y1="142" x2="402" y2="48" stroke="#f87171" strokeWidth="1.8" opacity="0.52" />

          {/* Rising molten golden sparks */}
          <g fill="#fde047" opacity="0.9">
            <circle cx="62" cy="44" r="2.2" />
            <circle cx="158" cy="54" r="1.9" />
            <circle cx="192" cy="118" r="2.1" />
            <circle cx="294" cy="126" r="1.8" />
            <circle cx="368" cy="64" r="2.3" />
          </g>
          <g fill="#fb7185" opacity="0.8">
            <circle cx="84" cy="134" r="1.8" />
            <circle cx="242" cy="96" r="1.6" />
            <circle cx="342" cy="138" r="2" />
          </g>
        </svg>
      );
  }
};

export const EventScreen: React.FC<EventScreenProps> = ({ state, onAction }) => {
  const soundEnabled = state.soundEnabled;
  const [selectedEventId, setSelectedEventId] = useState<GameEventId | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isPointerDownRef = useRef(false);
  const startYRef = useRef(0);
  const startScrollTopRef = useRef(0);
  const didDragRef = useRef(false);
  const suppressNextClickRef = useRef(false);
  const clearSuppressTimerRef = useRef<number | null>(null);

  const clearDragListenersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (clearDragListenersRef.current) {
        clearDragListenersRef.current();
      }
      if (clearSuppressTimerRef.current) {
        window.clearTimeout(clearSuppressTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    // Allow native touch scrolling while supporting smooth mouse/pen click-and-drag
    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;

    const el = scrollContainerRef.current;
    if (!el) return;

    isPointerDownRef.current = true;
    startYRef.current = e.clientY;
    startScrollTopRef.current = el.scrollTop;
    didDragRef.current = false;
    suppressNextClickRef.current = false;
    setIsDragging(true);

    const handleWindowPointerMove = (moveEvent: PointerEvent) => {
      if (!isPointerDownRef.current || !scrollContainerRef.current) return;
      const deltaY = moveEvent.clientY - startYRef.current;
      if (!didDragRef.current && Math.abs(deltaY) >= DRAG_THRESHOLD_PX) {
        didDragRef.current = true;
        suppressNextClickRef.current = true;
      }
      if (didDragRef.current) {
        moveEvent.preventDefault();
        scrollContainerRef.current.scrollTop = startScrollTopRef.current - deltaY;
      }
    };

    const finishDrag = () => {
      if (!isPointerDownRef.current) return;
      isPointerDownRef.current = false;
      setIsDragging(false);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      clearDragListenersRef.current = null;

      if (didDragRef.current) {
        if (clearSuppressTimerRef.current) {
          window.clearTimeout(clearSuppressTimerRef.current);
        }
        clearSuppressTimerRef.current = window.setTimeout(() => {
          suppressNextClickRef.current = false;
          didDragRef.current = false;
        }, 60);
      }
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    clearDragListenersRef.current = () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, []);

  const handleContainerClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressNextClickRef.current = false;
      didDragRef.current = false;
    }
  }, []);

  const unlocks = useMemo(() => getFeatureUnlocks(state.dungeonStars), [state.dungeonStars]);

  const getEventLockInfo = useCallback(
    (eventId: GameEventId): { locked: boolean; requirementLabel: string } => {
      if (eventId === 'capture-pve-mine' && !unlocks.mine) {
        return { locked: true, requirementLabel: UNLOCK_LABELS.mine };
      }
      if (eventId === 'fight-the-hero' && !unlocks.fightTheHero) {
        return { locked: true, requirementLabel: UNLOCK_LABELS.fightTheHero };
      }
      return { locked: false, requirementLabel: '' };
    },
    [unlocks.mine, unlocks.fightTheHero]
  );

  const handleSelectEvent = useCallback(
    (eventId: GameEventId) => {
      if (suppressNextClickRef.current || didDragRef.current) return;
      const lockInfo = getEventLockInfo(eventId);
      if (lockInfo.locked) {
        playSfx('error', soundEnabled);
        onAction('show-lock-toast', {
          message: `Evento bloccato: ${lockInfo.requirementLabel} (Dungeon Normal)!`,
        });
        return;
      }
      playSfx('click', soundEnabled);
      setSelectedEventId(eventId);
    },
    [soundEnabled, getEventLockInfo, onAction]
  );

  const handleBackToList = useCallback(() => {
    playSfx('click', soundEnabled);
    setSelectedEventId(null);
  }, [soundEnabled]);

  const selectedEvent = selectedEventId
    ? GAME_EVENTS.find((ev) => ev.id === selectedEventId) ?? null
    : null;

  // Dedicated Ramen e Sushi event view (always unlocked from the start)
  if (selectedEvent?.id === 'ramen-sushi') {
    return (
      <RamenSushiScreen
        state={state}
        onReturn={() => setSelectedEventId(null)}
        onAction={onAction}
      />
    );
  }

  // Dedicated Capture PVE Mine event view
  if (selectedEvent?.id === 'capture-pve-mine' && unlocks.mine) {
    return (
      <MineScreen
        state={state}
        onReturn={() => setSelectedEventId(null)}
        onAction={onAction}
      />
    );
  }

  // Dedicated Fight The Hero boss event view
  if (selectedEvent?.id === 'fight-the-hero' && unlocks.fightTheHero) {
    return (
      <FightTheHeroScreen
        state={state}
        onReturn={() => setSelectedEventId(null)}
        onAction={onAction}
      />
    );
  }

  // Dedicated internal view for the remaining events (ready for upcoming mechanics)
  if (selectedEvent) {
    return (
      <div className="relative flex-1 min-h-0 flex flex-col bg-[#1b0b06]/82">
        {/* Shinobi Header Bar with Back button */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-gradient-to-b from-[#361d10] to-[#1b0c06] border-b border-[#c6a15b] shadow-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleBackToList}
              className="h-8 px-2.5 rounded-[5px] hud-plate flex items-center gap-1 text-xs font-bold text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <h1 className="font-display text-[15px] font-bold text-[#fde69e] leading-tight truncate text-stroke-sm">
              {selectedEvent.title}
            </h1>
          </div>
          <span className="shrink-0 text-[12px] font-extrabold text-[#4dff2b] text-stroke-dark tracking-wide whitespace-nowrap">
            {selectedEvent.status}
          </span>
        </div>

        {/* Selected Event Workspace */}
        <div className="flex-1 min-h-0 overflow-y-auto event-scroll-hidden px-3 py-3 space-y-3">
          {/* Event Banner Hero Preview */}
          <div className="relative w-full h-[94px] overflow-hidden border-[2px] border-[#e8d9a8] bg-[#160b06] shadow-[0_6px_16px_rgba(0,0,0,0.75)]">
            <div className="relative w-full h-full overflow-hidden border-[2px] border-[#7c5c26]">
              <EventBannerArtwork event={selectedEvent} />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: selectedEvent.theme.scrimGradient }}
              />
              <CornerSpiralOrnament />

              {/* Top-right diagonal In Progress ribbon */}
              <div
                className="pointer-events-none absolute top-0 right-0 z-20 flex items-center justify-end pl-9 pr-2.5 py-[3px] bg-gradient-to-b from-[#2f2319]/95 to-[#17100b]/95 border-b border-[#c8a24e]"
                style={{ clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 0 100%)' }}
              >
                <span className="text-[12.5px] font-extrabold tracking-wide text-[#4dff2b] text-stroke-dark leading-none">
                  {selectedEvent.status}
                </span>
              </div>

              {/* Banner Headline & Subtitle */}
              <div className="relative z-10 h-full flex flex-col justify-center items-end text-right pl-10 pr-3 pt-[20px] pb-2">
                <div
                  className="font-display text-[17px] sm:text-[18px] font-black leading-[1.12] text-stroke-dark"
                  style={{ color: selectedEvent.theme.headlineColor }}
                >
                  {selectedEvent.headline}
                </div>
                <div
                  className="mt-0.5 text-[11px] sm:text-[11.5px] font-extrabold leading-[1.2] text-stroke-dark"
                  style={{ color: selectedEvent.theme.subtitleColor }}
                >
                  {selectedEvent.subtitle}
                </div>
              </div>
            </div>
          </div>

          {/* Clean Placeholder Panel (no fake rewards, no resource changes) */}
          <div className="hud-plate rounded-md px-4 py-7 text-center space-y-2.5">
            <div className="font-display text-[15px] font-extrabold text-[#fde69e] text-stroke-sm">
              {selectedEvent.title}
            </div>
            <div className="mx-auto w-24 h-[1px] bg-gradient-to-r from-transparent via-[#c6a15b] to-transparent" />
            <p className="text-[13px] font-semibold text-amber-100/90 leading-relaxed">
              Evento selezionato — meccaniche in arrivo
            </p>
            <p className="text-[11px] text-amber-200/65">
              {selectedEvent.subtitle}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col bg-gradient-to-b from-[#2b1008]/78 via-[#220c06]/68 to-[#170804]/84">
      {/* Subtle parchment/wood side vignette frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_10px_22px_rgba(0,0,0,0.55),inset_0_-10px_22px_rgba(0,0,0,0.55)] z-10"
      />

      {/* Click-and-Drag Vertical Scroll Container */}
      <div
        ref={scrollContainerRef}
        onPointerDown={handlePointerDown}
        onClickCapture={handleContainerClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className={`relative flex-1 min-h-0 overflow-y-auto event-scroll-hidden select-none px-3 py-2.5 space-y-2.5 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ touchAction: 'pan-y' }}
      >
        {GAME_EVENTS.map((event) => {
          const lockInfo = getEventLockInfo(event.id);
          return (
            <button
              key={event.id}
              type="button"
              draggable={false}
              onClick={() => handleSelectEvent(event.id)}
              aria-label={
                lockInfo.locked
                  ? `${event.title} — Bloccato (${lockInfo.requirementLabel})`
                  : `${event.title} — ${event.status}`
              }
              className={`group relative block w-full h-[94px] text-left p-0 bg-[#140a06] border-[2px] ${
                lockInfo.locked ? 'border-[#7c6949]' : 'border-[#ece0b6]'
              } shadow-[0_5px_14px_rgba(0,0,0,0.78)] transition-transform duration-150 active:brightness-95 focus-visible:outline-2 focus-visible:outline-[#facc15] focus-visible:outline-offset-1 ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Inner bronze/gold beveled frame */}
              <div className="relative w-full h-full overflow-hidden border-[2px] border-[#8b682d] shadow-[inset_0_0_0_1px_#1b0e06]">
                {/* Full-bleed Event Artwork (or custom bannerImage) */}
                <div className={lockInfo.locked ? 'absolute inset-0 grayscale-[0.75] brightness-[0.55]' : 'absolute inset-0'}>
                  <EventBannerArtwork event={event} />
                </div>

                {/* Measured Scrim for Text Legibility */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: event.theme.scrimGradient }}
                />

                {/* Subtle Hover Sheen */}
                {!lockInfo.locked && (
                  <div className="pointer-events-none absolute inset-0 bg-amber-200/0 group-hover:bg-amber-200/[0.06] transition-colors duration-150" />
                )}

                {/* Top-left Gold/Bronze Corner Spiral Ornament */}
                <CornerSpiralOrnament />

                {/* Top-right Dark Slanted Status Ribbon */}
                <div
                  className="pointer-events-none absolute top-0 right-0 z-20 flex items-center justify-end pl-10 pr-2.5 py-[3px] bg-gradient-to-b from-[#33261b]/95 to-[#18110b]/95 border-b-[1.5px] border-[#d2aa52] shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                  style={{ clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 0 100%)' }}
                >
                  {lockInfo.locked ? (
                    <span className="flex items-center gap-1 text-[12px] font-extrabold tracking-wide text-[#fca5a5] text-stroke-dark leading-none whitespace-nowrap">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{lockInfo.requirementLabel}</span>
                    </span>
                  ) : (
                    <span className="text-[13.5px] font-extrabold tracking-wide text-[#4dff2b] text-stroke-dark leading-none whitespace-nowrap">
                      {event.status}
                    </span>
                  )}
                </div>

                {/* Center / Right Promotional Headline & Subtitle */}
                <div className="pointer-events-none relative z-10 h-full flex flex-col justify-center items-end text-right pl-10 pr-3 pt-[20px] pb-2">
                  <h2
                    className="font-display text-[17px] sm:text-[18px] font-black leading-[1.12] tracking-tight text-stroke-dark max-w-[92%]"
                    style={{
                      color: lockInfo.locked ? '#d6d3d1' : event.theme.headlineColor,
                      textShadow:
                        '-1.5px -1.5px 0 #120703, 1.5px -1.5px 0 #120703, -1.5px 1.5px 0 #120703, 1.5px 1.5px 0 #120703, 0 2px 5px rgba(0,0,0,0.92)',
                    }}
                  >
                    {event.headline}
                  </h2>
                  <p
                    className="mt-0.5 text-[11px] sm:text-[11.5px] font-extrabold leading-[1.2] max-w-[92%]"
                    style={{
                      color: lockInfo.locked ? '#cbd5e1' : event.theme.subtitleColor,
                      textShadow:
                        '-1.2px -1.2px 0 #120703, 1.2px -1.2px 0 #120703, -1.2px 1.2px 0 #120703, 1.2px 1.2px 0 #120703, 0 2px 4px rgba(0,0,0,0.9)',
                    }}
                  >
                    {event.subtitle}
                  </p>
                </div>

                {/* Lock Center Badge Overlay when locked */}
                {lockInfo.locked && (
                  <div className="pointer-events-none absolute inset-0 z-25 bg-black/35 flex items-center justify-center">
                    <div className="px-3 py-1.5 rounded-md bg-[#180a06]/92 border-[1.5px] border-[#d6b168] shadow-[0_4px_14px_rgba(0,0,0,0.85)] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
                      <span className="text-[12px] font-extrabold text-[#fef3c7] tracking-wide">
                        {lockInfo.requirementLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

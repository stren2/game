import React, { useEffect, useState } from 'react';
import { FastForward, HelpCircle, History, Pickaxe, ShieldAlert, ShoppingBag, Swords, X } from 'lucide-react';
import {
  calculateMineOresProgress,
  computeMineDefenderCombat,
  formatMineCountdown,
  formatMineElapsed,
  getLocalDateKey,
  getMineTierById,
  MINE_ATTACK_STAMINA_COST,
  MINE_DURATION_MS,
  MINE_MAX_DAILY_CAPTURES,
  MINE_SHOP_ITEMS,
  MINE_TIERS,
  MineTierDef,
} from '../../data/mineData';
import { resolveDungeonEnemyNinja } from '../../data/trainData';
import { ForgeStoneKey, GameState, MineTierId } from '../../types/game';
import { getNinjaLevelBorderClass } from '../../utils/combatPower';
import { playSfx } from '../../utils/sound';
import { ForgeStoneIcon, NinjaPortraitArt, OreIcon } from '../artwork/GameArt';

interface MineScreenProps {
  state: GameState;
  onReturn: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

type MineModalView = null | 'help' | 'shop' | 'history' | 'leave-confirm' | MineTierId;

const ORB_PALETTES: Record<
  MineTierId,
  {
    coreLight: string;
    coreMid: string;
    coreDark: string;
    flameOuter: string;
    flameInner: string;
    rim: string;
    glow: string;
  }
> = {
  copper: {
    coreLight: '#f6a16b',
    coreMid: '#c85a32',
    coreDark: '#6b230e',
    flameOuter: '#f97316',
    flameInner: '#fde047',
    rim: '#fb923c',
    glow: 'rgba(249, 115, 22, 0.55)',
  },
  silver: {
    coreLight: '#ffffff',
    coreMid: '#d4d8df',
    coreDark: '#7a818f',
    flameOuter: '#e2e8f0',
    flameInner: '#ffffff',
    rim: '#f8fafc',
    glow: 'rgba(226, 232, 240, 0.6)',
  },
  gold: {
    coreLight: '#fff3a1',
    coreMid: '#e8a925',
    coreDark: '#8c5209',
    flameOuter: '#f59e0b',
    flameInner: '#fef08a',
    rim: '#fde047',
    glow: 'rgba(250, 204, 21, 0.6)',
  },
  diamond: {
    coreLight: '#d8fbff',
    coreMid: '#38e8ff',
    coreDark: '#0284c7',
    flameOuter: '#22d3ee',
    flameInner: '#ecfeff',
    rim: '#67e8f9',
    glow: 'rgba(34, 211, 238, 0.65)',
  },
};

/**
 * Ornate dual concentric golden-bronze rings engraved with shinobi spiral motifs
 * matching the classic Capture PVE Mine battlefield layout.
 */
const ConcentricShinobiRings: React.FC = () => {
  const outerSegments = 12;
  const innerSegments = 8;

  return (
    <svg
      viewBox="0 0 360 360"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full select-none"
    >
      <defs>
        <linearGradient id="mineRingGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#efe09d" />
          <stop offset="38%" stopColor="#c4ad59" />
          <stop offset="72%" stopColor="#8f7831" />
          <stop offset="100%" stopColor="#d8c373" />
        </linearGradient>
        <radialGradient id="mineCenterVignette" cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="#260f08" stopOpacity="0.25" />
          <stop offset="68%" stopColor="#1b0a05" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0d0402" stopOpacity="0.72" />
        </radialGradient>
      </defs>

      <circle cx="180" cy="180" r="176" fill="url(#mineCenterVignette)" />

      {/* Outer Ring Base */}
      <circle
        cx="180"
        cy="180"
        r="134"
        fill="none"
        stroke="#2c1c0b"
        strokeWidth="30"
        opacity="0.92"
      />
      <circle
        cx="180"
        cy="180"
        r="134"
        fill="none"
        stroke="url(#mineRingGold)"
        strokeWidth="24"
        opacity="0.9"
      />
      <circle cx="180" cy="180" r="146" fill="none" stroke="#f7eab3" strokeWidth="1.8" opacity="0.85" />
      <circle cx="180" cy="180" r="122" fill="none" stroke="#f7eab3" strokeWidth="1.6" opacity="0.75" />

      {/* Outer Ring Carved Segments & Spiral Engravings */}
      {Array.from({ length: outerSegments }).map((_, idx) => {
        const angleDeg = idx * (360 / outerSegments) + 15;
        return (
          <g key={`outer-seg-${idx}`} transform={`rotate(${angleDeg} 180 180)`}>
            {/* Segment divider seam */}
            <line x1="180" y1="34" x2="180" y2="58" stroke="#36240c" strokeWidth="2.2" />
            {/* Shinobi swirl engraving inside ring tile */}
            <path
              d="M167 47 C167 41, 176 40, 177 45 C178 49, 173 51, 171 48 M184 46 C188 41, 195 43, 193 48 C191 52, 185 51, 186 47"
              fill="none"
              stroke="#5c4619"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        );
      })}

      {/* Inner Ring Base */}
      <circle
        cx="180"
        cy="180"
        r="74"
        fill="none"
        stroke="#2c1c0b"
        strokeWidth="22"
        opacity="0.94"
      />
      <circle
        cx="180"
        cy="180"
        r="74"
        fill="none"
        stroke="url(#mineRingGold)"
        strokeWidth="17"
        opacity="0.92"
      />
      <circle cx="180" cy="180" r="83" fill="none" stroke="#faefbe" strokeWidth="1.6" opacity="0.88" />
      <circle cx="180" cy="180" r="65" fill="none" stroke="#faefbe" strokeWidth="1.4" opacity="0.78" />

      {/* Inner Ring Carved Segments & Spiral Engravings */}
      {Array.from({ length: innerSegments }).map((_, idx) => {
        const angleDeg = idx * (360 / innerSegments) + 22.5;
        return (
          <g key={`inner-seg-${idx}`} transform={`rotate(${angleDeg} 180 180)`}>
            <line x1="180" y1="97" x2="180" y2="115" stroke="#36240c" strokeWidth="2" />
            <path
              d="M172 106 C173 101, 180 101, 180 106 C180 109, 176 110, 175 107"
              fill="none"
              stroke="#5c4619"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Interactive Flaming Chakra Mine Orb (Copper, Silver, Gold, Diamond) matching the reference art.
 */
const FlamingMineOrbButton: React.FC<{
  tier: MineTierDef;
  isOccupied: boolean;
  isReadyToCollect: boolean;
  sizeClass: string;
  onClick: () => void;
}> = ({ tier, isOccupied, isReadyToCollect, sizeClass, onClick }) => {
  const palette = ORB_PALETTES[tier.id];
  const gradId = `mineOrbCore-${tier.id}`;
  const flameId = `mineOrbFlame-${tier.id}`;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${tier.name} Mine — ${tier.totalOres.toLocaleString()} Ores`}
      className={`group relative flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-[#fde047] rounded-full transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer ${sizeClass}`}
    >
      {/* Active Occupied Aura Ring */}
      {isOccupied && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1.5 rounded-full border-2 ${
            isReadyToCollect
              ? 'border-[#4ade80] shadow-[0_0_20px_rgba(74,222,128,0.85)]'
              : 'border-[#fde047] shadow-[0_0_18px_rgba(250,204,21,0.8)]'
          }`}
        />
      )}

      {/* Flaming Orb SVG */}
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]"
      >
        <defs>
          <radialGradient id={gradId} cx="36%" cy="32%" r="68%">
            <stop offset="0%" stopColor={palette.coreLight} />
            <stop offset="56%" stopColor={palette.coreMid} />
            <stop offset="100%" stopColor={palette.coreDark} />
          </radialGradient>
          <linearGradient id={flameId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={palette.flameOuter} />
            <stop offset="65%" stopColor={palette.flameInner} />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        {/* Soft Ambient Chakra Glow */}
        <circle cx="60" cy="62" r="46" fill={palette.glow} opacity="0.34" />

        {/* Swirling Chakra Flame Crown & Outer Tendrils */}
        <path
          d="M60 4 C72 13, 84 10, 81 24 C96 25, 108 39, 103 58 C111 72, 102 92, 85 98 C75 109, 55 112, 42 103 C23 102, 10 86, 15 66 C8 50, 17 31, 33 26 C34 14, 48 12, 60 4 Z"
          fill={palette.flameOuter}
          opacity="0.88"
        />
        <path
          d="M62 11 C70 20, 77 18, 76 28 C89 31, 99 44, 96 60 C102 72, 94 88, 80 94 C71 102, 54 104, 44 96 C29 95, 19 82, 23 65 C18 52, 25 36, 38 31 C40 21, 52 19, 62 11 Z"
          fill={`url(#${flameId})`}
          opacity="0.92"
        />
        {/* Rising top chakra wisps */}
        <path
          d="M46 22 C43 10, 56 4, 64 12 C58 14, 56 20, 61 24 M74 22 C83 12, 92 18, 86 29 M22 76 C12 81, 13 94, 26 94 M98 76 C108 82, 104 95, 91 96"
          fill="none"
          stroke={palette.flameInner}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Metallic Core Sphere */}
        <circle
          cx="60"
          cy="63"
          r="35"
          fill={`url(#${gradId})`}
          stroke="#271206"
          strokeWidth="3.2"
        />
        {/* Inner Rim Highlight & Specular Crescent */}
        <circle
          cx="60"
          cy="63"
          r="31"
          fill="none"
          stroke={palette.rim}
          strokeWidth="1.6"
          opacity="0.78"
        />
        <path
          d="M36 52 C41 39, 55 34, 70 38"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.52"
        />
        {/* Subtle Inner Flame Spark Streaks */}
        <path
          d="M48 31 C56 38, 66 36, 74 44"
          fill="none"
          stroke={palette.flameInner}
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.72"
        />
      </svg>

      {/* Bold Mine Name Centered on Sphere */}
      <span
        className="pointer-events-none absolute inset-0 flex items-center justify-center pt-1 font-display text-[17px] sm:text-[18px] font-black text-white tracking-tight leading-none"
        style={{
          textShadow:
            '-1.8px -1.8px 0 #140804, 1.8px -1.8px 0 #140804, -1.8px 1.8px 0 #140804, 1.8px 1.8px 0 #140804, 0 2px 5px rgba(0,0,0,0.95)',
        }}
      >
        {tier.name}
      </span>

      {/* Compact Ore Production Tag Underneath */}
      <span className="pointer-events-none -mt-2 px-2 py-[2px] rounded bg-[#140a05]/92 border border-[#c6a15b]/90 text-[10px] font-extrabold text-[#fef08a] tabular-nums leading-none whitespace-nowrap shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
        {tier.totalOres.toLocaleString('it-IT')} Ores
      </span>

      {/* Active Occupation Status Tag */}
      {isOccupied && (
        <span
          className={`pointer-events-none absolute -top-2.5 px-2 py-[2px] rounded text-[9.5px] font-black tracking-wide uppercase shadow-md border whitespace-nowrap ${
            isReadyToCollect
              ? 'bg-[#14532d] border-[#4ade80] text-[#bbf7d0]'
              : 'bg-[#78350f] border-[#fde047] text-[#fef08a]'
          }`}
        >
          {isReadyToCollect ? 'Pronta!' : 'In corso'}
        </span>
      )}
    </button>
  );
};

/**
 * Bottom 6 o'clock Blue Crystal Mine Entrance + Dark Brush "Mine Shop" Plate matching the screenshot.
 */
const MineShopEntranceButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Open Mine Shop"
    className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-[#fde047] rounded transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
  >
    <svg
      viewBox="0 0 116 82"
      aria-hidden="true"
      className="w-[104px] h-[74px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]"
    >
      <defs>
        <linearGradient id="msCrystal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="42%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id="msRock" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c49a52" />
          <stop offset="60%" stopColor="#7a5625" />
          <stop offset="100%" stopColor="#3d270d" />
        </linearGradient>
      </defs>

      {/* Blue Crystal Spire Cluster emerging from mine roof */}
      <polygon points="44,44 31,14 48,26 56,42" fill="url(#msCrystal)" stroke="#082f49" strokeWidth="1.8" />
      <polygon points="50,42 54,6 66,22 64,42" fill="url(#msCrystal)" stroke="#082f49" strokeWidth="1.9" />
      <polygon points="62,42 78,10 83,28 74,44" fill="url(#msCrystal)" stroke="#082f49" strokeWidth="1.8" />
      <polygon points="71,45 92,22 92,38 78,48" fill="#7dd3fc" stroke="#082f49" strokeWidth="1.7" />
      <polygon points="36,46 22,28 34,34 44,46" fill="#7dd3fc" stroke="#082f49" strokeWidth="1.6" />
      {/* Bright crystal facets */}
      <polygon points="54,6 50,30 57,26" fill="#ffffff" opacity="0.55" />
      <polygon points="78,10 70,32 76,28" fill="#ffffff" opacity="0.45" />

      {/* Mossy earthen mine mound */}
      <path
        d="M14 68 L22 44 L44 37 L78 39 L98 48 L104 68 Z"
        fill="url(#msRock)"
        stroke="#211306"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Lush green moss tufts */}
      <path
        d="M24 44 Q42 32 62 38 Q78 33 94 46 Q74 47 56 44 Q38 49 24 44 Z"
        fill="#4d7c0f"
        stroke="#1a2e05"
        strokeWidth="1.5"
      />
      {/* Stone archway mine entrance */}
      <path d="M22 68 L26 50 L46 47 L49 68 Z" fill="#180e07" stroke="#b58d47" strokeWidth="2.4" />
      {/* Wooden mine sign board */}
      <g transform="rotate(-11 72 52)">
        <rect x="52" y="42" width="38" height="15" rx="2" fill="#9a5c28" stroke="#2c1607" strokeWidth="2" />
        <line x1="56" y1="48" x2="86" y2="48" stroke="#d49a5a" strokeWidth="1.2" opacity="0.7" />
      </g>
    </svg>

    {/* Jagged black ink nameplate reading "Mine Shop" */}
    <div
      className="-mt-3 px-5 py-1 bg-[#0b0705]/95 border border-[#c6a15b]/80 shadow-[0_3px_10px_rgba(0,0,0,0.95)]"
      style={{ clipPath: 'polygon(8% 0, 92% 0, 100% 55%, 94% 100%, 6% 100%, 0 52%)' }}
    >
      <span className="font-display text-[15px] font-black text-white tracking-wide text-stroke-dark whitespace-nowrap">
        Mine Shop
      </span>
    </div>
  </button>
);

export const MineScreen: React.FC<MineScreenProps> = ({ state, onReturn, onAction }) => {
  const [activeModal, setActiveModal] = useState<MineModalView>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [shopFeedback, setShopFeedback] = useState<string | null>(null);

  const mineState = state.mineState;
  const activeOccupation = mineState.activeOccupation;
  const remainingCaptures = Math.max(0, MINE_MAX_DAILY_CAPTURES - mineState.dailyCapturesUsed);

  const activeFormIds = (state.formations[state.activeFormIndex] ?? []).slice(0, 6);
  const hasActiveFormationNinja = activeFormIds.some(
    (nid) => Boolean(nid) && state.ninjas.some((n) => n.id === nid && n.owned)
  );

  // Sync local-midnight daily reset on screen open and during live 1s tick
  useEffect(() => {
    const checkReset = () => {
      if (mineState.lastResetDate !== getLocalDateKey()) {
        onAction('mine-sync-daily-reset');
      }
    };
    checkReset();
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
      checkReset();
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [mineState.lastResetDate, onAction]);

  const remainingMs = activeOccupation ? Math.max(0, activeOccupation.endsAt - nowMs) : 0;
  const elapsedMs = activeOccupation
    ? Math.max(0, Math.min(MINE_DURATION_MS, nowMs - activeOccupation.capturedAt))
    : 0;
  const isOccupationComplete = Boolean(activeOccupation && remainingMs <= 0);
  const activeMineTier = activeOccupation ? getMineTierById(activeOccupation.mineId) : null;
  const proportionalOresNow = activeOccupation
    ? calculateMineOresProgress(activeOccupation, nowMs)
    : 0;

  const openModal = (modal: MineModalView) => {
    playSfx('click', state.soundEnabled);
    setShopFeedback(null);
    setActiveModal(modal);
  };

  const closeModal = () => {
    playSfx('click', state.soundEnabled);
    setShopFeedback(null);
    setActiveModal(null);
  };

  const handleBuyForgeStone = (stoneId: ForgeStoneKey, stoneName: string, priceOres: number, qty: number) => {
    if (qty <= 0 || state.ores < priceOres * qty) return;
    onAction('mine-buy-forge-stone', { stoneId, quantity: qty });
    setShopFeedback(`Acquistato ${stoneName} ×${qty} (-${(priceOres * qty).toLocaleString('it-IT')} Ores)`);
  };

  const handlePrimaryBottomLeft = () => {
    if (!activeOccupation) return;
    if (isOccupationComplete) {
      onAction('mine-collect-ores');
    } else {
      openModal('leave-confirm');
    }
  };

  const selectedPreviewTier: MineTierDef | null =
    activeModal === 'copper' ||
    activeModal === 'silver' ||
    activeModal === 'gold' ||
    activeModal === 'diamond'
      ? getMineTierById(activeModal)
      : null;

  const copperTier = getMineTierById('copper');
  const silverTier = getMineTierById('silver');
  const goldTier = getMineTierById('gold');
  const diamondTier = getMineTierById('diamond');

  return (
    <div className="relative flex-1 min-h-0 flex flex-col bg-gradient-to-b from-[#1c0b06]/82 via-[#220d07]/66 to-[#140704]/86">
      {/* TOP INTERNAL MINE INFO BAR */}
      <div className="shrink-0 px-2 pt-1.5 pb-1 space-y-1.5 bg-gradient-to-b from-[#120804]/95 to-[#1f0e07]/85 border-b border-[#8e6d32]/80">
        {/* Row 1: Two dark gold-bordered HUD plates (Cool Down + Times | Ores + Active Mine) */}
        <div className="grid grid-cols-2 gap-1.5">
          {/* Left Box: Cool Down & Daily Captures */}
          <div className="rounded-[4px] bg-gradient-to-b from-[#1e140e] to-[#0d0805] border border-[#c6a15b] px-2 py-1 shadow-inner space-y-0.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10.5px] font-bold text-[#e7cda0] whitespace-nowrap">
                Cool Down
              </span>
              <span
                className={`font-condensed text-[16px] font-extrabold tabular-nums leading-none tracking-wide ${
                  isOccupationComplete
                    ? 'text-[#4ade80]'
                    : activeOccupation
                      ? 'text-[#fef08a]'
                      : 'text-white'
                }`}
              >
                {activeOccupation ? formatMineCountdown(remainingMs) : '00:00:00'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 border-t border-[#5a411f]/70 pt-0.5">
              <span className="text-[10px] font-semibold text-amber-200/80 whitespace-nowrap">
                Times:
              </span>
              <span className="font-condensed text-[14px] font-extrabold tabular-nums text-[#f59e0b] leading-none">
                {remainingCaptures} / {MINE_MAX_DAILY_CAPTURES}
              </span>
            </div>
          </div>

          {/* Right Box: Ores Balance & Active Mine Status */}
          <div className="rounded-[4px] bg-gradient-to-b from-[#1e140e] to-[#0d0805] border border-[#c6a15b] px-2 py-1 shadow-inner space-y-0.5">
            <div className="flex items-center justify-between gap-1">
              <span className="flex items-center gap-1 text-[10.5px] font-bold text-[#bae6fd] whitespace-nowrap">
                <OreIcon className="w-4 h-4" />
                <span>Ores</span>
              </span>
              <span className="font-condensed text-[16px] font-extrabold tabular-nums text-white leading-none">
                {(state.ores ?? 0).toLocaleString('it-IT')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-1 border-t border-[#5a411f]/70 pt-0.5">
              <span className="text-[10px] font-semibold text-amber-200/80 whitespace-nowrap">
                Miniera:
              </span>
              <span
                className={`text-[10.5px] font-extrabold truncate leading-none ${
                  isOccupationComplete
                    ? 'text-[#4ade80]'
                    : activeMineTier
                      ? 'text-[#fde047]'
                      : 'text-amber-100/65'
                }`}
              >
                {activeMineTier
                  ? `${activeMineTier.name}${isOccupationComplete ? ' (Pronta)' : ''}`
                  : 'Libera'}
              </span>
            </div>
          </div>
        </div>

        {/* Row 2: Mine + Help? tab on left, Return button on right */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center rounded-[4px] bg-gradient-to-b from-[#2c2119] via-[#130c08] to-[#090503] border border-[#d6b365] shadow-[0_2px_6px_rgba(0,0,0,0.75)] overflow-hidden">
            <span className="px-3.5 py-1 text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm border-r border-[#8d6d34]/70">
              Mine
            </span>
            <button
              type="button"
              onClick={() => openModal('help')}
              className="px-2.5 py-1 text-[11.5px] font-extrabold text-[#facc15] hover:bg-amber-400/15 active:scale-95 transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <span>Help?</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('click', state.soundEnabled);
              onReturn();
            }}
            className="px-4 py-1 rounded-[4px] bg-gradient-to-b from-[#2f231a] via-[#150d08] to-[#090503] border border-[#d6b365] shadow-[0_2px_6px_rgba(0,0,0,0.75)] text-[12.5px] font-extrabold text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            Return
          </button>
        </div>
      </div>

      {/* CENTRAL CONCENTRIC RINGS ARENA */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 py-1 overflow-hidden">
        <div className="relative w-full max-w-[356px] aspect-square max-h-full">
          {/* Concentric Golden Engraved Shinobi Rings */}
          <ConcentricShinobiRings />

          {/* 12 o'clock (Outer Ring): COPPER */}
          <div className="absolute left-1/2 top-[12.5%] -translate-x-1/2 -translate-y-1/2 z-20">
            <FlamingMineOrbButton
              tier={copperTier}
              isOccupied={activeOccupation?.mineId === 'copper'}
              isReadyToCollect={activeOccupation?.mineId === 'copper' && isOccupationComplete}
              sizeClass="w-[92px] h-[92px] sm:w-[98px] sm:h-[98px]"
              onClick={() => openModal('copper')}
            />
          </div>

          {/* 9 o'clock (Outer Ring): SILVER */}
          <div className="absolute left-[13%] top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <FlamingMineOrbButton
              tier={silverTier}
              isOccupied={activeOccupation?.mineId === 'silver'}
              isReadyToCollect={activeOccupation?.mineId === 'silver' && isOccupationComplete}
              sizeClass="w-[90px] h-[90px] sm:w-[96px] sm:h-[96px]"
              onClick={() => openModal('silver')}
            />
          </div>

          {/* Center (Inner Ring): DIAMOND */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <FlamingMineOrbButton
              tier={diamondTier}
              isOccupied={activeOccupation?.mineId === 'diamond'}
              isReadyToCollect={activeOccupation?.mineId === 'diamond' && isOccupationComplete}
              sizeClass="w-[96px] h-[96px] sm:w-[104px] sm:h-[104px]"
              onClick={() => openModal('diamond')}
            />
          </div>

          {/* 3 o'clock (Outer Ring): GOLD */}
          <div className="absolute left-[87%] top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <FlamingMineOrbButton
              tier={goldTier}
              isOccupied={activeOccupation?.mineId === 'gold'}
              isReadyToCollect={activeOccupation?.mineId === 'gold' && isOccupationComplete}
              sizeClass="w-[90px] h-[90px] sm:w-[96px] sm:h-[96px]"
              onClick={() => openModal('gold')}
            />
          </div>

          {/* 6 o'clock (Outer Ring): MINE SHOP */}
          <div className="absolute left-1/2 top-[87.5%] -translate-x-1/2 -translate-y-1/2 z-20">
            <MineShopEntranceButton onClick={() => openModal('shop')} />
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR (Leave/Collect | Fast-Forward Test | Battle History) */}
      <div className="shrink-0 px-2 pb-2 pt-1 flex items-center justify-between gap-2">
        {/* Left: Leave (metallic royal blue) OR Collect (bright emerald/gold when completed) */}
        <button
          type="button"
          disabled={!activeOccupation}
          onClick={handlePrimaryBottomLeft}
          className={`h-[34px] min-w-[116px] px-3.5 rounded-full border-[2px] font-extrabold text-[12.5px] text-white text-stroke-dark shadow-[0_3px_9px_rgba(0,0,0,0.85)] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed tabular-nums ${
            isOccupationComplete
              ? 'bg-gradient-to-b from-[#4ade80] via-[#15803d] to-[#052e16] border-[#fef08a] hover:brightness-110 active:scale-95 shadow-[0_0_14px_rgba(74,222,128,0.55)]'
              : 'bg-gradient-to-b from-[#4c5cd4] via-[#212b86] to-[#0c1042] border-[#d6b872] hover:brightness-115 active:scale-95'
          }`}
        >
          {isOccupationComplete && activeOccupation
            ? `Collect (+${activeOccupation.totalOres.toLocaleString('it-IT')})`
            : 'Leave'}
        </button>

        {/* Center (only while mine active & timer running): Temporary Fast-Forward (Test) */}
        {activeOccupation && !isOccupationComplete ? (
          <button
            type="button"
            onClick={() => onAction('mine-fast-forward-test')}
            className="h-[30px] px-2.5 rounded border border-[#f59e0b] bg-[#2a1509]/95 text-[10.5px] font-extrabold text-[#fde047] hover:brightness-115 active:scale-95 transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
            title="Porta subito il timer della miniera a 00:00:00 per test"
          >
            <FastForward className="w-3.5 h-3.5 shrink-0" />
            <span>Fast-Forward (Test)</span>
          </button>
        ) : (
          <div className="flex-1" />
        )}

        {/* Right: Battle History */}
        <button
          type="button"
          onClick={() => openModal('history')}
          className="h-[34px] min-w-[126px] px-4 rounded-full bg-gradient-to-b from-[#4c5cd4] via-[#212b86] to-[#0c1042] border-[2px] border-[#d6b872] shadow-[0_3px_9px_rgba(0,0,0,0.85)] font-extrabold text-[13px] text-white text-stroke-dark hover:brightness-115 active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          Battle History
        </button>
      </div>

      {/* =========================================================
          MODALS (Mine Preview, Mine Shop, Help?, Battle History, Leave Confirm)
         ========================================================= */}
      {activeModal && (
        <div className="absolute inset-0 z-40 bg-black/78 backdrop-blur-[2px] flex items-center justify-center p-3">
          {/* 1. MINE SHOP MODAL */}
          {activeModal === 'shop' && (
            <div className="w-full max-w-[392px] max-h-[92%] hud-plate rounded-lg overflow-hidden shadow-2xl flex flex-col">
              <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <div className="flex items-center gap-2 min-w-0">
                  <ShoppingBag className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <h2 className="font-display text-[14.5px] font-extrabold text-[#fde69e] truncate">
                    Mine Shop
                  </h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#120905] border border-[#38bdf8]/60 tabular-nums">
                    <OreIcon className="w-4 h-4" />
                    <span className="text-[12px] font-extrabold text-[#e0f2fe]">
                      {(state.ores ?? 0).toLocaleString('it-IT')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close Mine Shop"
                    className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {shopFeedback && (
                <div className="shrink-0 px-3 py-1.5 bg-[#052e16]/90 border-b border-[#4ade80]/50 text-[11px] font-bold text-[#bbf7d0] text-center">
                  {shopFeedback}
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll p-2.5 space-y-2">
                {MINE_SHOP_ITEMS.map((item) => {
                  const ownedQty = state.inventory[item.id] ?? 0;
                  const maxBuy = Math.floor((state.ores ?? 0) / item.priceOres);

                  return (
                    <div
                      key={item.id}
                      className="rounded-md bg-[#140a06]/95 border border-[#6e4f25] p-2 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-10 h-10 rounded border-2 bg-[#0d0704] flex items-center justify-center shrink-0"
                            style={{ borderColor: item.colors.main }}
                          >
                            <ForgeStoneIcon tier={item.tier} className="w-9 h-9" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-extrabold text-white truncate">
                              {item.name}
                            </div>
                            <div className="text-[10.5px] text-amber-200/75 truncate">
                              {item.enhanceRangeLabel}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <div className="flex items-center justify-end gap-1 text-[12px] font-extrabold text-[#7dd3fc]">
                            <OreIcon className="w-3.5 h-3.5" />
                            <span>{item.priceOres} Ores</span>
                          </div>
                          <div className="text-[10px] font-bold text-amber-200/75">
                            Possedute: ×{ownedQty}
                          </div>
                        </div>
                      </div>

                      {/* 4 Quick-Buy Buttons: ×1, ×10, ×55, Max */}
                      <div className="grid grid-cols-4 gap-1.5 tabular-nums">
                        {([1, 10, 55] as const).map((qty) => {
                          const canAfford = (state.ores ?? 0) >= item.priceOres * qty;
                          return (
                            <button
                              key={qty}
                              type="button"
                              disabled={!canAfford}
                              onClick={() =>
                                handleBuyForgeStone(item.id, item.name, item.priceOres, qty)
                              }
                              className="gold-action-btn rounded py-1 text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                              title={`Acquista ×${qty} (${(item.priceOres * qty).toLocaleString('it-IT')} Ores)`}
                            >
                              ×{qty}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          disabled={maxBuy < 1}
                          onClick={() =>
                            handleBuyForgeStone(item.id, item.name, item.priceOres, maxBuy)
                          }
                          className="crimson-action-btn rounded py-1 text-[11px] font-extrabold cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed"
                          title={
                            maxBuy > 0
                              ? `Acquista Max ×${maxBuy} (${(item.priceOres * maxBuy).toLocaleString('it-IT')} Ores)`
                              : 'Ores insufficienti'
                          }
                        >
                          {maxBuy > 0 ? `Max (${maxBuy})` : 'Max'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. HELP? MODAL */}
          {activeModal === 'help' && (
            <div className="w-full max-w-[360px] hud-plate rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#facc15]" />
                  <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                    Regole · Capture PVE Mine
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close Help"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 space-y-2 text-[11.5px] text-amber-100/90 leading-relaxed">
                <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5">
                  <p>
                    <strong className="text-[#fde047]">1. Occupazione singola:</strong> puoi
                    occupare solo <strong>1 miniera alla volta</strong>.
                  </p>
                  <p>
                    <strong className="text-[#fde047]">2. Conquiste giornaliere:</strong> massimo{' '}
                    <strong>{MINE_MAX_DAILY_CAPTURES} conquiste al giorno</strong>, con reset
                    automatico a mezzanotte locale (senza interrompere un&apos;occupazione attiva).
                  </p>
                  <p>
                    <strong className="text-[#fde047]">3. Costo attacco:</strong> ogni tentativo
                    di conquista costa <strong>{MINE_ATTACK_STAMINA_COST} Stamina</strong>.
                  </p>
                  <p>
                    <strong className="text-[#fde047]">4. Ciclo di 2 ore:</strong> al termine del
                    timer (`02:00:00`) premi <strong>Collect</strong> per incassare il 100% delle{' '}
                    <strong>Ores</strong>.
                  </p>
                  <p>
                    <strong className="text-[#fde047]">5. Abbandono anticipato (Leave):</strong>{' '}
                    puoi lasciare la miniera prima della scadenza ricevendo le{' '}
                    <strong>Ores proporzionali</strong> al tempo trascorso.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px] tabular-nums">
                  {MINE_TIERS.map((tier) => (
                    <div
                      key={tier.id}
                      className="bg-[#120905] border border-[#5e4423] rounded px-2 py-1 flex items-center justify-between"
                    >
                      <span className="font-bold text-white">
                        {tier.name} ({tier.difficultyLabel})
                      </span>
                      <span className="font-extrabold text-[#7dd3fc]">
                        {tier.totalOres.toLocaleString('it-IT')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. BATTLE HISTORY MODAL */}
          {activeModal === 'history' && (
            <div className="w-full max-w-[368px] max-h-[85%] hud-plate rounded-lg overflow-hidden shadow-2xl flex flex-col">
              <div className="shrink-0 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <div className="flex items-center gap-1.5">
                  <History className="w-4 h-4 text-[#93c5fd]" />
                  <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                    Mine Battle History
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close Battle History"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll p-3 space-y-2">
                {mineState.battleHistory.length === 0 ? (
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-5 text-center space-y-1">
                    <div className="text-xs font-extrabold text-amber-200/85">
                      Nessun registro disponibile
                    </div>
                    <p className="text-[11px] text-amber-200/60">
                      Le tue conquiste, difese e raccolte di Ores appariranno qui.
                    </p>
                  </div>
                ) : (
                  mineState.battleHistory.map((entry) => {
                    const tier = getMineTierById(entry.mineId);
                    const resultLabel =
                      entry.result === 'victory'
                        ? 'Vittoria'
                        : entry.result === 'defeat'
                          ? 'Sconfitta'
                          : entry.result === 'collected'
                            ? 'Raccolta'
                            : 'Abbandonata';
                    const resultColor =
                      entry.result === 'victory' || entry.result === 'collected'
                        ? 'text-[#4ade80]'
                        : entry.result === 'defeat'
                          ? 'text-[#f87171]'
                          : 'text-[#fbbf24]';

                    return (
                      <div
                        key={entry.id}
                        className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1 text-[11px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-white">
                            {tier.name} Mine ·{' '}
                            <span className={resultColor}>{resultLabel}</span>
                          </span>
                          <span className="text-[10px] text-amber-200/60 tabular-nums">
                            {new Date(entry.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-amber-100/80 leading-snug">{entry.message}</p>
                        {typeof entry.oresEarned === 'number' && entry.oresEarned > 0 && (
                          <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#7dd3fc] tabular-nums">
                            <OreIcon className="w-3.5 h-3.5" />
                            <span>+{entry.oresEarned.toLocaleString('it-IT')} Ores</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* 4. LEAVE CONFIRMATION MODAL */}
          {activeModal === 'leave-confirm' && activeOccupation && activeMineTier && (
            <div className="w-full max-w-[348px] hud-plate rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#fbbf24]" />
                  <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                    Abbandona {activeMineTier.name} Mine?
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close Leave Confirmation"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 space-y-2.5 text-xs text-amber-100/90">
                <p className="leading-relaxed">
                  Abbandonando la miniera prima della fine del ciclo di 2 ore riceverai solo le{' '}
                  <strong className="text-[#7dd3fc]">Ores proporzionali</strong> maturate finora.
                </p>
                <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5 tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/80">Tempo trascorso:</span>
                    <span className="font-extrabold text-[#fef08a]">
                      {formatMineElapsed(elapsedMs)} / 02:00:00
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#5e4423]/70 pt-1.5">
                    <span className="text-amber-200/80">Ores proporzionali:</span>
                    <span className="flex items-center gap-1 font-extrabold text-[#7dd3fc] text-sm">
                      <OreIcon className="w-4 h-4" />
                      +{proportionalOresNow.toLocaleString('it-IT')} /{' '}
                      {activeOccupation.totalOres.toLocaleString('it-IT')}
                    </span>
                  </div>
                </div>
                <div className="rounded bg-[#3b120e]/85 border border-[#ef4444]/65 px-2.5 py-1.5 text-[11px] font-semibold text-red-200 leading-snug">
                  Attenzione: la conquista giornaliera già utilizzata per questa occupazione{' '}
                  <strong>non verrà rimborsata</strong>.
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-9 rounded bg-[#23140b] border border-[#9d7c42] text-amber-100 font-bold hover:brightness-115 cursor-pointer"
                  >
                    Annulla
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAction('mine-leave-occupation');
                      setActiveModal(null);
                    }}
                    className="h-9 rounded crimson-action-btn font-extrabold cursor-pointer"
                  >
                    Leave Now
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. MINE PREVIEW MODAL (PvE Defenders + 5-rule Validation + Launch 6v6 Battle) */}
          {selectedPreviewTier && (() => {
            const defenderCombat = computeMineDefenderCombat(selectedPreviewTier);
            const defenderCount = selectedPreviewTier.enemySlots.filter(Boolean).length;
            const attackBlockedReason = activeOccupation
              ? isOccupationComplete
                ? 'Raccogli prima le Ores (Collect)'
                : 'Miniera già occupata'
              : remainingCaptures <= 0
                ? 'Conquiste giornaliere esaurite (0/4)'
                : state.stamina < MINE_ATTACK_STAMINA_COST
                  ? `Stamina insufficiente (${MINE_ATTACK_STAMINA_COST} richiesta)`
                  : !hasActiveFormationNinja
                    ? 'Nessun ninja in formazione attiva'
                    : null;

            return (
              <div className="w-full max-w-[374px] max-h-[92%] hud-plate rounded-lg overflow-hidden shadow-2xl flex flex-col">
                <div className="shrink-0 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Pickaxe className="w-4 h-4 text-[#fde047] shrink-0" />
                    <h2 className="font-display text-sm font-extrabold text-[#fde69e] truncate">
                      {selectedPreviewTier.name} Mine · {selectedPreviewTier.multiplierLabel}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close Mine Preview"
                    className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll p-3 space-y-2.5 text-xs">
                  {/* Core Production & Battle Metadata */}
                  <div className="grid grid-cols-2 gap-1.5 tabular-nums">
                    <div className="bg-[#120905] border border-[#5e4423] rounded px-2 py-1.5">
                      <div className="text-[10px] text-amber-200/70">Produzione (2h)</div>
                      <div className="mt-0.5 flex items-center gap-1 font-extrabold text-[#7dd3fc] text-[13px]">
                        <OreIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{selectedPreviewTier.totalOres.toLocaleString('it-IT')} Ores</span>
                      </div>
                    </div>
                    <div className="bg-[#120905] border border-[#5e4423] rounded px-2 py-1.5">
                      <div className="text-[10px] text-amber-200/70">Combat Difensori</div>
                      <div className="mt-0.5 font-extrabold text-[#fde047] text-[13px]">
                        {defenderCombat.toLocaleString('it-IT')}
                      </div>
                    </div>
                    <div className="bg-[#120905] border border-[#5e4423] rounded px-2 py-1.5">
                      <div className="text-[10px] text-amber-200/70">Costo Attacco</div>
                      <div className="mt-0.5 font-extrabold text-sky-300 text-[12.5px]">
                        {MINE_ATTACK_STAMINA_COST} Stamina
                      </div>
                    </div>
                    <div className="bg-[#120905] border border-[#5e4423] rounded px-2 py-1.5">
                      <div className="text-[10px] text-amber-200/70">Difensori · Skill</div>
                      <div className="mt-0.5 font-extrabold text-amber-300 text-[12.5px]">
                        {defenderCount} Unità · Lv.{selectedPreviewTier.skillLevel}
                      </div>
                    </div>
                  </div>

                  {/* PvE Defenders 3x2 Mini-Formation Preview */}
                  <div className="bg-[#120905]/95 border border-[#5e4423] rounded p-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-extrabold text-[#fde69e]">
                        Formazione Difensori PvE (3×2)
                      </span>
                      <span className="text-amber-200/75 font-semibold tabular-nums">
                        HP {selectedPreviewTier.unitStats.hp.toLocaleString('it-IT')} / unità
                      </span>
                    </div>

                    {[
                      { label: 'Front', slots: [0, 1, 2] },
                      { label: 'Back', slots: [3, 4, 5] },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="text-[9.5px] uppercase tracking-wider font-bold text-amber-200/60">
                          {row.label} Row
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {row.slots.map((slotIdx) => {
                            const enemyId = selectedPreviewTier.enemySlots[slotIdx];
                            const tpl = enemyId
                              ? resolveDungeonEnemyNinja(enemyId, state.ninjas)
                              : null;

                            if (!enemyId || !tpl) {
                              return (
                                <div
                                  key={`slot-${slotIdx}`}
                                  className="h-[52px] rounded border border-dashed border-[#4d371d] bg-[#0b0503]/70 flex items-center justify-center text-[9.5px] font-semibold text-amber-200/30"
                                >
                                  Vuoto
                                </div>
                              );
                            }

                            const borderCls = getNinjaLevelBorderClass(
                              selectedPreviewTier.skillLevel,
                              tpl.evolutionStage ?? 1
                            );

                            return (
                              <div
                                key={`slot-${slotIdx}`}
                                className="h-[52px] rounded bg-[#1a0d07] border border-[#6e4f25] px-1.5 py-1 flex items-center gap-1.5 min-w-0"
                              >
                                <div
                                  className={`w-9 h-9 rounded-[4px] border-2 ${borderCls} overflow-hidden shrink-0 bg-[#0d0704]`}
                                >
                                  <NinjaPortraitArt
                                    artKey={tpl.artKey}
                                    imageUrl={tpl.imageUrl}
                                    alt={tpl.shortName ?? tpl.name}
                                  />
                                </div>
                                <div className="min-w-0 leading-tight">
                                  <div className="text-[10px] font-extrabold text-white truncate">
                                    {tpl.shortName ?? tpl.name}
                                  </div>
                                  <div className="text-[9px] font-bold text-amber-300/85 tabular-nums">
                                    Skill Lv.{selectedPreviewTier.skillLevel}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeOccupation && (
                    <div className="rounded bg-[#2c1709] border border-[#b45309] px-2.5 py-1.5 text-[11px] text-amber-200">
                      Stai già occupando{' '}
                      <strong>{getMineTierById(activeOccupation.mineId).name} Mine</strong> (
                      {isOccupationComplete
                        ? 'Pronta per Collect!'
                        : `tempo rimasto ${formatMineCountdown(remainingMs)}`}
                      ).
                    </div>
                  )}

                  {!hasActiveFormationNinja && (
                    <div className="rounded bg-[#3b120e]/85 border border-[#ef4444]/65 px-2.5 py-1.5 text-[11px] text-red-200">
                      Inserisci almeno 1 ninja nella tua Formazione attiva prima di attaccare.
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={Boolean(attackBlockedReason)}
                    onClick={() => {
                      playSfx('click', state.soundEnabled);
                      setActiveModal(null);
                      onAction('mine-start-battle', { mineId: selectedPreviewTier.id });
                    }}
                    className="w-full h-9 rounded crimson-action-btn font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed"
                  >
                    <Swords className="w-4 h-4 shrink-0" />
                    <span>
                      {attackBlockedReason ?? `Attack (${MINE_ATTACK_STAMINA_COST} Stamina)`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

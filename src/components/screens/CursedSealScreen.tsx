import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  applyCursedSealExp,
  CURSED_SEAL_BAG_CAPACITY,
  CURSED_SEAL_HUNT_STAGES,
  CURSED_SEAL_MAX_LEVEL,
  CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS,
  CURSED_SEAL_SUMMON_SANNIN_GOLD,
  CURSED_SEAL_TIERS,
  CURSED_SEAL_TYPE_IDS,
  CURSED_SEAL_TYPES,
  getBagCursedSeals,
  getCursedSealBonusLabel,
  getCursedSealExpRequired,
  getCursedSealFodderExp,
  getCursedSealHuntStageConfig,
  getCursedSealName,
  getCursedSealSellValue,
  getCursedSealShortBonusLabel,
  getCursedSealStatValue,
  getCursedSealValue,
  getEquippedCursedSealsForNinja,
  isCursedSealSlotUnlocked,
  normalizeCursedSealHuntStage,
} from '../../data/cursedSealData';
import {
  CursedSealInstance,
  CursedSealTier,
  CursedSealTypeId,
  GameState,
  Ninja,
  NinjaGrade,
  ScreenRoute,
} from '../../types/game';
import {
  computeCursedSealBonuses,
  getCardCombatStats,
  getNinjaLevelBorderClass,
} from '../../utils/combatPower';
import {
  CursedSealIcon,
  GoldCoinIcon,
  NinjaPortraitArt,
  OrnateNinjaCard,
  SilverCoinIcon,
} from '../artwork/GameArt';

interface CursedSealScreenProps {
  state: GameState;
  selectedNinjaId: string;
  onSelectNinja: (id: string) => void;
  onBack: () => void;
  onNavigate: (route: ScreenRoute, ninjaId?: string) => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

export interface CursedSealFeedback {
  tone: 'ok' | 'warn' | 'fail';
  text: string;
}

function sortNinjasActiveTeamFirst(
  ninjas: Ninja[],
  activeFormationSlots: readonly (string | null | undefined)[]
): Ninja[] {
  const slotOrderMap = new Map<string, number>();
  activeFormationSlots.slice(0, 6).forEach((id, idx) => {
    if (id && !slotOrderMap.has(id)) {
      slotOrderMap.set(id, idx);
    }
  });

  return [...ninjas].sort((a, b) => {
    const aSlot = slotOrderMap.get(a.id);
    const bSlot = slotOrderMap.get(b.id);
    const aInTeam = aSlot !== undefined;
    const bInTeam = bSlot !== undefined;
    if (aInTeam !== bInTeam) return aInTeam ? -1 : 1;
    if (aInTeam && bInTeam) return aSlot - bSlot;
    return 0;
  });
}

const ScrollRollerCap: React.FC = () => (
  <svg viewBox="0 0 22 76" className="w-[18px] h-[72px] shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" aria-hidden="true">
    <defs>
      <linearGradient id="csScrollBody" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#9c7a49" />
        <stop offset="35%" stopColor="#f3dfa8" />
        <stop offset="70%" stopColor="#d8b674" />
        <stop offset="100%" stopColor="#6c4d24" />
      </linearGradient>
    </defs>
    <rect x="7" y="1" width="8" height="7" rx="2" fill="#472811" stroke="#c6a15b" strokeWidth="1" />
    <rect x="4" y="7" width="14" height="62" rx="4" fill="url(#csScrollBody)" stroke="#472811" strokeWidth="1.2" />
    <rect x="5" y="13" width="12" height="4" fill="#6b3e17" opacity="0.85" />
    <rect x="5" y="59" width="12" height="4" fill="#6b3e17" opacity="0.85" />
    <rect x="7" y="68" width="8" height="7" rx="2" fill="#472811" stroke="#c6a15b" strokeWidth="1" />
  </svg>
);

const HuntStageArrow: React.FC<{ lit?: boolean }> = ({ lit = false }) => (
  <svg viewBox="0 0 22 18" className="w-[16px] h-[14px] shrink-0" aria-hidden="true">
    <path
      d="M2 6.5 L11.5 6.5 L11.5 2.5 L20 9 L11.5 15.5 L11.5 11.5 L2 11.5 Z"
      fill={lit ? 'rgba(251, 191, 36, 0.25)' : 'rgba(255,255,255,0.06)'}
      stroke={lit ? '#fde047' : '#e5c1c9'}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

function getTierBadgeColor(tier: CursedSealTier): string {
  return CURSED_SEAL_TIERS[tier].badgeBgClass;
}

function getTierNameTextColor(tier: CursedSealTier): string {
  return CURSED_SEAL_TIERS[tier].textClass;
}

const DRAG_SCROLL_THRESHOLD_PX = 6;

function useVerticalDragScroll() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    startY: 0,
    startScrollTop: 0,
    didDrag: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const state = dragStateRef.current;
      if (!state.active) return;
      const el = containerRef.current;
      if (!el) return;
      const deltaY = e.clientY - state.startY;
      if (!state.didDrag && Math.abs(deltaY) >= DRAG_SCROLL_THRESHOLD_PX) {
        state.didDrag = true;
        setIsDragging(true);
      }
      if (state.didDrag) {
        el.scrollTop = state.startScrollTop - deltaY;
      }
    };

    const handleMouseUp = () => {
      const state = dragStateRef.current;
      if (!state.active) return;
      state.active = false;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const onMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = containerRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      didDrag: false,
    };
  }, []);

  const onClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.didDrag = false;
    }
  }, []);

  return {
    containerRef,
    isDragging,
    dragHandlers: {
      onMouseDown,
      onClickCapture,
    },
  };
}

export const CursedSealScreen: React.FC<CursedSealScreenProps> = ({
  state,
  selectedNinjaId,
  onSelectNinja,
  onNavigate,
  onAction,
}) => {
  const [view, setView] = useState<'hunt' | 'equip' | 'upgrade'>('hunt');
  const [helpOpen, setHelpOpen] = useState(false);
  const [inspectedBagSealId, setInspectedBagSealId] = useState<string | null>(null);
  const [activeSlotModalIndex, setActiveSlotModalIndex] = useState<number | null>(null);
  const [slotModalMode, setSlotModalMode] = useState<'actions' | 'picker'>('actions');
  const [upgradeTargetSealId, setUpgradeTargetSealId] = useState<string | null>(null);
  const [selectedFodderIds, setSelectedFodderIds] = useState<string[]>([]);
  const [confirmRedOpen, setConfirmRedOpen] = useState(false);
  const [huntFeedback, setHuntFeedback] = useState<CursedSealFeedback | null>(null);
  const [equipFeedback, setEquipFeedback] = useState<CursedSealFeedback | null>(null);
  const [upgradeFeedback, setUpgradeFeedback] = useState<CursedSealFeedback | null>(null);

  // Equip view ninja selector state (identical to NinjaScreens)
  const [gradeFilter, setGradeFilter] = useState<'ALL' | NinjaGrade | 'WAR'>('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);

  // Mouse click-and-drag scroll controllers (6px threshold)
  const huntBagScroll = useVerticalDragScroll();
  const upgradeGridScroll = useVerticalDragScroll();
  const pickerListScroll = useVerticalDragScroll();

  const allSeals = state.cursedSeals ?? [];
  const bagSeals = useMemo(() => getBagCursedSeals(allSeals), [allSeals]);
  const bagCount = bagSeals.length;
  const isBagFull = bagCount >= CURSED_SEAL_BAG_CAPACITY;

  const currentStage = normalizeCursedSealHuntStage(state.cursedSealHuntStage);
  const currentStageCfg = getCursedSealHuntStageConfig(currentStage);

  const inspectedBagSeal = useMemo(
    () => (inspectedBagSealId ? bagSeals.find((s) => s.id === inspectedBagSealId) ?? null : null),
    [bagSeals, inspectedBagSealId]
  );

  // Active team first ninja ordering for Equip view
  const activeFormationSlots = useMemo(
    () => (state.formations[state.activeFormIndex] ?? []).slice(0, 6),
    [state.formations, state.activeFormIndex]
  );

  const activeForm = useMemo(
    () => new Set(activeFormationSlots.filter((id): id is string => Boolean(id))),
    [activeFormationSlots]
  );

  const ownedNinjas = useMemo(() => {
    const owned = state.ninjas.filter((n) => n.owned);
    return sortNinjasActiveTeamFirst(owned, activeFormationSlots);
  }, [state.ninjas, activeFormationSlots]);

  const filteredNinjas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ownedNinjas.filter((n) => {
      if (gradeFilter === 'WAR' && !activeForm.has(n.id)) return false;
      if (gradeFilter !== 'ALL' && gradeFilter !== 'WAR' && n.grade !== gradeFilter) return false;
      if (q && !n.name.toLowerCase().includes(q) && !(n.shortName ?? '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [ownedNinjas, gradeFilter, activeForm, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredNinjas.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageNinjas = filteredNinjas.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const selected: Ninja =
    ownedNinjas.find((n) => n.id === selectedNinjaId) ?? ownedNinjas[0] ?? state.ninjas[0];

  const selectedEquippedSeals = useMemo(
    () => getEquippedCursedSealsForNinja(selected.id, allSeals),
    [selected.id, allSeals]
  );

  const selectedSlotsMap = useMemo(() => {
    const map = new Map<number, CursedSealInstance>();
    selectedEquippedSeals.forEach((s) => {
      if (s.slotIndex !== null) map.set(s.slotIndex, s);
    });
    return map;
  }, [selectedEquippedSeals]);

  const selectedStats = useMemo(
    () =>
      getCardCombatStats(
        selected,
        state.equipment,
        state.ownedPassiveSkills,
        state.cursedSeals
      ),
    [selected, state.equipment, state.ownedPassiveSkills, state.cursedSeals]
  );

  const selectedSealBonuses = useMemo(
    () => computeCursedSealBonuses(selected, state.cursedSeals),
    [selected, state.cursedSeals]
  );

  const sortedBagForPicker = useMemo(() => {
    return [...bagSeals].sort((a, b) => {
      if (b.tier !== a.tier) return b.tier - a.tier;
      if (b.level !== a.level) return b.level - a.level;
      return CURSED_SEAL_TYPE_IDS.indexOf(a.typeId) - CURSED_SEAL_TYPE_IDS.indexOf(b.typeId);
    });
  }, [bagSeals]);

  const canAffordHunt = state.silver >= currentStageCfg.silverCost;
  const canHunt = !isBagFull && canAffordHunt;
  const canSummonSannin = currentStage < 3 && state.gold >= CURSED_SEAL_SUMMON_SANNIN_GOLD;
  const canOneClickHunt = !isBagFull && canAffordHunt;

  const handleHunt = () => {
    if (isBagFull) {
      setHuntFeedback({
        tone: 'warn',
        text: `Borsa piena (${CURSED_SEAL_BAG_CAPACITY}/${CURSED_SEAL_BAG_CAPACITY})! Vendi o equipaggia un Seal prima di continuare.`,
      });
      onAction('cursed-seal-hunt', { onFeedback: setHuntFeedback });
      return;
    }
    onAction('cursed-seal-hunt', { onFeedback: setHuntFeedback });
  };

  const handleSummonSannin = () => {
    onAction('cursed-seal-summon-sannin', { onFeedback: setHuntFeedback });
  };

  const handleOneClickHunt = () => {
    if (isBagFull) {
      setHuntFeedback({
        tone: 'warn',
        text: `Borsa piena (${CURSED_SEAL_BAG_CAPACITY}/${CURSED_SEAL_BAG_CAPACITY})! Libera almeno uno slot.`,
      });
      onAction('cursed-seal-one-click-hunt', { onFeedback: setHuntFeedback });
      return;
    }
    onAction('cursed-seal-one-click-hunt', { onFeedback: setHuntFeedback });
  };

  const handleSellSeal = (seal: CursedSealInstance) => {
    setInspectedBagSealId(null);
    onAction('cursed-seal-sell', { sealId: seal.id, onFeedback: setHuntFeedback });
  };

  const handleEquipSeal = (slotIndex: number, sealId: string) => {
    setActiveSlotModalIndex(null);
    onAction('cursed-seal-equip', {
      ninjaId: selected.id,
      slotIndex,
      sealId,
      onFeedback: setEquipFeedback,
    });
  };

  const handleUnequipSeal = (slotIndex: number) => {
    setActiveSlotModalIndex(null);
    onAction('cursed-seal-unequip', {
      ninjaId: selected.id,
      slotIndex,
      onFeedback: setEquipFeedback,
    });
  };

  const cycleFilter = () => {
    const order: ('ALL' | NinjaGrade | 'WAR')[] = ['ALL', 'SSS', 'SS', 'S', 'A', 'WAR'];
    const next = order[(order.indexOf(gradeFilter) + 1) % order.length];
    setGradeFilter(next);
    setPage(0);
  };

  const handleSelectNinjaCard = (id: string) => {
    onSelectNinja(id);
    setActiveSlotModalIndex(null);
    setEquipFeedback(null);
  };

  const openEquipView = () => {
    const idx = ownedNinjas.findIndex((n) => n.id === selected.id);
    if (idx >= 0) setPage(Math.floor(idx / pageSize));
    setInspectedBagSealId(null);
    setActiveSlotModalIndex(null);
    setEquipFeedback(null);
    setSelectedFodderIds([]);
    setConfirmRedOpen(false);
    setUpgradeFeedback(null);
    setView('equip');
  };

  const openUpgradeView = (seal: CursedSealInstance) => {
    setActiveSlotModalIndex(null);
    setUpgradeTargetSealId(seal.id);
    setSelectedFodderIds([]);
    setConfirmRedOpen(false);
    setUpgradeFeedback(null);
    setView('upgrade');
  };

  /* =========================================================================
     SCREEN 1 — CURSED SEAL (HUNT)
     ========================================================================= */
  if (view === 'hunt') {
    const bagGridSlots = Array.from({ length: CURSED_SEAL_BAG_CAPACITY }, (_, idx) => bagSeals[idx] ?? null);

    return (
      <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1.5 min-h-0 select-none overflow-hidden">
        {/* Top Header Row: Folder Tab (Cursed Seal + Help?) | Equip | Return */}
        <div className="relative z-10 flex items-end justify-between gap-1.5 pl-1 pr-0.5 shrink-0">
          <div
            className="relative flex items-center gap-2.5 pl-4 pr-6 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 91% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm whitespace-nowrap">
              Cursed Seal
            </span>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="text-[12px] font-extrabold text-[#fde047] hover:text-[#fef08a] active:scale-95 transition-all text-stroke-sm"
            >
              Help?
            </button>
          </div>

          <div className="flex items-center gap-1.5 mb-0.5">
            <button
              type="button"
              onClick={openEquipView}
              className="h-[28px] px-4 bg-gradient-to-b from-[#45311f] via-[#21150c] to-[#0f0804] border-[1.5px] border-[#e2c27a] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
            >
              <span className="text-[12px] font-extrabold text-[#fde68a] text-stroke-sm">Equip</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('ninja', selected.id)}
              className="h-[28px] px-4 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
            >
              <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
            </button>
          </div>
        </div>

        {/* Main Panel: 5×3 Bag Grid + Rank Progression Chain + 3 Action Buttons */}
        <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-gradient-to-b from-[#471c0c]/90 via-[#381408]/92 to-[#270d05]/95 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2 pt-2 pb-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Bag header counter */}
          <div className="flex items-center justify-between px-1 mb-1 shrink-0">
            <span className="text-[10.5px] font-extrabold text-[#f3dfb0] tracking-wide uppercase">
              Borsa Sigilli
            </span>
            <span
              className={`text-[11px] font-extrabold tabular-nums px-2 py-0.5 rounded-[3px] border ${
                isBagFull
                  ? 'bg-[#7f1d1d]/85 border-[#f87171] text-[#fecaca]'
                  : 'bg-[#1a0a04]/80 border-[#b88946]/70 text-[#fde68a]'
              }`}
            >
              {bagCount}/{CURSED_SEAL_BAG_CAPACITY}
            </span>
          </div>

          {/* 5 × 10 Gold-Beveled Scrollable Bag Grid (50 slots) */}
          <div
            ref={huntBagScroll.containerRef}
            {...huntBagScroll.dragHandlers}
            className={`flex-1 min-h-0 overflow-y-auto shinobi-scroll pr-0.5 ${
              huntBagScroll.isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div className="grid grid-cols-5 gap-1.5 pb-0.5">
              {bagGridSlots.map((seal, idx) => {
                if (!seal) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="relative aspect-square rounded-[6px] border-[2px] border-[#b79458]/85 bg-gradient-to-b from-[#3d1c0f]/95 via-[#2a1209]/95 to-[#1f0c06]/95 shadow-[inset_0_0_10px_rgba(0,0,0,0.75),0_1px_4px_rgba(0,0,0,0.6)] flex items-center justify-center"
                    >
                      <div className="w-6 h-6 rounded-full border border-[#6e4625]/30 bg-[#1a0b05]/35" />
                    </div>
                  );
                }

                const tierCfg = CURSED_SEAL_TIERS[seal.tier];
                const sealName = getCursedSealName(seal.typeId, seal.tier);

                return (
                  <button
                    key={seal.id}
                    type="button"
                    onClick={() => setInspectedBagSealId(seal.id)}
                    title={`${sealName} · Lv.${seal.level} · ${getCursedSealBonusLabel(seal.typeId, seal.tier, seal.level)}`}
                    className="group relative aspect-square rounded-[6px] border-[2px] border-[#e2c27a] bg-gradient-to-b from-[#452110] via-[#281208] to-[#1a0a04] shadow-[inset_0_0_10px_rgba(0,0,0,0.72),0_2px_6px_rgba(0,0,0,0.75)] flex flex-col items-center justify-center p-0.5 hover:brightness-115 active:scale-95 transition-all overflow-hidden"
                  >
                    {/* Subtle tier aura behind icon */}
                    <div
                      className="pointer-events-none absolute inset-1 rounded-[4px] opacity-30"
                      style={{
                        background: `radial-gradient(circle at 50% 42%, ${tierCfg.color}, transparent 70%)`,
                      }}
                    />

                    {/* Top-right Lv badge */}
                    <span className="absolute top-0.5 right-1 z-10 font-condensed text-[11px] font-extrabold text-[#fbbf24] leading-none text-stroke-dark tabular-nums">
                      Lv{seal.level}
                    </span>

                    {/* Center Seal SVG */}
                    <div className="relative z-10 w-[70%] h-[70%] -mt-1.5 flex items-center justify-center">
                      <CursedSealIcon
                        typeId={seal.typeId}
                        tier={seal.tier}
                        className="w-full h-full drop-shadow-[0_0_5px_rgba(0,0,0,0.85)]"
                      />
                    </div>

                    {/* Bottom colored Seal Name */}
                    <span
                      className={`absolute bottom-0.5 left-0.5 right-0.5 z-10 text-[9px] font-extrabold leading-none text-center truncate text-stroke-dark ${getTierNameTextColor(
                        seal.tier
                      )}`}
                    >
                      {sealName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5-Rank Naruto Progression Chain: Genin -> Chunin -> Jonin -> Sannin -> Kage */}
          <div className="my-1.5 py-2 px-1 rounded-[5px] bg-gradient-to-b from-[#2b1008]/75 via-[#1c0905]/85 to-[#2b1008]/75 border border-[#8f6532]/55 shrink-0">
            <div className="flex items-center justify-between gap-0.5">
              {CURSED_SEAL_HUNT_STAGES.map((st, idx) => {
                const isActive = st.stage === currentStage;
                const isPassed = st.stage < currentStage;
                const rewardTierCfg = CURSED_SEAL_TIERS[st.rewardTier];

                return (
                  <React.Fragment key={st.stage}>
                    <div
                      className={`relative flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-0.5 rounded-[4px] transition-all ${
                        isActive
                          ? 'bg-[#2a0c2e]/85 border-[1.5px] border-[#e879f9] shadow-[0_0_12px_rgba(217,70,239,0.75),inset_0_0_8px_rgba(232,121,249,0.35)] scale-[1.03]'
                          : isPassed
                            ? 'bg-[#1f1008]/75 border border-[#b88946]/55'
                            : 'bg-transparent border border-transparent'
                      }`}
                    >
                      <span
                        className={`text-[10.5px] font-extrabold leading-tight truncate text-stroke-dark ${
                          isActive
                            ? 'text-[#f5d0fe]'
                            : isPassed
                              ? 'text-[#fde68a]'
                              : 'text-amber-100/80'
                        }`}
                      >
                        {st.name}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold leading-tight tabular-nums mt-0.5 ${
                          isActive ? 'text-[#fde047]' : 'text-amber-200/65'
                        }`}
                      >
                        {st.successPct}%
                      </span>
                      <span
                        className="text-[8px] font-extrabold leading-none mt-0.5"
                        style={{ color: rewardTierCfg.color }}
                      >
                        T{st.rewardTier}
                      </span>
                    </div>
                    {idx < CURSED_SEAL_HUNT_STAGES.length - 1 && (
                      <HuntStageArrow lit={st.stage < currentStage} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Compact Feedback / Status Strip */}
          <div className="min-h-[26px] rounded-[4px] bg-[#160804]/85 border border-[#8f6532]/65 px-2 py-1 flex items-center justify-center shrink-0">
            {huntFeedback ? (
              <span
                className={`text-[10px] font-extrabold text-center leading-tight line-clamp-2 ${
                  huntFeedback.tone === 'ok'
                    ? 'text-[#4ade80]'
                    : huntFeedback.tone === 'fail'
                      ? 'text-[#fca5a5]'
                      : 'text-[#fde047]'
                }`}
              >
                {huntFeedback.text}
              </span>
            ) : (
              <span className="text-[10px] font-bold text-amber-100/80 text-center leading-tight">
                Rango attuale: <b className="text-[#fde047]">{currentStageCfg.name}</b> ({currentStageCfg.successPct}% →{' '}
                <span style={{ color: CURSED_SEAL_TIERS[currentStageCfg.rewardTier].color }}>
                  Tier {currentStageCfg.rewardTier}
                </span>
                ) · Tocca un Seal per dettagli o vendita
              </span>
            )}
          </div>

          {/* Bottom 3 Action Buttons (Hunt / Summon Sannin / One-click Hunt) */}
          <div className="grid grid-cols-3 gap-2 pt-1.5 items-start shrink-0">
            {/* 1. Hunt + Silver Cost Plaque */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={handleHunt}
                disabled={!canHunt}
                className="relative z-10 w-full h-[32px] rounded-[4px] border-[1.5px] border-[#d6c297] bg-gradient-to-b from-[#f8fafc] via-[#e2e8f0] to-[#94a3b8] text-[#111827] font-extrabold text-[12px] shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Hunt
              </button>
              <div className="w-[94%] -mt-1.5 pt-2.5 pb-1 px-1.5 rounded-b-[4px] border-[1.5px] border-[#d4af37] bg-gradient-to-b from-[#1e3a5f] via-[#172e4d] to-[#0f1f36] shadow-[0_2px_5px_rgba(0,0,0,0.75)] flex items-center justify-center gap-1">
                <SilverCoinIcon className="w-3.5 h-3.5 shrink-0" />
                <span
                  className={`text-[11.5px] font-extrabold tabular-nums text-stroke-dark ${
                    canAffordHunt ? 'text-white' : 'text-[#fca5a5]'
                  }`}
                >
                  {currentStageCfg.silverCost.toLocaleString('it-IT')}
                </span>
              </div>
            </div>

            {/* 2. Summon Sannin + 300 Gold Plaque */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={handleSummonSannin}
                disabled={!canSummonSannin}
                className="relative z-10 w-full h-[32px] rounded-[4px] border-[1.5px] border-[#d6c297] bg-gradient-to-b from-[#f8fafc] via-[#e2e8f0] to-[#94a3b8] text-[#111827] font-extrabold text-[11px] leading-tight px-1 shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Summon Sannin
              </button>
              <div className="w-[94%] -mt-1.5 pt-2.5 pb-1 px-1.5 rounded-b-[4px] border-[1.5px] border-[#d4af37] bg-gradient-to-b from-[#1e3a5f] via-[#172e4d] to-[#0f1f36] shadow-[0_2px_5px_rgba(0,0,0,0.75)] flex items-center justify-center gap-1">
                <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                <span
                  className={`text-[11.5px] font-extrabold tabular-nums text-stroke-dark ${
                    state.gold >= CURSED_SEAL_SUMMON_SANNIN_GOLD ? 'text-[#fde047]' : 'text-[#fca5a5]'
                  }`}
                >
                  {CURSED_SEAL_SUMMON_SANNIN_GOLD}
                </span>
              </div>
            </div>

            {/* 3. One-click Hunt */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={handleOneClickHunt}
                disabled={!canOneClickHunt}
                className="relative z-10 w-full h-[32px] rounded-[4px] border-[1.5px] border-[#d6c297] bg-gradient-to-b from-[#f8fafc] via-[#e2e8f0] to-[#94a3b8] text-[#111827] font-extrabold text-[11px] leading-tight px-1 shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
              >
                One-click Hunt
              </button>
              <div className="mt-1 text-[9.5px] font-bold text-amber-200/80 text-center leading-tight tabular-nums">
                Fino a {CURSED_SEAL_BAG_CAPACITY}/{CURSED_SEAL_BAG_CAPACITY}
              </div>
            </div>
          </div>
        </div>

        {/* Bag Seal Detail & Sell Modal */}
        {inspectedBagSeal && (
          <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
            <div className="w-full max-w-[335px] hud-plate rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                  Dettaglio Cursed Seal
                </h2>
                <button
                  type="button"
                  onClick={() => setInspectedBagSealId(null)}
                  aria-label="Chiudi dettaglio seal"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 space-y-3 text-xs">
                <div className="flex items-center gap-3 bg-[#120905] border border-[#5e4423] rounded p-2.5">
                  <div className="w-16 h-16 shrink-0 rounded-[6px] border-2 border-[#d6b168] bg-[#1e0d07] p-1 flex items-center justify-center">
                    <CursedSealIcon
                      typeId={inspectedBagSeal.typeId}
                      tier={inspectedBagSeal.tier}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-sm font-extrabold ${getTierNameTextColor(
                          inspectedBagSeal.tier
                        )}`}
                      >
                        {getCursedSealName(inspectedBagSeal.typeId, inspectedBagSeal.tier)}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#fbbf24] bg-[#2a1608] border border-[#b88946] rounded px-1.5 py-0.5 tabular-nums">
                        Lv.{inspectedBagSeal.level}/{CURSED_SEAL_MAX_LEVEL}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${getTierBadgeColor(
                          inspectedBagSeal.tier
                        )}`}
                      >
                        {CURSED_SEAL_TIERS[inspectedBagSeal.tier].label}
                      </span>
                    </div>
                    <div className="text-[12px] font-extrabold text-emerald-300 tabular-nums">
                      {getCursedSealBonusLabel(
                        inspectedBagSeal.typeId,
                        inspectedBagSeal.tier,
                        inspectedBagSeal.level
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-amber-100/85 leading-relaxed bg-[#120905]/80 border border-[#5e4423]/70 rounded p-2">
                  {CURSED_SEAL_TYPES[inspectedBagSeal.typeId].description}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSellSeal(inspectedBagSeal)}
                    className="flex-1 py-2 px-3 rounded border border-[#fca5a5]/70 bg-gradient-to-b from-[#991b1b] to-[#5f1111] text-white font-extrabold text-[11.5px] flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-95 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      Vendi (+{getCursedSealSellValue(inspectedBagSeal.tier).toLocaleString('it-IT')} Silver)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectedBagSealId(null)}
                    className="px-4 py-2 rounded border border-[#b8924d] bg-[#1e1008] text-amber-100 font-extrabold text-[11.5px] hover:brightness-115 active:scale-95 transition-all"
                  >
                    Chiudi
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Help? Modal */}
        {helpOpen && (
          <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
            <div className="w-full max-w-[355px] hud-plate rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                  Regole Cursed Seal
                </h2>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  aria-label="Chiudi guida Cursed Seal"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 space-y-2 max-h-[72vh] overflow-y-auto shinobi-scroll text-[11px] text-amber-100/90 leading-relaxed">
                <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1">
                  <div className="font-extrabold text-[#fde047]">5 Ranghi Hunt (Catena)</div>
                  <div className="space-y-0.5 text-[10.5px] tabular-nums">
                    {CURSED_SEAL_HUNT_STAGES.map((st) => (
                      <div key={st.stage} className="flex items-center justify-between gap-1">
                        <span className="font-extrabold text-white">{st.name}</span>
                        <span className="text-amber-200/90">
                          {st.silverCost.toLocaleString('it-IT')} Silver ·{' '}
                          <b className="text-[#fde047]">{st.successPct}%</b> →{' '}
                          <b style={{ color: CURSED_SEAL_TIERS[st.rewardTier].color }}>
                            Tier {st.rewardTier}
                          </b>
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-amber-200/80 pt-0.5">
                    In caso di fallimento (o dopo il tiro su <b className="text-white">Kage</b>) si
                    torna a <b className="text-white">Genin</b>.{' '}
                    <b className="text-[#fde047]">Summon Sannin</b> porta subito lo stage a{' '}
                    <b className="text-white">Sannin</b> per {CURSED_SEAL_SUMMON_SANNIN_GOLD} Gold.
                  </p>
                </div>

                <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1">
                  <div className="font-extrabold text-[#fde047]">
                    6 Tipologie di Seal (Valori Lv.1: T1 / T2 / T3)
                  </div>
                  <div className="space-y-0.5 text-[10.5px] tabular-nums">
                    {CURSED_SEAL_TYPE_IDS.map((tId) => {
                      const def = CURSED_SEAL_TYPES[tId];
                      return (
                        <div key={tId} className="flex items-center justify-between gap-1">
                          <span className="font-extrabold text-white">
                            {def.name} ({def.shortStatLabel})
                          </span>
                          <span>
                            <span className="text-[#4ade80]">+{getCursedSealValue(tId, 1)}</span> /{' '}
                            <span className="text-[#60a5fa]">+{getCursedSealValue(tId, 2)}</span> /{' '}
                            <span className="text-[#f87171]">+{getCursedSealValue(tId, 3)}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[10px] text-amber-200/80 pt-0.5 tabular-nums">
                    Vendita: <span className="text-[#4ade80]">T1 2.000</span> ·{' '}
                    <span className="text-[#60a5fa]">T2 5.000</span> ·{' '}
                    <span className="text-[#f87171]">T3 15.000</span> Silver.
                  </div>
                </div>

                <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1">
                  <div className="font-extrabold text-[#fde047]">
                    Borsa Sigilli ({CURSED_SEAL_BAG_CAPACITY} Slot) &amp; Equipaggiamento
                  </div>
                  <p className="text-[10.5px]">
                    La Borsa Sigilli contiene fino a{' '}
                    <b className="text-white">{CURSED_SEAL_BAG_CAPACITY} Cursed Seal</b> (griglia
                    5×10 scorrevole). Gli 8 slot per ninja si sbloccano ai livelli{' '}
                    <b className="text-white">10, 20, 30, 40, 50, 60, 70, 80</b>. Ogni Seal è
                    equipaggiabile da 1 solo ninja e un ninja può avere{' '}
                    <b className="text-white">massimo 1 Seal per tipologia</b>. I bonus sono fissi
                    (flat) e vengono preservati durante il <b className="text-white">Train</b>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="w-full gold-action-btn rounded py-1.5 text-xs font-extrabold"
                >
                  Ho capito
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================================
     SCREEN 3 — UPGRADE (LV.1 -> LV.10 BY ABSORBING BAG SEALS)
     ========================================================================= */
  if (view === 'upgrade') {
    const upgradeSeal = upgradeTargetSealId
      ? allSeals.find((s) => s.id === upgradeTargetSealId) ?? null
      : null;

    if (!upgradeSeal) {
      return (
        <div className="relative flex-1 flex flex-col items-center justify-center p-4 gap-3 text-center">
          <div className="text-xs font-bold text-amber-200">Seal non trovata.</div>
          <button
            type="button"
            onClick={() => setView('equip')}
            className="gold-action-btn px-4 py-1.5 rounded text-xs font-extrabold"
          >
            Torna a Equip
          </button>
        </div>
      );
    }

    const fodderCandidates = bagSeals.filter((s) => s.id !== upgradeSeal.id);
    const candidateIdSet = new Set(fodderCandidates.map((s) => s.id));
    const validSelectedIds = selectedFodderIds.filter((id) => candidateIdSet.has(id));
    const selectedIdSet = new Set(validSelectedIds);
    const selectedFodderSeals = fodderCandidates.filter((s) => selectedIdSet.has(s.id));

    const totalGainedExp = selectedFodderSeals.reduce(
      (sum, seal) => sum + getCursedSealFodderExp(seal),
      0
    );
    const previewSeal = applyCursedSealExp(upgradeSeal, totalGainedExp);

    const isAlreadyMax = upgradeSeal.level >= CURSED_SEAL_MAX_LEVEL;
    const willReachMax = previewSeal.level >= CURSED_SEAL_MAX_LEVEL;
    const hasSelection = selectedFodderSeals.length > 0;
    const willLevelUp = previewSeal.level > upgradeSeal.level;

    const sealDef = CURSED_SEAL_TYPES[upgradeSeal.typeId];
    const tierCfg = CURSED_SEAL_TIERS[upgradeSeal.tier];
    const sealName = getCursedSealName(upgradeSeal.typeId, upgradeSeal.tier);
    const nowStatVal = getCursedSealStatValue(
      upgradeSeal.typeId,
      upgradeSeal.tier,
      upgradeSeal.level
    );
    const afterTargetLevel = isAlreadyMax
      ? CURSED_SEAL_MAX_LEVEL
      : hasSelection
        ? previewSeal.level
        : Math.min(CURSED_SEAL_MAX_LEVEL, upgradeSeal.level + 1);
    const afterStatVal = getCursedSealStatValue(
      upgradeSeal.typeId,
      upgradeSeal.tier,
      afterTargetLevel
    );

    const curExpReq = getCursedSealExpRequired(upgradeSeal.tier, upgradeSeal.level);
    const previewExpReq = getCursedSealExpRequired(upgradeSeal.tier, previewSeal.level);
    const baseExpPct = isAlreadyMax
      ? 100
      : curExpReq > 0
        ? Math.min(100, (upgradeSeal.exp / curExpReq) * 100)
        : 0;
    const previewExpPct = isAlreadyMax
      ? 100
      : !hasSelection
        ? baseExpPct
        : willLevelUp
          ? 100
          : curExpReq > 0
            ? Math.min(100, (previewSeal.exp / curExpReq) * 100)
            : baseExpPct;

    let expBarText = 'MAX';
    if (!isAlreadyMax) {
      if (!hasSelection) {
        expBarText = `${upgradeSeal.exp.toLocaleString('it-IT')} / ${curExpReq.toLocaleString('it-IT')}`;
      } else if (willReachMax) {
        expBarText = `MAX (+${totalGainedExp.toLocaleString('it-IT')} EXP)`;
      } else if (willLevelUp) {
        expBarText = `LV ${previewSeal.level} · ${previewSeal.exp.toLocaleString('it-IT')}/${previewExpReq.toLocaleString('it-IT')} (+${totalGainedExp.toLocaleString('it-IT')} EXP)`;
      } else {
        expBarText = `${previewSeal.exp.toLocaleString('it-IT')} / ${curExpReq.toLocaleString('it-IT')} (+${totalGainedExp.toLocaleString('it-IT')} EXP)`;
      }
    }

    const selectedRedSeals = selectedFodderSeals.filter((s) => s.tier === 3);
    const blueCandidates = fodderCandidates.filter((s) => s.tier === 2);
    const greenCandidates = fodderCandidates.filter((s) => s.tier === 1);
    const selectedBlueCount = blueCandidates.filter((s) => selectedIdSet.has(s.id)).length;
    const selectedGreenCount = greenCandidates.filter((s) => selectedIdSet.has(s.id)).length;

    const handleToggleFodder = (seal: CursedSealInstance) => {
      if (selectedIdSet.has(seal.id)) {
        setSelectedFodderIds(validSelectedIds.filter((id) => id !== seal.id));
        setUpgradeFeedback(null);
        return;
      }
      if (isAlreadyMax || willReachMax) {
        setUpgradeFeedback({
          tone: 'warn',
          text: 'Livello massimo raggiunto (Lv.10).',
        });
        return;
      }
      setSelectedFodderIds([...validSelectedIds, seal.id]);
      setUpgradeFeedback(null);
    };

    const handleQuickSelectTier = (targetTier: 1 | 2) => {
      const tierLabel = targetTier === 2 ? 'Blu' : 'Verdi';
      const tierPool = fodderCandidates.filter((s) => s.tier === targetTier);

      if (tierPool.length === 0) {
        setUpgradeFeedback({
          tone: 'warn',
          text: `Nessuna Seal ${tierLabel} disponibile nella Borsa.`,
        });
        return;
      }

      const selectedOfTier = tierPool.filter((s) => selectedIdSet.has(s.id));
      const unselectedOfTier = tierPool.filter((s) => !selectedIdSet.has(s.id));

      // Toggle off if all of this tier are already selected, OR if some are selected and cap is already reached
      if (selectedOfTier.length > 0 && (unselectedOfTier.length === 0 || willReachMax)) {
        const tierIdSet = new Set(tierPool.map((s) => s.id));
        setSelectedFodderIds(validSelectedIds.filter((id) => !tierIdSet.has(id)));
        setUpgradeFeedback(null);
        return;
      }

      if (isAlreadyMax || willReachMax) {
        setUpgradeFeedback({
          tone: 'warn',
          text: 'Livello massimo raggiunto (Lv.10).',
        });
        return;
      }

      // Select lowest level/exp seals first so Lv.1 fodder is consumed before leveled seals
      const sortedUnselected = [...unselectedOfTier].sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return a.exp - b.exp;
      });

      const nextIds = [...validSelectedIds];
      let runningExp = totalGainedExp;
      let stoppedAtCap = false;

      for (const candidate of sortedUnselected) {
        if (applyCursedSealExp(upgradeSeal, runningExp).level >= CURSED_SEAL_MAX_LEVEL) {
          stoppedAtCap = true;
          break;
        }
        nextIds.push(candidate.id);
        runningExp += getCursedSealFodderExp(candidate);
      }

      setSelectedFodderIds(nextIds);
      if (stoppedAtCap || applyCursedSealExp(upgradeSeal, runningExp).level >= CURSED_SEAL_MAX_LEVEL) {
        setUpgradeFeedback({
          tone: 'warn',
          text: 'Livello massimo raggiunto (Lv.10): selezione fermata automaticamente.',
        });
      } else {
        setUpgradeFeedback(null);
      }
    };

    const commitUpgrade = () => {
      if (isAlreadyMax || selectedFodderSeals.length === 0) return;
      const fodderIds = selectedFodderSeals.map((s) => s.id);
      setConfirmRedOpen(false);
      setSelectedFodderIds([]);
      onAction('cursed-seal-upgrade', {
        targetSealId: upgradeSeal.id,
        fodderSealIds: fodderIds,
        onFeedback: setUpgradeFeedback,
      });
    };

    const handleConfirmClick = () => {
      if (isAlreadyMax || selectedFodderSeals.length === 0) return;
      if (selectedRedSeals.length > 0) {
        setConfirmRedOpen(true);
        return;
      }
      commitUpgrade();
    };

    const canConfirmOk = !isAlreadyMax && hasSelection;

    return (
      <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1.5 min-h-0 select-none overflow-hidden">
        {/* Top Header Row: Folder Tab (Upgrade) | OK | Return */}
        <div className="relative z-10 flex items-end justify-between gap-1.5 pl-1 pr-0.5 shrink-0">
          <div
            className="relative flex items-center gap-2 pl-4 pr-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 90% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm whitespace-nowrap">
              Upgrade
            </span>
          </div>

          <div className="flex items-center gap-1.5 mb-0.5">
            <button
              type="button"
              disabled={!canConfirmOk}
              onClick={handleConfirmClick}
              className="h-[28px] px-5 bg-gradient-to-b from-[#45311f] via-[#21150c] to-[#0f0804] border-[1.5px] border-[#f2d079] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="text-[12px] font-extrabold text-[#fde047] text-stroke-sm">OK</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedFodderIds([]);
                setConfirmRedOpen(false);
                setUpgradeFeedback(null);
                setView('equip');
              }}
              className="h-[28px] px-4 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
            >
              <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
            </button>
          </div>
        </div>

        {/* Main Upgrade Panel */}
        <div className="relative flex-1 min-h-0 flex flex-col justify-between gap-2 bg-gradient-to-b from-[#4c1e0e]/90 via-[#391408]/92 to-[#270d05]/95 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2 pt-2 pb-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.8)] overflow-hidden">
          {/* Upper Section: Main Seal Info + EXP Bar */}
          <div className="shrink-0 space-y-2">
            <div className="flex items-center gap-2.5 bg-[#1b0a04]/75 border border-[#8f6532]/70 rounded-[5px] p-2">
              {/* Left Main Seal Tile */}
              <div className="relative w-[70px] h-[70px] shrink-0 rounded-[6px] border-[2px] border-[#e2c27a] bg-gradient-to-b from-[#452110] via-[#281208] to-[#1a0a04] shadow-[inset_0_0_10px_rgba(0,0,0,0.75),0_2px_6px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center p-0.5 overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-1 rounded-[4px] opacity-30"
                  style={{
                    background: `radial-gradient(circle at 50% 42%, ${tierCfg.color}, transparent 70%)`,
                  }}
                />
                <div className="relative z-10 w-[44px] h-[44px] -mt-2 flex items-center justify-center">
                  <CursedSealIcon
                    typeId={upgradeSeal.typeId}
                    tier={upgradeSeal.tier}
                    className="w-full h-full"
                  />
                </div>
                <span
                  className={`absolute bottom-0.5 left-0.5 right-0.5 z-10 text-[9.5px] font-extrabold leading-none text-center truncate text-stroke-dark ${getTierNameTextColor(
                    upgradeSeal.tier
                  )}`}
                >
                  {sealName}
                </span>
              </div>

              {/* Right Details: Quality, LV, Now, After */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1 text-[11.5px] font-extrabold leading-none">
                    <span className="text-white text-stroke-dark">Quality:</span>
                    <span
                      className={`${getTierNameTextColor(upgradeSeal.tier)} text-stroke-dark`}
                    >
                      {tierCfg.qualityName}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 font-condensed text-[14px] font-extrabold leading-none tabular-nums">
                    <span className="text-white text-stroke-dark">LV</span>
                    <span className="text-[#4ade80] text-stroke-dark">{upgradeSeal.level}</span>
                    {willLevelUp && (
                      <span className="text-[#4ade80] text-stroke-dark">
                        → LV {previewSeal.level}
                      </span>
                    )}
                  </div>
                </div>

                {/* Clean 2-Row Now / After Stats (never overlaps) */}
                <div className="grid grid-cols-1 gap-1 pt-0.5 text-[11.5px] font-extrabold leading-tight tabular-nums">
                  <div className="flex items-center justify-between gap-1 bg-[#120703]/70 border border-[#5e4423]/65 rounded px-2 py-1">
                    <span className="text-white text-stroke-dark">Now:</span>
                    <span className="text-[#4ade80] text-stroke-dark truncate">
                      {sealDef.shortStatLabel} +{nowStatVal.toLocaleString('it-IT')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 bg-[#120703]/70 border border-[#5e4423]/65 rounded px-2 py-1">
                    <span className="text-white text-stroke-dark">After:</span>
                    {isAlreadyMax ? (
                      <span className="text-[#fde047] text-stroke-dark">MAX</span>
                    ) : (
                      <span
                        className={`text-stroke-dark truncate ${
                          !hasSelection || afterStatVal > nowStatVal
                            ? 'text-[#4ade80]'
                            : 'text-amber-100'
                        }`}
                      >
                        {sealDef.shortStatLabel} +{afterStatVal.toLocaleString('it-IT')}
                        {!hasSelection && (
                          <span className="text-[9.5px] text-amber-200/80 ml-1">
                            (Lv.{afterTargetLevel})
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Wide EXP Bar with Live Preview Overlay */}
            <div className="relative h-[22px] w-full rounded-[4px] border-[1.5px] border-[#d6b168] bg-[#160904] p-[2px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)] overflow-hidden">
              <div className="relative w-full h-full rounded-[2px] bg-[#2a1d17] overflow-hidden">
                {/* Preview EXP Fill */}
                {!isAlreadyMax && hasSelection && previewExpPct > baseExpPct && (
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#16a34a] via-[#22c55e] to-[#4ade80] transition-all duration-200"
                    style={{ width: `${previewExpPct}%` }}
                  />
                )}
                {/* Current Base EXP Fill */}
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-200 ${
                    isAlreadyMax
                      ? 'bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#fde047]'
                      : 'bg-gradient-to-r from-[#dc2626] via-[#ea580c] to-[#f97316]'
                  }`}
                  style={{ width: `${baseExpPct}%` }}
                />
                {/* Gloss sheen */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[45%] bg-white/15" />
                {/* Centered EXP Text */}
                <div className="absolute inset-0 flex items-center justify-center px-1.5">
                  <span className="text-[11px] font-extrabold text-white text-stroke-dark tabular-nums truncate">
                    {expBarText}
                  </span>
                </div>
              </div>
            </div>

            {/* Selection Summary & Feedback Strip */}
            <div className="flex items-center justify-between gap-2 px-1 text-[10px] font-extrabold">
              <span className="text-[#f3dfb0] tabular-nums">
                Materiali in Borsa: {fodderCandidates.length}
                {hasSelection && (
                  <span className="text-[#4ade80] ml-1.5">
                    · Selezionate: {selectedFodderSeals.length} (+{totalGainedExp.toLocaleString('it-IT')} EXP)
                  </span>
                )}
              </span>
              {hasSelection && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFodderIds([]);
                    setUpgradeFeedback(null);
                  }}
                  className="text-[10px] font-extrabold text-[#fca5a5] hover:text-white underline shrink-0"
                >
                  Azzera
                </button>
              )}
            </div>

            {upgradeFeedback && (
              <div className="rounded-[4px] bg-[#160804]/90 border border-[#8f6532]/75 px-2 py-1 text-center">
                <span
                  className={`text-[10px] font-extrabold leading-tight ${
                    upgradeFeedback.tone === 'ok'
                      ? 'text-[#4ade80]'
                      : upgradeFeedback.tone === 'fail'
                        ? 'text-[#fca5a5]'
                        : 'text-[#fde047]'
                  }`}
                >
                  {upgradeFeedback.text}
                </span>
              </div>
            )}
          </div>

          {/* Middle Section: Scrollable 5-Column Fodder Seals Grid (wheel/touch + mouse drag) */}
          <div
            ref={upgradeGridScroll.containerRef}
            {...upgradeGridScroll.dragHandlers}
            className={`flex-1 min-h-0 overflow-y-auto shinobi-scroll pr-0.5 ${
              upgradeGridScroll.isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {fodderCandidates.length === 0 ? (
              <div className="h-full min-h-[120px] rounded-[5px] border border-[#6e4625]/70 bg-[#1a0a04]/70 flex flex-col items-center justify-center p-4 text-center gap-2">
                <span className="text-[11.5px] font-extrabold text-amber-200/85">
                  Nessuna Cursed Seal disponibile nella Borsa da assorbire.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFodderIds([]);
                    setUpgradeFeedback(null);
                    setView('hunt');
                  }}
                  className="gold-action-btn px-3 py-1 rounded text-[11px] font-extrabold inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Vai a Hunt</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {fodderCandidates.map((seal) => {
                  const isSelected = selectedIdSet.has(seal.id);
                  const sealTierCfg = CURSED_SEAL_TIERS[seal.tier];
                  const fodderExp = getCursedSealFodderExp(seal);
                  const candidateName = getCursedSealName(seal.typeId, seal.tier);
                  const blockedByCap = !isSelected && (isAlreadyMax || willReachMax);

                  return (
                    <button
                      key={seal.id}
                      type="button"
                      onClick={() => handleToggleFodder(seal)}
                      title={`${candidateName} Lv.${seal.level} (+${fodderExp.toLocaleString('it-IT')} EXP)`}
                      className={`relative aspect-square rounded-[6px] border-[2px] bg-gradient-to-b from-[#452110] via-[#281208] to-[#1a0a04] flex flex-col items-center justify-center p-0.5 transition-all active:scale-95 overflow-hidden ${
                        isSelected
                          ? 'border-[#4ade80] ring-2 ring-[#4ade80]/80 shadow-[0_0_12px_rgba(74,222,128,0.65)] brightness-110'
                          : blockedByCap
                            ? 'border-[#7c613b]/70 opacity-50'
                            : 'border-[#e2c27a] shadow-[inset_0_0_10px_rgba(0,0,0,0.72),0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-115'
                      }`}
                    >
                      <div
                        className="pointer-events-none absolute inset-1 rounded-[4px] opacity-30"
                        style={{
                          background: `radial-gradient(circle at 50% 42%, ${sealTierCfg.color}, transparent 70%)`,
                        }}
                      />

                      {/* Selected Check Badge (top-left) */}
                      {isSelected && (
                        <span className="absolute top-0.5 left-0.5 z-20 w-4 h-4 rounded-full bg-[#16a34a] border border-white flex items-center justify-center shadow">
                          <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                        </span>
                      )}

                      {/* Top-right Lv badge */}
                      <span className="absolute top-0.5 right-1 z-10 font-condensed text-[10.5px] font-extrabold text-[#fbbf24] leading-none text-stroke-dark tabular-nums">
                        Lv{seal.level}
                      </span>

                      {/* Center Seal Icon */}
                      <div className="relative z-10 w-[62%] h-[62%] -mt-2 flex items-center justify-center">
                        <CursedSealIcon
                          typeId={seal.typeId}
                          tier={seal.tier}
                          className="w-full h-full"
                        />
                      </div>

                      {/* Discrete +EXP badge above name */}
                      <span className="absolute bottom-[11px] left-0.5 right-0.5 z-10 text-[8px] font-extrabold text-[#fde047] leading-none text-center tabular-nums text-stroke-dark">
                        +{fodderExp.toLocaleString('it-IT')}
                      </span>

                      {/* Bottom colored Seal Name */}
                      <span
                        className={`absolute bottom-0.5 left-0.5 right-0.5 z-10 text-[8.5px] font-extrabold leading-none text-center truncate text-stroke-dark ${getTierNameTextColor(
                          seal.tier
                        )}`}
                      >
                        {candidateName}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Quick-Select Bar: Select Blue | Select Green (NO Red quick button) */}
          <div className="shrink-0 grid grid-cols-2 gap-3 pt-1.5 border-t border-[#8f6532]/50">
            <button
              type="button"
              disabled={blueCandidates.length === 0}
              onClick={() => handleQuickSelectTier(2)}
              className={`h-[34px] rounded-[4px] border-[1.5px] font-extrabold text-[12px] shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                selectedBlueCount > 0
                  ? 'border-[#60a5fa] bg-gradient-to-b from-[#dbeafe] via-[#93c5fd] to-[#60a5fa] text-[#0f172a]'
                  : 'border-[#d6c297] bg-gradient-to-b from-[#f8fafc] via-[#e2e8f0] to-[#94a3b8] text-[#111827]'
              }`}
            >
              Select Blue{blueCandidates.length > 0 ? ` (${selectedBlueCount}/${blueCandidates.length})` : ''}
            </button>

            <button
              type="button"
              disabled={greenCandidates.length === 0}
              onClick={() => handleQuickSelectTier(1)}
              className={`h-[34px] rounded-[4px] border-[1.5px] font-extrabold text-[12px] shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                selectedGreenCount > 0
                  ? 'border-[#4ade80] bg-gradient-to-b from-[#dcfce7] via-[#86efac] to-[#4ade80] text-[#0f172a]'
                  : 'border-[#d6c297] bg-gradient-to-b from-[#f8fafc] via-[#e2e8f0] to-[#94a3b8] text-[#111827]'
              }`}
            >
              Select Green{greenCandidates.length > 0 ? ` (${selectedGreenCount}/${greenCandidates.length})` : ''}
            </button>
          </div>
        </div>

        {/* Red Seal (Tier 3) Sacrifice Confirmation Modal */}
        {confirmRedOpen && selectedRedSeals.length > 0 && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-3">
            <div className="w-full max-w-[335px] hud-plate rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#5a1616] to-[#2b0909] border-b border-[#f87171]">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-[#fde047]" />
                  <h2 className="font-display text-sm font-extrabold text-[#fecaca]">
                    Conferma Sacrificio Seal Rossa
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmRedOpen(false)}
                  aria-label="Annulla conferma"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 space-y-3 text-xs">
                <p className="text-[12px] font-bold text-amber-100 leading-relaxed">
                  Stai per sacrificare{' '}
                  <b className="text-[#f87171]">
                    {selectedRedSeals.length} Seal{' '}
                    {selectedRedSeals.length === 1 ? 'Rossa' : 'Rosse'} (Tier 3)
                  </b>
                  . Confermi l&apos;upgrade?
                </p>

                <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1 text-[11px] tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/80">Seal selezionate totali:</span>
                    <span className="font-extrabold text-white">{selectedFodderSeals.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/80">EXP ottenuta:</span>
                    <span className="font-extrabold text-[#4ade80]">
                      +{totalGainedExp.toLocaleString('it-IT')} EXP
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-200/80">Livello previsto:</span>
                    <span className="font-extrabold text-[#fde047]">
                      Lv.{upgradeSeal.level} → Lv.{previewSeal.level}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={commitUpgrade}
                    className="flex-1 py-2 px-3 rounded border border-[#fca5a5]/80 bg-gradient-to-b from-[#b91c1c] to-[#7f1d1d] text-white font-extrabold text-[11.5px] hover:brightness-110 active:scale-95 transition-all"
                  >
                    Conferma
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRedOpen(false)}
                    className="flex-1 py-2 px-3 rounded border border-[#b8924d] bg-[#1e1008] text-amber-100 font-extrabold text-[11.5px] hover:brightness-115 active:scale-95 transition-all"
                  >
                    Annulla
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================================================
     SCREEN 2 — EQUIP (8 SLOTS + CARD + REAL STATS + BOTTOM PARCHMENT SELECTOR)
     ========================================================================= */
  const renderEquipSlot = (slotIndex: number) => {
    const reqLv = CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS[slotIndex];
    const unlocked = isCursedSealSlotUnlocked(selected.level, slotIndex);
    const equippedSeal = selectedSlotsMap.get(slotIndex) ?? null;

    if (!unlocked) {
      return (
        <button
          key={slotIndex}
          type="button"
          onClick={() =>
            setEquipFeedback({
              tone: 'warn',
              text: `Slot ${slotIndex + 1} bloccato: richiede ${selected.shortName ?? selected.name} al Lv.${reqLv}.`,
            })
          }
          title={`Slot ${slotIndex + 1} — Sbloccabile al Lv.${reqLv}`}
          className="relative w-[62px] h-[62px] rounded-[6px] border-[2px] border-[#6b5436]/80 bg-gradient-to-b from-[#231009]/95 via-[#170905]/95 to-[#100603]/95 shadow-[inset_0_0_10px_rgba(0,0,0,0.85)] flex flex-col items-center justify-center gap-0.5 opacity-75 hover:opacity-95 transition-opacity"
        >
          <Lock className="w-4 h-4 text-[#a88b5e]" />
          <span className="text-[10px] font-extrabold text-[#d6b168] tabular-nums leading-none">
            Lv.{reqLv}
          </span>
        </button>
      );
    }

    if (!equippedSeal) {
      return (
        <button
          key={slotIndex}
          type="button"
          onClick={() => {
            setEquipFeedback(null);
            setSlotModalMode('picker');
            setActiveSlotModalIndex(slotIndex);
          }}
          title={`Slot ${slotIndex + 1} (Lv.${reqLv}) — Vuoto: tocca per equipaggiare`}
          className="relative w-[62px] h-[62px] rounded-[6px] border-[2px] border-[#d6b168] bg-gradient-to-b from-[#401d0f]/95 via-[#2a1208]/95 to-[#1d0b05]/95 shadow-[inset_0_0_12px_rgba(0,0,0,0.75),0_2px_6px_rgba(0,0,0,0.75)] flex flex-col items-center justify-center hover:border-[#fde047] hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[16px] font-extrabold text-[#fde68a]/65 leading-none">+</span>
          <span className="text-[8.5px] font-extrabold text-[#d6b168]/85 mt-0.5 tabular-nums leading-none">
            Slot {slotIndex + 1}
          </span>
        </button>
      );
    }

    const tierCfg = CURSED_SEAL_TIERS[equippedSeal.tier];
    const sealName = getCursedSealName(equippedSeal.typeId, equippedSeal.tier);

    return (
      <button
        key={slotIndex}
        type="button"
        onClick={() => {
          setEquipFeedback(null);
          setSlotModalMode('actions');
          setActiveSlotModalIndex(slotIndex);
        }}
        title={`${sealName} (Lv.${equippedSeal.level}) · ${getCursedSealBonusLabel(
          equippedSeal.typeId,
          equippedSeal.tier,
          equippedSeal.level
        )}`}
        className="relative w-[62px] h-[62px] rounded-[6px] border-[2px] border-[#f2d079] bg-gradient-to-b from-[#452110] via-[#281208] to-[#1a0a04] shadow-[inset_0_0_10px_rgba(0,0,0,0.75),0_2px_8px_rgba(0,0,0,0.85)] flex flex-col items-center justify-center p-0.5 hover:brightness-115 active:scale-95 transition-all overflow-hidden"
      >
        <div
          className="pointer-events-none absolute inset-1 rounded-[4px] opacity-30"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${tierCfg.color}, transparent 70%)`,
          }}
        />
        <span className="absolute top-0.5 right-1 z-10 font-condensed text-[11px] font-extrabold text-[#fbbf24] leading-none text-stroke-dark tabular-nums">
          Lv{equippedSeal.level}
        </span>
        <div className="relative z-10 w-[40px] h-[40px] -mt-1.5 flex items-center justify-center">
          <CursedSealIcon
            typeId={equippedSeal.typeId}
            tier={equippedSeal.tier}
            className="w-full h-full"
          />
        </div>
        <span
          className={`absolute bottom-0.5 left-0.5 right-0.5 z-10 text-[9px] font-extrabold leading-none text-center truncate text-stroke-dark ${getTierNameTextColor(
            equippedSeal.tier
          )}`}
        >
          {sealName}
        </span>
      </button>
    );
  };

  // Compute modal state for activeSlotModalIndex
  const modalEquippedSeal =
    activeSlotModalIndex !== null ? selectedSlotsMap.get(activeSlotModalIndex) ?? null : null;
  const otherEquippedTypes = new Set<CursedSealTypeId>();
  if (activeSlotModalIndex !== null) {
    selectedEquippedSeals.forEach((s) => {
      if (s.slotIndex !== activeSlotModalIndex) {
        otherEquippedTypes.add(s.typeId);
      }
    });
  }

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none overflow-hidden">
      {/* Top Folder Tab Row: Character / Cursed Seal (left) and Return to Hunt (right) */}
      <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5 shrink-0">
        <div
          className="relative flex items-center gap-2 pl-4 pr-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
          style={{ clipPath: 'polygon(0 0, 90% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm">
            Equip Seal
          </span>
          <span className="text-[10.5px] font-extrabold text-[#fde047] tabular-nums">
            ({bagCount}/{CURSED_SEAL_BAG_CAPACITY})
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveSlotModalIndex(null);
            setEquipFeedback(null);
            setView('hunt');
          }}
          className="h-[28px] px-5 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
        </button>
      </div>

      {/* Main Symmetrical Equip Panel: 4 Left Slots | Center Card + Real Stats | 4 Right Slots */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-gradient-to-b from-[#5d2912]/82 via-[#451c0c]/86 to-[#301207]/90 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2 py-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.6),0_4px_14px_rgba(0,0,0,0.75)] overflow-hidden">
        <div className="flex-1 min-h-0 flex items-center justify-between gap-1.5">
          {/* Left Column: Slots 0..3 (Lv.10..40) */}
          <div className="flex flex-col justify-between gap-1.5 shrink-0">
            {[0, 1, 2, 3].map((slotIdx) => renderEquipSlot(slotIdx))}
          </div>

          {/* Center Column: OrnateNinjaCard (no nested button) + Clean Real Stats Panel */}
          <div className="flex-1 min-w-0 h-full flex flex-col items-center justify-between bg-gradient-to-b from-[#3b180b]/85 via-[#2a1007]/90 to-[#1e0a04]/92 border border-[#b88946]/70 rounded-[5px] px-2 py-1.5 shadow-[inset_0_0_16px_rgba(0,0,0,0.65)]">
            {/* Ninja Card Preview (read-only, no onClick) */}
            <div className="flex flex-col items-center shrink-0">
              <OrnateNinjaCard
                ninja={selected}
                size="medium"
                showCenterSeal={selected.grade === 'SSS'}
              />
              <div className="mt-1 flex items-center gap-1.5 text-[10px] font-extrabold tabular-nums">
                <span className="text-[#fde68a] truncate max-w-[115px]">
                  {selected.shortName ?? selected.name}
                </span>
                <span className="text-amber-200/80">Lv.{selected.level}</span>
              </div>
            </div>

            {/* Crisp Non-Overlapping Real Stats Grid (focusing on Cursed Seal stats) */}
            <div className="w-full mt-1 pt-1 border-t border-[#8f6532]/50 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] leading-tight tabular-nums">
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[#e7cfa0] font-bold truncate">N.ATK</span>
                <span className="text-[#4ade80] font-extrabold shrink-0">
                  {selectedStats.nAtk.toLocaleString('it-IT')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[#e7cfa0] font-bold truncate">Crit Res</span>
                <span className="text-[#4ade80] font-extrabold shrink-0">
                  {selectedStats.critRes}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[#e7cfa0] font-bold truncate">Crit Def</span>
                <span className="text-[#4ade80] font-extrabold shrink-0">
                  {selectedStats.critDef}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[#e7cfa0] font-bold truncate">Chakra</span>
                <span className="text-[#60a5fa] font-extrabold shrink-0">
                  {selectedStats.chakra}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[#e7cfa0] font-bold truncate">C.Rec</span>
                <span className="text-[#60a5fa] font-extrabold shrink-0">
                  +{selectedStats.chakraRecovery}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[#e7cfa0] font-bold truncate">Wrath</span>
                <span className="text-[#fbbf24] font-extrabold shrink-0">
                  {selectedStats.startingWrath}
                </span>
              </div>
            </div>

            {/* Active Cursed Seal Bonus Strip / Feedback */}
            <div className="w-full mt-1 pt-1 border-t border-[#8f6532]/40 text-center">
              {equipFeedback ? (
                <div
                  className={`text-[9.5px] font-extrabold leading-tight line-clamp-2 ${
                    equipFeedback.tone === 'ok'
                      ? 'text-[#4ade80]'
                      : equipFeedback.tone === 'fail'
                        ? 'text-[#fca5a5]'
                        : 'text-[#fde047]'
                  }`}
                >
                  {equipFeedback.text}
                </div>
              ) : (
                <div className="text-[9.5px] font-bold text-amber-200/80 leading-tight truncate tabular-nums">
                  {selectedEquippedSeals.length > 0 ? (
                    <span className="text-[#fde047]">
                      Seal attivi: {selectedEquippedSeals.length}/8 · Combat{' '}
                      {selectedStats.combat.toLocaleString('it-IT')}
                    </span>
                  ) : (
                    <span>
                      Tocca uno slot aperto · Combat {selectedStats.combat.toLocaleString('it-IT')}
                    </span>
                  )}
                </div>
              )}
              {(selectedSealBonuses.nAtk > 0 ||
                selectedSealBonuses.critRes > 0 ||
                selectedSealBonuses.critDef > 0 ||
                selectedSealBonuses.chakraMax > 0 ||
                selectedSealBonuses.chakraRec > 0 ||
                selectedSealBonuses.startingWrath > 0) && (
                <div className="mt-0.5 text-[8.5px] font-extrabold text-emerald-300/95 truncate tabular-nums">
                  {[
                    selectedSealBonuses.nAtk > 0 ? `N.ATK +${selectedSealBonuses.nAtk}` : null,
                    selectedSealBonuses.critRes > 0 ? `C.Res +${selectedSealBonuses.critRes}` : null,
                    selectedSealBonuses.critDef > 0 ? `C.Def +${selectedSealBonuses.critDef}` : null,
                    selectedSealBonuses.chakraMax > 0 ? `Chk +${selectedSealBonuses.chakraMax}` : null,
                    selectedSealBonuses.chakraRec > 0 ? `Rec +${selectedSealBonuses.chakraRec}` : null,
                    selectedSealBonuses.startingWrath > 0
                      ? `Wrath +${selectedSealBonuses.startingWrath}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Slots 4..7 (Lv.50..80) */}
          <div className="flex flex-col justify-between gap-1.5 shrink-0">
            {[4, 5, 6, 7].map((slotIdx) => renderEquipSlot(slotIdx))}
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Parchment Ninja Selector Scroll Bar (Active Team First) */}
      <div className="relative z-10 mt-1 flex items-center shrink-0">
        <ScrollRollerCap />

        <div className="relative flex-1 -ml-2 pl-2 pr-1 h-[74px] bg-gradient-to-b from-[#2b1a10]/95 via-[#180d07]/95 to-[#28160c]/95 border-y-[1.5px] border-r-[1.5px] border-[#b8924d] rounded-r-[4px] flex items-center justify-between gap-1 shadow-md">
          <button
            type="button"
            onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
            aria-label="Previous ninja page"
            className="w-5 h-12 shrink-0 flex items-center justify-center text-[#f5c747] hover:text-amber-200 active:scale-90 transition-transform"
          >
            <ChevronLeft className="w-5 h-5 fill-current stroke-[#3d2306]" />
          </button>

          <div className="flex-1 grid grid-cols-4 gap-1.5 items-center">
            {pageNinjas.map((n) => {
              const isSelected = n.id === selected.id;
              const isInWar = activeForm.has(n.id);
              const levelBorder = getNinjaLevelBorderClass(n.level, n.evolutionStage ?? 1);

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleSelectNinjaCard(n.id)}
                  className={`relative h-[62px] rounded-[4px] border-2 ${levelBorder} overflow-visible bg-[#140a06] transition-transform duration-150 hover:brightness-110 active:scale-95 ${
                    isSelected ? 'ring-2 ring-[#ffedd5] shadow-[0_0_12px_rgba(251,146,60,0.8)]' : ''
                  }`}
                >
                  <div className="w-full h-full overflow-hidden rounded-[2px] relative">
                    <NinjaPortraitArt artKey={n.artKey} imageUrl={n.imageUrl} alt={n.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />

                    <span className="absolute top-0.5 left-1 font-condensed text-[13px] font-extrabold text-[#fde047] leading-none text-stroke-dark tabular-nums">
                      Lv{n.level}
                    </span>

                    {isInWar && (
                      <span className="absolute top-0.5 right-0.5 text-[10px] font-extrabold italic text-red-500 leading-none text-stroke-dark rotate-[-10deg]">
                        War
                      </span>
                    )}

                    <span className="absolute bottom-0.5 left-0.5 right-0.5 text-[9.5px] font-extrabold text-white leading-[1.05] text-center line-clamp-2 text-stroke-dark">
                      {n.shortName ?? n.name}
                    </span>
                  </div>

                  {isSelected && (
                    <>
                      <span className="pointer-events-none absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-[#f97316]" />
                      <span className="pointer-events-none absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-[#f97316]" />
                      <span className="pointer-events-none absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-[#f97316]" />
                      <span className="pointer-events-none absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-[#f97316]" />
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setPage((p) => (p + 1) % totalPages)}
            aria-label="Next ninja page"
            className="w-5 h-12 shrink-0 flex items-center justify-center text-[#f5c747] hover:text-amber-200 active:scale-90 transition-transform"
          >
            <ChevronRight className="w-5 h-5 fill-current stroke-[#3d2306]" />
          </button>
        </div>
      </div>

      {/* Inline Search Bar */}
      {searchOpen && (
        <div className="relative z-20 mt-1 flex items-center gap-1.5 bg-[#120905] border border-[#b8924d] rounded px-2 py-1 shrink-0">
          <Search className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Search shinobi name..."
            className="flex-1 bg-transparent text-xs text-amber-50 placeholder:text-amber-200/45 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-amber-300 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Bottom Filter & Page/Number Bar */}
      <div className="relative z-10 mt-1 flex items-center justify-between gap-2 px-0.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search ninja"
            className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#2b1e10] to-[#0a0604] border-2 border-[#f2d079] flex items-center justify-center text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all shadow"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={cycleFilter}
            className="h-[26px] px-3 rounded-[4px] bg-gradient-to-b from-[#b48952] via-[#7c562c] to-[#4a2f14] border border-[#f5d07a] shadow flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-extrabold text-[#fef3c7] text-stroke-sm whitespace-nowrap">
              {gradeFilter === 'ALL' ? 'Filter' : `Filter: ${gradeFilter}`}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="h-[24px] px-2.5 bg-[#120905]/95 border border-[#b8924d] rounded-[3px] flex items-center gap-2 tabular-nums">
            <span className="text-[10.5px] font-bold text-[#d9b879]">Page</span>
            <span className="text-[12px] font-extrabold text-white">
              {safePage + 1}/{totalPages}
            </span>
          </div>
          <div className="h-[24px] px-2.5 bg-[#120905]/95 border border-[#b8924d] rounded-[3px] flex items-center gap-1.5 tabular-nums">
            <span className="text-[10.5px] font-bold text-[#d9b879]">Number</span>
            <span className="text-[12px] font-extrabold text-white">
              {ownedNinjas.length}/{state.ninjas.length}
            </span>
          </div>
        </div>
      </div>

      {/* Equipped Seal Action Menu (Change / Upgrade / Unequip) OR Bag Picker Modal */}
      {activeSlotModalIndex !== null && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[355px] hud-plate rounded-lg overflow-hidden shadow-2xl flex flex-col max-h-[82%]">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b] shrink-0">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                {modalEquippedSeal && slotModalMode === 'actions'
                  ? `Slot ${activeSlotModalIndex + 1} · ${getCursedSealName(
                      modalEquippedSeal.typeId,
                      modalEquippedSeal.tier
                    )}`
                  : `Slot ${activeSlotModalIndex + 1} (Lv.${
                      CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS[activeSlotModalIndex]
                    }) · ${modalEquippedSeal ? 'Change Seal' : 'Equip Seal'}`}
              </h2>
              <button
                type="button"
                onClick={() => setActiveSlotModalIndex(null)}
                aria-label="Chiudi finestra seal"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* MODE A: Equipped Seal Action Menu (Change, Upgrade, Unequip) */}
            {modalEquippedSeal && slotModalMode === 'actions' ? (
              <div className="p-3 space-y-3 text-xs">
                <div className="bg-[#120905] border border-[#f5d068] rounded p-2.5 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 shrink-0 rounded-[6px] border-2 border-[#d6b168] bg-[#1f0d06] p-1">
                      <CursedSealIcon
                        typeId={modalEquippedSeal.typeId}
                        tier={modalEquippedSeal.tier}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-sm font-extrabold ${getTierNameTextColor(
                            modalEquippedSeal.tier
                          )}`}
                        >
                          {getCursedSealName(modalEquippedSeal.typeId, modalEquippedSeal.tier)}
                        </span>
                        <span className="text-[10px] font-extrabold text-[#fbbf24] bg-[#2a1608] border border-[#b88946] rounded px-1.5 py-0.5 tabular-nums">
                          Lv.{modalEquippedSeal.level}/{CURSED_SEAL_MAX_LEVEL}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${getTierBadgeColor(
                            modalEquippedSeal.tier
                          )}`}
                        >
                          Quality: {CURSED_SEAL_TIERS[modalEquippedSeal.tier].qualityName}
                        </span>
                      </div>
                      <div className="text-[12px] font-extrabold text-emerald-300 tabular-nums">
                        {getCursedSealBonusLabel(
                          modalEquippedSeal.typeId,
                          modalEquippedSeal.tier,
                          modalEquippedSeal.level
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Mini EXP progress readout */}
                  <div className="text-[10px] text-amber-200/85 tabular-nums flex items-center justify-between pt-1 border-t border-[#5e4423]/60">
                    <span>EXP</span>
                    <span className="font-extrabold text-[#fde68a]">
                      {modalEquippedSeal.level >= CURSED_SEAL_MAX_LEVEL
                        ? 'MAX'
                        : `${modalEquippedSeal.exp.toLocaleString('it-IT')} / ${getCursedSealExpRequired(
                            modalEquippedSeal.tier,
                            modalEquippedSeal.level
                          ).toLocaleString('it-IT')}`}
                    </span>
                  </div>
                </div>

                {/* Exactly 3 Action Buttons: Change | Upgrade | Unequip */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSlotModalMode('picker')}
                    className="py-2 px-2 rounded border border-[#f5d07a] bg-gradient-to-b from-[#9c7238] via-[#6b4920] to-[#3f280e] text-[#fef3c7] font-extrabold text-[11.5px] flex flex-col items-center justify-center gap-1 shadow hover:brightness-110 active:scale-95 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Change</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openUpgradeView(modalEquippedSeal)}
                    className="py-2 px-2 rounded border border-[#86efac] bg-gradient-to-b from-[#15803d] via-[#166534] to-[#14532d] text-white font-extrabold text-[11.5px] flex flex-col items-center justify-center gap-1 shadow hover:brightness-110 active:scale-95 transition-all"
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>Upgrade</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBagFull}
                    onClick={() => handleUnequipSeal(activeSlotModalIndex)}
                    className="py-2 px-2 rounded border border-[#fca5a5]/75 bg-gradient-to-b from-[#991b1b] to-[#5f1111] text-white font-extrabold text-[11.5px] flex flex-col items-center justify-center gap-1 shadow hover:brightness-110 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Unequip</span>
                  </button>
                </div>

                {isBagFull && (
                  <div className="text-[10px] font-bold text-[#fca5a5] text-center bg-[#2a0c0c]/75 border border-[#f87171]/40 rounded px-2 py-1">
                    Borsa piena ({CURSED_SEAL_BAG_CAPACITY}/{CURSED_SEAL_BAG_CAPACITY}): Unequip
                    bloccato. Usa Change per scambiare o vendi un Seal.
                  </div>
                )}
              </div>
            ) : (
              /* MODE B: Bag Seal Picker (Equip into empty slot OR Change occupied slot) */
              <div
                ref={pickerListScroll.containerRef}
                {...pickerListScroll.dragHandlers}
                className={`p-3 space-y-2.5 overflow-y-auto shinobi-scroll text-xs min-h-0 flex-1 ${
                  pickerListScroll.isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#fde68a]">
                  <span>
                    {modalEquippedSeal
                      ? 'Scegli una Seal dalla Borsa per lo scambio'
                      : 'Scegli una Seal dalla Borsa'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-amber-200/80 tabular-nums">
                      {bagCount}/{CURSED_SEAL_BAG_CAPACITY}
                    </span>
                    {modalEquippedSeal && (
                      <button
                        type="button"
                        onClick={() => setSlotModalMode('actions')}
                        className="text-[10px] text-[#fde047] underline"
                      >
                        Indietro
                      </button>
                    )}
                  </div>
                </div>

                {sortedBagForPicker.length === 0 ? (
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-3 text-center space-y-2">
                    <div className="text-[11px] text-amber-200/85 font-bold">
                      Nessun Cursed Seal disponibile nella Borsa.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSlotModalIndex(null);
                        setView('hunt');
                      }}
                      className="gold-action-btn px-3 py-1 rounded text-[11px] font-extrabold inline-flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Vai a Hunt</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {sortedBagForPicker.map((seal) => {
                      const isTypeBlocked = otherEquippedTypes.has(seal.typeId);
                      const sealName = getCursedSealName(seal.typeId, seal.tier);

                      return (
                        <div
                          key={seal.id}
                          className={`bg-[#120905] border rounded p-2 flex items-center gap-2.5 ${
                            isTypeBlocked
                              ? 'border-[#5e4423]/60 opacity-55'
                              : 'border-[#7c5829] hover:border-[#d6b168]'
                          }`}
                        >
                          <div className="w-10 h-10 shrink-0 rounded border border-[#b8924d] bg-[#1e0d07] p-0.5">
                            <CursedSealIcon
                              typeId={seal.typeId}
                              tier={seal.tier}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`font-extrabold text-[11.5px] truncate ${getTierNameTextColor(
                                  seal.tier
                                )}`}
                              >
                                {sealName}
                              </span>
                              <span className="text-[10px] font-extrabold text-[#fbbf24] shrink-0 tabular-nums">
                                Lv.{seal.level}
                              </span>
                            </div>
                            <div className="text-[10.5px] font-bold text-emerald-300 tabular-nums">
                              {getCursedSealShortBonusLabel(seal.typeId, seal.tier, seal.level)}
                            </div>
                            {isTypeBlocked && (
                              <div className="text-[9.5px] font-extrabold text-[#f87171]">
                                Tipo {CURSED_SEAL_TYPES[seal.typeId].name} già equipaggiato
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={isTypeBlocked}
                            onClick={() => handleEquipSeal(activeSlotModalIndex, seal.id)}
                            className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {isTypeBlocked
                              ? 'Bloccato'
                              : modalEquippedSeal
                                ? 'Change'
                                : 'Equip'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Search,
  X,
} from 'lucide-react';
import {
  BLOODLINE_BY_ID,
  BLOODLINE_SLOT_LEVEL_REQUIREMENTS,
  getAvailableBloodlinesForCard,
  getBloodlineSlotStoneCost,
  isBloodlineSlotUnlocked,
  normalizeBloodlineSlots,
  rollRandomBloodlineFromPool,
} from '../../data/bloodlineData';
import { BloodlineId, Ninja, NinjaGrade } from '../../types/game';
import { getNinjaLevelBorderClass } from '../../utils/combatPower';
import {
  BloodlineIcon,
  BloodlineOpenTile,
  BloodlineSealTile,
  BloodlineStoneIcon,
  NinjaPortraitArt,
  OrnateNinjaCard,
  ScrollRollerCap,
} from '../artwork/GameArt';
import { CommonScreenProps, sortNinjasActiveTeamFirst } from './NinjaScreenShared';

/* =========================================================
   8. BLOODLINE SCREEN (Faithful Reference Layout + 8 Sequential Slots)
   ========================================================= */
const BloodlineChainArrow: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => (
  <div
    aria-hidden="true"
    className={`w-[20px] h-[20px] shrink-0 flex items-center justify-center ${
      hidden ? 'invisible' : ''
    }`}
  >
    <svg viewBox="0 0 24 20" className="w-[18px] h-[15px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
      <path
        d="M2,7 L12,7 L12,2.5 L21.5,10 L12,17.5 L12,13 L2,13 Z"
        fill="rgba(128, 36, 56, 0.58)"
        stroke="#f8fafc"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const BloodlineScreen: React.FC<CommonScreenProps> = ({
  state,
  selectedNinjaId,
  onSelectNinja,
  onNavigate,
  onAction,
}) => {
  const [gradeFilter, setGradeFilter] = useState<'ALL' | NinjaGrade | 'WAR'>('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [inspectedBloodline, setInspectedBloodline] = useState<BloodlineId | null>(null);
  const [feedback, setFeedback] = useState<{
    ninjaId: string;
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  const activeFormationSlots = useMemo(
    () => (state.formations[state.activeFormIndex] ?? []).slice(0, 6),
    [state.formations, state.activeFormIndex]
  );

  const activeForm = useMemo(
    () => new Set(activeFormationSlots.filter((id): id is string => Boolean(id))),
    [activeFormationSlots]
  );

  const ownedNinjas = useMemo(() => {
    const priorityOrder = [
      'itachi-sasuke-duo',
      'itachi-crimson',
      'deva-path',
      'naruto-lvl-0',
      'sasuke-uchiha-lvl-0',
      'sakura',
      'iruka',
      'mizuki',
      'choji-akimichi',
      'orochimaru-sasuke',
      'sasuke-taka',
      'shadow-blade',
      'minato-flash',
      'jiraiya-sage',
      'tsunade-sannin',
    ];
    return sortNinjasActiveTeamFirst(
      state.ninjas.filter((n) => n.owned),
      activeFormationSlots,
      priorityOrder
    );
  }, [state.ninjas, activeFormationSlots]);

  const filteredNinjas = useMemo(() => {
    return ownedNinjas.filter((n) => {
      if (gradeFilter === 'WAR' && !activeForm.has(n.id)) return false;
      if (gradeFilter !== 'ALL' && gradeFilter !== 'WAR' && n.grade !== gradeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          n.name.toLowerCase().includes(q) ||
          (n.shortName ?? '').toLowerCase().includes(q) ||
          n.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [ownedNinjas, gradeFilter, activeForm, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredNinjas.length / pageSize));
  const initialPage = useMemo(() => {
    const idx = ownedNinjas.findIndex((n) => n.id === selectedNinjaId);
    return idx >= 0 ? Math.floor(idx / pageSize) : 0;
  }, [ownedNinjas, selectedNinjaId]);
  const [page, setPage] = useState<number>(initialPage);

  const safePage = Math.min(page, totalPages - 1);
  const pageNinjas = filteredNinjas.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const selected: Ninja =
    ownedNinjas.find((n) => n.id === selectedNinjaId) ?? ownedNinjas[0] ?? state.ninjas[0];

  const availablePool = useMemo(() => getAvailableBloodlinesForCard(selected), [selected]);
  const slots = useMemo(
    () => normalizeBloodlineSlots(selected.bloodlineSlots),
    [selected.bloodlineSlots]
  );

  const bloodlineStones = state.inventory.bloodlineStones ?? 0;

  const activeInspectedDef =
    inspectedBloodline && availablePool.includes(inspectedBloodline)
      ? BLOODLINE_BY_ID[inspectedBloodline]
      : null;

  const activeFeedback = feedback && feedback.ninjaId === selected.id ? feedback : null;

  const cycleFilter = () => {
    const order: ('ALL' | NinjaGrade | 'WAR')[] = ['ALL', 'SSS', 'SS', 'S', 'A', 'WAR'];
    const next = order[(order.indexOf(gradeFilter) + 1) % order.length];
    setGradeFilter(next);
    setPage(0);
  };

  const handleSelectNinjaCard = (id: string) => {
    onSelectNinja(id);
    setInspectedBloodline(null);
    setFeedback(null);
  };

  const getSlotLockMessage = (slotIndex: number): string | null => {
    const reqLv = BLOODLINE_SLOT_LEVEL_REQUIREMENTS[slotIndex];
    if (reqLv === null) {
      return 'Slot non ancora sbloccabile';
    }
    if (selected.level < reqLv) {
      return `Sbloccabile al Lv.${reqLv}`;
    }
    if (slotIndex > 0 && slots[slotIndex - 1] === null) {
      return `Completa prima lo Slot ${slotIndex}`;
    }
    return null;
  };

  const handleSlotClick = (slotIndex: number) => {
    setInspectedBloodline(null);
    const lockMessage = getSlotLockMessage(slotIndex);
    if (lockMessage) {
      setFeedback({ ninjaId: selected.id, tone: 'warn', text: lockMessage });
      onAction('roll-bloodline-slot', { ninjaId: selected.id, slotIndex });
      return;
    }

    const stoneCost = getBloodlineSlotStoneCost(slotIndex);
    if (bloodlineStones < stoneCost) {
      setFeedback({
        ninjaId: selected.id,
        tone: 'warn',
        text: `Bloodline Stones insufficienti (servono ${stoneCost})`,
      });
      onAction('roll-bloodline-slot', { ninjaId: selected.id, slotIndex });
      return;
    }

    const rolledId = rollRandomBloodlineFromPool(availablePool);
    const rolledDef = BLOODLINE_BY_ID[rolledId];
    setFeedback({
      ninjaId: selected.id,
      tone: 'ok',
      text: `Slot ${slotIndex + 1}: ${rolledDef.name} (${rolledDef.bonusLabel})`,
    });
    onAction('roll-bloodline-slot', {
      ninjaId: selected.id,
      slotIndex,
      rolledBloodlineId: rolledId,
    });
  };

  const renderChainSlot = (slotIndex: number) => {
    const unlocked = isBloodlineSlotUnlocked(selected, slotIndex);
    const bloodlineId = slots[slotIndex];
    const reqLv = BLOODLINE_SLOT_LEVEL_REQUIREMENTS[slotIndex];
    const hasLevel = reqLv !== null && selected.level >= reqLv;
    const def = bloodlineId ? BLOODLINE_BY_ID[bloodlineId] : null;
    const lockMessage = getSlotLockMessage(slotIndex);
    const slotCost = getBloodlineSlotStoneCost(slotIndex);
    const affordable = bloodlineStones >= slotCost;

    const tooltip = !unlocked
      ? `Slot ${slotIndex + 1} · ${lockMessage ?? 'Bloccato'} · Costo: ${slotCost} Bloodline Stone`
      : def
        ? `Slot ${slotIndex + 1} (Lv.${reqLv}): ${def.name} (${def.bonusLabel}) — Clicca per Reroll (${slotCost} Bloodline Stone)`
        : `Slot ${slotIndex + 1} (Lv.${reqLv}): Open — Clicca per Roll (${slotCost} Bloodline Stone)`;

    return (
      <div key={slotIndex} className="flex flex-col items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={() => handleSlotClick(slotIndex)}
          title={tooltip}
          className={`relative w-[48px] h-[48px] sm:w-[50px] sm:h-[50px] shrink-0 rounded-[5px] overflow-hidden transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer ${
            def
              ? 'border-[2px] border-[#9ca3af] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.65),0_2px_8px_rgba(0,0,0,0.85)] hover:brightness-115 hover:border-[#fde047]'
              : hasLevel && unlocked
                ? 'border-[2px] border-[#fde047] shadow-[0_0_10px_rgba(253,224,71,0.48),0_2px_8px_rgba(0,0,0,0.85)] hover:brightness-115'
                : hasLevel
                  ? 'border-[2px] border-[#b48a4e]/85 opacity-80 shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:opacity-95'
                  : 'border-[2px] border-[#8b7355] shadow-[0_2px_6px_rgba(0,0,0,0.75)] hover:brightness-105'
          }`}
        >
          {def ? (
            <div className="relative w-full h-full">
              <BloodlineIcon id={def.id} className="w-full h-full" />
              <div className="pointer-events-none absolute inset-0 rounded-[3px] shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.22)]" />
            </div>
          ) : hasLevel ? (
            <BloodlineOpenTile active={unlocked} className="w-full h-full" />
          ) : (
            <BloodlineSealTile className="w-full h-full" />
          )}
        </button>
        <span
          className={`inline-flex items-center gap-0.5 px-1 py-[0.5px] rounded bg-[#140704]/90 border text-[9px] font-extrabold leading-none tabular-nums ${
            reqLv === null
              ? 'border-stone-600/70 text-stone-400'
              : affordable
                ? 'border-emerald-500/60 text-[#4ade80]'
                : 'border-red-500/60 text-[#f87171]'
          }`}
        >
          <BloodlineStoneIcon className="w-2.5 h-2.5" />
          <span>{slotCost}</span>
        </span>
      </div>
    );
  };

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
      {/* Top Folder Tab Row: Ninja + Help? (left), Bloodline Stone Balance (mid), and Return (right) */}
      <div className="relative z-10 flex items-end justify-between gap-1.5 pl-1.5 pr-0.5">
        <div
          className="relative flex items-center gap-3 pl-5 pr-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
          style={{ clipPath: 'polygon(0 0, 90% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[13px] font-extrabold text-white tracking-wide text-stroke-sm">
            Ninja
          </span>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="text-[12.5px] font-extrabold text-[#fde047] hover:text-[#fef08a] active:scale-95 transition-all text-stroke-sm"
          >
            Help?
          </button>
        </div>

        <div className="flex items-center gap-1.5 mb-0.5">
          <div
            title="Saldo Bloodline Stones"
            className="h-[28px] px-2.5 rounded-[6px] bg-gradient-to-b from-[#330d15] via-[#1c070b] to-[#120406] border-[1.5px] border-[#f59e0b]/90 shadow flex items-center gap-1.5 tabular-nums"
          >
            <BloodlineStoneIcon className="w-4 h-4" />
            <span className="text-[12px] font-extrabold text-[#fef08a] leading-none">
              {bloodlineStones}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ninja', selected.id)}
            className="h-[28px] px-4 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>
      </div>

      {/* Main Warm Shinobi Parchment Panel */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-gradient-to-b from-[#5d2912]/80 via-[#4a1f0d]/82 to-[#351508]/88 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2.5 pt-2.5 pb-2 shadow-[inset_0_0_26px_rgba(0,0,0,0.58),0_4px_14px_rgba(0,0,0,0.75)]">
        {/* Decorative warm corner curls matching reference screenshot */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-1 w-3 h-3 border-t border-r border-[#d6b168]/60 rounded-tr-[2px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b border-l border-[#d6b168]/60 rounded-bl-[2px]"
        />

        {/* Upper 2-Column Split: Left Ninja Card + Right Bloodline Pool Box */}
        <div className="flex items-stretch justify-between gap-2.5">
          {/* Left Selected Ninja Card (No nested button) */}
          <div className="shrink-0 flex items-center pl-0.5">
            <OrnateNinjaCard
              ninja={selected}
              size="hero"
              showCenterSeal={selected.grade === 'SSS'}
            />
          </div>

          {/* Right Bloodline Pool Box (4 columns × 2 rows) */}
          <div className="flex-1 min-w-0 flex flex-col justify-between bg-gradient-to-b from-[#a85522]/92 via-[#8f4217]/92 to-[#72300e]/95 border-[2px] border-[#1c0a04] rounded-[3px] p-2 shadow-[inset_0_0_0_1.5px_#5e270c,0_3px_10px_rgba(0,0,0,0.6)]">
            <div>
              <div className="text-[12.5px] font-extrabold text-[#1c0903] leading-none mb-2 drop-shadow-[0_1px_0_rgba(255,204,140,0.45)]">
                Bloodline:
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {availablePool.map((blId) => {
                  const def = BLOODLINE_BY_ID[blId];
                  const isInspected = activeInspectedDef?.id === blId;
                  return (
                    <button
                      key={blId}
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setInspectedBloodline((prev) => (prev === blId ? null : blId));
                      }}
                      title={`${def.name} · ${def.bonusLabel}`}
                      className={`relative aspect-square w-full max-w-[46px] mx-auto rounded-[4px] overflow-hidden border-[1.5px] transition-all active:scale-95 ${
                        isInspected
                          ? 'border-[#fde047] ring-2 ring-[#fde047]/80 shadow-[0_0_10px_rgba(253,224,71,0.65)]'
                          : 'border-[#cbd5e1]/80 shadow-[0_2px_5px_rgba(0,0,0,0.75)] hover:border-[#fde047] hover:brightness-110'
                      }`}
                    >
                      <BloodlineIcon id={blId} className="w-full h-full" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Micro info panel: inspected Bloodline OR compact Roll/Lock feedback */}
            <div className="mt-2 pt-1.5 border-t border-[#3b1506]/60 min-h-[28px] flex items-center justify-center">
              {activeInspectedDef ? (
                <div className="w-full rounded-[3px] bg-[#1c0a04]/85 border border-[#d6b168]/80 px-2 py-1 text-center leading-tight">
                  <span className="text-[10.5px] font-extrabold text-[#fde047]">
                    {activeInspectedDef.name}
                  </span>
                  <span className="text-[10.5px] font-extrabold text-amber-100">
                    {' '}
                    · {activeInspectedDef.bonusLabel}
                  </span>
                </div>
              ) : activeFeedback ? (
                <div
                  className={`w-full rounded-[3px] px-1.5 py-1 text-center text-[9.5px] font-extrabold leading-tight border ${
                    activeFeedback.tone === 'ok'
                      ? 'bg-[#1c0a04]/90 border-[#facc15]/80 text-[#fde047]'
                      : 'bg-[#2a0a0a]/90 border-[#ef4444]/80 text-[#fecaca]'
                  }`}
                >
                  {activeFeedback.text}
                </div>
              ) : (
                <span className="text-[9.5px] font-bold text-[#2b1005]/90 text-center leading-tight">
                  Tocca un&apos;icona per vedere Nome e Bonus
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Lower Section: 8-Slot Chain (2 Rows of 4 with Arrows & per-slot Stone cost, direct click to Roll/Reroll) */}
        <div className="flex-1 flex flex-col items-center justify-center gap-2 py-1">
          {/* Row 1: Slot 1 -> Slot 2 -> Slot 3 -> Slot 4 -> */}
          <div className="w-full flex items-center justify-center gap-1">
            {renderChainSlot(0)}
            <BloodlineChainArrow />
            {renderChainSlot(1)}
            <BloodlineChainArrow />
            {renderChainSlot(2)}
            <BloodlineChainArrow />
            {renderChainSlot(3)}
            <BloodlineChainArrow />
          </div>

          {/* Row 2: Slot 5 -> Slot 6 -> Slot 7 -> Slot 8 (aligned with Row 1) */}
          <div className="w-full flex items-center justify-center gap-1">
            {renderChainSlot(4)}
            <BloodlineChainArrow />
            {renderChainSlot(5)}
            <BloodlineChainArrow />
            {renderChainSlot(6)}
            <BloodlineChainArrow />
            {renderChainSlot(7)}
            <BloodlineChainArrow hidden />
          </div>
        </div>
      </div>

      {/* Lower Horizontal Scroll Ninja Selector Bar */}
      <div className="relative z-10 mt-1 flex items-center">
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
        <div className="relative z-20 mt-1 flex items-center gap-1.5 bg-[#120905] border border-[#b8924d] rounded px-2 py-1">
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
      <div className="relative z-10 mt-1 flex items-center justify-between gap-2 px-0.5">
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

      {/* Help? Modal */}
      {helpOpen && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                Regole Bloodline
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Chiudi guida Bloodline"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 text-[11.5px] text-amber-100/90 leading-relaxed">
              <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1">
                <div className="font-extrabold text-[#fde047]">Livelli di sblocco (Slot 1–8)</div>
                <div className="text-[11px] tabular-nums">
                  Slot 1: <b className="text-white">Lv.10</b> · Slot 2:{' '}
                  <b className="text-white">Lv.20</b> · Slot 3:{' '}
                  <b className="text-white">Lv.30</b> · Slot 4:{' '}
                  <b className="text-white">Lv.40</b> · Slot 5:{' '}
                  <b className="text-white">Lv.60</b> · Slot 6:{' '}
                  <b className="text-white">Lv.80</b> · Slot 7:{' '}
                  <b className="text-white">Lv.100</b>
                </div>
                <div className="text-[10.5px] text-amber-300/85">
                  Slot 8 resta <b className="text-white">Seal</b> (non ancora sbloccabile).
                </div>
              </div>
              <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1">
                <div className="font-extrabold text-[#fde047]">Sblocco Sequenziale</div>
                <p className="text-[11px]">
                  Segui le frecce: per sbloccare uno slot devi raggiungere il livello richiesto e
                  aver già ottenuto un Bloodline nello slot precedente.
                </p>
              </div>
              <div className="bg-[#120905] border border-[#5e4423] rounded p-2 space-y-1">
                <div className="font-extrabold text-[#fde047]">Roll / Reroll &amp; Costo Bloodline Stone</div>
                <p className="text-[11px]">
                  Ogni roll o reroll consuma <b className="text-white">Bloodline Stone</b> (0 Silver)
                  in base allo slot:{' '}
                  <b className="text-[#fde047]">1 / 2 / 4 / 8 / 16 / 32 / 64 / 128</b> (Slot 1 → 8).
                  Si ottengono nei Dungeon Normal &amp; Hero (<b className="text-white">5%</b> stage
                  normali, <b className="text-white">15%</b> Boss) e in{' '}
                  <b className="text-white">Fight The Hero (30%)</b>. I bonus sono{' '}
                  <b className="text-white">fissi (flat)</b>, si sommano come l&apos;Equipaggiamento e
                  vengono conservati durante il Train.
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
};

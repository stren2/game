import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, ChevronLeft, ChevronRight, Flame, Lock, Search, Shield, Star, Swords, Users, X } from 'lucide-react';
import { INITIAL_GAME_STATE } from '../../data/initialData';
import { CURSED_SAND_UNIQUE, GREAT_CURSED_SAND_UNIQUE } from '../../data/skillsData';
import { evaluateTrainRecipe, TRAIN_EVOLUTIONS } from '../../data/trainData';
import { GameState, Ninja, NinjaGrade } from '../../types/game';
import {
  formatSilver,
  getActiveBondsCount,
  getCardIdentityKey,
  getNinjaDerivedStats,
  getNinjaLevelBorderClass,
  getNinjaStageBorderClass,
} from '../../utils/combatPower';
import {
  BeastArt,
  EmblemBadge,
  HexButtonWatermark,
  NinjaPortraitArt,
  OrnateNinjaCard,
  SandIcon,
  ScrollRollerCap,
  SealOfOrochimaruIcon,
  ShukakuEssenceIcon,
} from '../artwork/GameArt';
import { SubScreenShell } from './SubScreenShell';

interface SquadScreenProps {
  state: GameState;
  combatPower: number;
  selectedNinjaId: string;
  onSelectNinja: (id: string) => void;
  onBack: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

interface DragState {
  source: 'bottom' | 'slot';
  fromSlot?: number;
  ninjaId: string;
  x: number;
  y: number;
  active: boolean;
}

/* =========================================================
   6. FORMATION SCREEN (Reference Layout + Mouse Drag & Drop)
   ========================================================= */
export const FormationScreen: React.FC<SquadScreenProps> = ({
  state,
  combatPower,
  onBack,
  onAction,
}) => {
  const [gradeFilter, setGradeFilter] = useState<'ALL' | NinjaGrade | 'WAR'>('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [selectedBottomId, setSelectedBottomId] = useState<string | null>(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);
  const [changeMode, setChangeMode] = useState(false);
  const [showReinforcements, setShowReinforcements] = useState(false);
  const [showPractice, setShowPractice] = useState(false);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);
  const [hoverRemoveZone, setHoverRemoveZone] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const isDraggingSession = drag !== null;

  const rawSlots = state.formations[state.activeFormIndex] ?? [];
  const slots: string[] = useMemo(() => {
    const arr = [...rawSlots.slice(0, 6)];
    while (arr.length < 6) arr.push('');
    return arr;
  }, [rawSlots]);

  const activeFormSet = useMemo(() => new Set(slots.filter(Boolean)), [slots]);
  const occupiedCount = activeFormSet.size;

  // Exact sum of Combat of the cards present in the 6 upper slots
  const slottedCards = useMemo(
    () =>
      slots.map((id) => {
        if (!id) return null;
        return state.ninjas.find((n) => n.id === id && n.owned) ?? null;
      }),
    [slots, state.ninjas]
  );

  const activeCardIdentityKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const card of slottedCards) {
      if (card) keys.add(getCardIdentityKey(card));
    }
    return keys;
  }, [slottedCards]);

  const activeCombos = useMemo(() => {
    const list: { key: string; label: string; bonusLabel: string }[] = [];
    const seen = new Set<string>();
    for (const n of slottedCards) {
      if (!n) continue;
      for (const b of n.bonds) {
        if (b.partnerIds.every((pid) => activeFormSet.has(pid)) && !seen.has(b.name)) {
          seen.add(b.name);
          list.push({ key: `${n.id}-${b.name}`, label: b.name, bonusLabel: b.bonusLabel });
        }
      }
    }
    return list;
  }, [slottedCards, activeFormSet]);

  const ownedNinjas = useMemo(() => {
    const priorityOrder = [
      'deva-path',
      'choji-akimichi',
      'naruto-lvl-0',
      'sasuke-uchiha-lvl-0',
      'sakura',
      'iruka',
      'mizuki',
      'itachi-crimson',
      'itachi-sasuke-duo',
      'orochimaru-sasuke',
      'sasuke-taka',
      'shadow-blade',
      'minato-flash',
      'jiraiya-sage',
      'tsunade-sannin',
    ];
    const slotOrderMap = new Map<string, number>();
    slots.forEach((id, idx) => {
      if (id && !slotOrderMap.has(id)) {
        slotOrderMap.set(id, idx);
      }
    });

    return state.ninjas
      .filter((n) => n.owned)
      .sort((a, b) => {
        const aSlot = slotOrderMap.get(a.id);
        const bSlot = slotOrderMap.get(b.id);
        const aInTeam = aSlot !== undefined;
        const bInTeam = bSlot !== undefined;
        if (aInTeam !== bInTeam) return aInTeam ? -1 : 1;
        if (aInTeam && bInTeam) return aSlot - bSlot;

        const ia = priorityOrder.indexOf(a.id);
        const ib = priorityOrder.indexOf(b.id);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
  }, [state.ninjas, slots]);

  const filteredNinjas = useMemo(() => {
    return ownedNinjas.filter((n) => {
      if (gradeFilter === 'WAR' && !activeFormSet.has(n.id)) return false;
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
  }, [ownedNinjas, gradeFilter, activeFormSet, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredNinjas.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageNinjas = filteredNinjas.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const reserveNinjas = useMemo(
    () => ownedNinjas.filter((n) => !activeFormSet.has(n.id)),
    [ownedNinjas, activeFormSet]
  );

  // Global mouse/pointer drag tracking for smooth drag-and-drop from bottom cards to 6 upper slots
  useEffect(() => {
    if (!isDraggingSession) return;

    const handleMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;
      const start = dragStartRef.current;
      const dx = start ? e.clientX - start.x : 0;
      const dy = start ? e.clientY - start.y : 0;
      const dist = Math.hypot(dx, dy);
      const isNowActive = current.active || dist > 6;

      if (isNowActive) {
        suppressClickRef.current = true;
      }

      const nextDrag: DragState = { ...current, x: e.clientX, y: e.clientY, active: isNowActive };
      dragRef.current = nextDrag;
      setDrag(nextDrag);

      if (isNowActive) {
        const els = document.elementsFromPoint(e.clientX, e.clientY);
        let foundSlot: number | null = null;
        let foundRemove = false;
        for (const el of els) {
          const slotAttr = el.getAttribute('data-formation-slot');
          if (slotAttr !== null) {
            const parsed = Number(slotAttr);
            if (!Number.isNaN(parsed)) {
              foundSlot = parsed;
              break;
            }
          }
          if (el.getAttribute('data-remove-dropzone') === 'true') {
            foundRemove = true;
          }
        }
        setHoverSlot(foundSlot);
        setHoverRemoveZone(foundSlot === null && current.source === 'slot' && foundRemove);
      }
    };

    const handleUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (current?.active) {
        const els = document.elementsFromPoint(e.clientX, e.clientY);
        let targetSlot: number | null = null;
        let onRemoveZone = false;
        for (const el of els) {
          const slotAttr = el.getAttribute('data-formation-slot');
          if (slotAttr !== null) {
            const parsed = Number(slotAttr);
            if (!Number.isNaN(parsed)) {
              targetSlot = parsed;
              break;
            }
          }
          if (el.getAttribute('data-remove-dropzone') === 'true') {
            onRemoveZone = true;
          }
        }

        if (targetSlot !== null) {
          if (current.source === 'slot' && current.fromSlot !== undefined) {
            if (current.fromSlot !== targetSlot) {
              onAction('swap-formation-slots', { fromSlot: current.fromSlot, toSlot: targetSlot });
            }
          } else {
            onAction('assign-formation-slot', { slotIndex: targetSlot, ninjaId: current.ninjaId });
          }
          setSelectedBottomId(null);
          setSelectedSlotIdx(null);
        } else if (current.source === 'slot' && current.fromSlot !== undefined && onRemoveZone) {
          onAction('remove-formation-slot', { slotIndex: current.fromSlot });
        }
      }

      dragRef.current = null;
      setDrag(null);
      setHoverSlot(null);
      setHoverRemoveZone(false);
      dragStartRef.current = null;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDraggingSession, onAction]);

  const startBottomPointerDrag = (e: React.PointerEvent, ninjaId: string) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    const initial: DragState = {
      source: 'bottom',
      ninjaId,
      x: e.clientX,
      y: e.clientY,
      active: false,
    };
    dragRef.current = initial;
    setDrag(initial);
  };

  const startSlotPointerDrag = (e: React.PointerEvent, slotIdx: number, ninjaId: string) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    const initial: DragState = {
      source: 'slot',
      fromSlot: slotIdx,
      ninjaId,
      x: e.clientX,
      y: e.clientY,
      active: false,
    };
    dragRef.current = initial;
    setDrag(initial);
  };

  const handleSlotClick = (slotIdx: number) => {
    if (suppressClickRef.current) return;
    if (selectedBottomId) {
      onAction('assign-formation-slot', { slotIndex: slotIdx, ninjaId: selectedBottomId });
      setSelectedBottomId(null);
      setSelectedSlotIdx(null);
      return;
    }
    if (selectedSlotIdx !== null) {
      if (selectedSlotIdx !== slotIdx) {
        onAction('swap-formation-slots', { fromSlot: selectedSlotIdx, toSlot: slotIdx });
      }
      setSelectedSlotIdx(null);
      return;
    }
    if (slots[slotIdx]) {
      setSelectedSlotIdx(slotIdx);
    }
  };

  const handleBottomCardClick = (ninjaId: string) => {
    if (suppressClickRef.current) return;
    if (selectedSlotIdx !== null) {
      onAction('assign-formation-slot', { slotIndex: selectedSlotIdx, ninjaId });
      setSelectedSlotIdx(null);
      setSelectedBottomId(null);
      return;
    }
    setSelectedBottomId((prev) => (prev === ninjaId ? null : ninjaId));
  };

  const cycleFilter = () => {
    const order: ('ALL' | NinjaGrade | 'WAR')[] = ['ALL', 'SSS', 'SS', 'S', 'A', 'WAR'];
    const next = order[(order.indexOf(gradeFilter) + 1) % order.length];
    setGradeFilter(next);
    setPage(0);
  };

  const draggedNinja = drag?.active ? state.ninjas.find((n) => n.id === drag.ninjaId) : undefined;

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
      {/* Top Action Strip: Switch 1/3 | Practice | Return */}
      <div className="relative z-10 flex items-end justify-between gap-1.5 px-0.5">
        <button
          type="button"
          onClick={() => {
            setSelectedBottomId(null);
            setSelectedSlotIdx(null);
            setPage(0);
            onAction('set-active-form', { index: (state.activeFormIndex + 1) % 3 });
          }}
          className="h-[30px] px-3 bg-gradient-to-b from-[#3d2b1d] via-[#1c1009] to-[#0f0804] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center gap-2.5 shadow hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[11.5px] font-bold text-[#d8bd84]">Switch</span>
          <span className="font-condensed text-[17px] font-extrabold text-white tabular-nums leading-none">
            {state.activeFormIndex + 1}/3
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowPractice(true)}
          className="shinobi-menu-btn h-[32px] px-6 -mb-[1.5px] rounded-t-[6px] border-b-0 flex items-center justify-center shadow-md"
        >
          <HexButtonWatermark />
          <span className="relative z-10 text-[14px] font-extrabold text-[#fde047] text-stroke-dark tracking-wide">
            Practice
          </span>
        </button>

        <button
          type="button"
          onClick={onBack}
          className="h-[30px] px-5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
        </button>
      </div>

      {/* Main Gold-Trimmed Formation Board */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#1c0c06]/65 border-[1.5px] border-[#d6b168] rounded-[6px] px-2 pt-2 pb-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)]">
        {/* Upper Split: Left 3x2 Card Slots + Right Combat & Comb. Info */}
        <div className="flex items-stretch gap-2 min-h-0 flex-1">
          {/* Left 3x2 Tactical 6-Card Grid */}
          <div className="flex-1 grid grid-cols-3 grid-rows-2 gap-1.5 min-h-0">
            {slots.map((ninjaId, slotIdx) => {
              const ninja = slottedCards[slotIdx];
              const isDropHighlight = hoverSlot === slotIdx;
              const isSlotSelected = selectedSlotIdx === slotIdx;
              const isBeingDragged = drag?.active && drag.source === 'slot' && drag.fromSlot === slotIdx;
              const cardCombat = ninja ? getNinjaDerivedStats(ninja, state).power : 0;

              return (
                <div
                  key={slotIdx}
                  data-formation-slot={slotIdx}
                  onClick={() => handleSlotClick(slotIdx)}
                  onPointerDown={(e) => {
                    if (ninja) startSlotPointerDrag(e, slotIdx, ninja.id);
                  }}
                  title={
                    ninja
                      ? `${ninja.name} (Combat: ${cardCombat.toLocaleString()}) — Trascina per spostare o rimuovere`
                      : `Slot ${slotIdx + 1} vuoto — Trascina una carta qui`
                  }
                  className={`group relative rounded-[4px] overflow-hidden transition-all duration-150 touch-none ${
                    ninja ? 'cursor-grab active:cursor-grabbing bg-[#130905]' : 'cursor-pointer bg-[#120804]/80'
                  } ${
                    ninja
                      ? `border-2 ${getNinjaLevelBorderClass(ninja.level, ninja.evolutionStage ?? 1)} shadow-[0_3px_10px_rgba(0,0,0,0.85)] ${
                          isDropHighlight
                            ? 'ring-2 ring-[#fde047] scale-[1.03] shadow-[0_0_16px_rgba(250,204,21,0.75)]'
                            : isSlotSelected
                              ? 'ring-2 ring-[#f97316]'
                              : ''
                        }`
                      : isDropHighlight
                        ? 'ring-2 ring-[#fde047] border-2 border-[#f97316] scale-[1.03] shadow-[0_0_16px_rgba(250,204,21,0.75)]'
                        : isSlotSelected
                          ? 'ring-2 ring-[#f97316] border-2 border-[#ffedd5]'
                          : 'border-[1.5px] border-dashed border-[#8d6b38] hover:border-[#e5be5c]'
                  } ${isBeingDragged ? 'opacity-35' : 'opacity-100'}`}
                >
                  {ninja ? (
                    <>
                      <NinjaPortraitArt artKey={ninja.artKey} imageUrl={ninja.imageUrl} alt={ninja.name} />
                      {/* Subtle bottom gradient for hover combat readout */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/85 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-0.5">
                        <span className="text-[9.5px] font-extrabold text-[#fde047] tabular-nums text-stroke-dark">
                          {cardCombat.toLocaleString()}
                        </span>
                      </div>

                      {/* Remove button (visible on hover or Change mode) */}
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAction('remove-formation-slot', { slotIndex: slotIdx });
                        }}
                        aria-label={`Rimuovi ${ninja.name} dallo slot ${slotIdx + 1}`}
                        className={`absolute top-0.5 right-0.5 z-20 w-4 h-4 rounded-full bg-black/80 border border-amber-300/80 text-white flex items-center justify-center hover:bg-red-700 transition-opacity ${
                          changeMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>

                      {/* Inner golden/white frame edge like reference screenshot */}
                      {!ninja.imageUrl && (
                        <div className="pointer-events-none absolute inset-0 border border-[#f5d068]/55 rounded-[2px]" />
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center px-1">
                      <span className="text-[16px] font-extrabold text-[#d6b168]/70 leading-none">+</span>
                      <span className="text-[9.5px] font-bold text-[#d6b168]/75 mt-1">
                        {selectedBottomId ? 'Tap Here' : `Slot ${slotIdx + 1}`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Sidebar: Combat (Exact Sum of 6 Slots) & Comb. Bonds */}
          <div className="w-[114px] shrink-0 flex flex-col gap-1.5">
            {/* Combat Header + Exact Sum Value */}
            <div className="bg-[#120804]/90 border border-[#6e5229] rounded-[3px] overflow-hidden">
              <div className="bg-gradient-to-b from-[#2f1d10] to-[#1a0f08] px-1.5 py-0.5 border-b border-[#6e5229]">
                <span className="text-[11.5px] font-bold text-[#e6c88a]">Combat</span>
              </div>
              <div className="px-1.5 py-1.5 text-center">
                <div className="font-condensed text-[21px] font-extrabold text-white tabular-nums tracking-tight leading-none text-stroke-dark">
                  {combatPower}
                </div>
                <div className="text-[9.5px] font-bold text-amber-200/75 mt-1 tabular-nums">
                  {occupiedCount}/6 Cards
                </div>
              </div>
            </div>

            {/* Comb. Header + Active Bonds */}
            <div className="flex-1 min-h-0 bg-[#120804]/90 border border-[#6e5229] rounded-[3px] flex flex-col overflow-hidden">
              <div className="bg-gradient-to-b from-[#2f1d10] to-[#1a0f08] px-1.5 py-0.5 border-b border-[#6e5229]">
                <span className="text-[11.5px] font-bold text-[#e6c88a]">Comb.</span>
              </div>
              <div className="flex-1 p-1.5 space-y-1.5 overflow-y-auto shinobi-scroll">
                {activeCombos.length > 0 ? (
                  activeCombos.map((c) => (
                    <div key={c.key} className="leading-tight">
                      <div className="text-[10.5px] font-extrabold text-white text-stroke-dark break-words">
                        {c.label}
                      </div>
                      <div className="text-[9px] font-bold text-[#fde047]">{c.bonusLabel}</div>
                    </div>
                  ))
                ) : (
                  <div className="text-[10px] font-semibold text-amber-200/60 leading-snug">
                    Trascina carte affini per attivare i Comb.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Middle Two Metallic Silver Buttons: Deploy Reinforcements & Change */}
        <div className="grid grid-cols-2 gap-3 pt-2 px-2">
          <button
            type="button"
            onClick={() => setShowReinforcements(true)}
            className="shinobi-menu-btn h-[36px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <HexButtonWatermark />
            <span className="relative z-10 text-[11.5px] font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
              Deploy Reinforcements
            </span>
          </button>

          <button
            type="button"
            onClick={() => setChangeMode((m) => !m)}
            className={`shinobi-menu-btn h-[36px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300 ${
              changeMode ? 'ring-2 ring-[#fde047]' : ''
            }`}
          >
            <HexButtonWatermark />
            <span className="relative z-10 text-[13px] font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
              {changeMode ? 'Done Editing' : 'Change'}
            </span>
          </button>
        </div>

        {/* Quick helper strip shown in Change mode or when a card is clicked */}
        {(changeMode || selectedBottomId || selectedSlotIdx !== null) && (
          <div className="mt-1.5 px-2 py-1 bg-[#120804]/95 border border-[#b8924d] rounded flex items-center justify-between gap-2 text-[10.5px]">
            <span className="text-amber-100 font-semibold truncate">
              {selectedBottomId
                ? 'Clicca uno dei 6 slot sopra per inserire la carta selezionata'
                : selectedSlotIdx !== null
                  ? `Slot ${selectedSlotIdx + 1} selezionato: clicca un altro slot o una carta sotto`
                  : 'Trascina le carte sotto negli slot o clicca × per rimuovere (min. 1)'}
            </span>
            {changeMode && (
              <button
                type="button"
                onClick={() => onAction('auto-formation-best')}
                className="gold-action-btn px-2 py-0.5 rounded text-[10px] font-extrabold whitespace-nowrap shrink-0"
              >
                Auto Best 6
              </button>
            )}
          </div>
        )}
      </div>

      {/* Lower Horizontal Scroll Selector Bar (Also acts as Drag-out Remove Zone) */}
      <div
        data-remove-dropzone="true"
        className={`relative z-10 mt-1 flex items-center transition-all rounded ${
          hoverRemoveZone ? 'ring-2 ring-red-400 brightness-110' : ''
        }`}
      >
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

          {/* 4 Draggable Ninja Cards */}
          <div className="flex-1 grid grid-cols-4 gap-1.5 items-center">
            {pageNinjas.map((n) => {
              const isSelected = selectedBottomId === n.id;
              const isInWar = activeFormSet.has(n.id);
              const isDuplicateInTeam = !isInWar && activeCardIdentityKeys.has(getCardIdentityKey(n));
              const levelBorder = getNinjaLevelBorderClass(n.level, n.evolutionStage ?? 1);

              return (
                <button
                  key={n.id}
                  type="button"
                  onPointerDown={(e) => startBottomPointerDrag(e, n.id)}
                  onClick={() => handleBottomCardClick(n.id)}
                  title={
                    isDuplicateInTeam
                      ? `${n.name} già presente nella squadra (non puoi schierare doppioni)`
                      : `Trascina ${n.name} negli slot sopra`
                  }
                  className={`relative h-[62px] rounded-[4px] border-2 ${levelBorder} overflow-visible bg-[#140a06] cursor-grab active:cursor-grabbing touch-none transition-transform duration-150 hover:brightness-110 ${
                    isSelected ? 'ring-2 ring-[#ffedd5] shadow-[0_0_12px_rgba(251,146,60,0.85)] -translate-y-0.5' : ''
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

                    {isDuplicateInTeam && (
                      <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded bg-black/80 border border-amber-400/50 text-[8px] font-extrabold text-amber-200 leading-none">
                        In Team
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

        {hoverRemoveZone && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-red-950/65 rounded border border-red-400">
            <span className="text-xs font-extrabold text-white text-stroke-dark">
              {occupiedCount <= 1
                ? 'Minimo 1 carta obbligatoria nella formazione!'
                : 'Rilascia qui per rimuovere dalla formazione'}
            </span>
          </div>
        )}
      </div>

      {/* Inline Search Input */}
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
            placeholder="Search ninja name..."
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

      {/* Floating Card Ghost Following Mouse During Drag */}
      {drag?.active && draggedNinja && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 scale-105 drop-shadow-[0_14px_24px_rgba(0,0,0,0.95)]"
          style={{ left: drag.x, top: drag.y }}
        >
          <OrnateNinjaCard ninja={draggedNinja} size="small" />
        </div>
      )}

      {/* Reinforcements Modal */}
      {showReinforcements && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[360px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                Deploy Reinforcements ({reserveNinjas.length} Reserve)
              </h2>
              <button
                type="button"
                onClick={() => setShowReinforcements(false)}
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 max-h-[55vh] overflow-y-auto shinobi-scroll text-xs">
              {reserveNinjas.length === 0 ? (
                <p className="text-amber-200/80 text-center py-4">Tutte le carte possedute sono già schierate!</p>
              ) : (
                reserveNinjas.map((n) => {
                  const nPower = getNinjaDerivedStats(n, state).power;
                  const firstEmptyIdx = slots.indexOf('');
                  const targetIdx = firstEmptyIdx !== -1 ? firstEmptyIdx : 5;
                  const isDuplicateInTeam = activeCardIdentityKeys.has(getCardIdentityKey(n));
                  const targetCard = slots[targetIdx]
                    ? state.ninjas.find((c) => c.id === slots[targetIdx])
                    : undefined;
                  const replacingSameCard =
                    targetCard !== undefined && getCardIdentityKey(targetCard) === getCardIdentityKey(n);
                  const blocked = isDuplicateInTeam && !replacingSameCard;
                  return (
                    <div
                      key={n.id}
                      className="bg-[#120905] border border-[#5e4423] rounded p-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <OrnateNinjaCard ninja={n} size="thumb" />
                        <div className="min-w-0">
                          <div className="font-extrabold text-white truncate">{n.name}</div>
                          <div className="text-[10.5px] text-amber-200/80 tabular-nums">
                            Lv.{n.level} · Combat: {nPower.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={blocked}
                        onClick={() => {
                          onAction('assign-formation-slot', { slotIndex: targetIdx, ninjaId: n.id });
                          setShowReinforcements(false);
                        }}
                        className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        {blocked ? 'Già in Team' : firstEmptyIdx !== -1 ? `Slot ${firstEmptyIdx + 1}` : 'Swap #6'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Practice Spar Modal */}
      {showPractice && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">Practice Spar Result</h2>
              <button
                type="button"
                onClick={() => setShowPractice(false)}
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2.5 text-xs">
              <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1">
                <div className="flex justify-between font-bold">
                  <span className="text-amber-200">Your Squad ({occupiedCount}/6):</span>
                  <span className="text-[#fde047] tabular-nums">{combatPower.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span className="text-amber-200">Sparring Puppet Squad:</span>
                  <span className="text-red-300 tabular-nums">2,500</span>
                </div>
                <div className="pt-1 border-t border-amber-500/20 text-center font-extrabold text-sm">
                  {combatPower >= 2500 ? (
                    <span className="text-emerald-400">Victory! Form {state.activeFormIndex + 1} dominates the spar.</span>
                  ) : (
                    <span className="text-amber-300">Defeat — Add stronger cards or upgrade your squad!</span>
                  )}
                </div>
              </div>
              <div className="space-y-1 max-h-[160px] overflow-y-auto shinobi-scroll">
                {slottedCards.map((n, idx) =>
                  n ? (
                    <div key={n.id} className="flex justify-between text-[11px] bg-[#140a06] px-2 py-1 rounded">
                      <span className="text-white font-bold">
                        #{idx + 1} {n.shortName ?? n.name}
                      </span>
                      <span className="text-[#fde047] font-extrabold tabular-nums">
                        {getNinjaDerivedStats(n, state).power.toLocaleString()}
                      </span>
                    </div>
                  ) : null
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowPractice(false)}
                className="w-full gold-action-btn rounded py-2 font-extrabold"
              >
                Close Practice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   7. TRAIN SCREEN (Select Ninja List -> Evolution Detail View)
   ========================================================= */
export const TrainScreen: React.FC<SquadScreenProps> = ({
  state,
  onBack,
  onAction,
}) => {
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'ALL' | 'AVAILABLE' | 'UNAVAILABLE'>('ALL');
  const [page, setPage] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const evaluations = useMemo(
    () => TRAIN_EVOLUTIONS.map((recipe) => evaluateTrainRecipe(state, recipe)),
    [state]
  );

  const filteredEvaluations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluations.filter((ev) => {
      const displayName = (ev.sourceNinja?.shortName ?? ev.sourceNinja?.name ?? ev.recipe.evolvedShortName).toLowerCase();
      if (q && !displayName.includes(q) && !ev.recipe.evolvedName.toLowerCase().includes(q)) {
        return false;
      }
      if (availabilityFilter === 'AVAILABLE' && !ev.available) return false;
      if (availabilityFilter === 'UNAVAILABLE' && ev.available) return false;
      return true;
    });
  }, [evaluations, searchQuery, availabilityFilter]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredEvaluations.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filteredEvaluations.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const activeEval = selectedRecipeId
    ? evaluations.find((e) => e.recipe.id === selectedRecipeId) ?? null
    : null;

  const cycleFilter = () => {
    const order: ('ALL' | 'AVAILABLE' | 'UNAVAILABLE')[] = ['ALL', 'AVAILABLE', 'UNAVAILABLE'];
    setAvailabilityFilter(order[(order.indexOf(availabilityFilter) + 1) % order.length]);
    setPage(0);
  };

  /* ---------------------------------------------------------
     SCREEN 2: TRAIN DETAIL VIEW (Screenshot 2)
     Left: New Evolved Form | Right: Current Card | Below: 6 Material Slots + Train
     --------------------------------------------------------- */
  if (activeEval) {
    const { recipe, sourceNinja, alreadyEvolved, hasRequiredLevel, materialStatuses, available } = activeEval;
    const baseTpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === recipe.sourceTemplateId);
    const currentLv = sourceNinja?.level ?? 0;
    const currentName = sourceNinja
      ? sourceNinja.shortName ?? sourceNinja.name
      : recipe.sourcePreviewName ?? baseTpl?.shortName ?? baseTpl?.name ?? recipe.evolvedShortName;
    const currentImageUrl =
      sourceNinja?.imageUrl ??
      recipe.sourcePreviewImageUrl ??
      baseTpl?.imageUrl ??
      '/assets/aistudio/image_3b3e75b9.png';
    const currentArtKey = sourceNinja?.artKey ?? baseTpl?.artKey ?? 'naruto-genin';
    const currentEmblem = sourceNinja?.emblem ?? baseTpl?.emblem ?? 'shuriken';

    const totalSlots = 6;

    return (
      <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
        {/* Top Tab Header: Train + Help? | Return */}
        <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
          <div className="flex items-end gap-2">
            <div
              className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
              style={{ clipPath: 'polygon(0 0, 86% 0, 100% 100%, 0 100%)' }}
            >
              <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
                Train
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowHelp((h) => !h)}
              className="pb-1 text-[13px] font-extrabold text-[#fde047] text-stroke-dark hover:brightness-115 active:scale-95 transition-all"
            >
              Help?
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowHelp(false);
              setSelectedRecipeId(null);
            }}
            className="h-[28px] px-5 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>

        {/* Main Wooden Dojo Evolution Panel */}
        <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#1c0c06]/82 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2.5 pt-2.5 pb-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.7),0_4px_14px_rgba(0,0,0,0.75)]">
          {/* Help Banner */}
          {showHelp && (
            <div className="mb-1.5 px-2.5 py-1.5 rounded bg-[#140a05]/95 border border-[#f5d068]/75 text-[11px] font-bold text-amber-100 leading-snug">
              Per sbloccare {recipe.evolvedShortName}, la carta deve aver raggiunto il{' '}
              <span className="text-[#fde047] font-extrabold">Lv.{recipe.requiredLevel}</span> e devi avere
              nell&apos;inventario i materiali richiesti{' '}
              <span className="text-red-300 font-extrabold">
                (non vengono mai usate carte con lucchetto o inserite in una Formation)
              </span>
              . Sblocca il livello massimo{' '}
              <span className="text-[#22ff22] font-extrabold">{recipe.evolvedMaxLevel}</span> e la nuova skill{' '}
              <span className="text-[#22ff22] font-extrabold">{recipe.newSkillName}</span>.
            </div>
          )}

          {/* Inner Framed Dojo Chamber with Side-by-Side Cards */}
          <div className="relative flex-1 min-h-0 flex flex-col justify-between border border-[#7c5c2e] bg-gradient-to-b from-[#3d1f0e]/75 via-[#251107]/85 to-[#160904]/90 rounded-[4px] p-2 shadow-inner overflow-y-auto shinobi-scroll">
            {/* Two Cards Row: LEFT = Target Evolved Form | RIGHT = Current Card */}
            <div className="grid grid-cols-2 gap-2.5 items-start">
              {/* LEFT: Card that will be obtained (Evolved Form) */}
              <div className="flex flex-col items-center">
                <div className="mb-1 px-2 py-0.5 rounded bg-[#3b0764]/90 border border-[#c084fc] text-[9.5px] font-extrabold text-[#f3e8ff] tracking-wide uppercase">
                  Nuova Forma
                </div>
                <div className="p-1.5 rounded-[5px] border-2 border-[#e5be5c] bg-gradient-to-b from-[#4e3418] to-[#1a0f06] shadow-[0_6px_14px_rgba(0,0,0,0.85)]">
                  <div
                    className={`relative w-[124px] h-[168px] rounded-[3px] border-2 ${getNinjaStageBorderClass(
                      recipe.targetStage ?? 2
                    )} bg-[#120905] overflow-hidden`}
                  >
                    <img
                      src={recipe.evolvedImageUrl}
                      alt={recipe.evolvedName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1 right-1 pointer-events-none">
                      <EmblemBadge type={currentEmblem} size="sm" />
                    </div>
                  </div>
                </div>

                {/* Evolved Card Metadata Bars */}
                <div className="w-full mt-1.5 space-y-1 tabular-nums">
                  <div className="bg-[#3d291a]/90 border border-[#8c6434] rounded-[3px] px-2 py-0.5 text-[11.5px] font-extrabold text-[#22ff22] text-stroke-dark truncate">
                    name : {recipe.evolvedShortName}
                  </div>
                  <div className="bg-[#3d291a]/90 border border-[#8c6434] rounded-[3px] px-2 py-0.5 text-[12px] font-extrabold text-white text-stroke-dark">
                    Level :{' '}
                    <span className="text-[#22ff22]">
                      {Math.max(recipe.requiredLevel, currentLv)}/{recipe.evolvedMaxLevel}
                    </span>
                  </div>
                  <div className="bg-[#3d291a]/90 border border-[#8c6434] rounded-[3px] px-2 py-1 leading-tight text-stroke-dark">
                    <div className="text-[9.5px] font-extrabold text-amber-200 uppercase tracking-wide">
                      Nuova Skill
                    </div>
                    <div className="text-[11.5px] font-extrabold text-[#22ff22] truncate">
                      {recipe.newSkillName}
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Current Card */}
              <div className="flex flex-col items-center">
                <div className="mb-1 px-2 py-0.5 rounded bg-[#14532d]/90 border border-[#4ade80] text-[9.5px] font-extrabold text-[#dcfce7] tracking-wide uppercase">
                  Carta Attuale
                </div>
                <div className="p-1.5 rounded-[5px] border-2 border-[#e5be5c] bg-gradient-to-b from-[#4e3418] to-[#1a0f06] shadow-[0_6px_14px_rgba(0,0,0,0.85)]">
                  <div
                    className={`relative w-[124px] h-[168px] rounded-[3px] border-2 ${getNinjaLevelBorderClass(
                      currentLv,
                      sourceNinja?.evolutionStage ?? recipe.sourceStage ?? 1
                    )} bg-[#120905] overflow-hidden`}
                  >
                    <NinjaPortraitArt
                      artKey={currentArtKey}
                      imageUrl={currentImageUrl}
                      alt={currentName}
                    />
                    <div className="absolute bottom-1 right-1 pointer-events-none">
                      <EmblemBadge type={currentEmblem} size="sm" />
                    </div>
                  </div>
                </div>

                {/* Current Card Metadata Bars */}
                <div className="w-full mt-1.5 space-y-1 tabular-nums">
                  <div className="bg-[#3d291a]/90 border border-[#8c6434] rounded-[3px] px-2 py-0.5 text-[11.5px] font-extrabold text-[#22ff22] text-stroke-dark truncate">
                    name : {currentName}
                  </div>
                  <div className="bg-[#3d291a]/90 border border-[#8c6434] rounded-[3px] px-2 py-0.5 text-[12px] font-extrabold text-white text-stroke-dark">
                    Level :{' '}
                    <span className="text-[#22ff22]">{currentLv}/</span>
                    <span className={hasRequiredLevel ? 'text-[#22ff22]' : 'text-[#ff3b30]'}>
                      {alreadyEvolved ? recipe.evolvedMaxLevel : recipe.baseMaxLevel}
                    </span>
                  </div>
                  <div className="bg-[#3d291a]/90 border border-[#8c6434] rounded-[3px] px-2 py-1 leading-tight text-stroke-dark">
                    <div className="text-[9.5px] font-extrabold text-amber-200 uppercase tracking-wide">
                      Skill Attuale
                    </div>
                    <div className="text-[11.5px] font-extrabold text-[#22ff22] truncate">
                      {alreadyEvolved ? recipe.newSkillName : recipe.currentSkillName}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {recipe.newSkillName === 'Cursed Sand' && (
              <div className="mt-1.5 px-2.5 py-1.5 rounded-[4px] border border-[#8c6434] bg-[#2a1509]/92 text-[10px] font-bold text-amber-100 leading-snug">
                <span className="font-extrabold text-[#fde047]">Cursed Sand (Lv.1): </span>
                {CURSED_SAND_UNIQUE.description}
              </div>
            )}
            {recipe.newSkillName === 'Great Cursed Sand' && (
              <div className="mt-1.5 px-2.5 py-1.5 rounded-[4px] border border-[#8c6434] bg-[#2a1509]/92 text-[10px] font-bold text-amber-100 leading-snug">
                <span className="font-extrabold text-[#fde047]">Great Cursed Sand (Lv.1): </span>
                {GREAT_CURSED_SAND_UNIQUE.description}
              </div>
            )}

            {/* Materials Requirement Strip (6 Squares just like Screenshot 2) */}
            <div className="mt-2 pt-2 border-t border-[#7c5c2e]/70">
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: totalSlots }).map((_, idx) => {
                  const mat = materialStatuses[idx];
                  if (!mat) {
                    return (
                      <div
                        key={`empty-${idx}`}
                        className="aspect-square rounded-[4px] border border-[#5e4423] bg-[#2a2522]/85 shadow-inner"
                      />
                    );
                  }
                  const ok = mat.satisfied;
                  const isItemMat = mat.requirement.kind === 'item';
                  return (
                    <div key={mat.requirement.id} className="flex flex-col items-center">
                      <div
                        title={
                          isItemMat
                            ? `${mat.requirement.label} (oggetto Progression)`
                            : `${mat.requirement.label} (no lucchetto, no Formation)`
                        }
                        className={`relative w-full aspect-square rounded-[4px] border-2 overflow-hidden bg-[#140a06] shadow ${
                          ok ? 'border-[#22c55e]' : 'border-[#7f1d1d] opacity-75'
                        }`}
                      >
                        {isItemMat ? (
                          mat.requirement.iconType === 'sand' ? (
                            <SandIcon className="w-full h-full" />
                          ) : mat.requirement.iconType === 'shukaku-essence' ? (
                            <ShukakuEssenceIcon className="w-full h-full" />
                          ) : mat.requirement.iconType === 'seal-of-orochimaru' ? (
                            <SealOfOrochimaruIcon className="w-full h-full" />
                          ) : (
                            <img
                              src={mat.requirement.imageUrl}
                              alt={mat.requirement.label}
                              className="w-full h-full object-cover"
                            />
                          )
                        ) : (
                          <NinjaPortraitArt
                            artKey={mat.requirement.artKey!}
                            imageUrl={mat.requirement.imageUrl ?? ''}
                            alt={mat.requirement.label}
                          />
                        )}
                        {!ok && <div className="absolute inset-0 bg-black/45" />}
                      </div>
                      <span
                        className={`mt-0.5 text-[10.5px] font-extrabold leading-none text-stroke-dark tabular-nums whitespace-nowrap ${
                          ok ? 'text-[#22ff22]' : 'text-[#ff3b30]'
                        }`}
                      >
                        {mat.haveCount}/{mat.requirement.count}
                      </span>
                      <span className="text-[8.5px] font-bold text-amber-100/90 leading-tight truncate max-w-full">
                        {mat.requirement.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 text-center text-[10px] font-bold text-amber-200/85 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3 text-amber-300 shrink-0" />
                <span>Le carte con lucchetto o in Formation non vengono mai usate.</span>
              </div>
            </div>
          </div>

          {/* Bottom Centered Metallic Silver Train Button */}
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              disabled={alreadyEvolved}
              onClick={() =>
                onAction('execute-train-evolution', {
                  recipeId: recipe.id,
                  sourceNinjaId: sourceNinja?.id,
                })
              }
              className={`shinobi-menu-btn w-[156px] h-[36px] rounded-[5px] overflow-hidden flex items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-300 ${
                alreadyEvolved
                  ? 'opacity-50 cursor-not-allowed'
                  : available
                    ? 'brightness-105 ring-2 ring-[#22c55e]/80'
                    : 'opacity-80'
              }`}
            >
              <HexButtonWatermark />
              <span className="relative z-10 text-[14px] font-extrabold text-[#16120e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                {alreadyEvolved ? 'Unlocked' : 'Train'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------
     SCREEN 1: SELECT NINJA LIST (Screenshot 1)
     Shows trainable cards with Available (green) / Non Available (red)
     --------------------------------------------------------- */
  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
      {/* Top Folder Tab Header: Select Ninja + Return */}
      <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
        <div
          className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
          style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
            Select Ninja
          </span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="h-[28px] px-5 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
        </button>
      </div>

      {/* Main List Body with Side Page Arrows */}
      <div className="relative flex-1 min-h-0 flex items-center gap-0.5 pt-2">
        <button
          type="button"
          onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
          disabled={totalPages <= 1}
          aria-label="Previous page"
          className="w-4 h-14 shrink-0 flex items-center justify-center text-[#facc15] disabled:opacity-25 hover:brightness-125 active:scale-90 transition-transform"
        >
          <ChevronLeft className="w-4 h-4 fill-current stroke-[#422006]" />
        </button>

        <div className="flex-1 min-w-0 h-full overflow-y-auto shinobi-scroll flex flex-col gap-2 py-0.5">
          {pageItems.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs font-bold text-amber-200/80 bg-black/40 border border-[#6e4c23] rounded">
              Nessuna carta trovata per il Training.
            </div>
          ) : (
            pageItems.map((ev) => {
              const { recipe, sourceNinja, alreadyEvolved, available } = ev;
              const baseTpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === recipe.sourceTemplateId);
              const displayName = sourceNinja
                ? sourceNinja.shortName ?? sourceNinja.name
                : recipe.sourcePreviewName ?? baseTpl?.shortName ?? baseTpl?.name ?? recipe.evolvedShortName;
              const displayLv = sourceNinja?.level ?? 0;
              const portraitUrl =
                sourceNinja?.imageUrl ??
                recipe.sourcePreviewImageUrl ??
                baseTpl?.imageUrl ??
                '/assets/aistudio/image_3b3e75b9.png';
              const artKey = sourceNinja?.artKey ?? baseTpl?.artKey ?? 'naruto-genin';
              const frameColor = getNinjaLevelBorderClass(
                displayLv,
                sourceNinja?.evolutionStage ?? recipe.sourceStage ?? 1
              );

              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => setSelectedRecipeId(recipe.id)}
                  className="relative w-full text-left rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)] overflow-hidden hover:brightness-105 active:scale-[0.99] transition-all"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                  }}
                >
                  <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2.5 relative">
                    {/* Left Square Card Portrait */}
                    <div
                      className={`relative z-10 w-[52px] h-[52px] shrink-0 rounded-[3px] border-2 ${frameColor} bg-[#140a06] overflow-hidden shadow`}
                    >
                      <NinjaPortraitArt
                        artKey={artKey}
                        imageUrl={portraitUrl}
                        alt={displayName}
                      />
                    </div>

                    {/* Center Name + Level */}
                    <div className="relative z-10 flex-1 min-w-0">
                      <div className="text-[15px] font-extrabold text-white text-stroke-dark truncate leading-tight">
                        {displayName}
                      </div>
                      <div className="mt-0.5 text-[14px] font-extrabold text-white text-stroke-dark leading-none tabular-nums">
                        Lv: {displayLv}
                      </div>
                    </div>

                    {/* Right Status: Available / Non Available / Unlocked */}
                    <div className="relative z-10 shrink-0 text-right">
                      {alreadyEvolved ? (
                        <span className="font-display text-[17px] font-extrabold text-[#fde047] text-stroke-dark tracking-tight">
                          Unlocked
                        </span>
                      ) : available ? (
                        <span className="font-display text-[18px] font-extrabold text-[#22ff22] text-stroke-dark tracking-tight">
                          Available
                        </span>
                      ) : (
                        <span className="font-display text-[16px] font-extrabold text-[#ff3b30] text-stroke-dark tracking-tight">
                          Non Available
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => setPage((p) => (p + 1) % totalPages)}
          disabled={totalPages <= 1}
          aria-label="Next page"
          className="w-4 h-14 shrink-0 flex items-center justify-center text-[#facc15] disabled:opacity-25 hover:brightness-125 active:scale-90 transition-transform"
        >
          <ChevronRight className="w-4 h-4 fill-current stroke-[#422006]" />
        </button>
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
            placeholder="Cerca ninja per Training..."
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

      {/* Bottom Search, Filter, Page & Number Bar (Screenshot 1) */}
      <div className="relative z-10 mt-1.5 flex items-center justify-between gap-2 px-0.5">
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
            className="h-[26px] px-3.5 rounded-[4px] bg-gradient-to-b from-[#b48952] via-[#7c562c] to-[#4a2f14] border border-[#f5d07a] shadow flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-extrabold text-[#fef3c7] text-stroke-sm whitespace-nowrap">
              {availabilityFilter === 'ALL'
                ? 'Filter'
                : availabilityFilter === 'AVAILABLE'
                  ? 'Available'
                  : 'Non Available'}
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
              {filteredEvaluations.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   8. REWARD SCREEN (Daily Sign-in, Milestones, Ramen Feast)
   ========================================================= */
export const RewardScreen: React.FC<SquadScreenProps> = ({ state, onBack, onAction }) => {
  const [tab, setTab] = useState<'all' | 'daily' | 'milestone' | 'feast'>('all');
  const filtered = state.rewards.filter((r) => (tab === 'all' ? true : r.category === tab));
  const claimableCount = state.rewards.filter((r) => !r.claimed && r.requirementMet).length;

  return (
    <SubScreenShell
      title="Shinobi Rewards"
      subtitle={`${claimableCount} Rewards Ready to Claim`}
      onBack={onBack}
      rightMeta={
        claimableCount > 0 ? (
          <button
            type="button"
            onClick={() => onAction('claim-all-rewards')}
            className="gold-action-btn px-2.5 py-1 rounded text-[11px] font-extrabold whitespace-nowrap"
          >
            Claim All ({claimableCount})
          </button>
        ) : null
      }
    >
      {/* Category Tabs */}
      <div className="grid grid-cols-4 gap-1 bg-[#120905] p-1 rounded-md border border-[#6e5229]">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'daily', label: 'Sign-In' },
            { id: 'milestone', label: 'Milestones' },
            { id: 'feast', label: 'Ramen' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-1.5 rounded text-[11px] font-extrabold transition-colors ${
              tab === t.id ? 'bg-[#d99d29] text-[#1e0f04]' : 'text-amber-200/80 hover:text-amber-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Reward Cards */}
      <div className="space-y-2">
        {filtered.map((rew) => (
          <div
            key={rew.id}
            className={`hud-plate rounded-md p-2.5 flex items-center justify-between gap-2 ${
              rew.claimed ? 'opacity-65' : ''
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#fde047] shrink-0" />
                <span className="text-[12.5px] font-extrabold text-white truncate">{rew.title}</span>
              </div>
              <p className="text-[10.5px] text-amber-200/75 mt-0.5">{rew.subtitle}</p>
              <div className="text-[11px] font-bold text-[#fde047] mt-1">{rew.rewardText}</div>
            </div>
            <button
              type="button"
              disabled={rew.claimed || !rew.requirementMet}
              onClick={() => onAction('claim-reward', { rewardId: rew.id })}
              className={`px-3 py-1.5 rounded text-[11.5px] font-extrabold shrink-0 whitespace-nowrap flex items-center gap-1 ${
                rew.claimed ? 'hud-plate text-emerald-300' : 'gold-action-btn'
              }`}
            >
              {rew.claimed ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Claimed
                </>
              ) : (
                'Claim'
              )}
            </button>
          </div>
        ))}
      </div>
    </SubScreenShell>
  );
};

/* =========================================================
   9. CLAN SCREEN (Village Hall, Donate, Tech Buffs, Boss Raid)
   ========================================================= */
export const ClanScreen: React.FC<SquadScreenProps> = ({ state, onBack, onAction }) => {
  const [tab, setTab] = useState<'hall' | 'tech' | 'raid' | 'members'>('hall');
  const clan = state.clan;
  const bossPct = Math.max(0, Math.round((clan.bossHp / clan.bossMaxHp) * 100));

  return (
    <SubScreenShell
      title={`Clan · ${clan.name}`}
      subtitle={`Lv.${clan.level} · Rank #${clan.rank} · Contribution: ${clan.contribution.toLocaleString()}`}
      onBack={onBack}
    >
      {/* Clan Sub-Tabs */}
      <div className="grid grid-cols-4 gap-1 bg-[#120905] p-1 rounded-md border border-[#6e5229]">
        {(
          [
            { id: 'hall', label: 'Shrine' },
            { id: 'tech', label: 'Clan Tech' },
            { id: 'raid', label: 'Fox Raid' },
            { id: 'members', label: 'Members' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-1.5 rounded text-[11px] font-extrabold transition-colors ${
              tab === t.id ? 'bg-[#d99d29] text-[#1e0f04]' : 'text-amber-200/80 hover:text-amber-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'hall' && (
        <div className="space-y-2.5">
          <div className="hud-plate rounded-md p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#fde047]" />
                <div>
                  <h2 className="text-sm font-extrabold text-white">{clan.name}</h2>
                  <p className="text-[11px] text-amber-200/80 tabular-nums">
                    Members {clan.membersCount}/{clan.maxMembers} · Village Rank #{clan.rank}
                  </p>
                </div>
              </div>
              <span className="font-condensed text-lg font-extrabold text-[#fde047]">Lv.{clan.level}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10.5px] text-amber-200/80 tabular-nums">
                <span>Clan EXP</span>
                <span>
                  {clan.clanExp.toLocaleString()} / {clan.clanExpMax.toLocaleString()}
                </span>
              </div>
              <div className="h-2 bg-[#140a06] rounded overflow-hidden border border-[#5e4423]">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-yellow-300"
                  style={{ width: `${Math.min(100, (clan.clanExp / clan.clanExpMax) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="hud-plate rounded-md p-3 space-y-2">
            <h3 className="text-xs font-extrabold text-[#f7cf6a]">Clan Shrine Offering</h3>
            <p className="text-[11px] text-amber-100/80">
              Donate to earn Clan Contribution for upgrading passive Clan Tech skills that buff all ninjas.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={state.silver < 30000}
                onClick={() => onAction('clan-donate', { currency: 'silver' })}
                className="gold-action-btn rounded py-2 px-2 flex flex-col items-center leading-tight"
              >
                <span className="text-xs font-extrabold">Silver Tribute</span>
                <span className="text-[10px] font-bold opacity-85">30K Silver → +350 Contrib</span>
              </button>
              <button
                type="button"
                disabled={state.gold < 20}
                onClick={() => onAction('clan-donate', { currency: 'gold' })}
                className="crimson-action-btn rounded py-2 px-2 flex flex-col items-center leading-tight"
              >
                <span className="text-xs font-extrabold">Gold Tribute</span>
                <span className="text-[10px] font-bold opacity-90">20 Gold → +850 Contrib</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'tech' && (
        <div className="space-y-2">
          {clan.techs.map((tech) => (
            <div key={tech.id} className="hud-plate rounded-md p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {tech.id === 'tech-atk' ? (
                    <Swords className="w-4 h-4 text-red-400 shrink-0" />
                  ) : tech.id === 'tech-def' ? (
                    <Shield className="w-4 h-4 text-sky-400 shrink-0" />
                  ) : (
                    <Flame className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span className="text-[12.5px] font-extrabold text-white truncate">{tech.name}</span>
                </div>
                <div className="text-[11px] text-amber-200/85 tabular-nums mt-0.5">
                  Lv.{tech.level}/{tech.maxLevel} · {tech.statLabel} +{(tech.level * tech.bonusPerLevelPct).toFixed(1)}%
                </div>
              </div>
              <button
                type="button"
                disabled={clan.contribution < tech.costContribution || tech.level >= tech.maxLevel}
                onClick={() => onAction('upgrade-clan-tech', { techId: tech.id })}
                className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 tabular-nums"
              >
                Upgrade · {tech.costContribution}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'raid' && (
        <div className="hud-plate rounded-md p-3 space-y-3 text-center">
          <div className="flex justify-center">
            <BeastArt artKey="kurama" className="w-24 h-24 rounded-lg border-2 border-amber-400 shadow-lg" />
          </div>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#fde047]">
              Demon Fox Clan Raid Boss
            </h2>
            <p className="text-[11px] text-amber-200/80 tabular-nums">
              Boss HP: {clan.bossHp.toLocaleString()} / {clan.bossMaxHp.toLocaleString()} ({bossPct}%)
            </p>
          </div>
          <div className="h-3 bg-[#140a06] rounded overflow-hidden border border-red-500/60">
            <div
              className="h-full bg-gradient-to-r from-red-700 via-orange-500 to-amber-400 transition-all duration-300"
              style={{ width: `${bossPct}%` }}
            />
          </div>
          <div className="text-[11px] text-amber-100/85 tabular-nums">
            Daily Raid Attempts Remaining: <strong>{clan.bossAttemptsLeft}/3</strong>
          </div>
          <button
            type="button"
            disabled={clan.bossAttemptsLeft <= 0 || clan.bossHp <= 0}
            onClick={() => onAction('raid-clan-boss')}
            className="w-full crimson-action-btn rounded-md py-2.5 text-sm font-extrabold"
          >
            {clan.bossHp <= 0 ? 'Boss Defeated Today!' : 'Attack Demon Fox (+45K Silver · +250 Contrib)'}
          </button>
        </div>
      )}

      {tab === 'members' && (
        <div className="space-y-1.5">
          {clan.roster.map((m, idx) => (
            <div key={m.name} className="hud-plate rounded-md px-3 py-2 flex items-center justify-between text-xs">
              <div>
                <div className="font-extrabold text-white">
                  #{idx + 1} {m.name}
                </div>
                <div className="text-[10.5px] text-amber-200/75">
                  {m.role} · Lv.{m.level}
                </div>
              </div>
              <div className="font-condensed text-[15px] font-extrabold text-[#fde047] tabular-nums">
                {m.combat}
              </div>
            </div>
          ))}
        </div>
      )}
    </SubScreenShell>
  );
};

/* =========================================================
   10. SUMMON BEAST SCREEN (Kuchiyose — Deploy, Feed, Unlock)
   ========================================================= */
export const SummonBeastScreen: React.FC<SquadScreenProps> = ({ state, onBack, onAction }) => {
  const [selectedBeastId, setSelectedBeastId] = useState(state.activeBeastId);
  const selected = state.beasts.find((b) => b.id === selectedBeastId) ?? state.beasts[0];
  const isDeployed = state.activeBeastId === selected.id;
  const effectivePower = Math.round(
    selected.powerBonus * (1 + (selected.level - 1) * 0.14) * (1 + (selected.stars - 1) * 0.25)
  );

  return (
    <SubScreenShell
      title="Summon Beast"
      subtitle={`Summon Food: ${state.inventory.summonFood} · Active Beast boosts Squad Combat`}
      onBack={onBack}
    >
      {/* Featured Beast Sanctuary */}
      <div className="hud-plate rounded-md p-3 space-y-2.5">
        <div className="flex items-start gap-3">
          <BeastArt
            artKey={selected.artKey}
            className="w-24 h-24 rounded-md border-2 border-[#f2ca6b] shrink-0 shadow-lg"
          />
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1">
              <h2 className="text-sm font-extrabold text-white truncate">{selected.name}</h2>
              {isDeployed && (
                <span className="text-[10.5px] font-extrabold text-emerald-300 shrink-0">Deployed</span>
              )}
            </div>
            <p className="text-[11px] text-amber-200/80">{selected.title}</p>
            <div className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < selected.stars ? 'fill-amber-400' : 'text-amber-900/60'}`}
                />
              ))}
              <span className="ml-1 text-[11px] font-bold text-amber-200 tabular-nums">Lv.{selected.level}</span>
            </div>
            <div className="text-[11.5px] font-bold text-[#fde047] tabular-nums">
              Squad Bonus: +{effectivePower.toLocaleString()} Power
            </div>
          </div>
        </div>

        <div className="bg-[#120905]/85 border border-[#594020] rounded p-2">
          <div className="text-[11.5px] font-extrabold text-orange-300">Kuchiyose Skill · {selected.skillName}</div>
          <p className="text-[11px] text-amber-100/80 leading-snug mt-0.5">{selected.skillDesc}</p>
        </div>

        {selected.unlocked ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={state.silver < selected.feedCost || state.inventory.summonFood < 2}
              onClick={() => onAction('feed-beast', { beastId: selected.id })}
              className="gold-action-btn rounded py-2 text-xs font-extrabold tabular-nums"
            >
              Feed (+1 Lv · {formatSilver(selected.feedCost)})
            </button>
            <button
              type="button"
              disabled={isDeployed}
              onClick={() => onAction('deploy-beast', { beastId: selected.id })}
              className="crimson-action-btn rounded py-2 text-xs font-extrabold disabled:opacity-55"
            >
              {isDeployed ? 'Active in Battle' : 'Deploy to Squad'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={state.gold < 60}
            onClick={() => onAction('unlock-beast', { beastId: selected.id })}
            className="w-full crimson-action-btn rounded py-2 text-xs font-extrabold"
          >
            Sign Blood Contract (60 Gold)
          </button>
        )}
      </div>

      {/* All Contract Beasts List */}
      <div className="space-y-1.5">
        <h3 className="text-[11.5px] font-bold text-amber-200/85">Contract Beasts</h3>
        <div className="grid grid-cols-1 gap-1.5">
          {state.beasts.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBeastId(b.id)}
              className={`p-2 rounded-md border flex items-center gap-2.5 text-left transition-all ${
                b.id === selected.id
                  ? 'bg-[#361e11] border-[#f2ca6b]'
                  : 'bg-[#160b06]/85 border-[#594020] hover:border-[#9e773e]'
              }`}
            >
              <BeastArt artKey={b.artKey} className="w-12 h-12 rounded border border-amber-500/50 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[12.5px] font-extrabold text-white truncate">{b.name}</span>
                  <span className="text-[10.5px] font-bold text-[#fde047] shrink-0">
                    {state.activeBeastId === b.id ? 'Active' : b.unlocked ? `Lv.${b.level}` : 'Locked'}
                  </span>
                </div>
                <p className="text-[10.5px] text-amber-200/75 truncate">{b.skillName} · {b.title}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </SubScreenShell>
  );
};

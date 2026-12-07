import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, LockOpen, Search, X } from 'lucide-react';
import {
  getFragmentSummonLevel,
  getFragmentSummonStage,
  getFragmentSummonThreshold,
  INITIAL_GAME_STATE,
} from '../../data/initialData';
import { MINE_SHOP_ITEMS } from '../../data/mineData';
import { CHAKRA_STONES } from '../../data/skillsData';
import { EquipmentSlotKey, GameState, GearPiece, Ninja } from '../../types/game';
import {
  formatSilver,
  getEquipmentTriggerLabel,
  getEvolutionStageConfig,
  getGearPieceStatRows,
  getNinjaLevelBorderClass,
  normalizeGearRefineLevel,
} from '../../utils/combatPower';
import { EXP_BOOKS_CATALOG, formatExpNumber } from '../../data/expBooksData';
import { ExpBookIcon } from '../artwork/ExpBookIcons';
import {
  BloodlineStoneIcon,
  ChakraStoneIcon,
  CrimsonCloudWing,
  EquipmentSlotIcon,
  ForgeStoneIcon,
  NinjaPortraitArt,
  OreIcon,
  SandIcon,
  SealOfOrochimaruIcon,
  ShukakuEssenceIcon,
  SilverCoinIcon,
} from '../artwork/GameArt';

type PackageCategory = 'Ninja' | 'Equip' | 'Fragment' | 'Progression' | 'Experience';
const PACKAGE_CATEGORIES: PackageCategory[] = [
  'Ninja',
  'Equip',
  'Fragment',
  'Progression',
  'Experience',
];
const ITEMS_PER_PAGE = 4;

interface PackageScreenProps {
  state: GameState;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

export function getNinjaSellValue(ninja: Ninja): number {
  const gradeBase =
    ninja.grade === 'SSS'
      ? 400000
      : ninja.grade === 'SS'
        ? 120000
        : ninja.grade === 'S'
          ? 21000
          : 12000;
  return gradeBase + ninja.level * 1000;
}

export function getGearSellValue(piece: GearPiece): number {
  const rarityBase =
    piece.rarity === 'Legend'
      ? 24000
      : piece.rarity === 'Epic'
        ? 14000
        : piece.rarity === 'Rare'
          ? 8000
          : 4000;
  return rarityBase + piece.level * 600;
}

function getNinjaFrameBorder(ninja: Ninja): string {
  return getNinjaLevelBorderClass(ninja.level, ninja.evolutionStage ?? 1);
}

function getGearRarityBorder(piece: Pick<GearPiece, 'rarity' | 'isUniqueEquipment'>): string {
  if (piece.isUniqueEquipment) return 'border-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.55)]';
  if (piece.rarity === 'Legend') return 'border-[#f59e0b]';
  if (piece.rarity === 'Epic') return 'border-[#a855f7]';
  if (piece.rarity === 'Rare') return 'border-[#38bdf8]';
  return 'border-[#57534e]';
}

/* Subtle right-hand Sharingan/Tomoe ring watermark matching Backpack parchment cards */
const CardWatermarkRing: React.FC = () => (
  <svg
    viewBox="0 0 80 80"
    className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 w-[66px] h-[66px] opacity-[0.14]"
    aria-hidden="true"
  >
    <circle cx="40" cy="40" r="34" fill="none" stroke="#3d220a" strokeWidth="6" />
    <circle cx="40" cy="40" r="18" fill="none" stroke="#3d220a" strokeWidth="3.5" />
    <circle cx="40" cy="40" r="5.5" fill="#3d220a" />
    <circle cx="40" cy="22" r="4" fill="#3d220a" />
    <circle cx="55.5" cy="49" r="4" fill="#3d220a" />
    <circle cx="24.5" cy="49" r="4" fill="#3d220a" />
  </svg>
);

/* Shattered puzzle-shard glass overlay on Fragment portraits */
const FragmentShardOverlay: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="pointer-events-none absolute inset-0 w-full h-full"
    aria-hidden="true"
  >
    <path d="M0,18 L24,26 L14,44 L0,36 Z" fill="rgba(255,255,255,0.28)" />
    <path d="M36,0 L46,24 L64,14 L64,0 Z" fill="rgba(255,255,255,0.22)" />
    <path d="M24,26 L46,24 L38,52 L14,44 Z" fill="rgba(255,255,255,0.12)" />
    <path d="M46,24 L64,34 L64,54 L38,52 Z" fill="rgba(255,255,255,0.26)" />
    <g stroke="rgba(255,255,255,0.68)" strokeWidth="1.2" fill="none">
      <line x1="0" y1="18" x2="64" y2="34" />
      <line x1="36" y1="0" x2="14" y2="64" />
      <line x1="24" y1="26" x2="46" y2="24" />
      <line x1="38" y1="52" x2="64" y2="54" />
    </g>
  </svg>
);

interface EquipEntry {
  owner: Ninja | null;
  piece: GearPiece;
  sellValue: number;
}

export const PackageScreen: React.FC<PackageScreenProps> = ({ state, onAction }) => {
  const [catIndex, setCatIndex] = useState<number>(0); // 0: Ninja, 1: Equip, 2: Fragment
  const [page, setPage] = useState<number>(1);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const listRef = useRef<HTMLDivElement | null>(null);

  const activeCategory = PACKAGE_CATEGORIES[catIndex];

  const switchCategory = (nextIdx: number) => {
    const wrapped = (nextIdx + PACKAGE_CATEGORIES.length) % PACKAGE_CATEGORIES.length;
    setCatIndex(wrapped);
    setPage(1);
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  };

  const deployedIds = useMemo(() => {
    const set = new Set<string>();
    state.formations.forEach((f) => f.forEach((id) => id && set.add(id)));
    return set;
  }, [state.formations]);

  const activeFormOrder = useMemo(() => {
    const map = new Map<string, number>();
    const active = state.formations[state.activeFormIndex] ?? [];
    active.forEach((id, idx) => {
      if (id && !map.has(id)) map.set(id, idx);
    });
    return map;
  }, [state.formations, state.activeFormIndex]);

  const query = searchQuery.trim().toLowerCase();

  // 1. Ninja entries (all owned ninjas, active formation squad first so current team is immediately visible)
  const ninjaItems = useMemo(() => {
    const ownedList = state.ninjas.filter((n) => n.owned);
    const sorted = [...ownedList].sort((a, b) => {
      const aActive = activeFormOrder.get(a.id);
      const bActive = activeFormOrder.get(b.id);
      if (aActive !== undefined && bActive !== undefined) return aActive - bActive;
      if (aActive !== undefined) return -1;
      if (bActive !== undefined) return 1;
      const aDep = deployedIds.has(a.id) ? 1 : 0;
      const bDep = deployedIds.has(b.id) ? 1 : 0;
      return bDep - aDep;
    });
    if (!query) return sorted;
    return sorted.filter((n) =>
      (n.shortName ?? n.name).toLowerCase().includes(query) || n.name.toLowerCase().includes(query)
    );
  }, [state.ninjas, activeFormOrder, deployedIds, query]);

  // 2. Equip entries (shared equipment inventory — each item can only be equipped by one ninja at a time)
  const equipItems = useMemo<EquipEntry[]>(() => {
    const ninjaMap = new Map(state.ninjas.map((n) => [n.id, n]));
    const entries: EquipEntry[] = (state.equipment ?? []).map((piece) => ({
      owner: piece.equippedTo ? (ninjaMap.get(piece.equippedTo) ?? null) : null,
      piece,
      sellValue: getGearSellValue(piece),
    }));
    entries.sort((a, b) => {
      const aUnique = a.piece.isUniqueEquipment ? 1 : 0;
      const bUnique = b.piece.isUniqueEquipment ? 1 : 0;
      if (aUnique !== bUnique) return bUnique - aUnique;
      if (a.piece.name === 'Kunai' && b.piece.name !== 'Kunai') return -1;
      if (b.piece.name === 'Kunai' && a.piece.name !== 'Kunai') return 1;
      if (a.piece.name === 'Leaf Headband' && b.piece.name !== 'Leaf Headband') return -1;
      if (b.piece.name === 'Leaf Headband' && a.piece.name !== 'Leaf Headband') return 1;
      const aEq = a.owner ? 1 : 0;
      const bEq = b.owner ? 1 : 0;
      return bEq - aEq;
    });
    if (!query) return entries;
    return entries.filter(
      (e) =>
        e.piece.name.toLowerCase().includes(query) ||
        e.piece.slot.toLowerCase().includes(query) ||
        (e.piece.uniqueOwnerLabel ? e.piece.uniqueOwnerLabel.toLowerCase().includes(query) : false) ||
        (e.piece.specialEffect
          ? e.piece.specialEffect.name.toLowerCase().includes(query) ||
            e.piece.specialEffect.description.toLowerCase().includes(query)
          : false) ||
        (e.owner ? (e.owner.shortName ?? e.owner.name).toLowerCase().includes(query) : false)
    );
  }, [state.equipment, state.ninjas, query]);

  // 3. Fragment entries (core templates only, sorted: craftable/green first, then higher fragment counts)
  const fragmentItems = useMemo(() => {
    const list = state.ninjas
      .filter((n) => !n.templateId)
      .sort((a, b) => {
        const aNeeded = getFragmentSummonThreshold(a.id, a.fragmentsNeeded);
        const bNeeded = getFragmentSummonThreshold(b.id, b.fragmentsNeeded);
        const aReady = a.fragments >= aNeeded ? 1 : 0;
        const bReady = b.fragments >= bNeeded ? 1 : 0;
        if (aReady !== bReady) return bReady - aReady;
        return b.fragments - a.fragments;
      });
    if (!query) return list;
    return list.filter((n) => {
      const baseTpl = INITIAL_GAME_STATE.ninjas.find((t) => t.id === n.id) ?? n;
      const baseName = (baseTpl.shortName ?? baseTpl.name).toLowerCase();
      return (
        baseName.includes(query) ||
        baseTpl.name.toLowerCase().includes(query) ||
        (n.shortName ?? n.name).toLowerCase().includes(query) ||
        n.name.toLowerCase().includes(query)
      );
    });
  }, [state.ninjas, query]);

  // 4. Progression entries (Ores, Forge Stones 1..5, Chakra Stones 1..10, Jutsu Scrolls, Ice Mirror, Single Sharingan, Shukaku Essence, Sand, Seal of Orochimaru)
  const progressionItems = useMemo(() => {
    const items: Array<{
      id: string;
      name: string;
      description: string;
      quantity: number;
      imageUrl?: string;
      iconType?: 'ores' | 'bloodline-stone' | 'shukaku-essence' | 'sand' | 'seal-of-orochimaru';
      stoneTier?: number;
      forgeStoneTier?: number;
      borderColor?: string;
    }> = [
      {
        id: 'bloodline-stone',
        name: 'Bloodline Stone',
        description: 'Roll / Reroll degli slot Bloodline: 1 / 2 / 4 / 8 / 16 / 32 / 64 / 128',
        quantity: state.inventory.bloodlineStones ?? 0,
        iconType: 'bloodline-stone',
        borderColor: '#e11d48',
      },
      {
        id: 'mine-ores',
        name: 'Ores',
        description: 'Valuta Capture PVE Mine · Spendibile nel Mine Shop per Forge Stones',
        quantity: state.ores ?? 0,
        iconType: 'ores',
        borderColor: '#38bdf8',
      },
      ...MINE_SHOP_ITEMS.map((stone) => ({
        id: stone.id,
        name: stone.name,
        description: `Tier ${stone.tier} (${stone.enhanceRangeLabel}) · Acquistabile nel Mine Shop`,
        quantity: state.inventory[stone.id] ?? 0,
        forgeStoneTier: stone.tier,
        borderColor: stone.colors.main,
      })),
      ...CHAKRA_STONES.map((stone) => ({
        id: stone.id,
        name: stone.name,
        description: `Tier ${stone.tier} (${stone.levelRangeLabel}) · Potenziamento Unique Skills`,
        quantity: state.inventory[stone.id] ?? 0,
        stoneTier: stone.tier,
        borderColor: stone.colors.main,
      })),
      {
        id: 'jutsu-scrolls',
        name: 'Jutsu Scrolls',
        description: 'Oggetto Progression · Richiesto per Train Naruto I → Naruto II',
        quantity: state.inventory.jutsuScrolls ?? 0,
        imageUrl: '/assets/aistudio/image_652c8bab.png',
      },
      {
        id: 'ice-mirror',
        name: 'Ice Mirror',
        description: 'Oggetto Progression · Richiesto per Train Naruto II → Naruto III (10×)',
        quantity: state.inventory.iceMirrors ?? 0,
        imageUrl: '/assets/aistudio/image_dfde8081.png',
        borderColor: '#38bdf8',
      },
      {
        id: 'single-sharingan',
        name: 'Single Sharingan',
        description: 'Oggetto Progression · Richiesto per Train Sasuke I → Sasuke II (10×)',
        quantity: state.inventory.singleSharingans ?? 0,
        imageUrl: '/assets/aistudio/image_ae37c13f.png',
        borderColor: '#ef4444',
      },
      {
        id: 'shukaku-essence',
        name: 'Shukaku Essence',
        description: 'Materiale evoluzione Train · Droppato in Chapter 3 (3-15 BOSS)',
        quantity: state.inventory.shukakuEssences ?? 0,
        iconType: 'shukaku-essence',
        borderColor: '#f59e0b',
      },
      {
        id: 'sand',
        name: 'Sand',
        description: 'Materiale evoluzione Train · Droppato in Chapter 3 (3-15 BOSS)',
        quantity: state.inventory.sands ?? 0,
        iconType: 'sand',
        borderColor: '#eab308',
      },
      {
        id: 'seal-of-orochimaru',
        name: 'Seal of Orochimaru',
        description: 'Materiale evoluzione Train · Richiesto per Train Sasuke II → Sasuke III (Stage 3-8)',
        quantity: state.inventory.sealOfOrochimaru ?? 0,
        iconType: 'seal-of-orochimaru',
        borderColor: '#9333ea',
      },
    ];
    if (!query) return items;
    return items.filter(
      (it) =>
        it.name.toLowerCase().includes(query) ||
        it.description.toLowerCase().includes(query)
    );
  }, [state.inventory, state.ores, query]);

  // 5. Experience entries (Exp Book 1..6 grouped by type, view-only)
  const experienceItems = useMemo(() => {
    const books = EXP_BOOKS_CATALOG.map((book) => ({
      ...book,
      quantity: Math.max(0, Math.floor(state.expBooks?.[book.id] ?? 0)),
    }));
    if (!query) return books;
    return books.filter(
      (book) =>
        book.name.toLowerCase().includes(query) ||
        `${book.expValue}`.includes(query) ||
        formatExpNumber(book.expValue).includes(query)
    );
  }, [state.expBooks, query]);

  const totalItemsCount =
    activeCategory === 'Ninja'
      ? ninjaItems.length
      : activeCategory === 'Equip'
        ? equipItems.length
        : activeCategory === 'Fragment'
          ? fragmentItems.length
          : activeCategory === 'Progression'
            ? progressionItems.length
            : experienceItems.length;

  const totalPages = Math.max(1, Math.ceil(totalItemsCount / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const jumpToPage = (targetPage: number) => {
    const next = Math.max(1, Math.min(totalPages, targetPage));
    setPage(next);
    const el = listRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const ratio = totalPages > 1 ? (next - 1) / (totalPages - 1) : 0;
    el.scrollTo({ top: Math.round(maxScroll * ratio), behavior: 'smooth' });
  };

  const handleListScroll = () => {
    const el = listRef.current;
    if (!el || totalPages <= 1) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const ratio = el.scrollTop / maxScroll;
    const computed = Math.min(totalPages, Math.max(1, Math.round(ratio * (totalPages - 1)) + 1));
    if (computed !== page) {
      setPage(computed);
    }
  };

  return (
    <section aria-label="Backpack Package Screen" className="relative flex-1 min-h-0 flex flex-col px-1.5 pt-1 pb-1.5">
      {/* Top Slanted "Backpack" Tab */}
      <div className="relative z-10 flex items-end justify-between gap-1 pl-2 pr-1">
        <div
          className="h-[27px] px-4 shrink-0 flex items-center justify-center rounded-t-[6px] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] bg-gradient-to-b from-[#2c2118] to-[#0e0805] shadow-md"
          style={{ clipPath: 'polygon(8% 0, 92% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[12px] font-extrabold text-white tracking-wide text-stroke-sm">
            Backpack
          </span>
        </div>

        {/* Category switcher indicator (Ninja · Equip · Fragment · Progression · Experience) */}
        <div className="flex items-center gap-0.5 pb-1 overflow-x-auto no-scrollbar">
          {PACKAGE_CATEGORIES.map((cat, idx) => (
            <button
              key={cat}
              type="button"
              onClick={() => switchCategory(idx)}
              className={`px-1.5 py-0.5 rounded text-[9.5px] font-extrabold whitespace-nowrap transition-colors ${
                idx === catIndex
                  ? 'bg-[#3d2312] border border-[#facc15] text-[#fde047]'
                  : 'bg-black/40 border border-[#6b4f24] text-amber-200/70 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Ornate Category Header Flanked by Crimson Clouds: < [Ninja | Equip | Fragment] > */}
      <div className="relative z-10 -mt-[2px] flex items-center justify-center">
        <CrimsonCloudWing />
        <div className="flex-1 -mx-3 h-[34px] bg-gradient-to-b from-[#261a12] via-[#120a06] to-[#1f130c] border-y-[1.5px] border-[#d6b168] shadow-[0_3px_8px_rgba(0,0,0,0.8)] flex items-center justify-between px-4">
          <button
            type="button"
            onClick={() => switchCategory(catIndex - 1)}
            aria-label="Previous Backpack Category"
            className="p-1 text-[#facc15] hover:text-amber-200 active:scale-90 transition-transform"
          >
            <ChevronLeft className="w-5 h-5 fill-current stroke-[#422006]" />
          </button>

          <h2 className="font-display text-[17px] font-extrabold text-[#f5b041] tracking-wide text-stroke-dark">
            {activeCategory}
          </h2>

          <button
            type="button"
            onClick={() => switchCategory(catIndex + 1)}
            aria-label="Next Backpack Category"
            className="p-1 text-[#facc15] hover:text-amber-200 active:scale-90 transition-transform"
          >
            <ChevronRight className="w-5 h-5 fill-current stroke-[#422006]" />
          </button>
        </div>
        <CrimsonCloudWing flip />
      </div>

      {/* Main List Body with Side Page Arrows */}
      <div className="relative flex-1 min-h-0 flex items-center mt-1.5">
        {/* Left Page Arrow */}
        <button
          type="button"
          onClick={() => jumpToPage(safePage <= 1 ? totalPages : safePage - 1)}
          disabled={totalPages <= 1}
          aria-label="Previous Page"
          className="shrink-0 w-4 h-16 flex items-center justify-center text-[#facc15] hover:brightness-125 disabled:opacity-25 active:scale-90 transition-transform"
        >
          <ChevronLeft className="w-4 h-4 fill-current stroke-[#422006]" />
        </button>

        {/* Scrollable Parchment Rows (all items reachable by scroll OR page arrows) */}
        <div
          ref={listRef}
          onScroll={handleListScroll}
          className="flex-1 min-w-0 h-full overflow-y-auto shinobi-scroll flex flex-col gap-2 py-0.5 px-0.5"
        >
          {totalItemsCount === 0 && (
            <div className="flex-1 flex items-center justify-center text-xs font-bold text-amber-200/80 bg-black/35 border border-[#6e4c23] rounded">
              Nessun elemento trovato in {activeCategory}.
            </div>
          )}

          {/* TAB 1: NINJA */}
          {activeCategory === 'Ninja' &&
            ninjaItems.map((n) => {
              const isLocked = n.locked ?? deployedIds.has(n.id);
              const sellValue = getNinjaSellValue(n);
              const displayName = n.shortName ?? n.name;

              return (
                <div
                  key={n.id}
                  className="relative shrink-0 rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)] overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                  }}
                >
                  <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2.5 relative">
                    <CardWatermarkRing />

                    {/* Left Square Portrait */}
                    <div
                      className={`relative z-10 w-[52px] h-[52px] shrink-0 rounded-[3px] border-2 ${getNinjaFrameBorder(
                        n
                      )} bg-[#140a06] overflow-hidden shadow`}
                    >
                      <NinjaPortraitArt
                        artKey={n.artKey}
                        imageUrl={n.imageUrl}
                        alt={displayName}
                      />
                    </div>

                    {/* Middle Name, Level & Sell Value */}
                    <div className="relative z-10 flex-1 min-w-0 space-y-1">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="text-[12px] font-extrabold text-white text-stroke-dark tabular-nums shrink-0">
                          Lv:{n.level}
                        </span>
                        <span className="text-[15.5px] font-extrabold text-white text-stroke-dark truncate">
                          {displayName}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 tabular-nums">
                        <SilverCoinIcon className="w-4 h-4 shrink-0" />
                        <span className="text-[15px] font-extrabold text-white text-stroke-dark leading-none">
                          {formatSilver(sellValue).toLowerCase()}
                        </span>
                        {deployedIds.has(n.id) && (
                          <span className="text-[10px] font-extrabold text-[#fef08a] text-stroke-dark">
                            · In Form
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Lock Toggle Circle */}
                    <button
                      type="button"
                      onClick={() =>
                        onAction('toggle-ninja-lock', { ninjaId: n.id, currentLocked: isLocked })
                      }
                      aria-label={isLocked ? `Unlock ${displayName}` : `Lock ${displayName}`}
                      title={
                        isLocked
                          ? 'Locked (protected from One-click Sale)'
                          : 'Unlocked (can be sold with One-click Sale)'
                      }
                      className="relative z-10 w-[44px] h-[44px] shrink-0 rounded-full bg-gradient-to-b from-[#2b2620] to-[#0a0806] border-2 border-[#f3d478] shadow-[0_3px_8px_rgba(0,0,0,0.8)] flex items-center justify-center hover:brightness-115 active:scale-95 transition-transform"
                    >
                      {isLocked ? (
                        <Lock className="w-6 h-6 text-[#fde047] fill-[#ca8a04] stroke-[#291704]" />
                      ) : (
                        <LockOpen className="w-6 h-6 text-[#fef08a] stroke-[#422006]" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}

          {/* TAB 2: EQUIP */}
          {activeCategory === 'Equip' &&
            equipItems.map(({ owner, piece, sellValue }) => {
              const isEquipped = Boolean(owner);
              const isLocked = Boolean(piece.locked || isEquipped);
              const ownerName = owner ? owner.shortName ?? owner.name : 'Unequipped';
              const slotKey: EquipmentSlotKey = piece.slotKey ?? 'kunai';

              const isUnique = Boolean(piece.isUniqueEquipment);
              const uniqueOwnerText =
                piece.uniqueOwnerLabel ??
                piece.uniqueOwnerKeys?.join(' / ') ??
                piece.uniqueOwnerKey;
              const refineLv = normalizeGearRefineLevel(piece.refineLevel);
              const statSummary = getGearPieceStatRows(piece)
                .map((r) => `${r.label} +${r.value}`)
                .join(' · ');

              return (
                <div
                  key={piece.id}
                  className={`relative shrink-0 rounded-[4px] border-2 ${
                    isUnique
                      ? 'border-[#ef4444] shadow-[0_0_10px_rgba(239,68,68,0.45),0_3px_8px_rgba(0,0,0,0.65)]'
                      : 'border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)]'
                  } overflow-hidden`}
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                  }}
                >
                  <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2.5 relative">
                    <CardWatermarkRing />

                    {/* Left Square Equipment Icon */}
                    <div
                      className={`relative z-10 w-[52px] h-[52px] shrink-0 rounded-[3px] border-2 ${getGearRarityBorder(
                        piece
                      )} bg-gradient-to-b from-[#2a231d] to-[#120d09] p-1 shadow flex items-center justify-center`}
                    >
                      <EquipmentSlotIcon
                        slotKey={slotKey}
                        equipped={isEquipped || isUnique}
                        imageUrl={piece.imageUrl}
                        alt={piece.name}
                      />
                      {refineLv > 0 && (
                        <span className="absolute -top-1 -right-1 px-1 rounded-[2px] bg-[#0e7490] border border-[#67e8f9]/90 text-[8.5px] font-black text-[#ecfeff] leading-tight tabular-nums shadow">
                          +{refineLv}
                        </span>
                      )}
                    </div>

                    {/* Middle Name, Level, Stats & Sell Value */}
                    <div className="relative z-10 flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-[12px] font-extrabold text-white text-stroke-dark tabular-nums shrink-0">
                          Lv:{piece.level}
                          {piece.maxLevel ? `/${piece.maxLevel}` : ''}
                        </span>
                        <span className="text-[14.5px] font-extrabold text-white text-stroke-dark truncate">
                          {piece.name}
                        </span>
                        {refineLv > 0 && (
                          <span className="px-1.5 py-[1px] rounded-[3px] bg-[#0e7490] border border-[#67e8f9]/90 text-[9.5px] font-black text-[#ecfeff] leading-tight tabular-nums shrink-0 shadow-sm">
                            +{refineLv}
                          </span>
                        )}
                        {isUnique && (
                          <span className="px-1.5 py-[1px] rounded-[3px] bg-[#dc2626] border border-[#fca5a5]/70 text-[9px] font-black tracking-wide text-white leading-tight shrink-0 shadow-sm">
                            UNIQUE
                          </span>
                        )}
                      </div>

                      <div className="text-[10.5px] font-extrabold text-[#14532d] leading-tight truncate tabular-nums">
                        {statSummary}
                      </div>

                      {piece.specialEffect && (
                        <div className="rounded-[3px] border border-[#0284c7]/75 bg-[#0c1d2b]/88 px-1.5 py-1 space-y-0.5">
                          <div className="flex items-center gap-1 flex-wrap leading-none">
                            <span className="px-1 py-[1px] rounded-[2px] bg-[#0369a1] text-[8.5px] font-black text-[#e0f2fe] uppercase tracking-wide">
                              {getEquipmentTriggerLabel(
                                piece.specialEffect.trigger,
                                piece.specialEffect.onlySkillDamage
                              )}
                            </span>
                            <span className="px-1 py-[1px] rounded-[2px] bg-[#78350f] border border-[#fbbf24]/70 text-[8.5px] font-black text-[#fde68a] tabular-nums">
                              {piece.specialEffect.chanceLabel ?? `${piece.specialEffect.chance}%`} Fisso
                            </span>
                            {piece.specialEffect.holderHpBelowPct != null && (
                              <span className="px-1 py-[1px] rounded-[2px] bg-[#581c87] border border-[#c084fc]/80 text-[8.5px] font-black text-[#f3e8ff] tabular-nums whitespace-nowrap">
                                &lt; {Math.round(piece.specialEffect.holderHpBelowPct * 100)}% HP
                              </span>
                            )}
                            {piece.specialEffect.maxTriggersPerBattle != null && (
                              <span className="px-1 py-[1px] rounded-[2px] bg-[#7f1d1d] border border-[#f87171]/75 text-[8.5px] font-black text-[#fecaca] tabular-nums whitespace-nowrap">
                                Max {piece.specialEffect.maxTriggersPerBattle}×/battaglia
                              </span>
                            )}
                            <span className="text-[9.5px] font-extrabold text-[#fef08a] truncate">
                              {piece.specialEffect.name}
                            </span>
                          </div>
                          <p className="text-[9.5px] font-semibold text-[#e0f2fe]/95 leading-snug">
                            {piece.specialEffect.description}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 flex-wrap tabular-nums">
                        <SilverCoinIcon className="w-4 h-4 shrink-0" />
                        <span className="text-[13.5px] font-extrabold text-white text-stroke-dark leading-none">
                          {formatSilver(sellValue).toLowerCase()}
                        </span>
                        {isUnique && uniqueOwnerText && (
                          <span className="px-1.5 py-[1px] rounded-[3px] bg-[#7f1d1d]/90 border border-[#ef4444]/80 text-[9.5px] font-extrabold text-[#fecaca] leading-tight shrink-0">
                            Exclusive: {uniqueOwnerText}
                          </span>
                        )}
                        <span className="text-[10.5px] font-extrabold text-[#fef08a] text-stroke-dark truncate">
                          · {isEquipped ? `Equipped (${ownerName})` : `${piece.slot} · Unequipped`}
                        </span>
                      </div>
                    </div>

                    {/* Right Lock Toggle Circle */}
                    <button
                      type="button"
                      onClick={() =>
                        onAction('toggle-gear-lock', {
                          gearId: piece.id,
                          currentLocked: Boolean(piece.locked),
                        })
                      }
                      aria-label={isLocked ? `Unlock ${piece.name}` : `Lock ${piece.name}`}
                      title={
                        isEquipped
                          ? 'Equipped gear cannot be sold'
                          : isLocked
                            ? 'Locked (protected from One-click Sale)'
                            : 'Unlocked (can be sold with One-click Sale)'
                      }
                      className="relative z-10 w-[44px] h-[44px] shrink-0 rounded-full bg-gradient-to-b from-[#2b2620] to-[#0a0806] border-2 border-[#f3d478] shadow-[0_3px_8px_rgba(0,0,0,0.8)] flex items-center justify-center hover:brightness-115 active:scale-95 transition-transform"
                    >
                      {isLocked ? (
                        <Lock className="w-6 h-6 text-[#fde047] fill-[#ca8a04] stroke-[#291704]" />
                      ) : (
                        <LockOpen className="w-6 h-6 text-[#fef08a] stroke-[#422006]" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}

          {/* TAB 3: FRAGMENT */}
          {activeCategory === 'Fragment' &&
            fragmentItems.map((n) => {
              const baseTpl = INITIAL_GAME_STATE.ninjas.find((t) => t.id === n.id) ?? n;
              const displayName = baseTpl.shortName ?? baseTpl.name;
              const needed = getFragmentSummonThreshold(n.id, n.fragmentsNeeded);
              const summonStage = getFragmentSummonStage(n.id);
              const summonLevel = getFragmentSummonLevel(n.id);
              const stageLabel = getEvolutionStageConfig(summonStage).label;
              const isReady = n.fragments >= needed;

              return (
                <div
                  key={n.id}
                  className="relative shrink-0 rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)] overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                  }}
                >
                  <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2 relative">
                    <CardWatermarkRing />

                    {/* Left Square Portrait with Shattered Fragment Shards */}
                    <div
                      className={`relative z-10 w-[52px] h-[52px] shrink-0 rounded-[3px] border-2 ${getNinjaFrameBorder(
                        { ...baseTpl, evolutionStage: summonStage }
                      )} bg-[#140a06] overflow-hidden shadow`}
                    >
                      <NinjaPortraitArt
                        artKey={baseTpl.artKey}
                        imageUrl={baseTpl.imageUrl}
                        alt={displayName}
                      />
                      <FragmentShardOverlay />
                    </div>

                    {/* Middle Fragment Name */}
                    <div className="relative z-10 flex-1 min-w-0">
                      <div className="text-[14.5px] font-extrabold text-white text-stroke-dark truncate">
                        {displayName} Fragment
                      </div>
                      <div className="text-[10.5px] font-bold text-[#3f2309]">
                        {n.owned
                          ? `Summon ${stageLabel} · Lv.${summonLevel} Copy`
                          : `Recruit ${stageLabel} · Lv.${summonLevel}`}
                      </div>
                    </div>

                    {/* Maroon Beveled "Use" Button */}
                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => onAction('use-ninja-fragments', { ninjaId: n.id })}
                      className="relative z-10 shrink-0 px-4 py-1.5 rounded-[5px] bg-gradient-to-b from-[#9e3350] via-[#6e1b33] to-[#3f0c1b] border border-[#f5c2d0] shadow-[0_3px_6px_rgba(0,0,0,0.75)] text-[13.5px] font-extrabold text-white text-stroke-dark hover:brightness-115 active:scale-95 transition-transform disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:active:scale-100"
                    >
                      Use
                    </button>

                    {/* Right Count: Green if ready, Red if not enough */}
                    <div
                      className={`relative z-10 min-w-[54px] text-right font-condensed text-[19px] font-extrabold tabular-nums text-stroke-dark leading-none ${
                        isReady ? 'text-[#4ade80]' : 'text-[#ef4444]'
                      }`}
                    >
                      {n.fragments}/{needed}
                    </div>
                  </div>
                </div>
              );
            })}

          {/* TAB 4: PROGRESSION */}
          {activeCategory === 'Progression' &&
            progressionItems.map((it) => (
              <div
                key={it.id}
                className="relative shrink-0 rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)] overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                }}
              >
                <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2.5 relative">
                  <CardWatermarkRing />

                  {/* Left Square Progression Item Image / Custom SVG */}
                  <div
                    className="relative z-10 w-[52px] h-[52px] shrink-0 rounded-[3px] border-2 bg-[#140a06] overflow-hidden shadow flex items-center justify-center"
                    style={{ borderColor: it.borderColor ?? '#f59e0b' }}
                  >
                    {it.forgeStoneTier ? (
                      <ForgeStoneIcon tier={it.forgeStoneTier} className="w-11 h-11" />
                    ) : it.stoneTier ? (
                      <ChakraStoneIcon tier={it.stoneTier} className="w-11 h-11" />
                    ) : it.iconType === 'bloodline-stone' ? (
                      <BloodlineStoneIcon className="w-11 h-11" />
                    ) : it.iconType === 'ores' ? (
                      <OreIcon className="w-11 h-11" />
                    ) : it.iconType === 'shukaku-essence' ? (
                      <ShukakuEssenceIcon className="w-11 h-11" />
                    ) : it.iconType === 'sand' ? (
                      <SandIcon className="w-11 h-11" />
                    ) : it.iconType === 'seal-of-orochimaru' ? (
                      <SealOfOrochimaruIcon className="w-11 h-11" />
                    ) : (
                      <img
                        src={it.imageUrl}
                        alt={it.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Middle Name & Description */}
                  <div className="relative z-10 flex-1 min-w-0 space-y-0.5">
                    <div className="text-[15px] font-extrabold text-white text-stroke-dark truncate">
                      {it.name}
                    </div>
                    <div className="text-[10.5px] font-bold text-[#3f2309] leading-snug">
                      {it.description}
                    </div>
                  </div>

                  {/* Right Owned Quantity */}
                  <div
                    className={`relative z-10 min-w-[46px] text-right font-condensed text-[20px] font-extrabold tabular-nums text-stroke-dark leading-none ${
                      it.quantity > 0 ? 'text-[#4ade80]' : 'text-stone-300'
                    }`}
                  >
                    ×{it.quantity}
                  </div>
                </div>
              </div>
            ))}

          {/* TAB 5: EXPERIENCE (Exp Books 1..6 grouped by type, view-only) */}
          {activeCategory === 'Experience' &&
            experienceItems.map((book) => (
              <div
                key={book.id}
                className="relative shrink-0 rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)] overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                }}
              >
                <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-2 flex items-center justify-between gap-2.5 relative">
                  <CardWatermarkRing />

                  {/* Left Square Exp Book Icon */}
                  <div
                    className="relative z-10 w-[52px] h-[52px] shrink-0 rounded-[3px] border-2 bg-[#140a06] overflow-hidden shadow flex items-center justify-center"
                    style={{ borderColor: book.borderColor }}
                  >
                    <ExpBookIcon bookId={book.id} size={46} />
                  </div>

                  {/* Middle Name & Unit EXP Value */}
                  <div className="relative z-10 flex-1 min-w-0 space-y-0.5">
                    <div className="text-[15px] font-extrabold text-white text-stroke-dark truncate">
                      {book.name}
                    </div>
                    <div className="text-[11.5px] font-extrabold text-[#14532d] tabular-nums">
                      +{formatExpNumber(book.expValue)} EXP
                    </div>
                  </div>

                  {/* Right Owned Quantity */}
                  <div
                    className={`relative z-10 min-w-[52px] text-right font-condensed text-[20px] font-extrabold tabular-nums text-stroke-dark leading-none ${
                      book.quantity > 0 ? 'text-[#4ade80]' : 'text-stone-300'
                    }`}
                  >
                    ×{book.quantity}
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Right Page Arrow */}
        <button
          type="button"
          onClick={() => jumpToPage(safePage >= totalPages ? 1 : safePage + 1)}
          disabled={totalPages <= 1}
          aria-label="Next Page"
          className="shrink-0 w-4 h-16 flex items-center justify-center text-[#facc15] hover:brightness-125 disabled:opacity-25 active:scale-90 transition-transform"
        >
          <ChevronRight className="w-4 h-4 fill-current stroke-[#422006]" />
        </button>
      </div>

      {/* Expandable Inline Search Filter Bar */}
      {searchOpen && (
        <div className="mt-1 px-2 flex items-center gap-1.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={`Search in ${activeCategory}...`}
            className="flex-1 h-7 px-2.5 rounded bg-[#140a06]/95 border border-[#c6a15b] text-xs font-bold text-amber-50 placeholder:text-amber-200/45 focus:outline-none focus:border-[#fde047]"
          />
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearchOpen(false);
              setPage(1);
            }}
            aria-label="Close Search"
            className="w-7 h-7 rounded bg-[#2a160c] border border-[#c6a15b] flex items-center justify-center text-amber-200 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bottom Controls Row: One-click Sale · Search · Page X/Y · Number N */}
      <footer className="mt-1.5 px-1 flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() =>
            onAction('package-one-click-sale', { category: activeCategory.toLowerCase() })
          }
          className="h-[34px] px-3.5 rounded-full bg-gradient-to-b from-[#3f4bb8] via-[#20297a] to-[#0e1240] border-2 border-[#c7d2fe] shadow-[0_3px_8px_rgba(0,0,0,0.85)] text-[12.5px] font-extrabold text-white text-stroke-dark whitespace-nowrap shrink-0 hover:brightness-115 active:scale-95 transition-transform"
        >
          One-click Sale
        </button>

        <button
          type="button"
          onClick={() => setSearchOpen((o) => !o)}
          aria-label="Search Backpack"
          className="w-[32px] h-[32px] shrink-0 rounded-full bg-gradient-to-b from-[#fef08a] via-[#eab308] to-[#854d0e] border-2 border-[#291704] shadow flex items-center justify-center text-[#1c1005] hover:brightness-110 active:scale-95 transition-transform"
        >
          <Search className="w-4 h-4 stroke-[2.6]" />
        </button>

        <button
          type="button"
          onClick={() => jumpToPage(safePage >= totalPages ? 1 : safePage + 1)}
          className="h-[26px] px-2.5 rounded-[3px] bg-gradient-to-b from-[#33261d] to-[#120b07] border border-[#b8924d] flex items-center gap-2 text-[10.5px] font-bold text-amber-100/85 tabular-nums whitespace-nowrap shrink-0"
        >
          <span>Page</span>
          <strong className="text-white text-[12px]">
            {safePage}/{totalPages}
          </strong>
        </button>

        <div className="h-[26px] px-2.5 rounded-[3px] bg-gradient-to-b from-[#33261d] to-[#120b07] border border-[#b8924d] flex items-center gap-2 text-[10.5px] font-bold text-amber-100/85 tabular-nums whitespace-nowrap shrink-0">
          <span>Number</span>
          <strong className="text-white text-[12px]">{totalItemsCount}</strong>
        </div>
      </footer>
    </section>
  );
};

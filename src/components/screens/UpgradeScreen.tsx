import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import {
  DEFAULT_EXP_BOOKS_INVENTORY,
  EXP_BOOK_BY_ID,
  EXP_BOOK_IDS,
  EXP_BOOKS_CATALOG,
  ExpBookDefinition,
  formatExpNumber,
  normalizeExpBooksInventory,
  previewNinjaUpgrade,
  selectBookRowsForNextLevel,
} from '../../data/expBooksData';
import { ExpBookId, ExpBookInventory, Ninja, NinjaGrade } from '../../types/game';
import {
  getEvolutionStageConfig,
  getNinjaMaxLevel,
  getNinjaXpNeeded,
} from '../../utils/combatPower';
import { ExpBookIcon } from '../artwork/ExpBookIcons';
import { HexButtonWatermark, OrnateNinjaCard } from '../artwork/GameArt';
import { CommonScreenProps, sortNinjasActiveTeamFirst } from './NinjaScreenShared';

export interface UpgradeScreenProps extends CommonScreenProps {
  onUpgradeNinjaWithExpBooks?: (
    ninjaId: string,
    bookCounts: Partial<ExpBookInventory>
  ) => void;
}

type Step1Filter = 'ALL' | 'WAR' | NinjaGrade;
type BookFilter = 'ALL' | ExpBookId;

const STEP1_PAGE_SIZE = 5;
const BOOKS_PER_PAGE = 5;

interface IndividualBookRow {
  rowKey: string;
  book: ExpBookDefinition;
  copyIndex: number;
}

function parseBookRowKey(key: string): { bookId: ExpBookId; index: number } | null {
  const hashIdx = key.lastIndexOf('#');
  if (hashIdx <= 0) return null;
  const rawId = key.slice(0, hashIdx) as ExpBookId;
  const rawIdx = Number(key.slice(hashIdx + 1));
  if (!EXP_BOOK_IDS.includes(rawId) || !Number.isInteger(rawIdx) || rawIdx < 0) {
    return null;
  }
  return { bookId: rawId, index: rawIdx };
}

export const UpgradeScreen: React.FC<UpgradeScreenProps> = ({
  state,
  onSelectNinja,
  onBack,
  onAction,
  onUpgradeNinjaWithExpBooks,
}) => {
  // Step 1 (null) -> Select Ninja | Step 2 (string) -> Upgrade detail for selected card
  const [activeNinjaId, setActiveNinjaId] = useState<string | null>(null);

  // Step 1 state
  const [step1Filter, setStep1Filter] = useState<Step1Filter>('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [step1Page, setStep1Page] = useState(0);

  // Step 2 state
  const [selectedRowKeys, setSelectedRowKeys] = useState<Set<string>>(() => new Set());
  const [bookFilter, setBookFilter] = useState<BookFilter>('ALL');
  const [bookPage, setBookPage] = useState(0);

  const activeFormationSlots = useMemo(
    () => (state.formations[state.activeFormIndex] ?? []).slice(0, 6),
    [state.formations, state.activeFormIndex]
  );

  const activeFormationSet = useMemo(
    () => new Set(activeFormationSlots.filter((id): id is string => Boolean(id))),
    [activeFormationSlots]
  );

  const normalizedExpBooks = useMemo(
    () => normalizeExpBooksInventory(state.expBooks),
    [state.expBooks]
  );

  // Step 1: ONLY owned cards strictly below their Form's maxLevel, active team first (slot 0..5)
  const upgradeableNinjas = useMemo(() => {
    const eligible = state.ninjas.filter((n) => n.owned && n.level < getNinjaMaxLevel(n));
    return sortNinjasActiveTeamFirst(eligible, activeFormationSlots);
  }, [state.ninjas, activeFormationSlots]);

  const filteredUpgradeableNinjas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return upgradeableNinjas.filter((n) => {
      if (step1Filter === 'WAR' && !activeFormationSet.has(n.id)) return false;
      if (step1Filter !== 'ALL' && step1Filter !== 'WAR' && n.grade !== step1Filter) {
        return false;
      }
      if (q) {
        const shortN = (n.shortName ?? '').toLowerCase();
        if (!n.name.toLowerCase().includes(q) && !shortN.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [upgradeableNinjas, step1Filter, activeFormationSet, searchQuery]);

  const step1TotalPages = Math.max(
    1,
    Math.ceil(filteredUpgradeableNinjas.length / STEP1_PAGE_SIZE)
  );
  const safeStep1Page = Math.min(step1Page, step1TotalPages - 1);
  const step1PageItems = filteredUpgradeableNinjas.slice(
    safeStep1Page * STEP1_PAGE_SIZE,
    safeStep1Page * STEP1_PAGE_SIZE + STEP1_PAGE_SIZE
  );

  const activeNinja: Ninja | null = useMemo(() => {
    if (!activeNinjaId) return null;
    return state.ninjas.find((n) => n.id === activeNinjaId && n.owned) ?? null;
  }, [activeNinjaId, state.ninjas]);

  // Clear selection whenever the active ninja hits Cap or changes
  const activeMaxLevel = activeNinja ? getNinjaMaxLevel(activeNinja) : 30;
  const isAtCap = activeNinja ? activeNinja.level >= activeMaxLevel : false;

  useEffect(() => {
    if (isAtCap && selectedRowKeys.size > 0) {
      setSelectedRowKeys(new Set());
    }
  }, [isAtCap, selectedRowKeys.size]);

  // Sanitize selected rows against current inventory so stale keys can never be counted
  const validSelectedCounts = useMemo(() => {
    const counts: ExpBookInventory = { ...DEFAULT_EXP_BOOKS_INVENTORY };
    let totalBooks = 0;
    let totalExp = 0;
    if (isAtCap) {
      return { counts, totalBooks, totalExp };
    }
    selectedRowKeys.forEach((key) => {
      const parsed = parseBookRowKey(key);
      if (!parsed) return;
      const ownedQty = normalizedExpBooks[parsed.bookId] ?? 0;
      if (parsed.index >= ownedQty) return;
      counts[parsed.bookId] += 1;
      totalBooks += 1;
      totalExp += EXP_BOOK_BY_ID[parsed.bookId].expValue;
    });
    return { counts, totalBooks, totalExp };
  }, [selectedRowKeys, normalizedExpBooks, isAtCap]);

  // Virtualized 1-per-row individual Exp Books pagination (zero lag even with thousands of copies)
  const totalOwnedBooksAll = useMemo(
    () => EXP_BOOK_IDS.reduce((sum, id) => sum + normalizedExpBooks[id], 0),
    [normalizedExpBooks]
  );

  const filteredCatalogBooks = useMemo(
    () =>
      bookFilter === 'ALL'
        ? EXP_BOOKS_CATALOG
        : EXP_BOOKS_CATALOG.filter((b) => b.id === bookFilter),
    [bookFilter]
  );

  const totalFilteredBookRows = useMemo(
    () => filteredCatalogBooks.reduce((sum, b) => sum + normalizedExpBooks[b.id], 0),
    [filteredCatalogBooks, normalizedExpBooks]
  );

  const bookTotalPages = Math.max(1, Math.ceil(totalFilteredBookRows / BOOKS_PER_PAGE));
  const safeBookPage = Math.min(bookPage, bookTotalPages - 1);

  const visibleBookRows = useMemo<IndividualBookRow[]>(() => {
    const startIdx = safeBookPage * BOOKS_PER_PAGE;
    const endIdx = startIdx + BOOKS_PER_PAGE;
    const rows: IndividualBookRow[] = [];
    let offset = 0;

    for (const book of filteredCatalogBooks) {
      const qty = normalizedExpBooks[book.id];
      if (qty <= 0) continue;
      const rangeStart = offset;
      const rangeEnd = offset + qty;

      if (rangeEnd > startIdx && rangeStart < endIdx) {
        const localStart = Math.max(0, startIdx - rangeStart);
        const localEnd = Math.min(qty, endIdx - rangeStart);
        for (let i = localStart; i < localEnd; i++) {
          rows.push({
            rowKey: `${book.id}#${i}`,
            book,
            copyIndex: i,
          });
        }
      }

      offset = rangeEnd;
      if (offset >= endIdx) break;
    }

    return rows;
  }, [filteredCatalogBooks, normalizedExpBooks, safeBookPage]);

  const enterStep2 = (ninjaId: string) => {
    onSelectNinja(ninjaId);
    setActiveNinjaId(ninjaId);
    setSelectedRowKeys(new Set());
    setBookFilter('ALL');
    setBookPage(0);
  };

  const returnToStep1 = () => {
    setActiveNinjaId(null);
    setSelectedRowKeys(new Set());
    setBookFilter('ALL');
    setBookPage(0);
  };

  const toggleBookRow = (rowKey: string) => {
    if (isAtCap) return;
    setSelectedRowKeys((prev) => {
      const next = new Set(prev);
      if (next.has(rowKey)) {
        next.delete(rowKey);
      } else {
        next.add(rowKey);
      }
      return next;
    });
  };

  const handleNextLevelAutoSelect = () => {
    if (!activeNinja || isAtCap || totalOwnedBooksAll <= 0) return;
    const keys = selectBookRowsForNextLevel(activeNinja, normalizedExpBooks);
    setSelectedRowKeys(new Set(keys));
    if (bookFilter !== 'ALL') {
      const hasAnyInCurrentFilter = keys.some((k) => k.startsWith(`${bookFilter}#`));
      if (!hasAnyInCurrentFilter) {
        setBookFilter('ALL');
        setBookPage(0);
      }
    }
  };

  const handleConfirmUpgrade = () => {
    if (!activeNinja || isAtCap || validSelectedCounts.totalBooks <= 0) return;
    if (onUpgradeNinjaWithExpBooks) {
      onUpgradeNinjaWithExpBooks(activeNinja.id, validSelectedCounts.counts);
    } else {
      onAction('upgrade-ninja-exp-books', {
        ninjaId: activeNinja.id,
        bookCounts: validSelectedCounts.counts,
      });
    }
    setSelectedRowKeys(new Set());
  };

  const cycleStep1Filter = () => {
    const order: Step1Filter[] = ['ALL', 'WAR', 'SSS', 'SS', 'S', 'A'];
    setStep1Filter(order[(order.indexOf(step1Filter) + 1) % order.length]);
    setStep1Page(0);
  };

  const cycleBookFilter = () => {
    const order: BookFilter[] = ['ALL', ...EXP_BOOK_IDS];
    setBookFilter(order[(order.indexOf(bookFilter) + 1) % order.length]);
    setBookPage(0);
  };

  /* =========================================================
     STEP 2: UPGRADE DETAIL VIEW (Parchment Style + 1-per-row Exp Books)
     ========================================================= */
  if (activeNinja) {
    const displayName = activeNinja.shortName ?? activeNinja.name;
    const stageCfg = getEvolutionStageConfig(activeNinja);
    const preview = previewNinjaUpgrade(activeNinja, validSelectedCounts.totalExp);
    const hasSelection = validSelectedCounts.totalBooks > 0 && !isAtCap;

    const currentReq = preview.currentExpToNextLevel;
    const currentExp = preview.currentExp;
    const missingForNextLv = isAtCap ? 0 : Math.max(0, currentReq - currentExp);
    const afterMissingForNextLv = preview.reachedCap
      ? 0
      : Math.max(0, preview.expToNextLevel - preview.nextExp);

    const baseFillPct = isAtCap
      ? 100
      : Math.min(100, Math.round((currentExp / Math.max(1, currentReq)) * 100));

    const previewFillPct = isAtCap
      ? 100
      : !hasSelection
        ? baseFillPct
        : preview.levelsGained > 0 || preview.reachedCap
          ? 100
          : Math.min(100, Math.round((preview.nextExp / Math.max(1, currentReq)) * 100));

    const filterLabel =
      bookFilter === 'ALL' ? 'Filter: All' : `Filter: ${EXP_BOOK_BY_ID[bookFilter].name}`;

    return (
      <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
        {/* Top Tab Header: Upgrade | Return */}
        <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
          <div
            className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
              Upgrade
            </span>
          </div>

          <button
            type="button"
            onClick={returnToStep1}
            className="h-[28px] px-5 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>

        {/* Main Panel: Upper Hero Card & Info + Middle Exp Books List */}
        <div className="relative flex-1 min-h-0 flex flex-col gap-1.5 bg-[#1c0c06]/65 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none p-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)]">
          {/* Upper Parchment Summary Header */}
          <div
            className="shrink-0 rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.7)] overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(228,205,168,0.94) 0%, rgba(196,164,117,0.9) 55%, rgba(173,137,89,0.95) 100%)',
            }}
          >
            <div className="border border-[#f7e7c8]/65 rounded-[2px] p-2 flex items-start gap-2.5">
              {/* Left OrnateNinjaCard (no onClick -> renders div, zero nested buttons) */}
              <div className="shrink-0 flex flex-col items-center gap-1">
                <OrnateNinjaCard ninja={activeNinja} size="small" />
                <span
                  className="px-1.5 py-[1px] rounded-[3px] text-[9px] font-black text-white text-stroke-dark border shadow-sm"
                  style={{
                    backgroundColor: '#1a0e07',
                    borderColor: stageCfg.borderColor,
                  }}
                >
                  {stageCfg.label}
                </span>
              </div>

              {/* Right Header Details */}
              <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                {/* Title + Preview LV / MAX LEVEL badge */}
                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <div className="flex items-baseline gap-1 min-w-0 flex-wrap">
                    <span className="font-condensed text-[14px] font-extrabold text-[#fde047] text-stroke-dark tabular-nums shrink-0">
                      LV {activeNinja.level}
                    </span>
                    {hasSelection && preview.nextLevel > activeNinja.level && (
                      <span className="font-condensed text-[14px] font-extrabold text-[#4ade80] text-stroke-dark tabular-nums shrink-0">
                        → LV {preview.nextLevel}
                      </span>
                    )}
                    <span className="text-[14px] font-extrabold text-white text-stroke-dark truncate">
                      {displayName}
                    </span>
                  </div>

                  {isAtCap && (
                    <span className="shrink-0 px-2 py-0.5 rounded-[3px] bg-gradient-to-b from-[#b91c1c] to-[#7f1d1d] border border-[#fde047] text-[9.5px] font-black tracking-wide text-[#fef08a] shadow">
                      MAX LEVEL
                    </span>
                  )}
                </div>

                {/* EXP Bar with Live Preview Fill */}
                <div className="space-y-0.5">
                  <div className="relative h-[10px] rounded-full bg-[#1a0d07] border border-[#5c3d1e] overflow-hidden shadow-inner">
                    {hasSelection && (
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#16a34a] via-[#22c55e] to-[#86efac] transition-all duration-200"
                        style={{ width: `${previewFillPct}%` }}
                      />
                    )}
                    <div
                      className="relative h-full bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#fde047] transition-all duration-200"
                      style={{ width: `${baseFillPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[9.5px] font-extrabold tabular-nums">
                    <span className="text-[#3f2309]">
                      {isAtCap
                        ? 'EXP MAX'
                        : `EXP: ${formatExpNumber(currentExp)} / ${formatExpNumber(currentReq)}`}
                    </span>
                    {hasSelection && (
                      <span className="text-[#14532d]">
                        {preview.reachedCap
                          ? `→ Cap LV ${activeMaxLevel}`
                          : preview.levelsGained > 0
                            ? `+${preview.levelsGained} LV (${formatExpNumber(preview.nextExp)}/${formatExpNumber(preview.expToNextLevel)})`
                            : `→ ${formatExpNumber(preview.nextExp)}/${formatExpNumber(currentReq)}`}
                      </span>
                    )}
                  </div>
                </div>

                {/* 4 Clean Info Boxes (No Skill LV / No Skill Upgrade Rate) */}
                <div className="grid grid-cols-2 gap-1 tabular-nums">
                  <div className="rounded-[3px] bg-[#1a0e08]/90 border border-[#7c5c30] px-1.5 py-1 flex items-center justify-between gap-1">
                    <span className="text-[9.5px] font-bold text-[#e6c88a]">Lv / Cap</span>
                    <span className="text-[11px] font-extrabold text-white">
                      {hasSelection && preview.nextLevel !== activeNinja.level ? (
                        <>
                          {activeNinja.level}
                          <span className="text-[#4ade80]">→{preview.nextLevel}</span>
                          /{activeMaxLevel}
                        </>
                      ) : (
                        `${activeNinja.level} / ${activeMaxLevel}`
                      )}
                    </span>
                  </div>

                  <div className="rounded-[3px] bg-[#1a0e08]/90 border border-[#7c5c30] px-1.5 py-1 flex items-center justify-between gap-1">
                    <span className="text-[9.5px] font-bold text-[#e6c88a]">Selected EXP</span>
                    <span
                      className={`text-[11px] font-extrabold ${
                        validSelectedCounts.totalExp > 0 ? 'text-[#4ade80]' : 'text-amber-100/75'
                      }`}
                    >
                      +{formatExpNumber(validSelectedCounts.totalExp)}
                    </span>
                  </div>

                  <div className="rounded-[3px] bg-[#1a0e08]/90 border border-[#7c5c30] px-1.5 py-1 flex items-center justify-between gap-1">
                    <span className="text-[9.5px] font-bold text-[#e6c88a] truncate">
                      EXP to Next LV
                    </span>
                    <span className="text-[11px] font-extrabold text-[#fde047] shrink-0">
                      {isAtCap
                        ? 'MAX'
                        : hasSelection
                          ? preview.reachedCap
                            ? 'MAX'
                            : formatExpNumber(afterMissingForNextLv)
                          : formatExpNumber(missingForNextLv)}
                    </span>
                  </div>

                  <div className="rounded-[3px] bg-[#1a0e08]/90 border border-[#7c5c30] px-1.5 py-1 flex items-center justify-between gap-1">
                    <span className="text-[9.5px] font-bold text-[#e6c88a]">Cost</span>
                    <span className="text-[11px] font-extrabold text-[#4ade80]">0</span>
                  </div>
                </div>

                {/* Confirm OK Button */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[10px] font-extrabold text-[#3f2309] tabular-nums">
                    {isAtCap
                      ? `Livello massimo (${activeMaxLevel}) raggiunto`
                      : validSelectedCounts.totalBooks > 0
                        ? `Selezionati: ${validSelectedCounts.totalBooks} ${
                            validSelectedCounts.totalBooks === 1 ? 'libro' : 'libri'
                          }`
                        : 'Seleziona uno o più Exp Books'}
                  </span>
                  <button
                    type="button"
                    disabled={isAtCap || validSelectedCounts.totalBooks <= 0}
                    onClick={handleConfirmUpgrade}
                    className="shinobi-menu-btn h-[30px] min-w-[78px] px-4 rounded-[5px] overflow-hidden flex items-center justify-center disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed hover:brightness-110 active:scale-95 transition-all"
                  >
                    <HexButtonWatermark />
                    <span className="relative z-10 text-[13px] font-extrabold text-[#16120e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                      OK
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Cap Lock Notice */}
          {isAtCap && (
            <div className="shrink-0 rounded-[4px] bg-[#450a0a]/90 border border-[#facc15] px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#fef08a]">
              MAX LEVEL ({activeMaxLevel}/{activeMaxLevel}) raggiunto per {stageCfg.label} — Torna
              indietro per selezionare un&apos;altra carta.
            </div>
          )}

          {/* Individual 1-per-row Exp Books List with Side Page Arrows */}
          <div className="relative flex-1 min-h-0 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setBookPage((p) => (p - 1 + bookTotalPages) % bookTotalPages)}
              disabled={bookTotalPages <= 1}
              aria-label="Previous Exp Book page"
              className="w-4 h-14 shrink-0 flex items-center justify-center text-[#facc15] disabled:opacity-25 hover:brightness-125 active:scale-90 transition-transform"
            >
              <ChevronLeft className="w-4 h-4 fill-current stroke-[#422006]" />
            </button>

            <div className="flex-1 min-w-0 h-full overflow-y-auto shinobi-scroll flex flex-col gap-1.5 py-0.5">
              {visibleBookRows.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-3 text-xs font-bold text-amber-200/80 bg-black/40 border border-[#6e4c23] rounded">
                  <span>
                    {totalOwnedBooksAll === 0
                      ? 'Nessun Exp Book disponibile in inventario.'
                      : `Nessun ${
                          bookFilter === 'ALL' ? 'Exp Book' : EXP_BOOK_BY_ID[bookFilter].name
                        } disponibile.`}
                  </span>
                </div>
              ) : (
                visibleBookRows.map((row) => {
                  const isChecked = !isAtCap && selectedRowKeys.has(row.rowKey);

                  return (
                    <div
                      key={row.rowKey}
                      role="checkbox"
                      aria-checked={isChecked}
                      aria-disabled={isAtCap}
                      tabIndex={isAtCap ? -1 : 0}
                      onClick={() => toggleBookRow(row.rowKey)}
                      onKeyDown={(e) => {
                        if (isAtCap) return;
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          toggleBookRow(row.rowKey);
                        }
                      }}
                      className={`relative shrink-0 rounded-[4px] border-2 overflow-hidden transition-all ${
                        isAtCap
                          ? 'opacity-55 cursor-not-allowed border-[#3b2009]'
                          : isChecked
                            ? 'cursor-pointer border-[#22c55e] shadow-[0_0_10px_rgba(34,197,94,0.45)]'
                            : 'cursor-pointer border-[#3b2009] hover:brightness-105'
                      }`}
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                      }}
                    >
                      <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-1.5 flex items-center justify-between gap-2.5">
                        {/* Left Exp Book Icon */}
                        <div
                          className="w-[42px] h-[42px] shrink-0 rounded-[3px] border-2 bg-[#140a06] flex items-center justify-center shadow"
                          style={{ borderColor: row.book.borderColor }}
                        >
                          <ExpBookIcon bookId={row.book.id} size={36} />
                        </div>

                        {/* Middle Name + EXP Description */}
                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-extrabold text-white text-stroke-dark truncate leading-tight">
                            {row.book.name}
                          </div>
                          <div className="text-[11px] font-extrabold text-[#14532d] tabular-nums leading-tight mt-0.5">
                            Can obtain {formatExpNumber(row.book.expValue)} EXP
                          </div>
                        </div>

                        {/* Right Checkbox Visual */}
                        <div
                          className={`w-[26px] h-[26px] shrink-0 rounded-[4px] border-2 flex items-center justify-center shadow-inner transition-colors ${
                            isChecked
                              ? 'bg-gradient-to-b from-[#22c55e] to-[#15803d] border-[#fef08a] text-white'
                              : 'bg-[#1a0e07]/90 border-[#b8924d] text-transparent'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[3.2]" />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={() => setBookPage((p) => (p + 1) % bookTotalPages)}
              disabled={bookTotalPages <= 1}
              aria-label="Next Exp Book page"
              className="w-4 h-14 shrink-0 flex items-center justify-center text-[#facc15] disabled:opacity-25 hover:brightness-125 active:scale-90 transition-transform"
            >
              <ChevronRight className="w-4 h-4 fill-current stroke-[#422006]" />
            </button>
          </div>
        </div>

        {/* Bottom Controls Bar: Filter · Next LV · Clear · Page X/Y · Number N */}
        <div className="relative z-10 mt-1 flex items-center justify-between gap-1 px-0.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={cycleBookFilter}
              className="h-[26px] px-2 rounded-[4px] bg-gradient-to-b from-[#b48952] via-[#7c562c] to-[#4a2f14] border border-[#f5d07a] shadow flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
            >
              <span className="text-[10.5px] font-extrabold text-[#fef3c7] text-stroke-sm whitespace-nowrap">
                {filterLabel}
              </span>
            </button>

            <button
              type="button"
              disabled={isAtCap || totalOwnedBooksAll <= 0}
              onClick={handleNextLevelAutoSelect}
              className="h-[26px] px-2.5 rounded-[4px] bg-gradient-to-b from-[#22c55e] via-[#15803d] to-[#14532d] border border-[#bbf7d0] shadow flex items-center justify-center hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:grayscale disabled:cursor-not-allowed"
            >
              <span className="text-[10.5px] font-extrabold text-white text-stroke-dark whitespace-nowrap">
                Next LV
              </span>
            </button>

            <button
              type="button"
              disabled={validSelectedCounts.totalBooks <= 0}
              onClick={() => setSelectedRowKeys(new Set())}
              className="h-[26px] px-2 rounded-[4px] bg-gradient-to-b from-[#443123] to-[#1a0f09] border border-[#b8924d] shadow flex items-center justify-center hover:brightness-115 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="text-[10.5px] font-extrabold text-amber-100 whitespace-nowrap">
                Clear
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setBookPage((p) => (p + 1) % bookTotalPages)}
              className="h-[24px] px-2 bg-[#120905]/95 border border-[#b8924d] rounded-[3px] flex items-center gap-1 tabular-nums"
            >
              <span className="text-[10px] font-bold text-[#d9b879]">Page</span>
              <span className="text-[11px] font-extrabold text-white">
                {safeBookPage + 1}/{bookTotalPages}
              </span>
            </button>
            <div className="h-[24px] px-2 bg-[#120905]/95 border border-[#b8924d] rounded-[3px] flex items-center gap-1 tabular-nums">
              <span className="text-[10px] font-bold text-[#d9b879]">Number</span>
              <span className="text-[11px] font-extrabold text-white">
                {totalFilteredBookRows}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     STEP 1: SELECT NINJA LIST (Train Style — Upgradeable Cards Only)
     ========================================================= */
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
          onClick={() => setStep1Page((p) => (p - 1 + step1TotalPages) % step1TotalPages)}
          disabled={step1TotalPages <= 1}
          aria-label="Previous page"
          className="w-4 h-14 shrink-0 flex items-center justify-center text-[#facc15] disabled:opacity-25 hover:brightness-125 active:scale-90 transition-transform"
        >
          <ChevronLeft className="w-4 h-4 fill-current stroke-[#422006]" />
        </button>

        <div className="flex-1 min-w-0 h-full overflow-y-auto shinobi-scroll flex flex-col gap-2 py-0.5">
          {step1PageItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4 text-xs font-bold text-amber-200/85 bg-black/40 border border-[#6e4c23] rounded space-y-1">
              <span>
                {upgradeableNinjas.length === 0
                  ? 'Nessuna carta potenziabile: tutte le tue carte hanno raggiunto il livello massimo della propria Forma.'
                  : 'Nessuna carta trovata con i filtri correnti.'}
              </span>
            </div>
          ) : (
            step1PageItems.map((n) => {
              const displayName = n.shortName ?? n.name;
              const maxLv = getNinjaMaxLevel(n);
              const reqExp = getNinjaXpNeeded(n.level, maxLv);
              const curExp = Math.max(0, Math.floor(n.xp ?? 0));
              const isInWar = activeFormationSet.has(n.id);

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => enterStep2(n.id)}
                  className="relative w-full text-left rounded-[4px] border-2 border-[#3b2009] shadow-[0_3px_8px_rgba(0,0,0,0.65)] overflow-hidden hover:brightness-105 active:scale-[0.99] transition-all"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(228,205,168,0.92) 0%, rgba(196,164,117,0.88) 55%, rgba(176,141,94,0.94) 100%)',
                  }}
                >
                  <div className="border border-[#f7e7c8]/60 rounded-[2px] px-2.5 py-1.5 flex items-center justify-between gap-2.5 relative">
                    {/* Left Portrait using OrnateNinjaCard (no onClick -> renders div, no nested button) */}
                    <div className="relative z-10 shrink-0">
                      <OrnateNinjaCard
                        ninja={n}
                        size="thumb"
                        className="!w-[46px] !h-[60px]"
                      />
                    </div>

                    {/* Center Name + Level / Cap */}
                    <div className="relative z-10 flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[15px] font-extrabold text-white text-stroke-dark truncate leading-tight">
                          {displayName}
                        </span>
                        {isInWar && (
                          <span className="shrink-0 text-[10px] font-extrabold italic text-red-500 text-stroke-dark">
                            War
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[13.5px] font-extrabold text-white text-stroke-dark leading-none tabular-nums">
                        Lv: {n.level} / {maxLv}
                      </div>
                    </div>

                    {/* Right Status: UPGRADE + EXP */}
                    <div className="relative z-10 shrink-0 text-right">
                      <div className="font-display text-[16px] font-extrabold text-[#22ff22] text-stroke-dark tracking-tight leading-none">
                        UPGRADE
                      </div>
                      <div className="mt-1 text-[10px] font-extrabold text-[#3f2309] tabular-nums">
                        EXP {formatExpNumber(curExp)}/{formatExpNumber(reqExp)}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => setStep1Page((p) => (p + 1) % step1TotalPages)}
          disabled={step1TotalPages <= 1}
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
              setStep1Page(0);
            }}
            placeholder="Cerca ninja da potenziare..."
            className="flex-1 bg-transparent text-xs text-amber-50 placeholder:text-amber-200/45 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStep1Page(0);
              }}
              className="text-amber-300 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Bottom Search, Filter, Page & Number Bar */}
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
            onClick={cycleStep1Filter}
            className="h-[26px] px-3 rounded-[4px] bg-gradient-to-b from-[#b48952] via-[#7c562c] to-[#4a2f14] border border-[#f5d07a] shadow flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-extrabold text-[#fef3c7] text-stroke-sm whitespace-nowrap">
              {step1Filter === 'ALL' ? 'Filter' : `Filter: ${step1Filter}`}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStep1Page((p) => (p + 1) % step1TotalPages)}
            className="h-[24px] px-2.5 bg-[#120905]/95 border border-[#b8924d] rounded-[3px] flex items-center gap-2 tabular-nums"
          >
            <span className="text-[10.5px] font-bold text-[#d9b879]">Page</span>
            <span className="text-[12px] font-extrabold text-white">
              {safeStep1Page + 1}/{step1TotalPages}
            </span>
          </button>
          <div className="h-[24px] px-2.5 bg-[#120905]/95 border border-[#b8924d] rounded-[3px] flex items-center gap-1.5 tabular-nums">
            <span className="text-[10.5px] font-bold text-[#d9b879]">Number</span>
            <span className="text-[12px] font-extrabold text-white">
              {filteredUpgradeableNinjas.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  Search,
  Shield,
  Sparkles,
  Star,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { Ninja, NinjaGrade } from '../../types/game';
import {
  formatSilver,
  getGearForgeUpgradeCost,
  getGearPieceStatRows,
  getNinjaDerivedStats,
  getNinjaGrowth,
  getNinjaLevelBorderClass,
  getNinjaMaxLevel,
  getNinjaXpNeeded,
  MAX_GEAR_LEVEL,
  normalizeGearRefineLevel,
} from '../../utils/combatPower';
import { getFeatureUnlocks, UNLOCK_LABELS } from '../../utils/unlocks';
import {
  CostumeShirtIcon,
  DarkHoundIcon,
  ForgeStoneIcon,
  GrowthRadarChart,
  HexButtonWatermark,
  NinjaPortraitArt,
  OrnateNinjaCard,
  ScrollRollerCap,
} from '../artwork/GameArt';
import { SubScreenShell } from './SubScreenShell';
import { CommonScreenProps, sortNinjasActiveTeamFirst } from './NinjaScreenShared';

type NinjaSubPanel = null | 'equip' | 'skill' | 'pill' | 'cursed-seal' | 'bloodline' | 'recast';

/* =========================================================
   1. NINJA SCREEN (Exact Reference Layout + 6 Interactive Systems)
   ========================================================= */
export const NinjaScreen: React.FC<CommonScreenProps> = ({
  state,
  selectedNinjaId,
  onSelectNinja,
  onNavigate,
  onAction,
}) => {
  const [gradeFilter, setGradeFilter] = useState<'ALL' | NinjaGrade | 'WAR'>('ALL');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [activeSubPanel, setActiveSubPanel] = useState<NinjaSubPanel>(null);
  const unlocks = useMemo(() => getFeatureUnlocks(state.dungeonStars), [state.dungeonStars]);

  const activeFormationSlots = useMemo(
    () => (state.formations[state.activeFormIndex] ?? []).slice(0, 6),
    [state.formations, state.activeFormIndex]
  );

  const activeForm = useMemo(
    () => new Set(activeFormationSlots.filter((id): id is string => Boolean(id))),
    [activeFormationSlots]
  );

  const orderedNinjas = useMemo(() => {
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
    return sortNinjasActiveTeamFirst(state.ninjas, activeFormationSlots, priorityOrder);
  }, [state.ninjas, activeFormationSlots]);

  const filteredNinjas = useMemo(() => {
    return orderedNinjas.filter((n) => {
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
  }, [orderedNinjas, gradeFilter, activeForm, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(filteredNinjas.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageNinjas = filteredNinjas.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const selected: Ninja =
    orderedNinjas.find((n) => n.id === selectedNinjaId) ?? orderedNinjas[0] ?? state.ninjas[0];
  const stats = getNinjaDerivedStats(selected, state);
  const growth = getNinjaGrowth(selected);

  const displayHp = stats.hp;
  const displayCombat = stats.power;

  const cycleFilter = () => {
    const order: ('ALL' | NinjaGrade | 'WAR')[] = ['ALL', 'SSS', 'SS', 'S', 'A', 'WAR'];
    const next = order[(order.indexOf(gradeFilter) + 1) % order.length];
    setGradeFilter(next);
    setPage(0);
  };

  const sixButtons: { id: Exclude<NinjaSubPanel, null>; label: string }[] = [
    { id: 'equip', label: 'Equip' },
    { id: 'skill', label: 'Skill' },
    { id: 'pill', label: 'Pill' },
    { id: 'cursed-seal', label: 'Cursed  Seal' },
    { id: 'bloodline', label: 'Bloodline' },
    { id: 'recast', label: 'Recast' },
  ];

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
      {/* Top Folder Tab Row */}
      <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
        <div
          className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
          style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[13px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
            Ninja
          </span>
        </div>

        {/* Filter status indicator when active */}
        {gradeFilter !== 'ALL' && (
          <span className="text-[10.5px] font-bold text-[#fde047] pb-0.5">
            Filter: {gradeFilter}
          </span>
        )}
      </div>

      {/* Main Gold-Trimmed Translucent Panel */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#1c0c06]/60 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2.5 pt-2.5 pb-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)]">
        {/* Upper Split: Left Ninja Card + Right Pentagon Growth Radar */}
        <div className="flex items-start justify-between gap-1.5">
          {/* Left Featured Ninja Card */}
          <div className="shrink-0 pl-0.5 pt-0.5">
            <OrnateNinjaCard
              ninja={selected}
              size="hero"
              showCenterSeal={selected.grade === 'SSS'}
              onClick={() => onNavigate('upgrade', selected.id)}
            />
          </div>

          {/* Right: Growth Label + Sumi-e Radar + Companion & Costume Icons */}
          <div className="relative flex-1 min-w-0 flex flex-col items-center">
            <div className="text-[12.5px] font-bold text-[#e6c88a] leading-none mb-0.5">
              Growth
            </div>

            {/* Radar Container with Positioned 5 Stat Callouts */}
            <div className="relative w-[198px] h-[160px] flex items-center justify-center">
              <GrowthRadarChart
                nin={growth.nin}
                tai={growth.tai}
                vit={growth.vit}
                int={growth.int}
                gen={growth.gen}
              />

              {/* Top: Nin. */}
              <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[12px] font-extrabold text-stroke-sm tabular-nums">
                <span className="text-white">Nin.</span>{' '}
                <span className="text-[#fbbf24]">{growth.nin}</span>
              </div>

              {/* Top-Right: Tai. */}
              <div className="absolute top-[12px] -right-1 whitespace-nowrap text-[12px] font-extrabold text-stroke-sm tabular-nums">
                <span className="text-white">Tai.</span>{' '}
                <span className="text-[#fbbf24]">{growth.tai}</span>
              </div>

              {/* Right: Vit. */}
              <div className="absolute top-[56%] -right-1 whitespace-nowrap text-[12px] font-extrabold text-stroke-sm tabular-nums">
                <span className="text-white">Vit.</span>{' '}
                <span className="text-[#fbbf24]">{growth.vit}</span>
              </div>

              {/* Bottom: Int. */}
              <div className="absolute bottom-[2px] left-1/2 -translate-x-1/2 whitespace-nowrap text-[12px] font-extrabold text-stroke-sm tabular-nums">
                <span className="text-white">Int.</span>{' '}
                <span className="text-[#fbbf24]">{growth.int}</span>
              </div>

              {/* Left: Gen. */}
              <div className="absolute top-[54%] -left-1 whitespace-nowrap text-[12px] font-extrabold text-stroke-sm tabular-nums">
                <span className="text-white">Gen.</span>{' '}
                <span className="text-[#fbbf24]">{growth.gen}</span>
              </div>

              {/* Bottom-Left: Hound Companion Slot */}
              <button
                type="button"
                onClick={() => onNavigate('summon-beast')}
                title="Summon Beast & Companion Synergy"
                className="absolute left-2 -bottom-2 w-[38px] h-[38px] border-2 border-[#3b82f6] rounded-[3px] overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.85)] hover:scale-105 active:scale-95 transition-transform"
              >
                <DarkHoundIcon />
              </button>

              {/* Bottom-Right: Costume T-shirt Toggle Button */}
              <button
                type="button"
                onClick={() => onAction('toggle-costume', { ninjaId: selected.id })}
                title={selected.costumeActive ? 'Costume Active (+6% Stats) — Click to Unequip' : 'Equip Shinobi Costume (+6% Stats)'}
                className={`absolute right-0 -bottom-2.5 w-[40px] h-[40px] rounded-full border-2 shadow-[0_3px_8px_rgba(0,0,0,0.85)] flex items-center justify-center transition-all hover:scale-105 active:scale-95 ${
                  selected.costumeActive
                    ? 'bg-gradient-to-b from-[#4a2e08] to-[#1a0e03] border-[#fde047] ring-2 ring-amber-400/50'
                    : 'bg-gradient-to-b from-[#1a1410] to-[#080504] border-[#e6c36a]'
                }`}
              >
                <CostumeShirtIcon active={selected.costumeActive} />
              </button>
            </div>
          </div>
        </div>

        {/* HP & Combat Row + Card EXP Bar */}
        <div className="space-y-1 px-1 pt-1">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] font-bold text-[#e6c88a]">HP:</span>
              <span className="font-condensed text-[21px] font-extrabold text-white tabular-nums tracking-tight leading-none text-stroke-dark">
                {displayHp}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold text-[#e6c88a]">Combat:</span>
              <span className="font-condensed text-[21px] font-extrabold text-white tabular-nums tracking-tight leading-none text-stroke-dark">
                {displayCombat}
              </span>
            </div>
          </div>

          {(() => {
            const ninjaMaxLv = getNinjaMaxLevel(selected);
            const xpNeed = getNinjaXpNeeded(selected.level, ninjaMaxLv);
            const curXp = selected.xp ?? 0;
            const pct = selected.level >= ninjaMaxLv ? 100 : Math.min(100, Math.round((curXp / Math.max(1, xpNeed)) * 100));
            return (
              <div className="flex items-center gap-2 text-[10px] font-bold tabular-nums">
                <span className="text-[#fde047] shrink-0">Lv.{selected.level}/{ninjaMaxLv}</span>
                <div className="flex-1 h-[6px] rounded-full bg-[#120905] border border-[#6e5229] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#fde047] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-amber-100/90 shrink-0">
                  {selected.level >= ninjaMaxLv ? 'EXP MAX' : `EXP ${curXp}/${xpNeed}`}
                </span>
              </div>
            );
          })()}
        </div>

        {/* 6 Metallic Silver Action Buttons (3 Columns × 2 Rows) */}
        <div className="grid grid-cols-3 gap-x-2 gap-y-2 pt-1">
          {sixButtons.map((btn) => {
            const lockReq =
              btn.id === 'bloodline' && !unlocks.bloodline
                ? UNLOCK_LABELS.bloodline
                : btn.id === 'cursed-seal' && !unlocks.cursedSeal
                  ? UNLOCK_LABELS.cursedSeal
                  : null;
            return (
              <button
                key={btn.id}
                type="button"
                title={lockReq ?? btn.label}
                onClick={() => {
                  if (btn.id === 'equip') {
                    onNavigate('equipment', selected.id);
                  } else if (btn.id === 'skill') {
                    onNavigate('skills', selected.id);
                  } else if (btn.id === 'bloodline') {
                    onNavigate('bloodline', selected.id);
                  } else if (btn.id === 'cursed-seal') {
                    onNavigate('cursed-seal', selected.id);
                  } else {
                    setActiveSubPanel(btn.id);
                  }
                }}
                className={`shinobi-menu-btn h-[38px] rounded-[5px] overflow-hidden flex items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  lockReq ? 'opacity-70 grayscale-[0.45]' : ''
                }`}
              >
                <HexButtonWatermark />
                {lockReq ? (
                  <span className="relative z-10 flex flex-col items-center justify-center leading-tight">
                    <span className="flex items-center gap-0.5 text-[11px] font-extrabold text-[#16120e] whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                      <Lock className="w-2.5 h-2.5 text-[#7f1d1d] shrink-0" />
                      <span>{btn.label}</span>
                    </span>
                    <span className="text-[8px] font-black text-[#7f1d1d] leading-none">
                      {lockReq}
                    </span>
                  </span>
                ) : (
                  <span className="relative z-10 text-[12.5px] font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                    {btn.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lower Horizontal Scroll Selector Bar */}
      <div className="relative z-10 mt-1 flex items-center">
        {/* Left Wooden Scroll Roller Cap */}
        <ScrollRollerCap />

        {/* Unrolled Scroll Parchment Strip + 4 Ninja Thumbnails + Arrows */}
        <div className="relative flex-1 -ml-2 pl-2 pr-1 h-[74px] bg-gradient-to-b from-[#2b1a10]/95 via-[#180d07]/95 to-[#28160c]/95 border-y-[1.5px] border-r-[1.5px] border-[#b8924d] rounded-r-[4px] flex items-center justify-between gap-1 shadow-md">
          {/* Left Page Arrow */}
          <button
            type="button"
            onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
            aria-label="Previous ninja page"
            className="w-5 h-12 shrink-0 flex items-center justify-center text-[#f5c747] hover:text-amber-200 active:scale-90 transition-transform"
          >
            <ChevronLeft className="w-5 h-5 fill-current stroke-[#3d2306]" />
          </button>

          {/* 4 Square Ninja Tiles */}
          <div className="flex-1 grid grid-cols-4 gap-1.5 items-center">
            {pageNinjas.map((n) => {
              const isSelected = n.id === selected.id;
              const isInWar = activeForm.has(n.id);
              const levelBorder = getNinjaLevelBorderClass(n.level, n.evolutionStage ?? 1);

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onSelectNinja(n.id)}
                  className={`relative h-[62px] rounded-[4px] border-2 ${levelBorder} overflow-visible bg-[#140a06] transition-transform duration-150 hover:brightness-110 active:scale-95 ${
                    isSelected ? 'ring-2 ring-[#ffedd5] shadow-[0_0_12px_rgba(251,146,60,0.8)]' : ''
                  }`}
                >
                  <div className="w-full h-full overflow-hidden rounded-[2px] relative">
                    <NinjaPortraitArt artKey={n.artKey} imageUrl={n.imageUrl} alt={n.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />

                    {/* Top-Left Level */}
                    <span className="absolute top-0.5 left-1 font-condensed text-[13px] font-extrabold text-[#fde047] leading-none text-stroke-dark tabular-nums">
                      Lv{n.level}
                    </span>

                    {/* Top-Right Red "War" Stamp if in active Formation */}
                    {isInWar && (
                      <span className="absolute top-0.5 right-0.5 text-[10px] font-extrabold italic text-red-500 leading-none text-stroke-dark rotate-[-10deg]">
                        War
                      </span>
                    )}

                    {/* Bottom Name */}
                    <span className="absolute bottom-0.5 left-0.5 right-0.5 text-[9.5px] font-extrabold text-white leading-[1.05] text-center line-clamp-2 text-stroke-dark">
                      {n.shortName ?? n.name}
                    </span>
                  </div>

                  {/* Orange Corner Bracket Highlights on Active Selection */}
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

          {/* Right Page Arrow */}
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

      {/* Inline Search Bar if toggled */}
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
          {/* Magnifying Glass Search Button */}
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search ninja"
            className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#2b1e10] to-[#0a0604] border-2 border-[#f2d079] flex items-center justify-center text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all shadow"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* Filter Button */}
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

        {/* Page & Number Counters */}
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
              {state.ninjas.filter((n) => n.owned).length}/{state.ninjas.length}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Overlay Drawer for the 6 Action Buttons (Equip, Skill, Pill, Cursed Seal, Bloodline, Recast) */}
      {activeSubPanel && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[360px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                {selected.shortName ?? selected.name} ·{' '}
                {activeSubPanel === 'equip'
                  ? 'Shinobi Equip'
                  : activeSubPanel === 'skill'
                    ? 'Jutsu & Skills'
                    : activeSubPanel === 'pill'
                      ? 'Attribute Pills'
                      : activeSubPanel === 'cursed-seal'
                        ? 'Cursed Seal'
                        : activeSubPanel === 'bloodline'
                          ? 'Bloodline Awakening'
                          : 'Growth Recast'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveSubPanel(null)}
                aria-label="Close panel"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2.5 max-h-[58vh] overflow-y-auto shinobi-scroll text-xs">
              {activeSubPanel === 'equip' && (
                <div className="space-y-2">
                  {(state.equipment ?? []).filter((g) => g.equippedTo === selected.id).length === 0 ? (
                    <div className="bg-[#120905] border border-[#5e4423] rounded p-3 text-center space-y-2">
                      <p className="text-[11px] text-amber-200/80">
                        Nessun equipaggiamento indossato su {selected.shortName ?? selected.name}.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSubPanel(null);
                          onNavigate('equipment', selected.id);
                        }}
                        className="gold-action-btn px-3 py-1.5 rounded text-[11px] font-extrabold"
                      >
                        Vai a Equipment
                      </button>
                    </div>
                  ) : (
                    (state.equipment ?? [])
                      .filter((g) => g.equippedTo === selected.id)
                      .map((piece) => {
                        const forgeCost = getGearForgeUpgradeCost(piece.level);
                        const ownedStones = forgeCost ? (state.inventory[forgeCost.stoneKey] ?? 0) : 0;
                        const statText = getGearPieceStatRows(piece)
                          .map((r) => `${r.label} +${r.value}`)
                          .join(' · ');
                        const itemMax = piece.maxLevel ?? MAX_GEAR_LEVEL;
                        const isMax = piece.level >= itemMax || !forgeCost;
                        const hasEnoughStones = !isMax && ownedStones >= forgeCost.quantity;
                        return (
                          <div
                            key={piece.id}
                            className="bg-[#120905] border border-[#5e4423] rounded p-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-extrabold text-white truncate flex items-center gap-1 flex-wrap">
                                <span className="truncate">{piece.name}</span>
                                {(piece.refineLevel ?? 0) > 0 && (
                                  <span className="px-1 py-[0.5px] rounded-[3px] bg-[#0e7490] border border-[#67e8f9]/85 text-[9.5px] font-black text-[#ecfeff] leading-tight tabular-nums shrink-0">
                                    +{normalizeGearRefineLevel(piece.refineLevel)}
                                  </span>
                                )}
                                <span className="text-[#fde047] tabular-nums">
                                  Lv.{piece.level}/{itemMax}
                                </span>
                              </div>
                              <div className="text-[10.5px] text-amber-200/80 tabular-nums">
                                {piece.slot} · {statText}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isMax || !hasEnoughStones}
                              onClick={() =>
                                onAction('enhance-gear', {
                                  ninjaId: selected.id,
                                  gearId: piece.id,
                                  currency: 'forge',
                                })
                              }
                              className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 tabular-nums flex items-center gap-1"
                            >
                              {isMax ? (
                                <span>MAX LV.{itemMax}</span>
                              ) : (
                                <>
                                  <ForgeStoneIcon tier={forgeCost.tier} className="w-4 h-4 shrink-0" />
                                  <span className={hasEnoughStones ? '' : 'text-red-900'}>
                                    {ownedStones}/{forgeCost.quantity}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })
                  )}
                </div>
              )}

              {activeSubPanel === 'pill' && (
                <div className="space-y-2.5">
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1">
                    <div className="font-extrabold text-[#fde047]">
                      Chakra Attribute Pills · Owned: {state.inventory.trainingPills}
                    </div>
                    <p className="text-[11px] text-amber-100/80">
                      Each pill permanently boosts Nin, Tai, Gen, Vit & Int growth on {selected.shortName ?? selected.name}.
                    </p>
                    <div className="text-[11px] text-emerald-300 font-bold tabular-nums">
                      Pills Absorbed: {selected.pillsUsed ?? 0}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={state.inventory.trainingPills < 3}
                    onClick={() => onAction('feed-ninja-pill', { ninjaId: selected.id })}
                    className="w-full gold-action-btn rounded py-2 font-extrabold"
                  >
                    Consume 3 Pills (+3 All Growth Stats)
                  </button>
                </div>
              )}

              {activeSubPanel === 'cursed-seal' && (
                <div className="space-y-2.5">
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-purple-300">Heaven & Earth Cursed Seal</span>
                      <span className="font-extrabold text-white tabular-nums">
                        Stage {selected.cursedSealLevel ?? 0}/10
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-100/80">
                      Awakens forbidden Orochimaru chakra: +6 Nin/Tai Growth & +3.5% Combat Power per stage.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={state.inventory.breakthroughStones < 3 || state.silver < 22000 || (selected.cursedSealLevel ?? 0) >= 10}
                    onClick={() => onAction('upgrade-cursed-seal', { ninjaId: selected.id })}
                    className="w-full crimson-action-btn rounded py-2 font-extrabold"
                  >
                    Unseal Stage +1 (3 Break Stones · 22K Silver)
                  </button>
                </div>
              )}

              {activeSubPanel === 'bloodline' && (
                <div className="space-y-2.5">
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-red-300">Kekkei Genkai Bloodline</span>
                      <span className="font-extrabold text-white tabular-nums">
                        Tier {selected.bloodlineLevel ?? 0}/10
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-100/80">
                      Purifies clan lineage: +8 Nin/Gen/Int Growth & +4% All Stats per tier.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={state.inventory.soulDust < 120 || (selected.bloodlineLevel ?? 0) >= 10}
                    onClick={() => onAction('upgrade-bloodline', { ninjaId: selected.id })}
                    className="w-full crimson-action-btn rounded py-2 font-extrabold"
                  >
                    Awaken Bloodline (120 Soul Dust)
                  </button>
                </div>
              )}

              {activeSubPanel === 'recast' && (
                <div className="space-y-2.5">
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5">
                    <div className="font-extrabold text-[#fde047]">Growth Pentagon Recast</div>
                    <p className="text-[11px] text-amber-100/80">
                      Recast chakra distribution to push Nin, Tai, Gen, Vit & Int higher!
                    </p>
                    <div className="grid grid-cols-5 gap-1 pt-1 text-center tabular-nums">
                      <div>
                        <div className="text-[10px] text-amber-300">Nin</div>
                        <div className="font-extrabold text-white">{growth.nin}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-amber-300">Tai</div>
                        <div className="font-extrabold text-white">{growth.tai}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-amber-300">Gen</div>
                        <div className="font-extrabold text-white">{growth.gen}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-amber-300">Vit</div>
                        <div className="font-extrabold text-white">{growth.vit}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-amber-300">Int</div>
                        <div className="font-extrabold text-white">{growth.int}</div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={state.silver < 18000}
                    onClick={() => onAction('recast-growth', { ninjaId: selected.id })}
                    className="w-full gold-action-btn rounded py-2 font-extrabold"
                  >
                    Recast Growth (18K Silver)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { UpgradeScreen } from './UpgradeScreen';

/* =========================================================
   4. NINJA SOUL SCREEN (Soul Constellation, Hunt & Devour)
   ========================================================= */
export const NinjaSoulScreen: React.FC<CommonScreenProps> = ({
  state,
  selectedNinjaId,
  onSelectNinja,
  onBack,
  onAction,
}) => {
  const activeFormationSlots = useMemo(
    () => (state.formations[state.activeFormIndex] ?? []).slice(0, 6),
    [state.formations, state.activeFormIndex]
  );
  const owned = useMemo(
    () => sortNinjasActiveTeamFirst(state.ninjas.filter((n) => n.owned), activeFormationSlots),
    [state.ninjas, activeFormationSlots]
  );
  const selected = owned.find((n) => n.id === selectedNinjaId) ?? owned[0];
  const equippedSouls = state.souls.filter((s) => s.equippedTo === selected.id);
  const bagSouls = state.souls.filter((s) => s.equippedTo === null);

  const rarityColor: Record<string, string> = {
    Crimson: 'text-red-400 border-red-500/60 bg-red-950/40',
    Gold: 'text-amber-300 border-amber-400/60 bg-amber-950/40',
    Purple: 'text-purple-300 border-purple-400/60 bg-purple-950/40',
    Blue: 'text-sky-300 border-sky-400/60 bg-sky-950/40',
  };

  return (
    <SubScreenShell
      title="Ninja Soul"
      subtitle={`Soul Dust: ${state.inventory.soulDust.toLocaleString()} · Awaken & Infuse Chakra Orbs`}
      onBack={onBack}
    >
      {/* Ninja Selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 shinobi-scroll">
        {owned.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelectNinja(n.id)}
            className={`px-2.5 py-1.5 rounded border text-[11.5px] font-bold whitespace-nowrap transition-colors ${
              n.id === selected.id
                ? 'bg-[#d99d29] border-[#fde69e] text-[#1e0f04]'
                : 'bg-[#170c07] border-[#5e4423] text-amber-200/85 hover:text-white'
            }`}
          >
            {n.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Soul Hunt Banner */}
      <div className="hud-plate rounded-md p-2.5 flex items-center justify-between gap-2">
        <div>
          <div className="text-[12.5px] font-extrabold text-[#fde047]">Chakra Soul Hunt</div>
          <p className="text-[10.5px] text-amber-200/80">Extract rare Crimson & Gold Ninja Souls</p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            type="button"
            disabled={state.silver < 20000}
            onClick={() => onAction('hunt-soul', { currency: 'silver' })}
            className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold whitespace-nowrap"
          >
            Hunt · 20K
          </button>
          <button
            type="button"
            disabled={state.gold < 25}
            onClick={() => onAction('hunt-soul', { currency: 'gold' })}
            className="crimson-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold whitespace-nowrap"
          >
            Sage · 25G
          </button>
        </div>
      </div>

      {/* Equipped Souls for Selected Ninja */}
      <div className="space-y-1.5">
        <h3 className="text-[11.5px] font-bold text-amber-200/85">
          {selected.name} — Equipped Souls ({equippedSouls.length}/4)
        </h3>
        {equippedSouls.length === 0 ? (
          <div className="bg-[#140a06] border border-[#594020] rounded p-3 text-center text-xs text-amber-200/70">
            No Ninja Souls bound yet. Equip one from your Soul Bag below.
          </div>
        ) : (
          <div className="space-y-1.5">
            {equippedSouls.map((soul) => {
              const infuseCost = 90 + soul.level * 25;
              return (
                <div
                  key={soul.id}
                  className={`rounded-md border p-2.5 flex items-center justify-between gap-2 ${rarityColor[soul.rarity]}`}
                >
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-extrabold text-white truncate">
                      {soul.name} <span className="text-amber-300 tabular-nums">Lv.{soul.level}</span>
                    </div>
                    <div className="text-[11px] text-amber-100/85 tabular-nums">
                      {soul.rarity} · {soul.stat} · Soul Power +{Math.round(soul.powerValue * (1 + (soul.level - 1) * 0.35)).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={state.inventory.soulDust < infuseCost}
                      onClick={() => onAction('upgrade-soul', { soulId: soul.id, dustCost: infuseCost })}
                      className="gold-action-btn px-2.5 py-1 rounded text-[11px] font-extrabold tabular-nums"
                    >
                      Infuse ({infuseCost})
                    </button>
                    <button
                      type="button"
                      onClick={() => onAction('unequip-soul', { soulId: soul.id })}
                      className="hud-plate px-2 py-1 rounded text-[10.5px] font-bold text-amber-200"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Unequipped Soul Bag */}
      <div className="space-y-1.5">
        <h3 className="text-[11.5px] font-bold text-amber-200/85">Soul Storage ({bagSouls.length})</h3>
        {bagSouls.length === 0 ? (
          <div className="bg-[#140a06] border border-[#594020] rounded p-3 text-center text-xs text-amber-200/70">
            Storage empty. Use Chakra Soul Hunt above to extract new Ninja Souls!
          </div>
        ) : (
          <div className="space-y-1.5">
            {bagSouls.map((soul) => (
              <div
                key={soul.id}
                className={`rounded-md border p-2 flex items-center justify-between gap-2 ${rarityColor[soul.rarity]}`}
              >
                <div className="min-w-0">
                  <div className="text-[12px] font-extrabold text-white truncate">
                    {soul.name} Lv.{soul.level}
                  </div>
                  <div className="text-[10.5px] text-amber-100/80 tabular-nums">
                    {soul.rarity} · {soul.stat} +{soul.powerValue.toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={equippedSouls.length >= 4}
                    onClick={() => onAction('equip-soul', { soulId: soul.id, ninjaId: selected.id })}
                    className="gold-action-btn px-2.5 py-1 rounded text-[11px] font-extrabold"
                  >
                    Equip
                  </button>
                  <button
                    type="button"
                    onClick={() => onAction('devour-soul', { soulId: soul.id })}
                    className="crimson-action-btn px-2 py-1 rounded text-[11px] font-extrabold"
                  >
                    Dissolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SubScreenShell>
  );
};

/* =========================================================
   5. BREAKTHROUGH LIMIT SCREEN (Limit Break / Awakening)
   ========================================================= */
export const BreakthroughScreen: React.FC<CommonScreenProps> = ({
  state,
  selectedNinjaId,
  onSelectNinja,
  onBack,
  onAction,
}) => {
  const [bursting, setBursting] = useState(false);
  const activeFormationSlots = useMemo(
    () => (state.formations[state.activeFormIndex] ?? []).slice(0, 6),
    [state.formations, state.activeFormIndex]
  );
  const owned = useMemo(
    () => sortNinjasActiveTeamFirst(state.ninjas.filter((n) => n.owned), activeFormationSlots),
    [state.ninjas, activeFormationSlots]
  );
  const selected = owned.find((n) => n.id === selectedNinjaId) ?? owned[0];
  const stats = getNinjaDerivedStats(selected, state);

  const isMaxBreak = selected.breakthrough >= 10 && selected.limitStage >= 5;
  const isStageGate = selected.breakthrough >= 10 && selected.limitStage < 5;
  const stoneCost = isStageGate ? 10 : 4 + selected.breakthrough;
  const silverCost = isStageGate ? 85000 : 28000 + selected.breakthrough * 6000;
  const canBreak = !isMaxBreak && state.inventory.breakthroughStones >= stoneCost && state.silver >= silverCost;

  const triggerBreak = () => {
    if (!canBreak) return;
    setBursting(true);
    onAction('breakthrough-ninja', {
      ninjaId: selected.id,
      stoneCost,
      silverCost,
      promoteStage: isStageGate,
    });
    setTimeout(() => setBursting(false), 550);
  };

  return (
    <SubScreenShell
      title="Breakthrough Limit"
      subtitle={`Breakthrough Stones: ${state.inventory.breakthroughStones} · Silver: ${formatSilver(state.silver)}`}
      onBack={onBack}
    >
      {/* Ninja Selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 shinobi-scroll">
        {owned.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelectNinja(n.id)}
            className={`px-2.5 py-1.5 rounded border text-[11.5px] font-bold whitespace-nowrap transition-colors ${
              n.id === selected.id
                ? 'bg-[#a31d17] border-[#f7a28c] text-white'
                : 'bg-[#170c07] border-[#5e4423] text-amber-200/85 hover:text-white'
            }`}
          >
            {n.name.split(' ')[0]} +{n.breakthrough}
          </button>
        ))}
      </div>

      {/* Awakening Altar */}
      <div
        className={`hud-plate rounded-md p-3 flex flex-col items-center text-center space-y-2.5 transition-transform duration-200 ${
          bursting ? 'scale-[1.02] ring-2 ring-amber-400' : ''
        }`}
      >
        <div className="relative">
          <OrnateNinjaCard ninja={selected} size="hero" showCenterSeal={selected.limitStage >= 4} />
          <div className="mt-2 font-display text-sm font-extrabold text-[#fde047]">
            {selected.name}
          </div>
          <div className="text-[11.5px] font-bold text-amber-200 tabular-nums">
            Limit Stage {selected.limitStage} · Tier +{selected.breakthrough}/10
          </div>
        </div>

        {/* 10 Awakening Seal Nodes */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap max-w-[260px]">
          {Array.from({ length: 10 }).map((_, idx) => {
            const lit = idx < selected.breakthrough;
            return (
              <div
                key={idx}
                className={`w-5 h-5 rounded-full border flex items-center justify-center text-[9.5px] font-extrabold tabular-nums ${
                  lit
                    ? 'bg-gradient-to-b from-amber-300 to-red-600 border-yellow-200 text-white shadow-[0_0_8px_rgba(245,158,11,0.65)]'
                    : 'bg-[#120905] border-[#5e4423] text-amber-200/40'
                }`}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>

        {/* Stat Preview */}
        <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-amber-500/25 text-xs tabular-nums">
          <div className="bg-[#120905]/85 rounded p-2">
            <div className="flex items-center justify-center gap-1 text-[10px] text-amber-300">
              <Swords className="w-3 h-3" /> ATK
            </div>
            <div className="font-extrabold text-white mt-0.5">{stats.atk.toLocaleString()}</div>
            <div className="text-[10px] text-emerald-400 font-bold">
              {isMaxBreak ? 'MAX' : `+${isStageGate ? '32%' : '16%'}`}
            </div>
          </div>
          <div className="bg-[#120905]/85 rounded p-2">
            <div className="flex items-center justify-center gap-1 text-[10px] text-amber-300">
              <Shield className="w-3 h-3" /> DEF
            </div>
            <div className="font-extrabold text-white mt-0.5">{stats.def.toLocaleString()}</div>
            <div className="text-[10px] text-emerald-400 font-bold">
              {isMaxBreak ? 'MAX' : `+${isStageGate ? '32%' : '16%'}`}
            </div>
          </div>
          <div className="bg-[#120905]/85 rounded p-2">
            <div className="flex items-center justify-center gap-1 text-[10px] text-amber-300">
              <Flame className="w-3 h-3" /> HP
            </div>
            <div className="font-extrabold text-white mt-0.5">{stats.hp.toLocaleString()}</div>
            <div className="text-[10px] text-emerald-400 font-bold">
              {isMaxBreak ? 'MAX' : `+${isStageGate ? '32%' : '16%'}`}
            </div>
          </div>
        </div>

        {/* Breakthrough Trigger */}
        <div className="w-full space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-amber-200/85 tabular-nums px-1">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Cost: {stoneCost} Stones
            </span>
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              {formatSilver(silverCost)} Silver
            </span>
          </div>
          <button
            type="button"
            disabled={!canBreak}
            onClick={triggerBreak}
            className="w-full crimson-action-btn rounded-md py-2.5 text-sm font-extrabold tracking-wide"
          >
            {isMaxBreak
              ? 'Ultimate Limit Reached'
              : isStageGate
                ? `Awaken Limit Stage ${selected.limitStage + 1}!`
                : `Breakthrough to +${selected.breakthrough + 1}`}
          </button>
        </div>
      </div>
    </SubScreenShell>
  );
};

export * from './EquipmentScreen';
export * from './SkillsScreen';
export * from './BloodlineScreen';

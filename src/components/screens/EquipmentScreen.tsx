import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Search,
  X,
} from 'lucide-react';
import { findGearCatalogTemplate } from '../../data/initialData';
import {
  EquipmentSlotKey,
  GearPiece,
  Ninja,
  NinjaGrade,
} from '../../types/game';
import {
  canCardEquipGear,
  formatSilver,
  GEAR_MAX_REFINE_LEVEL,
  getCardCombatStats,
  getEligibleRefineCopies,
  getEnhanceCosts,
  getEquipmentTriggerLabel,
  getGearForgeUpgradeCost,
  getGearPieceStatRows,
  getGearRefineBonusPct,
  getGearRefineCost,
  getNinjaLevelBorderClass,
  getOrderedEquippedGearForCard,
  MAX_GEAR_LEVEL,
  normalizeGearRefineLevel,
} from '../../utils/combatPower';
import { getFeatureUnlocks, UNLOCK_LABELS } from '../../utils/unlocks';
import {
  EquipmentSlotIcon,
  ForgeStoneIcon,
  GoldCoinIcon,
  HexButtonWatermark,
  NinjaPortraitArt,
  OrnateNinjaCard,
  ScrollRollerCap,
  SilverCoinIcon,
} from '../artwork/GameArt';
import { CommonScreenProps, sortNinjasActiveTeamFirst } from './NinjaScreenShared';

/* =========================================================
   1B. EQUIPMENT SCREEN (Exact Reference Layout: 4 Left + 4 Right Slots + 10 Stats)
   ========================================================= */
const LEFT_SLOTS: EquipmentSlotKey[] = ['headband', 'armor', 'gauntlet', 'kunai'];
const RIGHT_SLOTS: EquipmentSlotKey[] = ['necklace', 'ring', 'shuriken', 'boots'];
const ENHANCE_DRAG_THRESHOLD_PX = 6;

export const EquipmentScreen: React.FC<CommonScreenProps> = ({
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
  const [selectedSlotKey, setSelectedSlotKey] = useState<EquipmentSlotKey>('headband');
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [enhanceStage, setEnhanceStage] = useState<'none' | 'list' | 'upgrade'>('none');
  const [enhanceGearId, setEnhanceGearId] = useState<string | null>(null);
  const [enhanceSpecialEffectOpen, setEnhanceSpecialEffectOpen] = useState(false);
  const [refineStage, setRefineStage] = useState<'none' | 'list' | 'detail'>('none');
  const [refineGearId, setRefineGearId] = useState<string | null>(null);
  const [refineSpecialEffectOpen, setRefineSpecialEffectOpen] = useState(false);
  const [refineConfirmCopies, setRefineConfirmCopies] = useState<GearPiece[] | null>(null);
  const [isEnhanceDragging, setIsEnhanceDragging] = useState(false);
  const unlocks = useMemo(() => getFeatureUnlocks(state.dungeonStars), [state.dungeonStars]);

  const enhanceScrollRef = useRef<HTMLDivElement | null>(null);
  const enhancePointerDownRef = useRef(false);
  const enhanceStartYRef = useRef(0);
  const enhanceStartScrollTopRef = useRef(0);
  const enhanceDidDragRef = useRef(false);
  const enhanceSuppressClickRef = useRef(false);
  const enhanceClearSuppressTimerRef = useRef<number | null>(null);
  const enhanceClearDragListenersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      if (enhanceClearDragListenersRef.current) {
        enhanceClearDragListenersRef.current();
      }
      if (enhanceClearSuppressTimerRef.current) {
        window.clearTimeout(enhanceClearSuppressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setEnhanceSpecialEffectOpen(false);
    setRefineSpecialEffectOpen(false);
    setRefineConfirmCopies(null);
    if (enhanceScrollRef.current) {
      enhanceScrollRef.current.scrollTop = 0;
    }
  }, [enhanceStage, enhanceGearId, refineStage, refineGearId, selectedNinjaId, selectedSlotKey]);

  const handleEnhanceScrollPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;

    const el = enhanceScrollRef.current;
    if (!el) return;

    enhancePointerDownRef.current = true;
    enhanceStartYRef.current = e.clientY;
    enhanceStartScrollTopRef.current = el.scrollTop;
    enhanceDidDragRef.current = false;
    enhanceSuppressClickRef.current = false;
    setIsEnhanceDragging(true);

    const handleWindowPointerMove = (moveEvent: PointerEvent) => {
      if (!enhancePointerDownRef.current || !enhanceScrollRef.current) return;
      const deltaY = moveEvent.clientY - enhanceStartYRef.current;
      if (!enhanceDidDragRef.current && Math.abs(deltaY) >= ENHANCE_DRAG_THRESHOLD_PX) {
        enhanceDidDragRef.current = true;
        enhanceSuppressClickRef.current = true;
      }
      if (enhanceDidDragRef.current) {
        moveEvent.preventDefault();
        enhanceScrollRef.current.scrollTop = enhanceStartScrollTopRef.current - deltaY;
      }
    };

    const finishDrag = () => {
      if (!enhancePointerDownRef.current) return;
      enhancePointerDownRef.current = false;
      setIsEnhanceDragging(false);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      enhanceClearDragListenersRef.current = null;

      if (enhanceDidDragRef.current) {
        if (enhanceClearSuppressTimerRef.current) {
          window.clearTimeout(enhanceClearSuppressTimerRef.current);
        }
        enhanceClearSuppressTimerRef.current = window.setTimeout(() => {
          enhanceSuppressClickRef.current = false;
          enhanceDidDragRef.current = false;
        }, 60);
      }
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    enhanceClearDragListenersRef.current = () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, []);

  const handleEnhanceScrollClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (enhanceSuppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      enhanceSuppressClickRef.current = false;
      enhanceDidDragRef.current = false;
    }
  }, []);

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
      'sakura',
      'naruto-lvl-0',
      'sasuke-uchiha-lvl-0',
      'iruka',
      'mizuki',
      'choji-akimichi',
      'itachi-crimson',
      'itachi-sasuke-duo',
      'deva-path',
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
  const equipmentPool = state.equipment ?? [];
  const cardStats = getCardCombatStats(
    selected,
    equipmentPool,
    state.ownedPassiveSkills,
    state.cursedSeals
  );

  const getSlotGear = (key: EquipmentSlotKey) =>
    equipmentPool.find((g) => g.equippedTo === selected.id && g.slotKey === key);

  const activeGear = getSlotGear(selectedSlotKey);

  const cycleFilter = () => {
    const order: ('ALL' | NinjaGrade | 'WAR')[] = ['ALL', 'SSS', 'SS', 'S', 'A', 'WAR'];
    const next = order[(order.indexOf(gradeFilter) + 1) % order.length];
    setGradeFilter(next);
    setPage(0);
  };

  const renderSlotTile = (slotKey: EquipmentSlotKey) => {
    const piece = getSlotGear(slotKey);
    const isEquipped = Boolean(piece);
    const isUnique = Boolean(piece?.isUniqueEquipment);
    const refineLv = piece ? normalizeGearRefineLevel(piece.refineLevel) : 0;
    const isSlotSelected = selectedSlotKey === slotKey;

    return (
      <button
        key={slotKey}
        type="button"
        onClick={() => {
          setSelectedSlotKey(slotKey);
          setSlotModalOpen(true);
        }}
        title={
          piece
            ? `${piece.name}${refineLv > 0 ? ` +${refineLv}` : ''} (Lv.${piece.level})${isUnique && piece.uniqueOwnerLabel ? ` · UNIQUE (Solo: ${piece.uniqueOwnerLabel})` : ''}`
            : `${slotKey} (Vuoto — Clicca per equipaggiare)`
        }
        className={`relative w-[48px] h-[52px] rounded-[4px] border-[1.5px] p-1 flex items-center justify-center transition-all hover:brightness-110 active:scale-95 ${
          isEquipped && isUnique
            ? 'bg-gradient-to-b from-[#4c1111] via-[#2a0a0a] to-[#160505] border-[#ef4444] shadow-[0_0_12px_rgba(239,68,68,0.65)]'
            : isEquipped
              ? 'bg-gradient-to-b from-[#4e3418] via-[#2b1a0c] to-[#1a0f06] border-[#f5d068] shadow-[0_0_10px_rgba(245,208,104,0.45)]'
              : 'bg-gradient-to-b from-[#d4d4d8]/85 via-[#a1a1aa]/75 to-[#71717a]/85 border-white/80 shadow-[inset_0_0_6px_rgba(0,0,0,0.45)]'
        } ${isSlotSelected ? 'ring-2 ring-[#fde047]' : ''}`}
      >
        {/* Subtle hexagonal watermark inside empty silver slot */}
        {!isEquipped && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25 rounded-[3px]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.35) 1px, transparent 0)',
              backgroundSize: '6px 6px',
            }}
          />
        )}
        <div className="relative z-10 w-full h-full">
          <EquipmentSlotIcon
            slotKey={slotKey}
            equipped={isEquipped}
            imageUrl={piece?.imageUrl}
            alt={piece?.name}
          />
        </div>
        {isEquipped && isUnique && (
          <span className="absolute -top-1 -left-1 z-20 px-1 rounded-[2px] bg-[#dc2626] border border-[#fca5a5]/80 text-[8px] font-black text-white leading-tight">
            U
          </span>
        )}
        {isEquipped && refineLv > 0 && (
          <span className="absolute -top-1 -right-1 z-20 px-1 rounded-[2px] bg-[#0e7490] border border-[#67e8f9]/90 text-[8.5px] font-black text-[#ecfeff] leading-tight tabular-nums shadow">
            +{refineLv}
          </span>
        )}
        {isEquipped && piece && (
          <span
            className={`absolute -bottom-1 -right-1 z-20 px-1 rounded bg-[#140a06] border text-[9px] font-extrabold tabular-nums ${
              isUnique ? 'border-[#ef4444] text-[#fecaca]' : 'border-[#f5d068] text-[#fde047]'
            }`}
          >
            Lv{piece.level}
          </span>
        )}
      </button>
    );
  };

  const equipActionButtons: { mode: 'enhance' | 'refine' | 'polish' | 'embed' | 'awake'; label: string }[] = [
    { mode: 'enhance', label: 'Enhance' },
    { mode: 'refine', label: 'Refine' },
    { mode: 'polish', label: 'Polish' },
    { mode: 'embed', label: 'Embed' },
    { mode: 'awake', label: 'Awake' },
  ];

  const MiniShurikenSvg: React.FC<{ active?: boolean; className?: string }> = ({
    active = true,
    className = 'w-3.5 h-3.5',
  }) => (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
        fill={active ? '#e5e7eb' : '#6b7280'}
        stroke="#111827"
        strokeWidth="1.4"
      />
      <circle cx="12" cy="12" r="2.3" fill={active ? '#1f2937' : '#374151'} stroke="#9ca3af" strokeWidth="0.9" />
    </svg>
  );

  if (enhanceStage === 'list') {
    const equippedGear = equipmentPool.filter((g) => g.equippedTo === selected.id);
    const slotOrderLeft: { key: EquipmentSlotKey; label: string }[] = [
      { key: 'headband', label: 'Headband' },
      { key: 'armor', label: 'Armor' },
      { key: 'gauntlet', label: 'Gauntlet' },
      { key: 'kunai', label: 'Kunai' },
    ];
    const slotOrderRight: { key: EquipmentSlotKey; label: string }[] = [
      { key: 'necklace', label: 'Necklace' },
      { key: 'ring', label: 'Ring' },
      { key: 'shuriken', label: 'Shuriken' },
      { key: 'boots', label: 'Boots' },
    ];

    return (
      <div className="relative flex-1 flex flex-col justify-between px-2 pt-2 pb-1.5 min-h-0 select-none">
        {/* Top Folder Tab Row: Equipment + Return */}
        <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
          <div
            className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
              Equipment
            </span>
          </div>

          <button
            type="button"
            onClick={() => setEnhanceStage('none')}
            className="h-[30px] px-6 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>

        {/* Ninja + 8-Slot Summary Box */}
        <div className="relative z-10 bg-gradient-to-b from-[#4a2310]/90 via-[#38180a]/92 to-[#2a1106]/95 border-[1.5px] border-[#d6b168] rounded-[5px] rounded-tl-none px-3 py-2.5 shadow-[inset_0_0_16px_rgba(0,0,0,0.65),0_4px_12px_rgba(0,0,0,0.75)]">
          <div className="flex items-center gap-3">
            {/* Left Ninja Portrait + Level + Name */}
            <div className="w-[106px] shrink-0 flex flex-col items-center text-center">
              <div
                className={`w-[58px] h-[58px] rounded-[4px] border-2 ${getNinjaLevelBorderClass(
                  selected.level,
                  selected.evolutionStage ?? 1
                )} bg-[#140a06] overflow-hidden shadow-md`}
              >
                <NinjaPortraitArt artKey={selected.artKey} imageUrl={selected.imageUrl} alt={selected.name} />
              </div>
              <div className="mt-1 text-[13px] font-extrabold text-white text-stroke-dark leading-tight tabular-nums">
                LV {selected.level}
              </div>
              <div className="text-[13px] font-extrabold text-white text-stroke-dark leading-tight truncate max-w-full">
                {selected.shortName ?? selected.name}
              </div>
            </div>

            {/* Right 2x4 Equipment Slots Status */}
            <div className="flex-1 grid grid-cols-2 gap-x-2.5 gap-y-1.5">
              <div className="space-y-1.5">
                {slotOrderLeft.map((slot) => {
                  const hasItem = Boolean(getSlotGear(slot.key)?.equipped);
                  return (
                    <div key={slot.key} className="flex items-center justify-end gap-1.5">
                      <span
                        className={`text-[12.5px] font-extrabold text-stroke-dark leading-none ${
                          hasItem ? 'text-white' : 'text-stone-300/75'
                        }`}
                      >
                        {slot.label}
                      </span>
                      <MiniShurikenSvg active={hasItem} className="w-4 h-4" />
                    </div>
                  );
                })}
              </div>
              <div className="space-y-1.5">
                {slotOrderRight.map((slot) => {
                  const hasItem = Boolean(getSlotGear(slot.key)?.equipped);
                  return (
                    <div key={slot.key} className="flex items-center justify-end gap-1.5">
                      <span
                        className={`text-[12.5px] font-extrabold text-stroke-dark leading-none ${
                          hasItem ? 'text-white' : 'text-stone-300/75'
                        }`}
                      >
                        {slot.label}
                      </span>
                      <MiniShurikenSvg active={hasItem} className="w-4 h-4" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Equipped Gear Parchment Cards List */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pt-2.5 pb-1 space-y-2.5 pr-0.5">
          {equippedGear.length === 0 ? (
            <div className="rounded-[5px] border-[1.5px] border-[#d6b168] bg-[#2a1208]/90 px-4 py-6 text-center space-y-3">
              <p className="text-[13px] font-extrabold text-[#fde69e] text-stroke-dark">
                Nessun equipaggiamento indossato su {selected.shortName ?? selected.name}.
              </p>
              <button
                type="button"
                onClick={() => onAction('equip-all-gear', { ninjaId: selected.id })}
                className="gold-action-btn px-4 py-2 rounded-[5px] text-[12px] font-extrabold"
              >
                Equip All 8 Slots
              </button>
            </div>
          ) : (
            equippedGear.map((piece) => {
              const statRows = getGearPieceStatRows(piece, piece.level);
              const isUnique = Boolean(piece.isUniqueEquipment);
              const uniqueOwnerText =
                piece.uniqueOwnerLabel ?? piece.uniqueOwnerKeys?.join(' / ') ?? piece.uniqueOwnerKey;
              const rarityBorder = isUnique
                ? 'border-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                : piece.rarity === 'Legend'
                  ? 'border-[#f59e0b]'
                  : piece.rarity === 'Epic'
                    ? 'border-[#a855f7]'
                    : 'border-[#38bdf8]';
              const slotKey = piece.slotKey ?? 'headband';

              return (
                <div
                  key={piece.id}
                  className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-[4px] border-[1.5px] ${
                    isUnique ? 'border-[#ef4444]' : 'border-[#6b4423]'
                  } bg-gradient-to-b from-[#e4c898] via-[#d7b67f] to-[#c39c5f] shadow-[inset_0_1px_0_rgba(255,248,225,0.6),0_3px_8px_rgba(0,0,0,0.55)]`}
                >
                  {/* Decorative parchment scroll corner curls */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-1.5 h-2.5 bg-[#8f6132] rounded-br-sm opacity-75" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-1.5 h-2.5 bg-[#8f6132] rounded-tr-sm opacity-75" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-1.5 h-2.5 bg-[#8f6132] rounded-bl-sm opacity-75" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-1.5 h-2.5 bg-[#8f6132] rounded-tl-sm opacity-75" />

                  {/* Item Icon */}
                  <div
                    className={`w-[54px] h-[54px] rounded-[4px] border-2 ${rarityBorder} bg-gradient-to-b from-[#2b1a0c] to-[#140a05] p-1 shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.65)]`}
                  >
                    <EquipmentSlotIcon slotKey={slotKey} equipped imageUrl={piece.imageUrl} alt={piece.name} />
                  </div>

                  {/* Level, Name & Stats */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap leading-tight">
                      <span className="text-[10.5px] font-extrabold text-white text-stroke-dark tabular-nums shrink-0">
                        Lv : {piece.level}
                      </span>
                      <span className="text-[12.5px] font-extrabold text-white text-stroke-dark truncate">
                        {piece.name}
                      </span>
                      {isUnique && (
                        <span className="px-1.5 py-[1px] rounded-[3px] bg-[#dc2626] border border-[#fca5a5]/70 text-[8.5px] font-black tracking-wide text-white leading-tight shrink-0">
                          UNIQUE
                        </span>
                      )}
                      {isUnique && uniqueOwnerText && (
                        <span className="px-1.5 py-[1px] rounded-[3px] bg-[#7f1d1d]/90 border border-[#ef4444]/80 text-[9px] font-extrabold text-[#fecaca] leading-tight shrink-0">
                          Solo: {uniqueOwnerText}
                        </span>
                      )}
                      {(piece.refineLevel ?? 0) > 0 && (
                        <span className="px-1.5 py-[1px] rounded-[3px] bg-[#0e7490] border border-[#67e8f9]/90 text-[9.5px] font-black text-[#ecfeff] leading-tight tabular-nums shrink-0 shadow-sm">
                          +{normalizeGearRefineLevel(piece.refineLevel)}
                        </span>
                      )}
                      {(piece.awakeLevel ?? 0) > 0 && (
                        <span className="text-[10.5px] font-extrabold text-[#fde047] text-stroke-dark tabular-nums">
                          A+{piece.awakeLevel}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 space-y-0.5">
                      {statRows.map((row) => (
                        <div
                          key={row.label}
                          className="text-[13px] font-extrabold text-white text-stroke-dark leading-[1.1] tabular-nums"
                        >
                          {row.label}:+{row.value}
                        </div>
                      ))}
                    </div>
                    {piece.specialEffect && (
                      <div className="mt-1 rounded-[3px] border border-[#0284c7]/75 bg-[#0c1d2b]/85 px-1.5 py-1 space-y-0.5">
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
                  </div>

                  {/* Blue Metallic Enhance Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlotKey(slotKey);
                      setEnhanceGearId(piece.id);
                      setEnhanceStage('upgrade');
                    }}
                    className="shrink-0 h-[36px] px-2.5 rounded-[4px] border-[1.5px] border-[#8fc0ff] bg-gradient-to-b from-[#5594e3] via-[#2c63b4] to-[#1a4387] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_rgba(0,0,0,0.6)] flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition-all"
                  >
                    <MiniShurikenSvg active className="w-3.5 h-3.5" />
                    <span className="text-[13px] font-extrabold text-white text-stroke-dark tracking-wide">
                      Enhance
                    </span>
                    <MiniShurikenSvg active className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  const enhanceTargetGear =
    (enhanceGearId ? equipmentPool.find((g) => g.id === enhanceGearId) : null) ?? activeGear;

  if (enhanceStage === 'upgrade' && enhanceTargetGear) {
    const itemMaxLevel = enhanceTargetGear.maxLevel ?? MAX_GEAR_LEVEL;
    const isAtMaxLevel = enhanceTargetGear.level >= itemMaxLevel;
    const nextPreviewLevel = isAtMaxLevel ? enhanceTargetGear.level : enhanceTargetGear.level + 1;
    const beforeRows = getGearPieceStatRows(enhanceTargetGear, enhanceTargetGear.level);
    const afterRows = getGearPieceStatRows(enhanceTargetGear, nextPreviewLevel);
    const forgeCost = getGearForgeUpgradeCost(enhanceTargetGear.level);
    const ownedForgeStones = forgeCost ? (state.inventory[forgeCost.stoneKey] ?? 0) : 0;
    const { goldCost } = getEnhanceCosts(enhanceTargetGear);
    const isTargetUnique = Boolean(enhanceTargetGear.isUniqueEquipment);
    const targetUniqueOwnerText =
      enhanceTargetGear.uniqueOwnerLabel ??
      enhanceTargetGear.uniqueOwnerKeys?.join(' / ') ??
      enhanceTargetGear.uniqueOwnerKey;
    const rarityBorder = isTargetUnique
      ? 'border-[#ef4444] shadow-[0_0_12px_rgba(239,68,68,0.65)]'
      : enhanceTargetGear.rarity === 'Legend'
        ? 'border-[#f59e0b]'
        : enhanceTargetGear.rarity === 'Epic'
          ? 'border-[#a855f7]'
          : 'border-[#38bdf8]';
    const hasEnoughForgeStones = Boolean(!isAtMaxLevel && forgeCost && ownedForgeStones >= forgeCost.quantity);
    const canForgeEnhance = hasEnoughForgeStones;
    const canGoldEnhance = !isAtMaxLevel && state.gold >= goldCost;

    return (
      <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col px-2.5 pt-2 pb-1.5 select-none">
        {/* Top Folder Tab Row: Enhance + Return */}
        <div className="relative z-10 shrink-0 flex items-end justify-between pl-1 pr-0.5">
          <div
            className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
              Enhance
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setEnhanceSpecialEffectOpen(false);
              setEnhanceStage('list');
            }}
            className="h-[30px] px-6 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>

        {/* Main Gold-Trimmed Enhance Panel: Fixed Header + Scrollable Middle + Pinned Footer */}
        <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col bg-[#2a1206]/78 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-3.5 pt-2.5 pb-2.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)]">
          {/* Fixed Top Header: Gear Icon + Item Name + Badges */}
          <div className="shrink-0 flex items-center gap-3 pb-2 border-b border-[#b88635]/40">
            <div
              className={`w-[52px] h-[52px] rounded-[5px] border-2 ${rarityBorder} bg-[#1a0d06] p-1.5 shrink-0 shadow-[0_3px_10px_rgba(0,0,0,0.75)]`}
            >
              <EquipmentSlotIcon
                slotKey={enhanceTargetGear.slotKey ?? selectedSlotKey}
                equipped
                imageUrl={enhanceTargetGear.imageUrl}
                alt={enhanceTargetGear.name}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-[20px] font-extrabold text-white text-stroke-dark truncate leading-tight">
                  {enhanceTargetGear.name}
                </h2>
                {normalizeGearRefineLevel(enhanceTargetGear.refineLevel) > 0 && (
                  <span className="px-1.5 py-0.5 rounded-[3px] bg-[#0e7490] border border-[#67e8f9]/90 text-[10px] font-black tracking-wide text-[#ecfeff] leading-none tabular-nums shrink-0 shadow-sm">
                    +{normalizeGearRefineLevel(enhanceTargetGear.refineLevel)}
                  </span>
                )}
                {isTargetUnique && (
                  <span className="px-1.5 py-0.5 rounded-[3px] bg-[#dc2626] border border-[#fca5a5]/70 text-[9.5px] font-black tracking-wide text-white leading-none shrink-0">
                    UNIQUE
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-[#e6c88a] tabular-nums">
                <span>
                  {selected.shortName ?? selected.name} · {enhanceTargetGear.slot} · Lv. {enhanceTargetGear.level} / {itemMaxLevel}
                </span>
                {isTargetUnique && targetUniqueOwnerText && (
                  <span className="px-1.5 py-[1px] rounded-[3px] bg-[#7f1d1d]/90 border border-[#ef4444]/80 text-[9.5px] font-extrabold text-[#fecaca] leading-tight">
                    Solo: {targetUniqueOwnerText}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Scrollable Middle Area (Wheel / Touch + Mouse Click-and-Drag) */}
          <div
            ref={enhanceScrollRef}
            onPointerDown={handleEnhanceScrollPointerDown}
            onClickCapture={handleEnhanceScrollClickCapture}
            onDragStart={(e) => e.preventDefault()}
            style={{ touchAction: 'pan-y' }}
            className={`flex-1 min-h-0 overflow-y-auto event-scroll-hidden py-2.5 space-y-2.5 ${
              isEnhanceDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Before -> After Stats Comparison Card */}
            <div className="rounded-[4px] border border-[#b88635]/75 bg-gradient-to-b from-[#6e3514]/55 via-[#52240b]/60 to-[#3d1a07]/65 px-3 py-2.5 shadow-inner">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center pb-2">
                <span className="text-center text-[15px] font-bold text-[#d99b43] text-stroke-sm">Before</span>
                <svg viewBox="0 0 84 22" className="w-[78px] h-[20px] shrink-0" aria-hidden="true">
                  <defs>
                    <linearGradient id="enhanceArrowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
                      <stop offset="50%" stopColor="#fde047" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#facc15" stopOpacity="1" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,7 58,7 58,2 84,11 58,20 58,15 0,15" fill="url(#enhanceArrowGrad)" />
                </svg>
                <span className="text-center text-[15px] font-bold text-[#d99b43] text-stroke-sm">After</span>
              </div>

              <div className="space-y-1.5">
                {beforeRows.map((row, idx) => {
                  const afterVal = afterRows[idx]?.value ?? row.value;
                  return (
                    <div
                      key={row.label}
                      className="grid grid-cols-2 gap-4 border-b border-[#b88635]/45 pb-1 text-[14px] font-extrabold tabular-nums"
                    >
                      <div className="flex items-center justify-between pr-1">
                        <span className="text-white text-stroke-dark">{row.label}:</span>
                        <span className="text-white text-stroke-dark">{row.value}</span>
                      </div>
                      <div className="flex items-center justify-between pl-1">
                        <span className="text-white text-stroke-dark">{row.label}:</span>
                        <span
                          className={`${afterVal > row.value ? 'text-[#22ff22]' : 'text-amber-200'} text-stroke-dark`}
                        >
                          {afterVal}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Collapsible Accordion for Special Effect (Collapsed by default) */}
              {enhanceTargetGear.specialEffect && (
                <div className="mt-2 rounded-[4px] border border-[#38bdf8]/70 bg-[#0b1926]/88 overflow-hidden shadow-[inset_0_1px_0_rgba(125,211,252,0.18)]">
                  <button
                    type="button"
                    aria-expanded={enhanceSpecialEffectOpen}
                    onClick={() => {
                      if (enhanceSuppressClickRef.current || enhanceDidDragRef.current) return;
                      setEnhanceSpecialEffectOpen((prev) => !prev);
                    }}
                    className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 text-left transition-colors hover:bg-[#10293e]/80 focus-visible:outline-2 focus-visible:outline-[#38bdf8] focus-visible:outline-offset-[-2px] ${
                      isEnhanceDragging ? 'cursor-grabbing' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
                      <span className="px-1.5 py-[1px] rounded-[3px] bg-[#0369a1] border border-[#7dd3fc]/60 text-[8.5px] font-black text-[#e0f2fe] uppercase tracking-wide whitespace-nowrap shrink-0">
                        {getEquipmentTriggerLabel(
                          enhanceTargetGear.specialEffect.trigger,
                          enhanceTargetGear.specialEffect.onlySkillDamage
                        )}
                      </span>
                      <span className="px-1.5 py-[1px] rounded-[3px] bg-[#78350f] border border-[#fbbf24]/80 text-[8.5px] font-black text-[#fde68a] tabular-nums whitespace-nowrap shrink-0">
                        {enhanceTargetGear.specialEffect.chanceLabel ??
                          `${enhanceTargetGear.specialEffect.chance}%`}
                      </span>
                      {enhanceTargetGear.specialEffect.holderHpBelowPct != null ? (
                        <span className="px-1.5 py-[1px] rounded-[3px] bg-[#581c87] border border-[#c084fc]/80 text-[8.5px] font-black text-[#f3e8ff] tabular-nums whitespace-nowrap shrink-0">
                          &lt; {Math.round(enhanceTargetGear.specialEffect.holderHpBelowPct * 100)}% HP
                        </span>
                      ) : (
                        enhanceTargetGear.specialEffect.maxTriggersPerBattle != null && (
                          <span className="px-1.5 py-[1px] rounded-[3px] bg-[#7f1d1d] border border-[#f87171]/80 text-[8.5px] font-black text-[#fecaca] tabular-nums whitespace-nowrap shrink-0">
                            {enhanceTargetGear.specialEffect.maxTriggersPerBattle}×/battaglia
                          </span>
                        )
                      )}
                      <span className="text-[10.5px] font-extrabold text-[#fef08a] truncate min-w-0">
                        {enhanceTargetGear.specialEffect.name}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[12px] font-black text-[#7dd3fc] leading-none pl-0.5"
                    >
                      {enhanceSpecialEffectOpen ? '▴' : '▾'}
                    </span>
                  </button>

                  <div
                    aria-hidden={!enhanceSpecialEffectOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      enhanceSpecialEffectOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#38bdf8]/35 px-2.5 py-2 space-y-1 bg-[#07131e]/60">
                        <div className="text-[9.5px] font-extrabold text-[#bae6fd] tracking-wide">
                          Fisso (non scala con Lv)
                          {enhanceTargetGear.specialEffect.holderHpBelowPct != null
                            ? ` · < ${Math.round(enhanceTargetGear.specialEffect.holderHpBelowPct * 100)}% HP`
                            : ''}
                          {enhanceTargetGear.specialEffect.maxTriggersPerBattle != null
                            ? ` · Max ${enhanceTargetGear.specialEffect.maxTriggersPerBattle}×/battaglia`
                            : ''}
                        </div>
                        <p className="text-[10.5px] font-semibold text-[#e0f2fe]/95 leading-snug">
                          {enhanceTargetGear.specialEffect.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Costs Panel: Level, Forge Stone, Gold Enhance (+1 Lv) & Mine Shop Hint */}
            <div className="rounded-[4px] border border-[#b88635]/75 bg-gradient-to-b from-[#5e2c11]/55 to-[#3d1a07]/65 px-3 py-2.5 space-y-2 shadow-inner">
              <div className="flex items-center justify-between border-b border-[#b88635]/45 pb-1.5 text-[14px] font-extrabold tabular-nums">
                <span className="text-[#d99b43] text-stroke-sm">Level</span>
                {isAtMaxLevel ? (
                  <span className="px-2 py-0.5 rounded bg-[#14532d]/90 border border-[#4ade80] text-[#bbf7d0] text-[12px] tracking-wide">
                    MAX LV.{itemMaxLevel}
                  </span>
                ) : (
                  <span className="text-white text-stroke-dark">
                    Lv. {enhanceTargetGear.level} / {itemMaxLevel}
                  </span>
                )}
              </div>

              {isAtMaxLevel || !forgeCost ? (
                <div className="py-2 text-center font-display text-[15px] font-extrabold text-[#4ade80] text-stroke-dark tracking-wide">
                  MAX LV.{itemMaxLevel} RAGGIUNTO
                </div>
              ) : (
                <div className="space-y-2 tabular-nums">
                  {/* Forge Stone Requirement Row */}
                  <div className="flex items-center justify-between gap-2 bg-[#160b06]/85 border border-[#7c5a27]/80 rounded px-2.5 py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <ForgeStoneIcon tier={forgeCost.tier} className="w-7 h-7 shrink-0" />
                      <span className="text-[13px] font-extrabold text-white text-stroke-dark truncate">
                        {forgeCost.stoneName}
                      </span>
                    </div>
                    <span
                      className={`text-[14px] font-extrabold text-stroke-dark whitespace-nowrap ${
                        hasEnoughForgeStones ? 'text-[#4ade80]' : 'text-[#f87171]'
                      }`}
                    >
                      {ownedForgeStones.toLocaleString('it-IT')} / {forgeCost.quantity}
                    </span>
                  </div>

                  {/* Alternative Gold Enhance Shortcut Row */}
                  <div className="flex items-center justify-between gap-2 bg-[#160b06]/70 border border-[#7c5a27]/60 rounded px-2.5 py-1">
                    <span className="text-[12px] font-bold text-[#e6c88a]">Gold Enhance (+1 Lv):</span>
                    <span
                      className={`flex items-center gap-1.5 text-[13.5px] font-extrabold text-stroke-dark ${
                        canGoldEnhance ? 'text-[#fde047]' : 'text-[#f87171]'
                      }`}
                    >
                      <GoldCoinIcon className="w-4 h-4 shrink-0" />
                      {goldCost.toLocaleString('it-IT')}
                    </span>
                  </div>
                </div>
              )}

              {/* Discreet Mine Shop Hint (inside scrollable costs panel so it never overflows) */}
              <p className="pt-1 border-t border-[#b88635]/35 text-center text-[10.5px] font-semibold text-[#e0b86b] tracking-tight leading-snug">
                Ottieni Forge Stone nel Mine Shop (Event → Capture PVE Mine)
              </p>
            </div>
          </div>

          {/* Pinned Bottom Action Footer (Always visible outside scrollable area) */}
          <div className="shrink-0 pt-2.5 border-t border-[#b88635]/55">
            {isAtMaxLevel ? (
              <div className="h-[40px] rounded-[5px] border-[1.5px] border-[#4ade80]/80 bg-gradient-to-b from-[#166534]/90 to-[#14532d]/95 flex items-center justify-center shadow-[inset_0_1px_0_rgba(187,247,208,0.3),0_2px_6px_rgba(0,0,0,0.6)]">
                <span className="font-display text-[14px] font-extrabold text-[#bbf7d0] text-stroke-dark tracking-wider">
                  MAX LEVEL (LV.{itemMaxLevel})
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  disabled={!canForgeEnhance}
                  onClick={() =>
                    onAction('enhance-gear', {
                      ninjaId: selected.id,
                      gearId: enhanceTargetGear.id,
                      currency: 'forge',
                    })
                  }
                  className="shinobi-menu-btn h-[40px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer"
                >
                  <HexButtonWatermark />
                  <span className="relative z-10 text-[13.5px] font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                    Enhance
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!canGoldEnhance}
                  onClick={() =>
                    onAction('enhance-gear', {
                      ninjaId: selected.id,
                      gearId: enhanceTargetGear.id,
                      currency: 'gold',
                    })
                  }
                  className="shinobi-menu-btn h-[40px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer"
                >
                  <HexButtonWatermark />
                  <span className="relative z-10 text-[13.5px] font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                    Gold Enhance
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     EQUIPMENT REFINE — SCREEN 1: SELECT REFINE
     ========================================================= */
  if (refineStage === 'list') {
    const orderedEquippedGear = getOrderedEquippedGearForCard(selected.id, equipmentPool);

    return (
      <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col px-2 pt-2 pb-1.5 select-none">
        {/* Top Folder Tab Row: Select Refine + Return */}
        <div className="relative z-10 shrink-0 flex items-end justify-between pl-1 pr-0.5">
          <div
            className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
              Select Refine
            </span>
          </div>

          <button
            type="button"
            onClick={() => setRefineStage('none')}
            className="h-[30px] px-6 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>

        {/* Scrollable List of Equipped Gear (Wheel/Touch + Mouse Click-and-Drag 6px) */}
        <div
          ref={enhanceScrollRef}
          onPointerDown={handleEnhanceScrollPointerDown}
          onClickCapture={handleEnhanceScrollClickCapture}
          onDragStart={(e) => e.preventDefault()}
          style={{ touchAction: 'pan-y' }}
          className={`relative z-10 flex-1 min-h-0 overflow-y-auto event-scroll-hidden pt-2 pb-2 space-y-2 pr-0.5 ${
            isEnhanceDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {orderedEquippedGear.length === 0 ? (
            <div className="rounded-[5px] border-[1.5px] border-[#d6b168] bg-[#2a1208]/90 px-4 py-6 text-center space-y-2.5 shadow-lg">
              <p className="text-[13px] font-extrabold text-[#fde69e] text-stroke-dark">
                Nessun equipaggiamento indossato su {selected.shortName ?? selected.name}.
              </p>
              <p className="text-[11px] font-semibold text-amber-200/80">
                Equipaggia almeno un pezzo in Equipment per poterlo raffinare (+0 → +3).
              </p>
            </div>
          ) : (
            orderedEquippedGear.map((piece) => {
              const curRefine = normalizeGearRefineLevel(piece.refineLevel);
              const refineStep = getGearRefineCost(curRefine);
              const isMaxRefine = curRefine >= GEAR_MAX_REFINE_LEVEL || !refineStep;
              const eligibleCopies = refineStep
                ? getEligibleRefineCopies(piece, equipmentPool, findGearCatalogTemplate)
                : [];
              const hasCopies = Boolean(refineStep && eligibleCopies.length >= refineStep.copiesRequired);
              const hasSilver = Boolean(refineStep && state.silver >= refineStep.silverCost);
              const canRefine = Boolean(!isMaxRefine && hasCopies && hasSilver);
              const statRows = getGearPieceStatRows(piece, piece.level);
              const isUnique = Boolean(piece.isUniqueEquipment);
              const slotKey = piece.slotKey ?? 'headband';
              const rarityBorder = isUnique
                ? 'border-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                : piece.rarity === 'Legend'
                  ? 'border-[#f59e0b]'
                  : piece.rarity === 'Epic'
                    ? 'border-[#a855f7]'
                    : 'border-[#38bdf8]';

              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => {
                    if (enhanceSuppressClickRef.current || enhanceDidDragRef.current) return;
                    setSelectedSlotKey(slotKey);
                    setRefineGearId(piece.id);
                    setRefineStage('detail');
                  }}
                  className={`w-full text-left relative flex items-center gap-2.5 px-2.5 py-2 rounded-[4px] border-[1.5px] ${
                    isUnique ? 'border-[#ef4444]' : 'border-[#5c3919]'
                  } bg-gradient-to-b from-[#e4c898] via-[#d7b67f] to-[#c39c5f] shadow-[inset_0_1px_0_rgba(255,248,225,0.6),0_3px_8px_rgba(0,0,0,0.55)] hover:brightness-105 active:scale-[0.99] transition-all`}
                >
                  {/* Decorative parchment scroll corner curls */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-1.5 h-2.5 bg-[#8f6132] rounded-br-sm opacity-75" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-1.5 h-2.5 bg-[#8f6132] rounded-tr-sm opacity-75" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-1.5 h-2.5 bg-[#8f6132] rounded-bl-sm opacity-75" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-1.5 h-2.5 bg-[#8f6132] rounded-tl-sm opacity-75" />

                  {/* Left Square Equipment Icon */}
                  <div
                    className={`relative w-[50px] h-[50px] rounded-[4px] border-2 ${rarityBorder} bg-gradient-to-b from-[#2b1a0c] to-[#140a05] p-1 shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.65)]`}
                  >
                    <EquipmentSlotIcon slotKey={slotKey} equipped imageUrl={piece.imageUrl} alt={piece.name} />
                    {curRefine > 0 && (
                      <span className="absolute -top-1 -right-1 px-1 rounded-[2px] bg-[#0e7490] border border-[#67e8f9]/90 text-[8.5px] font-black text-[#ecfeff] leading-tight tabular-nums">
                        +{curRefine}
                      </span>
                    )}
                  </div>

                  {/* Center Level, Name, +Refine & Compact Stats */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap leading-tight">
                      <span className="text-[11px] font-extrabold text-white text-stroke-dark tabular-nums shrink-0">
                        Lv.{piece.level}
                      </span>
                      <span className="text-[13px] font-extrabold text-white text-stroke-dark truncate">
                        {piece.name}
                      </span>
                      <span
                        className={`px-1.5 py-[1px] rounded-[3px] text-[9.5px] font-black leading-tight tabular-nums shrink-0 ${
                          curRefine >= GEAR_MAX_REFINE_LEVEL
                            ? 'bg-[#78350f] border border-[#facc15] text-[#fef08a]'
                            : curRefine > 0
                              ? 'bg-[#0e7490] border border-[#67e8f9]/90 text-[#ecfeff]'
                              : 'bg-[#29180d]/85 border border-[#a17d45]/75 text-amber-100'
                        }`}
                      >
                        +{curRefine}
                      </span>
                      {isUnique && (
                        <span className="px-1 py-[1px] rounded-[2px] bg-[#dc2626] border border-[#fca5a5]/70 text-[8px] font-black tracking-wide text-white leading-tight shrink-0">
                          UNIQUE
                        </span>
                      )}
                    </div>

                    <div className="mt-0.5 text-[11px] font-extrabold text-white text-stroke-dark leading-snug truncate tabular-nums">
                      {statRows.map((row) => `${row.label}:+${row.value}`).join('  ')}
                    </div>
                  </div>

                  {/* Right Status: Can be refined / MAX (+3) / Missing Requirements */}
                  <div className="shrink-0 flex flex-col items-end justify-center text-right pl-1">
                    {isMaxRefine ? (
                      <span className="px-2 py-1 rounded-[4px] bg-gradient-to-b from-[#92400e] to-[#451a03] border border-[#facc15] text-[10.5px] font-black text-[#fde047] text-stroke-dark tracking-wide shadow">
                        MAX (+3)
                      </span>
                    ) : canRefine ? (
                      <span className="text-[13px] font-black text-[#22ff22] text-stroke-dark tracking-tight leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                        Can be refined
                      </span>
                    ) : (
                      <div className="space-y-0.5 text-[10px] font-extrabold tabular-nums">
                        <div
                          className={`px-1.5 py-[1px] rounded bg-[#1a0d06]/85 border ${
                            hasCopies
                              ? 'border-[#4ade80]/70 text-[#86efac]'
                              : 'border-[#f87171]/80 text-[#fca5a5]'
                          }`}
                        >
                          Copie {eligibleCopies.length}/{refineStep.copiesRequired}
                        </div>
                        {!hasSilver && (
                          <div className="px-1.5 py-[1px] rounded bg-[#1a0d06]/85 border border-[#f87171]/80 text-[#fca5a5]">
                            Silver {Math.round(refineStep.silverCost / 1000)}k
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  /* =========================================================
     EQUIPMENT REFINE — SCREEN 2: REFINE DETAIL
     ========================================================= */
  const refineTargetGear =
    (refineGearId ? equipmentPool.find((g) => g.id === refineGearId) : null) ?? activeGear;

  if (refineStage === 'detail' && refineTargetGear) {
    const curRefine = normalizeGearRefineLevel(refineTargetGear.refineLevel);
    const curBonusPct = getGearRefineBonusPct(curRefine);
    const refineStep = getGearRefineCost(curRefine);
    const isMaxRefine = curRefine >= GEAR_MAX_REFINE_LEVEL || !refineStep;
    const eligibleCopies = refineStep
      ? getEligibleRefineCopies(refineTargetGear, equipmentPool, findGearCatalogTemplate)
      : [];
    const selectedCopiesToConsume = refineStep
      ? eligibleCopies.slice(0, refineStep.copiesRequired)
      : [];
    const hasEnoughCopies = Boolean(refineStep && eligibleCopies.length >= refineStep.copiesRequired);
    const hasEnoughSilver = Boolean(refineStep && state.silver >= refineStep.silverCost);
    const canExecuteRefine = Boolean(!isMaxRefine && hasEnoughCopies && hasEnoughSilver);

    const currentRows = getGearPieceStatRows(refineTargetGear, refineTargetGear.level, curRefine);
    const nextRows = refineStep
      ? getGearPieceStatRows(refineTargetGear, refineTargetGear.level, refineStep.nextLevel)
      : currentRows;

    const isTargetUnique = Boolean(refineTargetGear.isUniqueEquipment);
    const slotKey = refineTargetGear.slotKey ?? selectedSlotKey;
    const rarityBorder = isTargetUnique
      ? 'border-[#ef4444] shadow-[0_0_12px_rgba(239,68,68,0.65)]'
      : refineTargetGear.rarity === 'Legend'
        ? 'border-[#f59e0b]'
        : refineTargetGear.rarity === 'Epic'
          ? 'border-[#a855f7]'
          : 'border-[#38bdf8]';

    const handlePressRefine = () => {
      if (!canExecuteRefine || !refineStep) return;
      const upgradedCopies = selectedCopiesToConsume.filter((c) => c.level > 1);
      if (upgradedCopies.length > 0) {
        setRefineConfirmCopies(selectedCopiesToConsume);
        return;
      }
      onAction('refine-gear', { gearId: refineTargetGear.id });
    };

    return (
      <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col px-2.5 pt-2 pb-1.5 select-none">
        {/* Top Folder Tab Row: Refine + Return */}
        <div className="relative z-10 shrink-0 flex items-end justify-between pl-1 pr-0.5">
          <div
            className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
              Refine
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setRefineSpecialEffectOpen(false);
              setRefineConfirmCopies(null);
              setRefineStage('list');
            }}
            className="h-[30px] px-6 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
          >
            <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
          </button>
        </div>

        {/* Main Gold-Trimmed Refine Frame: Scrollable Middle + Pinned Footer */}
        <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col bg-[#2a1206]/82 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2.5 pt-2.5 pb-2.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.68),0_4px_14px_rgba(0,0,0,0.78)]">
          {/* Scrollable Middle Area (Wheel / Touch + Mouse Click-and-Drag 6px) */}
          <div
            ref={enhanceScrollRef}
            onPointerDown={handleEnhanceScrollPointerDown}
            onClickCapture={handleEnhanceScrollClickCapture}
            onDragStart={(e) => e.preventDefault()}
            style={{ touchAction: 'pan-y' }}
            className={`flex-1 min-h-0 overflow-y-auto event-scroll-hidden space-y-2.5 pb-2 ${
              isEnhanceDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Ornate Comparison Shrine Box: Left (Current) vs Right (After Refine) */}
            <div className="rounded-[5px] border-[1.5px] border-[#d6b168]/90 bg-gradient-to-b from-[#451d0d]/92 via-[#2b1007]/95 to-[#1f0c05]/95 p-2 shadow-[inset_0_0_20px_rgba(0,0,0,0.7)] space-y-2.5">
              {/* Two Side-by-Side Gold-Framed Equipment Cards */}
              <div className="grid grid-cols-2 gap-2 items-stretch">
                {/* LEFT COLUMN: CURRENT STATE */}
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="relative rounded-[5px] border-2 border-[#d6b168] bg-gradient-to-b from-[#474b63] via-[#35394f] to-[#26293b] p-2 flex flex-col items-center justify-center shadow-[inset_0_0_12px_rgba(0,0,0,0.55),0_3px_8px_rgba(0,0,0,0.65)] min-h-[118px]">
                    <div className="absolute top-1 left-1.5 text-[9px] font-black uppercase tracking-wider text-amber-200/85 text-stroke-sm">
                      Attuale
                    </div>
                    <span
                      className={`absolute top-1 right-1 px-1.5 py-[1px] rounded-[3px] text-[9.5px] font-black tabular-nums ${
                        curRefine >= GEAR_MAX_REFINE_LEVEL
                          ? 'bg-[#78350f] border border-[#facc15] text-[#fef08a]'
                          : curRefine > 0
                            ? 'bg-[#0e7490] border border-[#67e8f9]/90 text-[#ecfeff]'
                            : 'bg-[#1c1008]/90 border border-[#b8924d]/80 text-amber-100'
                      }`}
                    >
                      +{curRefine}
                    </span>

                    <div
                      className={`mt-2 w-[52px] h-[52px] rounded-[5px] border-2 ${rarityBorder} bg-[#140a05] p-1 shadow-[0_3px_10px_rgba(0,0,0,0.8)]`}
                    >
                      <EquipmentSlotIcon
                        slotKey={slotKey}
                        equipped
                        imageUrl={refineTargetGear.imageUrl}
                        alt={refineTargetGear.name}
                      />
                    </div>

                    <div className="mt-1.5 w-full text-center">
                      <div className="text-[11.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                        {refineTargetGear.name}
                      </div>
                      <div className="text-[9.5px] font-extrabold text-[#fde68a] tabular-nums">
                        {curBonusPct > 0 ? `+${curBonusPct}% Stats` : 'Base (+0)'}
                      </div>
                    </div>
                  </div>

                  {/* Left Stats Box */}
                  <div className="flex-1 rounded-[4px] border border-[#b8924d]/90 bg-[#2a1d14]/95 px-2 py-1.5 space-y-1 text-[11.5px] font-extrabold tabular-nums shadow-inner">
                    <div className="flex items-center justify-between border-b border-[#b8924d]/35 pb-0.5">
                      <span className="text-white text-stroke-dark">Lv:</span>
                      <span className="text-[#22ff22] text-stroke-dark">{refineTargetGear.level}</span>
                    </div>
                    {currentRows.map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-1">
                        <span className="text-white text-stroke-dark truncate">{row.label}:</span>
                        <span className="text-[#22ff22] text-stroke-dark shrink-0">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RIGHT COLUMN: NEXT REFINE PREVIEW (OR MAX STATE) */}
                <div className="flex flex-col gap-1.5 min-w-0">
                  {isMaxRefine || !refineStep ? (
                    <>
                      <div className="relative rounded-[5px] border-2 border-[#facc15] bg-gradient-to-b from-[#5c3a10] via-[#3a2208] to-[#241404] p-2 flex flex-col items-center justify-center shadow-[inset_0_0_16px_rgba(250,204,21,0.25),0_3px_10px_rgba(0,0,0,0.65)] min-h-[118px]">
                        <span className="px-2 py-0.5 rounded-[3px] bg-[#78350f] border border-[#facc15] text-[10px] font-black text-[#fef08a] tracking-wider">
                          MAX REFINE
                        </span>
                        <div className="mt-2 font-display text-[24px] font-black text-[#fde047] text-stroke-dark leading-none tabular-nums">
                          +3
                        </div>
                        <div className="mt-1 px-2 py-0.5 rounded bg-[#14532d]/90 border border-[#4ade80] text-[10px] font-black text-[#bbf7d0] tabular-nums">
                          +60% Stats
                        </div>
                      </div>
                      <div className="flex-1 rounded-[4px] border border-[#facc15]/75 bg-[#24160a]/95 px-2 py-2 flex flex-col items-center justify-center text-center gap-1 shadow-inner">
                        <div className="text-[11.5px] font-extrabold text-[#fde047] text-stroke-dark">
                          MAX REFINE (+3)
                        </div>
                        <p className="text-[10px] font-semibold text-amber-100/85 leading-snug">
                          Moltiplicatore massimo ×1.60 attivo su tutte le statistiche di combattimento.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="relative rounded-[5px] border-2 border-[#facc15] bg-gradient-to-b from-[#4f466b] via-[#373352] to-[#242138] p-2 flex flex-col items-center justify-center shadow-[inset_0_0_14px_rgba(250,204,21,0.2),0_0_12px_rgba(250,204,21,0.25)] min-h-[118px]">
                        <div className="absolute top-1 left-1.5 text-[9px] font-black uppercase tracking-wider text-[#fde047] text-stroke-sm">
                          Dopo Refine
                        </div>
                        <span className="absolute top-1 right-1 px-1.5 py-[1px] rounded-[3px] bg-[#14532d] border border-[#4ade80] text-[9.5px] font-black text-[#bbf7d0] tabular-nums">
                          +{refineStep.nextLevel}
                        </span>

                        <div
                          className={`mt-2 w-[52px] h-[52px] rounded-[5px] border-2 ${rarityBorder} bg-[#140a05] p-1 shadow-[0_3px_10px_rgba(0,0,0,0.8)]`}
                        >
                          <EquipmentSlotIcon
                            slotKey={slotKey}
                            equipped
                            imageUrl={refineTargetGear.imageUrl}
                            alt={refineTargetGear.name}
                          />
                        </div>

                        <div className="mt-1.5 w-full text-center">
                          <div className="text-[11.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                            {refineTargetGear.name}
                          </div>
                          <div className="inline-flex items-center gap-1 mt-0.5 px-1.5 py-[1px] rounded bg-[#14532d]/90 border border-[#4ade80]/85 text-[9.5px] font-black text-[#4ade80] tabular-nums">
                            +{refineStep.bonusPct}% (×{refineStep.multiplier.toFixed(2)})
                          </div>
                        </div>
                      </div>

                      {/* Right Preview Stats Box */}
                      <div className="flex-1 rounded-[4px] border border-[#facc15]/80 bg-[#2a1d14]/95 px-2 py-1.5 space-y-1 text-[11.5px] font-extrabold tabular-nums shadow-inner">
                        <div className="flex items-center justify-between border-b border-[#b8924d]/35 pb-0.5">
                          <span className="text-white text-stroke-dark">Lv:</span>
                          <span className="text-[#22ff22] text-stroke-dark">{refineTargetGear.level}</span>
                        </div>
                        {nextRows.map((row, idx) => {
                          const curVal = currentRows[idx]?.value ?? row.value;
                          const increased = row.value > curVal;
                          return (
                            <div key={row.label} className="flex items-center justify-between gap-1">
                              <span className="text-white text-stroke-dark truncate">{row.label}:</span>
                              <span
                                className={`shrink-0 text-stroke-dark ${
                                  increased ? 'text-[#22ff22]' : 'text-[#e6c88a]'
                                }`}
                              >
                                {row.value}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Optional Collapsible Special Effect Accordion (Closed by default, consistent with Enhance) */}
              {refineTargetGear.specialEffect && (
                <div className="rounded-[4px] border border-[#38bdf8]/70 bg-[#0b1926]/88 overflow-hidden shadow-[inset_0_1px_0_rgba(125,211,252,0.18)]">
                  <button
                    type="button"
                    aria-expanded={refineSpecialEffectOpen}
                    onClick={() => {
                      if (enhanceSuppressClickRef.current || enhanceDidDragRef.current) return;
                      setRefineSpecialEffectOpen((prev) => !prev);
                    }}
                    className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 text-left transition-colors hover:bg-[#10293e]/80 ${
                      isEnhanceDragging ? 'cursor-grabbing' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
                      <span className="px-1.5 py-[1px] rounded-[3px] bg-[#0369a1] border border-[#7dd3fc]/60 text-[8.5px] font-black text-[#e0f2fe] uppercase tracking-wide whitespace-nowrap shrink-0">
                        {getEquipmentTriggerLabel(
                          refineTargetGear.specialEffect.trigger,
                          refineTargetGear.specialEffect.onlySkillDamage
                        )}
                      </span>
                      <span className="px-1.5 py-[1px] rounded-[3px] bg-[#78350f] border border-[#fbbf24]/80 text-[8.5px] font-black text-[#fde68a] tabular-nums whitespace-nowrap shrink-0">
                        {refineTargetGear.specialEffect.chanceLabel ??
                          `${refineTargetGear.specialEffect.chance}%`}
                      </span>
                      <span className="text-[10.5px] font-extrabold text-[#fef08a] truncate min-w-0">
                        {refineTargetGear.specialEffect.name}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[12px] font-black text-[#7dd3fc] leading-none pl-0.5"
                    >
                      {refineSpecialEffectOpen ? '▴' : '▾'}
                    </span>
                  </button>

                  <div
                    aria-hidden={!refineSpecialEffectOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      refineSpecialEffectOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#38bdf8]/35 px-2.5 py-2 space-y-1 bg-[#07131e]/60">
                        <div className="text-[9.5px] font-extrabold text-[#bae6fd] tracking-wide">
                          Effetto Speciale Fisso (non scala con Lv né con Refine)
                        </div>
                        <p className="text-[10.5px] font-semibold text-[#e0f2fe]/95 leading-snug">
                          {refineTargetGear.specialEffect.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Materials Bar (Matching Reference: Slot 1 Duplicate +0 Copies, Slot 2 Silver Cost + Empty Frames) */}
              <div className="pt-1 border-t border-[#b8924d]/45">
                {isMaxRefine || !refineStep ? (
                  <div className="py-2 text-center font-display text-[13.5px] font-extrabold text-[#4ade80] text-stroke-dark tracking-wide">
                    MAX REFINE (+3) COMPLETATO
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-5 gap-1.5 items-center">
                      {/* Slot 1: Duplicate +0 Equipment Copies */}
                      <div className="flex flex-col items-center gap-0.5">
                        <div
                          className={`relative w-[54px] h-[54px] rounded-[4px] border-2 ${
                            hasEnoughCopies ? 'border-[#60a5fa]' : 'border-[#ef4444]'
                          } bg-gradient-to-b from-[#2b211a] to-[#120b07] p-1 shadow-md flex items-center justify-center`}
                        >
                          <EquipmentSlotIcon
                            slotKey={slotKey}
                            equipped
                            imageUrl={refineTargetGear.imageUrl}
                            alt={refineTargetGear.name}
                          />
                          <span
                            className={`absolute bottom-0 right-0.5 text-[12.5px] font-black text-stroke-dark leading-none tabular-nums ${
                              hasEnoughCopies ? 'text-[#4ade80]' : 'text-[#f87171]'
                            }`}
                          >
                            {eligibleCopies.length}/{refineStep.copiesRequired}
                          </span>
                        </div>
                        <span className="text-[9px] font-extrabold text-[#e6c88a] leading-none">
                          Copie +0
                        </span>
                      </div>

                      {/* Slot 2: Silver Cost */}
                      <div className="flex flex-col items-center gap-0.5">
                        <div
                          className={`relative w-[54px] h-[54px] rounded-[4px] border-2 ${
                            hasEnoughSilver ? 'border-[#60a5fa]' : 'border-[#ef4444]'
                          } bg-gradient-to-b from-[#2c2f3a] to-[#14161e] p-1.5 shadow-md flex items-center justify-center`}
                        >
                          <SilverCoinIcon className="w-9 h-9" />
                          <span
                            className={`absolute bottom-0 right-0.5 text-[12.5px] font-black text-stroke-dark leading-none tabular-nums ${
                              hasEnoughSilver ? 'text-[#4ade80]' : 'text-[#f87171]'
                            }`}
                          >
                            {Math.round(refineStep.silverCost / 1000)}k
                          </span>
                        </div>
                        <span className="text-[9px] font-extrabold text-[#e6c88a] leading-none">
                          Silver
                        </span>
                      </div>

                      {/* Decorative Empty Material Frames (matching reference screenshot) */}
                      {[0, 1, 2].map((emptyIdx) => (
                        <div key={emptyIdx} className="flex flex-col items-center gap-0.5">
                          <div className="w-[54px] h-[54px] rounded-[4px] border-2 border-[#7c6142]/75 bg-[#29221c]/85 shadow-inner" />
                          <span className="text-[9px] font-extrabold text-transparent select-none leading-none">
                            -
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-center text-[10px] font-semibold text-[#e0b86b] leading-snug">
                      Consuma solo copie libere +0 (non equipaggiate, prima Lv.1) · Chakra ed Effetti Speciali invariati
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pinned Bottom Action Footer (Always visible outside scrollable area) */}
          <div className="shrink-0 pt-2 border-t border-[#b88635]/55">
            {isMaxRefine ? (
              <div className="h-[40px] rounded-[5px] border-[1.5px] border-[#4ade80]/80 bg-gradient-to-b from-[#166534]/90 to-[#14532d]/95 flex items-center justify-center shadow-[inset_0_1px_0_rgba(187,247,208,0.3),0_2px_6px_rgba(0,0,0,0.6)]">
                <span className="font-display text-[14px] font-extrabold text-[#bbf7d0] text-stroke-dark tracking-wider">
                  MAX LEVEL (+3)
                </span>
              </div>
            ) : (
              <button
                type="button"
                disabled={!canExecuteRefine}
                onClick={handlePressRefine}
                className="w-full shinobi-menu-btn h-[40px] rounded-[5px] overflow-hidden flex items-center justify-center px-3 focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-45 disabled:grayscale disabled:cursor-not-allowed cursor-pointer"
              >
                <HexButtonWatermark />
                <span className="relative z-10 text-[15px] font-extrabold text-[#16120e] tracking-wide whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                  Refine
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Anti-Waste Confirmation Modal when any selected copy has level > 1 */}
        {refineConfirmCopies && refineConfirmCopies.length > 0 && refineStep && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-3">
            <div className="w-full max-w-[330px] hud-plate rounded-lg overflow-hidden shadow-2xl border-2 border-[#f59e0b]">
              <div className="px-3 py-2 bg-gradient-to-b from-[#5c1d12] to-[#2a0c06] border-b border-[#d6b168] flex items-center justify-between">
                <h3 className="font-display text-[13.5px] font-extrabold text-[#fde047] tracking-wide">
                  Conferma Consumo Copie Potenziate
                </h3>
                <button
                  type="button"
                  onClick={() => setRefineConfirmCopies(null)}
                  aria-label="Chiudi conferma Refine"
                  className="w-6 h-6 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-3 space-y-2.5 text-xs">
                <p className="text-amber-100 font-semibold leading-snug">
                  Per raffinare <strong className="text-white">{refineTargetGear.name}</strong> a{' '}
                  <strong className="text-[#4ade80]">+{refineStep.nextLevel}</strong> verranno distrutte le seguenti copie (almeno una è potenziata oltre Lv.1):
                </p>
                <div className="rounded border border-[#7c5a27] bg-[#140a06]/90 p-2 space-y-1 max-h-[140px] overflow-y-auto shinobi-scroll">
                  {refineConfirmCopies.map((copy, idx) => (
                    <div
                      key={copy.id}
                      className="flex items-center justify-between text-[11.5px] font-extrabold tabular-nums"
                    >
                      <span className="text-amber-100 truncate">
                        {idx + 1}. {copy.name} (+0)
                      </span>
                      <span
                        className={
                          copy.level > 1
                            ? 'text-[#f87171] px-1.5 py-[1px] rounded bg-[#450a0a] border border-[#ef4444]/70'
                            : 'text-[#fde047]'
                        }
                      >
                        Lv.{copy.level}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setRefineConfirmCopies(null)}
                    className="h-[34px] rounded-[5px] bg-[#2a160c] border border-[#b8924d] text-[12px] font-extrabold text-amber-100 hover:brightness-115 active:scale-95 transition-all"
                  >
                    Annulla
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRefineConfirmCopies(null);
                      onAction('refine-gear', { gearId: refineTargetGear.id });
                    }}
                    className="h-[34px] rounded-[5px] crimson-action-btn text-[12px] font-extrabold text-white"
                  >
                    Conferma
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
      {/* Top Folder Tab Row: Equipment + Return */}
      <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
        <div
          className="relative px-6 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
          style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
            Equipment
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('ninja', selected.id)}
          className="h-[28px] px-5 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
        </button>
      </div>

      {/* Main Gold-Trimmed Equipment Panel */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#1c0c06]/65 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2 pt-2 pb-1.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)]">
        {/* Inner Red-Trimmed Chinese Lattice Frame */}
        <div className="relative flex-1 min-h-0 border-[1.5px] border-[#991b1b] bg-[#2a1208]/45 rounded-[3px] px-1.5 py-2 flex items-center justify-between gap-1.5">
          {/* Decorative corner lattice marks */}
          <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-b border-r border-[#991b1b]/80" />
          <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-b border-l border-[#991b1b]/80" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-t border-r border-[#991b1b]/80" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-t border-l border-[#991b1b]/80" />

          {/* Left 4 Equipment Slots */}
          <div className="flex flex-col justify-between gap-1.5 shrink-0 z-10">
            {LEFT_SLOTS.map(renderSlotTile)}
          </div>

          {/* Center Card + 16 Stats Grid */}
          <div className="flex-1 min-w-0 h-full border border-[#991b1b]/75 bg-[#230e06]/55 rounded-[2px] px-2 py-2 flex flex-col items-center justify-evenly gap-1.5 overflow-y-auto shinobi-scroll">
            {/* Selected Ninja Card Portrait */}
            <div className="relative flex flex-col items-center shrink-0">
              <OrnateNinjaCard
                ninja={selected}
                size="hero"
                showCenterSeal={selected.grade === 'SSS'}
                onClick={() => onNavigate('upgrade', selected.id)}
                className="!w-[138px] !h-[200px]"
              />
            </div>

            {/* Card Stats in 2 Columns with Larger Neon Green Values */}
            <div className="w-full grid grid-cols-2 gap-x-2.5 gap-y-1 pt-1 text-[11px] font-extrabold leading-[1.2] tabular-nums">
              {/* Left Stat Column */}
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Chakra:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.chakra}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Ch. Init:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.initialChakra}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Dodge:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.dodge}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">T.ATK:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.tAtk}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">N.ATK:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.nAtk}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">G.ATK:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.gAtk}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Crit Rate:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.critRate}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Crit Scaler:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.critScaler}</span>
                </div>
              </div>

              {/* Right Stat Column */}
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Hit:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.hit}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Chakra Rec:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.chakraRecovery}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">T.DEF:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.tDef}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">N.DEF:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.nDef}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">G.DEF:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.gDef}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Crit Res:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.critRes}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Crit Def:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{cardStats.critDef}</span>
                </div>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-white text-stroke-dark whitespace-nowrap">Combat:</span>
                  <span className="text-[13px] text-[#22ff22] text-stroke-dark">{formatSilver(cardStats.combat)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 Equipment Slots */}
          <div className="flex flex-col justify-between gap-1.5 shrink-0 z-10">
            {RIGHT_SLOTS.map(renderSlotTile)}
          </div>
        </div>

        {/* 5 Metallic Silver Equipment Action Buttons: Enhance, Refine, Polish, Embed, Awake */}
        <div className="grid grid-cols-5 gap-1.5 pt-1.5">
          {equipActionButtons.map((btn) => {
            const isRefineLocked = btn.mode === 'refine' && !unlocks.refine;
            return (
              <button
                key={btn.mode}
                type="button"
                title={isRefineLocked ? UNLOCK_LABELS.refine : btn.label}
                onClick={() => {
                  if (btn.mode === 'enhance') {
                    setRefineStage('none');
                    setEnhanceStage('list');
                    return;
                  }
                  if (btn.mode === 'refine') {
                    if (!unlocks.refine) {
                      onAction('show-lock-toast', {
                        message: `Refine bloccato: ${UNLOCK_LABELS.refine} (Dungeon Normal)!`,
                      });
                      return;
                    }
                    setEnhanceStage('none');
                    setRefineStage('list');
                    return;
                  }
                  if (!activeGear?.equipped) {
                    setSlotModalOpen(true);
                    return;
                  }
                  onAction('equipment-action', { ninjaId: selected.id, gearId: activeGear.id, mode: btn.mode });
                }}
                className={`shinobi-menu-btn h-[30px] rounded-[4px] overflow-hidden flex items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  isRefineLocked ? 'opacity-70 grayscale-[0.45]' : ''
                }`}
              >
                <HexButtonWatermark />
                {isRefineLocked ? (
                  <span className="relative z-10 flex flex-col items-center justify-center leading-none">
                    <span className="flex items-center gap-0.5 text-[9.5px] font-extrabold text-[#16120e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                      <Lock className="w-2.5 h-2.5 text-[#7f1d1d] shrink-0" />
                      <span>Refine</span>
                    </span>
                    <span className="text-[7px] font-black text-[#7f1d1d] leading-none">
                      {UNLOCK_LABELS.refine}
                    </span>
                  </span>
                ) : (
                  <span className="relative z-10 text-[11px] font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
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
        <ScrollRollerCap />

        <div className="relative flex-1 -ml-2 pl-2 pr-1 h-[82px] bg-gradient-to-b from-[#2b1a10]/95 via-[#180d07]/95 to-[#28160c]/95 border-y-[1.5px] border-r-[1.5px] border-[#b8924d] rounded-r-[4px] flex items-center justify-between gap-1 shadow-md">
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
                  onClick={() => onSelectNinja(n.id)}
                  className={`relative h-[70px] rounded-[4px] border-2 ${levelBorder} overflow-visible bg-[#140a06] transition-transform duration-150 hover:brightness-110 active:scale-95 ${
                    isSelected ? 'ring-2 ring-[#ffedd5] shadow-[0_0_12px_rgba(251,146,60,0.8)]' : ''
                  }`}
                >
                  <div className="w-full h-full overflow-hidden rounded-[2px] relative">
                    <NinjaPortraitArt artKey={n.artKey} imageUrl={n.imageUrl} alt={n.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />

                    <span className="absolute top-0.5 left-1 font-condensed text-[14px] font-extrabold text-[#fde047] leading-none text-stroke-dark tabular-nums">
                      Lv{n.level}
                    </span>

                    {isInWar && (
                      <span className="absolute top-0.5 right-0.5 text-[10.5px] font-extrabold italic text-red-500 leading-none text-stroke-dark rotate-[-10deg]">
                        War
                      </span>
                    )}

                    <span className="absolute bottom-0.5 left-0.5 right-0.5 text-[10px] font-extrabold text-white leading-[1.05] text-center line-clamp-2 text-stroke-dark">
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
              {state.ninjas.filter((n) => n.owned).length}/{state.ninjas.length}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Slot Inspector & Shared Equipment Picker Modal */}
      {slotModalOpen && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                {activeGear ? `${activeGear.slot} · ${activeGear.name}` : `Slot ${selectedSlotKey.toUpperCase()}`}
              </h2>
              <button
                type="button"
                onClick={() => setSlotModalOpen(false)}
                aria-label="Close slot panel"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2.5 text-xs max-h-[72vh] overflow-y-auto shinobi-scroll">
              {/* Current Equipped Piece in this Slot */}
              <div
                className={`bg-[#120905] border rounded p-2.5 flex items-center gap-3 ${
                  activeGear?.isUniqueEquipment ? 'border-[#ef4444]' : 'border-[#5e4423]'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded border bg-[#1e1008] p-1 shrink-0 ${
                    activeGear?.isUniqueEquipment
                      ? 'border-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.55)]'
                      : 'border-[#f5d068]'
                  }`}
                >
                  <EquipmentSlotIcon
                    slotKey={selectedSlotKey}
                    equipped={Boolean(activeGear)}
                    imageUrl={activeGear?.imageUrl}
                    alt={activeGear?.name}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  {activeGear ? (
                    <>
                      <div className="flex items-center gap-1.5 flex-wrap font-extrabold text-white">
                        <span>{activeGear.name}</span>
                        {normalizeGearRefineLevel(activeGear.refineLevel) > 0 && (
                          <span className="px-1.5 py-[1px] rounded-[3px] bg-[#0e7490] border border-[#67e8f9]/90 text-[9px] font-black text-[#ecfeff] leading-tight tabular-nums">
                            +{normalizeGearRefineLevel(activeGear.refineLevel)}
                          </span>
                        )}
                        <span className="text-[#fde047] tabular-nums">
                          Lv.{activeGear.level}/{activeGear.maxLevel ?? MAX_GEAR_LEVEL}
                        </span>
                        {activeGear.isUniqueEquipment && (
                          <span className="px-1.5 py-[1px] rounded-[3px] bg-[#dc2626] border border-[#fca5a5]/70 text-[8.5px] font-black tracking-wide text-white leading-tight">
                            UNIQUE
                          </span>
                        )}
                      </div>
                      {activeGear.isUniqueEquipment &&
                        (activeGear.uniqueOwnerLabel ??
                          activeGear.uniqueOwnerKeys?.join(' / ') ??
                          activeGear.uniqueOwnerKey) && (
                          <div className="text-[10px] font-extrabold text-red-300">
                            Solo:{' '}
                            {activeGear.uniqueOwnerLabel ??
                              activeGear.uniqueOwnerKeys?.join(' / ') ??
                              activeGear.uniqueOwnerKey}
                          </div>
                        )}
                      <div className="text-[10.5px] text-emerald-300 font-bold tabular-nums">
                        {getGearPieceStatRows(activeGear)
                          .map((r) => `${r.label} +${r.value}`)
                          .join(' · ')}
                      </div>
                      {activeGear.specialEffect && (
                        <div className="mt-1.5 rounded-[4px] border border-[#38bdf8]/65 bg-[#0b1926]/90 px-2 py-1.5 space-y-0.5">
                          <div className="flex items-center gap-1 flex-wrap leading-none">
                            <span className="px-1.5 py-[1px] rounded-[2px] bg-[#0369a1] text-[8.5px] font-black text-[#e0f2fe] uppercase tracking-wide">
                              {getEquipmentTriggerLabel(
                                activeGear.specialEffect.trigger,
                                activeGear.specialEffect.onlySkillDamage
                              )}
                            </span>
                            <span className="px-1.5 py-[1px] rounded-[2px] bg-[#78350f] border border-[#fbbf24]/70 text-[8.5px] font-black text-[#fde68a] tabular-nums">
                              {activeGear.specialEffect.chanceLabel ??
                                `${activeGear.specialEffect.chance}%`}{' '}
                              Fisso
                            </span>
                            {activeGear.specialEffect.holderHpBelowPct != null && (
                              <span className="px-1.5 py-[1px] rounded-[2px] bg-[#581c87] border border-[#c084fc]/80 text-[8.5px] font-black text-[#f3e8ff] tabular-nums whitespace-nowrap">
                                &lt; {Math.round(activeGear.specialEffect.holderHpBelowPct * 100)}% HP
                              </span>
                            )}
                            {activeGear.specialEffect.maxTriggersPerBattle != null && (
                              <span className="px-1.5 py-[1px] rounded-[2px] bg-[#7f1d1d] border border-[#f87171]/75 text-[8.5px] font-black text-[#fecaca] tabular-nums whitespace-nowrap">
                                Max {activeGear.specialEffect.maxTriggersPerBattle}×/battaglia
                              </span>
                            )}
                            <span className="text-[10px] font-extrabold text-[#fef08a]">
                              {activeGear.specialEffect.name}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#e0f2fe]/95 font-medium leading-snug">
                            {activeGear.specialEffect.description}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="font-extrabold text-amber-100">Slot Vuoto</div>
                      <div className="text-[10.5px] text-amber-200/75">
                        Scegli un equipaggiamento qui sotto per equipaggiarlo.
                      </div>
                    </>
                  )}
                  <div className="text-[10.5px] text-amber-300/90 font-bold mt-0.5 tabular-nums">
                    Combat Total: {cardStats.combat}
                  </div>
                </div>
              </div>

              {/* Equip / Unequip & Quick Equip All */}
              <div className="grid grid-cols-2 gap-2">
                {activeGear ? (
                  <button
                    type="button"
                    onClick={() =>
                      onAction('toggle-equip-gear', { ninjaId: selected.id, gearId: activeGear.id })
                    }
                    className="crimson-action-btn rounded py-2 font-extrabold"
                  >
                    Unequip Slot
                  </button>
                ) : (
                  <div className="bg-[#140a06] border border-[#5e4423] rounded py-2 text-center text-[11px] font-bold text-amber-200/60">
                    Empty Slot
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onAction('equip-all-gear', { ninjaId: selected.id })}
                  className="hud-plate rounded py-2 font-extrabold text-amber-200 hover:brightness-115"
                >
                  Equip All Free
                </button>
              </div>

              {/* 5 Upgrade Actions for Currently Equipped Item */}
              {activeGear && (
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSlotModalOpen(false);
                      setEnhanceGearId(activeGear.id);
                      setEnhanceStage('upgrade');
                    }}
                    className="gold-action-btn rounded py-1.5 text-[11px] font-extrabold"
                  >
                    Enhance (+1)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!unlocks.refine) {
                        onAction('show-lock-toast', {
                          message: `Refine bloccato: ${UNLOCK_LABELS.refine} (Dungeon Normal)!`,
                        });
                        return;
                      }
                      setSlotModalOpen(false);
                      setEnhanceStage('none');
                      setRefineGearId(activeGear.id);
                      setRefineStage('detail');
                    }}
                    className={`gold-action-btn rounded py-1.5 text-[11px] font-extrabold flex items-center justify-center gap-1 ${
                      !unlocks.refine ? 'opacity-65 grayscale-[0.4]' : ''
                    }`}
                  >
                    {unlocks.refine ? (
                      <>Refine (+{normalizeGearRefineLevel(activeGear.refineLevel)}/3)</>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>{UNLOCK_LABELS.refine}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={state.silver < 12000}
                    onClick={() =>
                      onAction('equipment-action', { ninjaId: selected.id, gearId: activeGear.id, mode: 'polish' })
                    }
                    className="gold-action-btn rounded py-1.5 text-[11px] font-extrabold"
                  >
                    Polish (12K Silver)
                  </button>
                  <button
                    type="button"
                    disabled={state.inventory.soulDust < 40}
                    onClick={() =>
                      onAction('equipment-action', { ninjaId: selected.id, gearId: activeGear.id, mode: 'embed' })
                    }
                    className="crimson-action-btn rounded py-1.5 text-[11px] font-extrabold"
                  >
                    Embed (40 Soul Dust)
                  </button>
                  <button
                    type="button"
                    disabled={state.inventory.breakthroughStones < 2}
                    onClick={() =>
                      onAction('equipment-action', { ninjaId: selected.id, gearId: activeGear.id, mode: 'awake' })
                    }
                    className="col-span-2 crimson-action-btn rounded py-1.5 text-[11px] font-extrabold"
                  >
                    Awake Tier +1 (2 Breakthrough Stones)
                  </button>
                </div>
              )}

              {/* Shared Equipment Bag Items for This Slot (1 Character at a Time) */}
              <div className="pt-1 border-t border-amber-500/25 space-y-1.5">
                <div className="text-[11px] font-extrabold text-[#f7cf6a]">
                  Equipaggiamento Disponibile ({selectedSlotKey})
                </div>
                {equipmentPool.filter((g) => g.slotKey === selectedSlotKey).length === 0 ? (
                  <p className="text-[11px] text-amber-200/70">Nessun oggetto disponibile per questo slot.</p>
                ) : (
                  [...equipmentPool.filter((g) => g.slotKey === selectedSlotKey)]
                    .sort((a, b) => {
                      const aCan = canCardEquipGear(selected, a) ? 1 : 0;
                      const bCan = canCardEquipGear(selected, b) ? 1 : 0;
                      if (aCan !== bCan) return bCan - aCan;
                      const aUnique = a.isUniqueEquipment ? 1 : 0;
                      const bUnique = b.isUniqueEquipment ? 1 : 0;
                      if (aUnique !== bUnique) return bUnique - aUnique;
                      return 0;
                    })
                    .map((cand) => {
                      const wearer = cand.equippedTo
                        ? state.ninjas.find((n) => n.id === cand.equippedTo)
                        : null;
                      const wornBySelected = cand.equippedTo === selected.id;
                      const wornByOther = Boolean(wearer && !wornBySelected);
                      const isUnique = Boolean(cand.isUniqueEquipment);
                      const canEquipThis = canCardEquipGear(selected, cand);
                      const uniqueOwnerText =
                        cand.uniqueOwnerLabel ??
                        cand.uniqueOwnerKeys?.join(' / ') ??
                        cand.uniqueOwnerKey;
                      const statText = getGearPieceStatRows(cand)
                        .map((r) => `${r.label} +${r.value}`)
                        .join(' · ');

                      return (
                        <div
                          key={cand.id}
                          className={`rounded p-2 flex items-center gap-2.5 border ${
                            isUnique
                              ? canEquipThis
                                ? 'bg-[#1c0909] border-[#ef4444]'
                                : 'bg-[#160a0a]/80 border-[#ef4444]/60 opacity-55'
                              : 'bg-[#120905] border-[#5e4423]'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded border bg-[#1e1008] p-0.5 shrink-0 ${
                              isUnique ? 'border-[#ef4444]' : 'border-[#f5d068]/80'
                            }`}
                          >
                            <EquipmentSlotIcon
                              slotKey={selectedSlotKey}
                              equipped={canEquipThis}
                              imageUrl={cand.imageUrl}
                              alt={cand.name}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1 flex-wrap font-extrabold text-white">
                              <span className="truncate">{cand.name}</span>
                              {normalizeGearRefineLevel(cand.refineLevel) > 0 && (
                                <span className="px-1 py-[1px] rounded-[2px] bg-[#0e7490] border border-[#67e8f9]/90 text-[8.5px] font-black text-[#ecfeff] leading-tight tabular-nums shrink-0">
                                  +{normalizeGearRefineLevel(cand.refineLevel)}
                                </span>
                              )}
                              <span className="text-[#fde047] tabular-nums shrink-0">
                                Lv.{cand.level}/{cand.maxLevel ?? MAX_GEAR_LEVEL}
                              </span>
                              {isUnique && (
                                <span className="px-1 py-[1px] rounded-[2px] bg-[#dc2626] border border-[#fca5a5]/70 text-[8px] font-black tracking-wide text-white leading-tight shrink-0">
                                  UNIQUE
                                </span>
                              )}
                            </div>
                            {isUnique && uniqueOwnerText && (
                              <div className="text-[10px] text-red-300 font-extrabold truncate">
                                Solo: {uniqueOwnerText}
                              </div>
                            )}
                            <div className="text-[10px] text-emerald-300 font-bold truncate tabular-nums">
                              {statText}
                            </div>
                            {cand.specialEffect && (
                              <div className="mt-1 rounded-[3px] border border-[#38bdf8]/55 bg-[#0b1926]/85 px-1.5 py-1 space-y-0.5">
                                <div className="flex items-center gap-1 flex-wrap leading-none">
                                  <span className="px-1 py-[1px] rounded-[2px] bg-[#0369a1] text-[8px] font-black text-[#e0f2fe] uppercase">
                                    {getEquipmentTriggerLabel(
                                      cand.specialEffect.trigger,
                                      cand.specialEffect.onlySkillDamage
                                    )}
                                  </span>
                                  <span className="px-1 py-[1px] rounded-[2px] bg-[#78350f] text-[8px] font-black text-[#fde68a] tabular-nums">
                                    {cand.specialEffect.chanceLabel ??
                                      `${cand.specialEffect.chance}%`}
                                  </span>
                                  {cand.specialEffect.holderHpBelowPct != null && (
                                    <span className="px-1 py-[1px] rounded-[2px] bg-[#581c87] border border-[#c084fc]/80 text-[8px] font-black text-[#f3e8ff] tabular-nums whitespace-nowrap">
                                      &lt; {Math.round(cand.specialEffect.holderHpBelowPct * 100)}% HP
                                    </span>
                                  )}
                                  {cand.specialEffect.maxTriggersPerBattle != null && (
                                    <span className="px-1 py-[1px] rounded-[2px] bg-[#7f1d1d] border border-[#f87171]/75 text-[8px] font-black text-[#fecaca] tabular-nums whitespace-nowrap">
                                      Max {cand.specialEffect.maxTriggersPerBattle}×/battaglia
                                    </span>
                                  )}
                                  <span className="text-[9.5px] font-extrabold text-[#fef08a] truncate">
                                    {cand.specialEffect.name}
                                  </span>
                                </div>
                                <div className="text-[9.5px] text-[#e0f2fe]/90 leading-snug">
                                  {cand.specialEffect.description}
                                </div>
                              </div>
                            )}
                            {wornByOther && wearer && (
                              <div className="text-[10px] text-amber-300 font-bold truncate">
                                In uso su: {wearer.shortName ?? wearer.name}
                              </div>
                            )}
                          </div>
                          {wornBySelected ? (
                            <span className="px-2 py-1 rounded bg-emerald-950/90 border border-emerald-500/60 text-[10px] font-extrabold text-emerald-300 shrink-0">
                              Equipped
                            </span>
                          ) : !canEquipThis ? (
                            <span className="px-2 py-1 rounded bg-red-950/90 border border-[#ef4444]/75 text-[10px] font-extrabold text-red-200 shrink-0 whitespace-nowrap">
                              Solo: {uniqueOwnerText ?? 'Esclusivo'}
                            </span>
                          ) : wornByOther ? (
                            <span className="px-2 py-1 rounded bg-red-950/80 border border-red-500/50 text-[10px] font-extrabold text-red-200 shrink-0">
                              In Uso
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onAction('equip-gear', { ninjaId: selected.id, gearId: cand.id })
                              }
                              className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0"
                            >
                              Equip
                            </button>
                          )}
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

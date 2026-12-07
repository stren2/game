import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Mail, User, Wrench, ChevronLeft, ChevronRight } from 'lucide-react';
import { GameState, ModalType, Ninja, ScreenRoute } from '../types/game';
import { getFeatureUnlocks, UNLOCK_LABELS } from '../utils/unlocks';
import { HexButtonWatermark, NinjaPugMascot, OrnateNinjaCard } from './artwork/GameArt';

interface HomeViewProps {
  state: GameState;
  combatPower: number;
  unclaimedRewardsCount: number;
  unreadMailsCount: number;
  onNavigate: (route: ScreenRoute, ninjaId?: string) => void;
  onSwitchForm: () => void;
  onOpenModal: (modal: ModalType) => void;
  onPugClick: () => void;
}

const LEFT_MENU: { id: ScreenRoute; label: string }[] = [
  { id: 'ninja', label: 'Ninja' },
  { id: 'upgrade', label: 'Upgrade' },
  { id: 'scroll', label: 'Scroll' },
  { id: 'ninja-soul', label: 'Ninja Soul' },
  { id: 'breakthrough', label: 'Breakthrough Limit' },
];

const RIGHT_MENU: { id: ScreenRoute; label: string }[] = [
  { id: 'formation', label: 'Formation' },
  { id: 'train', label: 'Train' },
  { id: 'reward', label: 'Reward' },
  { id: 'clan', label: 'Clan' },
  { id: 'summon-beast', label: 'Summon Beast' },
];

const DRAG_STEP_PX = 68;

function getCarouselSlotStyle(pos: number) {
  const abs = Math.abs(pos);
  const sign = pos < 0 ? -1 : 1;

  let x = 0;
  let y = -4;
  let scale = 1;

  if (abs <= 1) {
    x = pos * 96;
    y = -4 + abs * 10;
    scale = 1 - abs * 0.23;
  } else if (abs <= 2) {
    const t = abs - 1;
    x = sign * (96 + t * 58);
    y = 6 - t * 12;
    scale = 0.77 - t * 0.21;
  } else {
    const t = Math.min(1, abs - 2);
    x = sign * (154 + t * 32);
    y = -6 - t * 6;
    scale = Math.max(0.4, 0.56 - t * 0.16);
  }

  const opacity = abs <= 2 ? 1 - abs * 0.06 : Math.max(0, 0.88 - (abs - 2) * 0.88);
  const zIndex = Math.max(1, Math.round(35 - abs * 10));

  return {
    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
    opacity,
    zIndex,
  };
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  combatPower,
  unclaimedRewardsCount,
  unreadMailsCount,
  onNavigate,
  onSwitchForm,
  onOpenModal,
  onPugClick,
}) => {
  const [focusOffset, setFocusOffset] = useState(0);
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const unlocks = useMemo(() => getFeatureUnlocks(state.dungeonStars), [state.dungeonStars]);

  const dragStateRef = useRef<{
    active: boolean;
    anchorX: number;
    totalAbsMove: number;
    didDrag: boolean;
    currentDx: number;
  }>({
    active: false,
    anchorX: 0,
    totalAbsMove: 0,
    didDrag: false,
    currentDx: 0,
  });
  const wheelLockRef = useRef<number>(0);
  const prevRelMapRef = useRef<Record<number, number>>({});

  const formIds = state.formations[state.activeFormIndex] ?? [];
  const squadNinjas: Ninja[] = formIds
    .map((id) => state.ninjas.find((n) => n.id === id))
    .filter((n): n is Ninja => Boolean(n));

  const count = squadNinjas.length;
  const safeFocus = count > 0 ? ((focusOffset % count) + count) % count : 0;

  const rotateCarousel = (delta: number) => {
    if (count <= 1) return;
    setFocusOffset((prev) => ((prev + delta) % count + count) % count);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active || count <= 1) return;

      const deltaFromAnchor = e.clientX - ds.anchorX;
      ds.totalAbsMove = Math.max(ds.totalAbsMove, Math.abs(deltaFromAnchor));
      if (ds.totalAbsMove >= 6) {
        ds.didDrag = true;
      }

      if (deltaFromAnchor <= -DRAG_STEP_PX) {
        const steps = Math.floor(-deltaFromAnchor / DRAG_STEP_PX);
        ds.anchorX -= steps * DRAG_STEP_PX;
        setFocusOffset((prev) => ((prev + steps) % count + count) % count);
        const rem = e.clientX - ds.anchorX;
        ds.currentDx = rem;
        setDragDx(rem);
      } else if (deltaFromAnchor >= DRAG_STEP_PX) {
        const steps = Math.floor(deltaFromAnchor / DRAG_STEP_PX);
        ds.anchorX += steps * DRAG_STEP_PX;
        setFocusOffset((prev) => ((prev - steps) % count + count) % count);
        const rem = e.clientX - ds.anchorX;
        ds.currentDx = rem;
        setDragDx(rem);
      } else {
        ds.currentDx = deltaFromAnchor;
        setDragDx(deltaFromAnchor);
      }
    };

    const handlePointerUp = () => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      ds.active = false;
      setIsDragging(false);

      if (count > 1) {
        if (ds.currentDx <= -22) {
          setFocusOffset((prev) => ((prev + 1) % count + count) % count);
        } else if (ds.currentDx >= 22) {
          setFocusOffset((prev) => ((prev - 1) % count + count) % count);
        }
      }
      ds.currentDx = 0;
      setDragDx(0);

      // Clear didDrag right after the click event phase completes
      window.setTimeout(() => {
        dragStateRef.current.didDrag = false;
      }, 40);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [count]);

  const handleCarouselPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (count <= 1) return;
    dragStateRef.current = {
      active: true,
      anchorX: e.clientX,
      totalAbsMove: 0,
      didDrag: false,
      currentDx: 0,
    };
    setIsDragging(true);
  };

  const handleCarouselWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(dominant) < 12) return;
    const now = Date.now();
    if (now - wheelLockRef.current < 160) return;
    wheelLockRef.current = now;
    rotateCarousel(dominant > 0 ? 1 : -1);
  };

  // Unique visible slot offsets so cards never duplicate when count < 5
  const relativeOffsets: number[] =
    count >= 5
      ? [-2, -1, 0, 1, 2]
      : count === 4
        ? [-1, 0, 1, 2]
        : count === 3
          ? [-1, 0, 1]
          : count === 2
            ? [0, 1]
            : count === 1
              ? [0]
              : [];

  const dragProgress = count > 1 ? Math.max(-1, Math.min(1, dragDx / DRAG_STEP_PX)) : 0;

  useEffect(() => {
    const nextMap: Record<number, number> = {};
    for (const rel of relativeOffsets) {
      const idx = ((safeFocus + rel) % count + count) % count;
      nextMap[idx] = rel;
    }
    prevRelMapRef.current = nextMap;
  });

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2.5 pt-2 pb-1.5 overflow-hidden">
      {/* Upper Control Strip: Form Switcher & Combat Power (left) + 3 Golden Circular Utility Buttons (right) */}
      <div className="flex items-start justify-between gap-2 z-10">
        <div className="flex flex-col gap-1">
          {/* Form 1 ◄ Switch */}
          <button
            type="button"
            onClick={() => {
              setFocusOffset(0);
              onSwitchForm();
            }}
            className="hud-plate rounded-[6px] px-2.5 py-1 flex items-center gap-2.5 w-fit hover:brightness-115 active:scale-95 transition-all"
            title="Switch Active Formation (1 / 2 / 3)"
          >
            <span className="text-[13px] font-bold text-[#ebd39d] tracking-wide leading-none">Form</span>
            <span className="font-condensed text-[20px] font-extrabold text-white leading-none tabular-nums">
              {state.activeFormIndex + 1}
            </span>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold text-[#e6c988] leading-none pl-1 border-l border-[#755a30]">
              <ChevronLeft className="w-3 h-3 -mr-0.5 fill-current" />
              Switch
            </span>
          </button>

          {/* Combat 68164569 Member 6/6 */}
          <button
            type="button"
            onClick={() => onNavigate('formation')}
            className="hud-plate rounded-[5px] px-2.5 py-0.5 flex items-center gap-2.5 w-fit hover:brightness-110 transition-all"
            title="View Squad & Combat Breakdown"
          >
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] font-bold text-[#e2c68b]">Combat</span>
              <span className="font-condensed text-[17px] font-extrabold text-white tabular-nums tracking-tight leading-none text-stroke-sm">
                {combatPower}
              </span>
            </div>
            <div className="flex items-baseline gap-1 pl-1.5 border-l border-[#6b522c]">
              <span className="text-[11px] font-bold text-[#e2c68b]">Member</span>
              <span className="font-condensed text-[17px] font-extrabold text-white tabular-nums leading-none text-stroke-sm">
                {squadNinjas.length}/6
              </span>
            </div>
          </button>
        </div>

        {/* 3 Iconic Circular Gold-Bordered Utility Buttons */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => onOpenModal('profile')}
            aria-label="Shinobi Profile"
            className="w-[40px] h-[40px] rounded-full bg-gradient-to-b from-[#2b1f14] to-[#080503] border-[2.5px] border-[#f2d079] shadow-[0_3px_8px_rgba(0,0,0,0.85)] flex items-center justify-center text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all"
          >
            <User className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mail')}
            aria-label="Mailbox"
            className="relative w-[40px] h-[40px] rounded-full bg-gradient-to-b from-[#2b1f14] to-[#080503] border-[2.5px] border-[#f2d079] shadow-[0_3px_8px_rgba(0,0,0,0.85)] flex items-center justify-center text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all cursor-pointer"
          >
            <Mail className="w-5 h-5" />
            {unreadMailsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-red-600 border border-amber-200 text-[10px] font-extrabold text-white flex items-center justify-center tabular-nums shadow">
                {unreadMailsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('settings')}
            aria-label="Game Settings"
            className="w-[40px] h-[40px] rounded-full bg-gradient-to-b from-[#2b1f14] to-[#080503] border-[2.5px] border-[#f2d079] shadow-[0_3px_8px_rgba(0,0,0,0.85)] flex items-center justify-center text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all"
          >
            <Wrench className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center Fanned 5-Card Hero Showcase (Click & Drag / Swipe Left or Right) */}
      <div
        onPointerDown={handleCarouselPointerDown}
        onWheel={handleCarouselWheel}
        onDragStart={(e) => e.preventDefault()}
        className={`relative flex items-center justify-center h-[226px] my-0.5 select-none touch-none ${
          count > 1 ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {/* Subtle left/right carousel step buttons */}
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => rotateCarousel(-1)}
          aria-label="Previous ninja"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-40 w-6 h-12 flex items-center justify-center text-amber-200/75 hover:text-amber-100 active:scale-90 transition-all"
        >
          <ChevronLeft className="w-6 h-6 drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]" />
        </button>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => rotateCarousel(1)}
          aria-label="Next ninja"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-40 w-6 h-12 flex items-center justify-center text-amber-200/75 hover:text-amber-100 active:scale-90 transition-all"
        >
          <ChevronRight className="w-6 h-6 drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]" />
        </button>

        {relativeOffsets.map((rel) => {
          const idx = ((safeFocus + rel) % count + count) % count;
          const ninja = squadNinjas[idx];
          if (!ninja) return null;

          const slotStyle = getCarouselSlotStyle(rel + dragProgress);
          const isCenter = rel === 0;
          const prevRel = prevRelMapRef.current[idx];
          const isWrapping = prevRel !== undefined && Math.abs(rel - prevRel) > 2;

          return (
            <div
              key={`${ninja.id}-${idx}`}
              style={{
                transform: slotStyle.transform,
                opacity: slotStyle.opacity,
                zIndex: slotStyle.zIndex,
              }}
              className={`absolute left-1/2 top-1/2 -ml-[72.5px] -mt-[107px] will-change-transform ${
                isDragging || isWrapping ? 'transition-none' : 'transition-all duration-200 ease-out'
              }`}
            >
              <OrnateNinjaCard
                ninja={ninja}
                size="hero-lg"
                showCenterSeal={isCenter}
                onClick={() => {
                  if (dragStateRef.current.didDrag) return;
                  if (isCenter) {
                    onNavigate('ninja', ninja.id);
                  } else {
                    rotateCarousel(rel);
                  }
                }}
              />
            </div>
          );
        })}
      </div>

      {/* 10 Main Action Buttons (2 Columns × 5 Rows) matching exact reference layout */}
      <div className="relative z-20 grid grid-cols-2 gap-x-5 gap-y-2 px-4 pb-1">
        {LEFT_MENU.map((leftBtn, rowIdx) => {
          const rightBtn = RIGHT_MENU[rowIdx];
          const isLeftLocked = leftBtn.id === 'scroll' && !unlocks.activeSkills;
          return (
            <React.Fragment key={leftBtn.id}>
              {/* Left Column Button */}
              <button
                type="button"
                onClick={() => onNavigate(leftBtn.id)}
                title={isLeftLocked ? UNLOCK_LABELS.activeSkills : leftBtn.label}
                className={`shinobi-menu-btn h-[40px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  isLeftLocked ? 'opacity-70 grayscale-[0.45]' : ''
                }`}
              >
                <HexButtonWatermark />
                {isLeftLocked ? (
                  <span className="relative z-10 flex flex-col items-center justify-center leading-tight">
                    <span className="flex items-center gap-1 text-[12px] font-extrabold text-[#16120e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                      <Lock className="w-3 h-3 text-[#7f1d1d] shrink-0" />
                      <span>{leftBtn.label}</span>
                    </span>
                    <span className="text-[8.5px] font-black text-[#7f1d1d] leading-none">
                      {UNLOCK_LABELS.activeSkills}
                    </span>
                  </span>
                ) : (
                  <span
                    className={`relative z-10 font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)] ${
                      leftBtn.label.length > 14 ? 'text-[11.5px]' : 'text-[14px]'
                    }`}
                  >
                    {leftBtn.label}
                  </span>
                )}
              </button>

              {/* Right Column Button */}
              <button
                type="button"
                onClick={() => onNavigate(rightBtn.id)}
                className="shinobi-menu-btn h-[40px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <HexButtonWatermark />
                <span
                  className={`relative z-10 font-extrabold text-[#16120e] tracking-tight whitespace-nowrap drop-shadow-[0_1px_0_rgba(255,255,255,0.85)] ${
                    rightBtn.label.length > 12 ? 'text-[12.5px]' : 'text-[14px]'
                  }`}
                >
                  {rightBtn.label}
                </span>
                {rightBtn.id === 'reward' && unclaimedRewardsCount > 0 && (
                  <span className="absolute top-1 right-1.5 z-20 min-w-[16px] h-[16px] px-1 rounded-full bg-red-600 border border-amber-200 text-[9.5px] font-extrabold text-white flex items-center justify-center tabular-nums shadow">
                    {unclaimedRewardsCount}
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}

        {/* Adorable Ninja Pug Mascot peeking bottom-right exactly like the screenshot */}
        <div className="absolute -right-2 -bottom-2 z-30">
          <NinjaPugMascot onClick={onPugClick} />
        </div>
      </div>
    </div>
  );
};

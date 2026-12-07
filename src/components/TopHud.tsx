import React from 'react';
import { GameState, ModalType } from '../types/game';
import { formatSilver } from '../utils/combatPower';
import { GoldCoinIcon, SilverCoinIcon } from './artwork/GameArt';

interface TopHudProps {
  state: GameState;
  onOpenModal: (modal: ModalType) => void;
}

export const TopHud: React.FC<TopHudProps> = ({ state, onOpenModal }) => {
  const xpPct = Math.min(100, Math.round((state.xp / state.xpMax) * 100));
  const staminaPct = Math.min(100, Math.round((state.stamina / state.maxStamina) * 100));

  return (
    <header className="relative z-20 shrink-0 bg-gradient-to-b from-[#23150d] via-[#170d08] to-[#26160c] border-b-2 border-[#c6a259] shadow-[0_3px_10px_rgba(0,0,0,0.85)] px-1.5 pt-1 pb-1.5">
      <div className="flex items-stretch gap-1">
        {/* Left + Center 2-row block */}
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          {/* Row 1: Player Name/XP + LV Badge + Stamina */}
          <div className="relative flex items-center h-[38px]">
            {/* Player Name & XP Bar */}
            <button
              type="button"
              onClick={() => onOpenModal('profile')}
              className="flex-1 min-w-0 h-full bg-[#120a06] border border-[#96773f] rounded-l-[4px] px-2 pr-4 flex flex-col justify-center text-left hover:brightness-110 transition-all"
              title="Open Shinobi Profile"
            >
              <span className="text-[13px] font-bold text-white leading-tight truncate tracking-wide">
                {state.playerName}
              </span>
              <div className="mt-1 h-[8px] w-full bg-[#2e1e15] rounded-[2px] overflow-hidden border border-[#5e4423]">
                <div
                  className="h-full bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#fde047] transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </button>

            {/* Center Overlapping LV Circle */}
            <button
              type="button"
              onClick={() => onOpenModal('profile')}
              className="relative z-10 -mx-3 w-[44px] h-[44px] shrink-0 rounded-full bg-gradient-to-b from-[#3d2914] via-[#1a0f08] to-[#0c0603] border-[2.5px] border-[#e6c36a] shadow-[0_0_0_1.5px_#4a2c09,0_3px_6px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center hover:scale-105 transition-transform"
              title="Player Level"
            >
              <span className="text-[10px] font-extrabold text-[#f7d472] leading-none tracking-tight">LV</span>
              <span className="font-condensed text-[19px] font-extrabold text-white leading-none tabular-nums text-stroke-sm">
                {state.level}
              </span>
            </button>

            {/* Stamina Bar */}
            <button
              type="button"
              onClick={() => onOpenModal('stamina')}
              className="flex-[1.35] min-w-0 h-full bg-[#120a06] border border-[#96773f] rounded-r-[4px] pl-4 pr-1.5 flex flex-col justify-center hover:brightness-110 transition-all"
              title={`Stamina: ${state.stamina.toLocaleString()} / ${state.maxStamina} — Tap to Refill`}
            >
              <div className="flex items-baseline justify-between gap-0.5 leading-none">
                <span className="text-[12px] font-bold text-white tracking-tight whitespace-nowrap">Stamina.</span>
                <span className="font-condensed text-[18px] font-extrabold text-white leading-none tabular-nums text-stroke-sm whitespace-nowrap">
                  {state.stamina >= 10_000 ? formatSilver(state.stamina) : state.stamina}/{state.maxStamina}
                </span>
              </div>
              <div className="mt-0.5 h-[8px] w-full bg-[#111b2e] rounded-[2px] overflow-hidden border border-[#3e5b8c]">
                <div
                  className="h-full bg-gradient-to-r from-[#2563eb] via-[#3b82f6] to-[#93c5fd] transition-all duration-300"
                  style={{ width: `${staminaPct}%` }}
                />
              </div>
            </button>
          </div>

          {/* Row 2: Event Announcement Banners */}
          <div className="flex items-stretch gap-1 h-[36px]">
            <button
              type="button"
              onClick={() => onOpenModal('tsunade-event')}
              className="relative flex-[1.22] min-w-0 bg-gradient-to-b from-[#2b1d12] to-[#120a05] border border-[#b8924d] rounded-[4px] px-1.5 py-0.5 flex flex-col justify-center text-left hover:brightness-115 transition-all"
            >
              <span className="text-[10.5px] font-semibold text-[#e6c27a] leading-tight truncate">
                Spend gold to obtain
              </span>
              <span className="text-[10.5px] font-bold text-[#f3cf7a] leading-tight text-right truncate">
                Ninja Fragments
              </span>
              {/* Subtle scroll swirl accent bottom-left */}
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -left-1 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#f8e1a0] to-[#9a6f28] border border-[#3d2409]"
              />
            </button>

            <button
              type="button"
              onClick={() => onOpenModal('tsunade-event')}
              className="flex-1 min-w-0 bg-gradient-to-b from-[#291a10] to-[#110904] border border-[#b8924d] rounded-[4px] px-1.5 py-0.5 flex flex-col justify-center hover:brightness-115 transition-all"
            >
              <span className="text-[13px] font-extrabold text-white leading-tight text-center tracking-wide text-stroke-sm truncate">
                Tsunade
              </span>
              <div className="flex items-baseline justify-center gap-1 leading-none">
                <span className="font-condensed text-[15px] font-extrabold text-white tabular-nums">1</span>
                <span className="text-[9.5px] font-semibold text-[#d9b56c] truncate">days countdown</span>
              </div>
            </button>
          </div>
        </div>

        {/* Right Currency Stack: Gold, Silver, VIP */}
        <div className="w-[98px] shrink-0 flex flex-col justify-between gap-[3px]">
          {/* Gold */}
          <div
            className="h-[23px] bg-gradient-to-b from-[#1a110b] to-[#0e0805] border border-[#b5914d] rounded-full px-1 flex items-center justify-between shadow-inner"
            title={`Gold: ${state.gold.toLocaleString()}`}
          >
            <GoldCoinIcon className="w-[18px] h-[18px] shrink-0" />
            <span className="font-condensed text-[17px] font-extrabold text-white tabular-nums pr-1.5 leading-none text-stroke-sm">
              {formatSilver(state.gold)}
            </span>
          </div>

          {/* Silver */}
          <div className="h-[23px] bg-gradient-to-b from-[#1a110b] to-[#0e0805] border border-[#b5914d] rounded-full px-1 flex items-center justify-between shadow-inner">
            <SilverCoinIcon className="w-[18px] h-[18px] shrink-0" />
            <span className="font-condensed text-[17px] font-extrabold text-white tabular-nums pr-1.5 leading-none text-stroke-sm">
              {formatSilver(state.silver)}
            </span>
          </div>

          {/* VIP */}
          <button
            type="button"
            onClick={() => onOpenModal('profile')}
            className="h-[24px] bg-gradient-to-b from-[#2b1e10] to-[#110a05] border border-[#cfa758] rounded-full px-1.5 flex items-center justify-between hover:brightness-115 transition-all"
            title="VIP Benefits"
          >
            <span className="flex items-center gap-0.5">
              <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" aria-hidden="true">
                <polygon
                  points="10,1 12.9,6.8 19.3,7.7 14.6,12.2 15.8,18.6 10,15.5 4.2,18.6 5.4,12.2 0.7,7.7 7.1,6.8"
                  fill="#fde047"
                  stroke="#713f12"
                  strokeWidth="1.2"
                />
              </svg>
              <span className="font-display text-[13px] font-extrabold italic tracking-tight bg-gradient-to-b from-[#fff7b0] via-[#facc15] to-[#b45309] bg-clip-text text-transparent drop-shadow">
                VIP
              </span>
            </span>
            <span className="font-condensed text-[18px] font-extrabold text-white tabular-nums pr-1 leading-none text-stroke-sm">
              {state.vip}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

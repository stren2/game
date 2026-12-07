import React from 'react';
import { ScreenRoute } from '../types/game';
interface BottomDockProps {
  activeScreen: ScreenRoute;
  onNavigate: (route: ScreenRoute) => void;
  marqueeText: string;
}

const DOCK_ITEMS: { id: ScreenRoute; label: string; imageSrc: string }[] = [
  { id: 'home', label: 'Home', imageSrc: '/assets/aistudio/dock_home.png' },
  { id: 'dungeon', label: 'Dungeon', imageSrc: '/assets/aistudio/dock_dungeon.png' },
  { id: 'shop', label: 'Shop', imageSrc: '/assets/aistudio/dock_shop.png' },
  { id: 'arena', label: 'Arena', imageSrc: '/assets/aistudio/dock_arena.png' },
  { id: 'package', label: 'Package', imageSrc: '/assets/aistudio/dock_package.png' },
  { id: 'event', label: 'Event', imageSrc: '/assets/aistudio/dock_event.png' },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeScreen, onNavigate, marqueeText }) => {
  const isHomeFamily =
    activeScreen === 'home' ||
    activeScreen === 'ninja' ||
    activeScreen === 'equipment' ||
    activeScreen === 'skills' ||
    activeScreen === 'bloodline' ||
    activeScreen === 'cursed-seal' ||
    activeScreen === 'upgrade' ||
    activeScreen === 'scroll' ||
    activeScreen === 'ninja-soul' ||
    activeScreen === 'breakthrough' ||
    activeScreen === 'formation' ||
    activeScreen === 'train' ||
    activeScreen === 'reward' ||
    activeScreen === 'clan' ||
    activeScreen === 'summon-beast';

  return (
    <div className="relative z-20 shrink-0">
      {/* Ornate Marquee Ticker Bar */}
      <div className="relative h-[24px] bg-gradient-to-b from-[#1b110b] via-[#0e0805] to-[#1d120b] border-y border-[#9e7d45] flex items-center overflow-hidden px-7">
        {/* Left & Right traditional scroll swirl caps */}
        <div
          aria-hidden="true"
          className="absolute left-0 top-0 bottom-0 w-7 bg-gradient-to-r from-[#24160d] via-[#1c110a] to-transparent z-10 flex items-center justify-center"
        >
          <span className="text-[#d9b265] text-xs font-bold">回</span>
        </div>
        <div className="w-full overflow-hidden whitespace-nowrap">
          <div className="inline-block animate-shinobi-marquee text-[12px] font-bold text-amber-50 tracking-wide">
            {marqueeText}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute right-0 top-0 bottom-0 w-7 bg-gradient-to-l from-[#24160d] via-[#1c110a] to-transparent z-10 flex items-center justify-center"
        >
          <span className="text-[#d9b265] text-xs font-bold">回</span>
        </div>
      </div>

      {/* 6 Ornate Gold-Framed Bottom Navigation Buttons */}
      <nav
        aria-label="Primary game navigation"
        className="grid grid-cols-6 gap-[3px] p-[4px] bg-gradient-to-b from-[#3d2613] to-[#1a0e07] border-t border-[#e5c26b]/50"
      >
        {DOCK_ITEMS.map((item) => {
          const isActive = item.id === 'home' ? isHomeFamily && activeScreen === 'home' : activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative h-[62px] rounded-[7px] overflow-hidden flex flex-col items-center justify-end pb-0.5 px-0.5 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                isActive ? 'dock-tile dock-tile-active' : 'dock-tile'
              }`}
            >
              <img
                src={item.imageSrc}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 z-0 w-full h-full object-cover object-center pointer-events-none select-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 z-[1] bg-gradient-to-t from-black/80 via-black/35 to-transparent"
              />
              <span
                className={`relative z-[2] text-[11px] font-extrabold leading-none tracking-tight whitespace-nowrap text-stroke-dark ${
                  isActive ? 'text-[#fef08a]' : 'text-white'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

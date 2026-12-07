import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Flame, Sparkles } from 'lucide-react';
import {
  formatRamenSushiCountdown,
  getRamenSushiMealStatus,
  RAMEN_SUSHI_MEAL_ORDER,
  RamenSushiMealType,
  RamenSushiSlotVisualStatus,
} from '../../data/ramenSushiData';
import { GameState } from '../../types/game';
import { playSfx } from '../../utils/sound';
import { CrimsonCloudWing, RamenIcon, SushiIcon } from '../artwork/GameArt';

interface RamenSushiScreenProps {
  state: GameState;
  onReturn: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

const SLOT_STATUS_META: Record<
  RamenSushiSlotVisualStatus,
  {
    label: string;
    containerClass: string;
    timeClass: string;
    tagClass: string;
  }
> = {
  active: {
    label: 'Attiva',
    containerClass:
      'bg-gradient-to-b from-[#3d250d] to-[#231306] border-[#facc15] shadow-[0_0_10px_rgba(250,204,21,0.3)]',
    timeClass: 'text-[#fef08a]',
    tagClass: 'text-[#4ade80]',
  },
  claimed: {
    label: 'Riscattata',
    containerClass: 'bg-[#19291b]/90 border-[#4ade80]/65',
    timeClass: 'text-[#bbf7d0]',
    tagClass: 'text-[#86efac]',
  },
  past: {
    label: 'Passata',
    containerClass: 'bg-[#2a1911]/65 border-[#6b4d2d]/60 opacity-75',
    timeClass: 'text-[#c4aa89]',
    tagClass: 'text-[#a88c6c]',
  },
  upcoming: {
    label: 'In arrivo',
    containerClass: 'bg-[#24130a]/78 border-[#8c6838]/75',
    timeClass: 'text-[#f3dec0]',
    tagClass: 'text-[#fbbf24]/85',
  },
};

export const RamenSushiScreen: React.FC<RamenSushiScreenProps> = ({
  state,
  onReturn,
  onAction,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(timerId);
    };
  }, []);

  const claimedKeys = state.ramenSushiState?.claimedSlotKeys ?? [];

  const mealStatuses = useMemo(() => {
    const nowDate = new Date(nowMs);
    return RAMEN_SUSHI_MEAL_ORDER.map((mealType) =>
      getRamenSushiMealStatus(mealType, claimedKeys, nowDate)
    );
  }, [claimedKeys, nowMs]);

  const handleReturn = () => {
    playSfx('click', state.soundEnabled);
    onReturn();
  };

  const handleClaim = (mealType: RamenSushiMealType) => {
    onAction('claim-ramen-sushi', { mealType });
  };

  return (
    <div className="relative flex-1 min-h-0 flex flex-col px-2.5 pt-2 pb-2 bg-gradient-to-b from-[#2b1108]/88 via-[#1f0c06]/86 to-[#160804]/92">
      {/* Header Bar: Return + Title + Current Stamina */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-2">
        <button
          type="button"
          onClick={handleReturn}
          className="h-8 px-2.5 rounded-[5px] hud-plate flex items-center gap-1 text-xs font-bold text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return</span>
        </button>

        <h1 className="font-display text-[15px] font-extrabold text-[#fde69e] text-stroke-dark truncate">
          Ramen e Sushi
        </h1>

        <div className="shrink-0 flex items-center gap-1 px-2 py-1 rounded bg-[#261108]/95 border border-[#c6a15b]/85 shadow-sm">
          <Flame className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
          <span className="text-[11px] font-extrabold text-[#fef08a] tabular-nums leading-none">
            {state.stamina.toLocaleString('it-IT')} / {state.maxStamina}
          </span>
        </div>
      </div>

      {/* Ornate Parchment Event Ribbon */}
      <div className="relative z-10 shrink-0 flex items-center justify-center mb-2">
        <CrimsonCloudWing />
        <div className="flex-1 -mx-3 h-[32px] bg-gradient-to-b from-[#401a0f] via-[#220c07] to-[#2f1109] border-y-[1.5px] border-[#d6b168] shadow-[0_3px_8px_rgba(0,0,0,0.75)] flex items-center justify-center gap-2 px-3">
          <Sparkles className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
          <span className="font-display text-[12.5px] font-extrabold text-[#fde69e] tracking-wide text-stroke-dark truncate">
            Ristoro Quotidiano · Stamina Gratis
          </span>
        </div>
        <CrimsonCloudWing flip />
      </div>

      {/* Main Content: 2 Dedicated Cards (Ramen & Sushi) */}
      <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll space-y-3 pr-0.5 pb-1">
        {mealStatuses.map((status) => {
          const { meal, canClaim, isActiveClaimed, activeSlot, nextSlot, slotRows } = status;
          const isRamen = meal.type === 'ramen';
          const countdownText = formatRamenSushiCountdown(nextSlot.msRemaining);

          return (
            <section
              key={meal.type}
              className="relative pt-1.5 pb-1"
            >
              {/* Top & Bottom Rolled Parchment Scroll Borders */}
              <div
                aria-hidden="true"
                className="absolute top-1 left-0 right-0 h-[7px] rounded-full bg-gradient-to-b from-[#f3e1bd] via-[#c7a063] to-[#634119] border border-[#2c1707] shadow z-10"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0.5 left-0 right-0 h-[7px] rounded-full bg-gradient-to-b from-[#f3e1bd] via-[#c7a063] to-[#634119] border border-[#2c1707] shadow z-10"
              />

              {/* Parchment Card Body */}
              <div
                className="relative mx-1.5 px-3 py-3 border-x border-[#593514] shadow-[inset_0_0_18px_rgba(68,36,12,0.45),0_4px_12px_rgba(0,0,0,0.72)] space-y-2.5"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(232,211,176,0.95) 0%, rgba(208,178,134,0.91) 55%, rgba(187,151,105,0.94) 100%)',
                }}
              >
                {/* Card Top Row: Icon + Meal Info + Stamina & Gratis Badges */}
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <div
                      className={`w-[58px] h-[58px] rounded-full p-[2px] shadow-[0_3px_8px_rgba(0,0,0,0.55)] ${
                        canClaim
                          ? 'bg-gradient-to-b from-[#fef08a] via-[#eab308] to-[#854d0e]'
                          : 'bg-gradient-to-b from-[#b48a4e] to-[#4f3213]'
                      }`}
                    >
                      {isRamen ? (
                        <RamenIcon className="w-full h-full" />
                      ) : (
                        <SushiIcon className="w-full h-full" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <h2 className="font-display text-[17px] font-black text-[#2d1306] leading-tight">
                        {meal.title}
                      </h2>
                      <span className="px-1.5 py-[1px] rounded bg-gradient-to-b from-[#166534] to-[#052e16] border border-[#86efac]/80 text-[10px] font-black uppercase tracking-wider text-[#dcfce7] shadow-sm">
                        Gratis
                      </span>
                      <span
                        className={`px-2 py-[1px] rounded border text-[11px] font-black tabular-nums shadow-sm ${
                          isRamen
                            ? 'bg-gradient-to-b from-[#991b1b] to-[#450a0a] border-[#facc15] text-[#fef08a]'
                            : 'bg-gradient-to-b from-[#155e75] to-[#083344] border-[#7dd3fc] text-[#e0f2fe]'
                        }`}
                      >
                        +{meal.staminaReward} Stamina
                      </span>
                    </div>

                    <p className="mt-0.5 text-[11.5px] font-bold text-[#522b12] leading-snug">
                      {meal.tagline}
                    </p>

                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-extrabold">
                      {canClaim && activeSlot ? (
                        <span className="text-[#14532d] flex items-center gap-1">
                          <span className="inline-block w-2 h-2 rounded-full bg-[#16a34a] shadow-[0_0_5px_#16a34a]" />
                          Fascia attiva: {activeSlot.slot.displayRange}
                        </span>
                      ) : isActiveClaimed && activeSlot ? (
                        <span className="text-[#3f2511] flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-[#15803d] shrink-0" />
                          Fascia {activeSlot.slot.displayRange} già riscattata
                        </span>
                      ) : (
                        <span className="text-[#6b3416] flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#9a3412] shrink-0" />
                          Fuori fascia · Prossima alle {nextSlot.nextStartLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Compact 3 Time Windows Strip */}
                <div className="grid grid-cols-3 gap-1.5">
                  {slotRows.map(({ slot, status: rowStatus }) => {
                    const style = SLOT_STATUS_META[rowStatus];
                    return (
                      <div
                        key={slot.id}
                        className={`rounded-[5px] border px-1.5 py-1.5 text-center transition-colors ${style.containerClass}`}
                      >
                        <div className={`text-[11px] font-black tabular-nums leading-tight ${style.timeClass}`}>
                          {slot.displayRange}
                        </div>
                        <div
                          className={`mt-0.5 flex items-center justify-center gap-0.5 text-[9.5px] font-extrabold leading-none ${style.tagClass}`}
                        >
                          {rowStatus === 'claimed' && <Check className="w-2.5 h-2.5 shrink-0" />}
                          <span>{style.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Action Button */}
                {canClaim ? (
                  <button
                    type="button"
                    onClick={() => handleClaim(meal.type)}
                    className={`w-full py-2 px-3 rounded-[6px] border-[1.5px] font-display text-[13.5px] font-black tracking-wide text-stroke-dark shadow-[0_3px_8px_rgba(0,0,0,0.45)] transition-all active:scale-[0.98] hover:brightness-110 cursor-pointer ${
                      isRamen
                        ? 'bg-gradient-to-b from-[#ea580c] via-[#c2410c] to-[#7c2d12] border-[#fde047] text-[#fef9c3]'
                        : 'bg-gradient-to-b from-[#0284c7] via-[#0369a1] to-[#0c4a6e] border-[#bae6fd] text-[#f0f9ff]'
                    }`}
                  >
                    Mangia (+{meal.staminaReward} Stamina)
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2 px-3 rounded-[6px] border border-[#6e5233] bg-gradient-to-b from-[#3a2417] to-[#23140c] text-[#d6be9c] text-[12px] font-extrabold tracking-wide flex items-center justify-center gap-1.5 cursor-not-allowed opacity-90 shadow-inner"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#f5b95b] shrink-0" />
                    <span className="tabular-nums">
                      Prossimo tra {countdownText} (alle {nextSlot.nextStartLabel})
                    </span>
                  </button>
                )}
              </div>
            </section>
          );
        })}

        {/* Compact Note Footer */}
        <div className="mx-1.5 px-3 py-2 rounded-[5px] bg-[#241109]/85 border border-[#8b682d]/60 text-[10.5px] font-semibold text-[#e6cfa8]/90 leading-relaxed text-center">
          Ogni fascia può essere riscattata una sola volta senza accumulo. La Stamina ricevuta può superare liberamente il limite di {state.maxStamina}.
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Calendar, Flame, Lock, ShieldAlert, Swords } from 'lucide-react';
import { EXP_BOOK_BY_ID, formatExpNumber } from '../../data/expBooksData';
import {
  GAMABUNTA_BONUS_DROP,
  GAMABUNTA_BOSS_LEVEL,
  GAMABUNTA_BOSS_STATS,
  GAMABUNTA_EVENT_TITLE,
  GAMABUNTA_GUARANTEED_DROPS,
  GAMABUNTA_MAX_DAILY_ATTEMPTS,
  GAMABUNTA_OPEN_DAYS_LABEL,
  GAMABUNTA_PORTRAIT_URL,
  GAMABUNTA_STAMINA_COST,
  isGamabuntaEventOpen,
  normalizeGamabuntaEventState,
} from '../../data/gamabuntaEventData';
import { GameState } from '../../types/game';
import { formatSilver } from '../../utils/combatPower';
import { ExpBookIcon } from '../artwork/ExpBookIcons';

interface GamabuntaEventPanelProps {
  state: GameState;
  combatPower: number;
  onStartGamabuntaBattle: () => void;
}

export const GamabuntaEventPanel: React.FC<GamabuntaEventPanelProps> = ({
  state,
  combatPower,
  onStartGamabuntaBattle,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const isOpenToday = isGamabuntaEventOpen(now);
  const syncedEvent = normalizeGamabuntaEventState(state.gamabuntaEventState, now);
  const attemptsRemaining = Math.max(0, GAMABUNTA_MAX_DAILY_ATTEMPTS - syncedEvent.attemptsUsed);
  const hasAttempts = attemptsRemaining > 0;
  const hasStamina = state.stamina >= GAMABUNTA_STAMINA_COST;
  const canBattle = isOpenToday && hasAttempts && hasStamina;

  const disabledReason = !isOpenToday
    ? `Chiuso — Aperto ${GAMABUNTA_OPEN_DAYS_LABEL}`
    : !hasAttempts
      ? `Tentativi giornalieri esauriti (0 / ${GAMABUNTA_MAX_DAILY_ATTEMPTS})`
      : !hasStamina
        ? `Stamina insufficiente (${GAMABUNTA_STAMINA_COST} richiesta)`
        : null;

  const bonusBookDef = EXP_BOOK_BY_ID[GAMABUNTA_BONUS_DROP.bookId];

  return (
    <div className="py-1.5 px-1 space-y-2.5">
      {/* Main Fight Gamabunta Boss Event Card */}
      <div className="relative pt-1.5 pb-1">
        {/* Top & Bottom Rolled Parchment Scroll Borders */}
        <div
          aria-hidden="true"
          className="absolute top-1 left-0 right-0 h-[7px] rounded-full bg-gradient-to-b from-[#f3e1bd] via-[#c7a063] to-[#634119] border border-[#2c1707] shadow z-10"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0.5 left-0 right-0 h-[7px] rounded-full bg-gradient-to-b from-[#f3e1bd] via-[#c7a063] to-[#634119] border border-[#2c1707] shadow z-10"
        />

        <div className="relative mx-1.5 rounded-[4px] border-x border-[#6b3fa0]/80 bg-gradient-to-b from-[#25152c] via-[#170e1d] to-[#110a16] shadow-[inset_0_0_24px_rgba(168,85,247,0.18),0_6px_14px_rgba(0,0,0,0.75)] p-3 space-y-3">
          {/* Status Banner: Open / Closed */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-extrabold tracking-wide ${
                isOpenToday
                  ? 'bg-[#143321]/95 border-[#4ade80]/80 text-[#bbf7d0]'
                  : 'bg-[#3b1015]/95 border-[#f87171]/80 text-[#fecaca]'
              }`}
            >
              {isOpenToday ? (
                <>
                  <Calendar className="w-3 h-3 text-[#4ade80] shrink-0" />
                  <span>Aperto oggi · {GAMABUNTA_OPEN_DAYS_LABEL}</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-[#fca5a5] shrink-0" />
                  <span>Chiuso — Aperto {GAMABUNTA_OPEN_DAYS_LABEL}</span>
                </>
              )}
            </span>

            <span
              className={`px-2 py-0.5 rounded border text-[10.5px] font-extrabold tabular-nums ${
                hasAttempts
                  ? 'bg-[#2a173b] border-[#a855f7]/80 text-[#f3e8ff]'
                  : 'bg-[#311116] border-[#ef4444]/75 text-[#fca5a5]'
              }`}
            >
              Tentativi: {attemptsRemaining} / {GAMABUNTA_MAX_DAILY_ATTEMPTS}
            </span>
          </div>

          {/* Boss Portrait (Purple Forma III Border) + Core Metadata */}
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-[82px] h-[104px] rounded-[6px] border-2 border-[#a855f7] shadow-[0_0_16px_rgba(168,85,247,0.6),0_6px_14px_rgba(0,0,0,0.85)] overflow-hidden bg-[#120916]">
                <img
                  src={GAMABUNTA_PORTRAIT_URL}
                  alt="Gamabunta"
                  className="w-full h-full object-cover object-top select-none"
                  draggable={false}
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-1 py-0.5 text-center">
                  <span className="text-[10px] font-black tracking-wide text-[#e9d5ff] tabular-nums">
                    Lv. {GAMABUNTA_BOSS_LEVEL}
                  </span>
                </div>
              </div>
              <span className="absolute -top-2 -left-1.5 px-1.5 py-[1px] rounded bg-[#581c87] border border-[#c084fc] text-[9px] font-black tracking-wider text-[#f5d0fe] shadow">
                FORMA III
              </span>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-1.5 py-[1px] rounded bg-[#7f1d1d] border border-[#facc15]/80 text-[9.5px] font-black tracking-wider text-[#fde047]">
                  BOSS
                </span>
                <h2 className="font-display text-[17px] font-extrabold text-[#fef08a] leading-tight text-stroke-dark truncate">
                  {GAMABUNTA_EVENT_TITLE}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-extrabold tabular-nums">
                <span className="px-2 py-0.5 rounded bg-[#1b1224] border border-[#a855f7]/70 text-[#e9d5ff]">
                  Lv. {GAMABUNTA_BOSS_LEVEL}
                </span>
                <span
                  className={`px-2 py-0.5 rounded border ${
                    hasStamina
                      ? 'bg-[#0e2236] border-[#38bdf8]/70 text-[#bae6fd]'
                      : 'bg-[#361116] border-[#f87171]/70 text-[#fecaca]'
                  }`}
                >
                  {GAMABUNTA_STAMINA_COST} Stamina
                </span>
                <span className="px-2 py-0.5 rounded bg-[#23140b] border border-[#d6a85a]/65 text-[#fde68a]">
                  Combat {formatSilver(GAMABUNTA_BOSS_STATS.combat)}
                </span>
              </div>

              <div className="rounded bg-[#110818]/90 border border-[#5b337a]/65 px-2 py-1.5 space-y-1">
                <div className="flex items-center gap-1 text-[10.5px] font-extrabold text-[#fdba74]">
                  <Flame className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
                  <span>Unique: Flame Goemon (Lv. 1)</span>
                </div>
                <div className="grid grid-cols-3 gap-x-2 gap-y-0.5 text-[9.5px] font-bold text-amber-100/85 tabular-nums">
                  <span>
                    HP: <strong className="text-emerald-300">{formatExpNumber(GAMABUNTA_BOSS_STATS.hp)}</strong>
                  </span>
                  <span>
                    ATK: <strong className="text-white">{formatExpNumber(GAMABUNTA_BOSS_STATS.nAtk)}</strong>
                  </span>
                  <span>
                    DEF: <strong className="text-white">{formatExpNumber(GAMABUNTA_BOSS_STATS.nDef)}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Guaranteed Exp Book Drops */}
          <div className="rounded-md bg-[#120918]/95 border border-[#6d4596]/70 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[#fde68a] tracking-wide">
                Drop Garantiti (su Vittoria)
              </span>
              <span className="text-[9.5px] font-bold text-purple-200/80">
                Package &rarr; Experience
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {GAMABUNTA_GUARANTEED_DROPS.map((drop) => {
                const def = EXP_BOOK_BY_ID[drop.bookId];
                return (
                  <div
                    key={drop.bookId}
                    title={`${drop.amount}× ${def.name} (${formatExpNumber(def.expValue)} EXP ciascuno)`}
                    className="flex flex-col items-center rounded bg-[#1b1026] border px-1 py-1.5 text-center shadow-sm"
                    style={{ borderColor: `${def.borderColor}99` }}
                  >
                    <ExpBookIcon bookId={drop.bookId} size={34} />
                    <span className="mt-0.5 text-[11px] font-black text-white leading-none tabular-nums">
                      &times;{drop.amount}
                    </span>
                    <span className="mt-0.5 text-[8.5px] font-bold text-amber-200/85 leading-tight">
                      Book {def.tier}
                    </span>
                    <span className="text-[8px] font-bold text-emerald-300/90 leading-tight tabular-nums">
                      {formatExpNumber(def.expValue)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Independent 10% Bonus Drop: 1x Exp Book 6 */}
            <div className="pt-1.5 border-t border-[#4b2d68]/70 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-10 h-10 rounded bg-[#2a0c12] border flex items-center justify-center shrink-0 shadow"
                  style={{ borderColor: bonusBookDef.borderColor }}
                >
                  <ExpBookIcon bookId={GAMABUNTA_BONUS_DROP.bookId} size={34} />
                </div>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-1.5 py-[1px] rounded bg-[#7f1d1d] border border-[#facc15]/85 text-[9px] font-black tracking-wide text-[#fef08a]">
                      BONUS {Math.round(GAMABUNTA_BONUS_DROP.chance * 100)}%
                    </span>
                    <span className="text-[11.5px] font-extrabold text-white">
                      {GAMABUNTA_BONUS_DROP.amount}&times; {bonusBookDef.name}
                    </span>
                  </div>
                  <div className="text-[9.5px] font-bold text-amber-200/80 tabular-nums mt-0.5">
                    Drop indipendente &middot; +{formatExpNumber(bonusBookDef.expValue)} EXP
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rules & Team Combat Summary */}
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-amber-200/80 px-0.5">
            <span>
              Your Combat:{' '}
              <strong className="text-emerald-300 tabular-nums">{formatSilver(combatPower)}</strong>
            </span>
            <span className="text-right text-amber-200/70">
              0 EXP diretti &middot; 0 Silver &middot; 0 Gold &middot; 0 Bloodline Stone
            </span>
          </div>

          {/* Disabled Reason Notice (when closed, no attempts, or low stamina) */}
          {disabledReason && (
            <div className="flex items-center gap-1.5 rounded bg-[#2c0f14]/90 border border-[#ef4444]/65 px-2.5 py-1.5 text-[10.5px] font-extrabold text-[#fecaca]">
              <ShieldAlert className="w-3.5 h-3.5 text-[#f87171] shrink-0" />
              <span>{disabledReason}</span>
            </div>
          )}

          {/* Battle Button (NO Swp, NO test button) */}
          <button
            type="button"
            disabled={!canBattle}
            onClick={onStartGamabuntaBattle}
            className="w-full crimson-action-btn rounded-md py-2.5 px-4 font-display text-[14px] font-extrabold tracking-wide flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(0,0,0,0.75)] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Swords className="w-4 h-4 shrink-0" />
            <span>
              {!isOpenToday
                ? `Chiuso (${GAMABUNTA_OPEN_DAYS_LABEL})`
                : !hasAttempts
                  ? 'Tentativi Esauriti (0 / 10)'
                  : !hasStamina
                    ? `Stamina Insufficiente (${GAMABUNTA_STAMINA_COST})`
                    : `Sfida Gamabunta (${GAMABUNTA_STAMINA_COST} Stamina)`}
            </span>
          </button>

          <p className="text-[9.5px] font-semibold text-center text-purple-200/70 leading-snug">
            I {GAMABUNTA_STAMINA_COST} Stamina e 1 tentativo giornaliero vengono scalati all&apos;avvio della
            battaglia. Reset giornaliero a mezzanotte (ora locale).
          </p>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useRef } from 'react';
import { CheckCircle2, Gift, Mail, MailOpen, Trash2 } from 'lucide-react';
import {
  CURSED_SEAL_BAG_CAPACITY,
  CURSED_SEAL_TIERS,
  CURSED_SEAL_TYPES,
  getBagCursedSeals,
  getCursedSealStatValue,
} from '../../data/cursedSealData';
import { GameState, MailReward } from '../../types/game';
import {
  BloodlineStoneIcon,
  CursedSealIcon,
  ForgeStoneIcon,
  GoldCoinIcon,
  SilverCoinIcon,
} from '../artwork/GameArt';

interface MailScreenProps {
  state: GameState;
  onBack: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

const TIER_ITALIAN_COLOR: Record<1 | 2 | 3, string> = {
  1: 'Verde',
  2: 'Blu',
  3: 'Rossa',
};

function formatMailDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const MailScreen: React.FC<MailScreenProps> = ({ state, onBack, onAction }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startY: number;
    startScrollTop: number;
    moved: boolean;
  }>({ active: false, pointerId: null, startY: 0, startScrollTop: 0, moved: false });

  const sortedMails = useMemo(
    () => [...(state.mailbox ?? [])].sort((a, b) => b.createdAt - a.createdAt),
    [state.mailbox]
  );

  const bagSealsCount = useMemo(
    () => getBagCursedSeals(state.cursedSeals).length,
    [state.cursedSeals]
  );

  const hasUnclaimedSealMail = useMemo(
    () =>
      sortedMails.some(
        (m) => !m.claimed && m.rewards.some((r) => r.kind === 'cursed-seal')
      ),
    [sortedMails]
  );

  // Mark reward-less unread mails as read when opening Mailbox
  useEffect(() => {
    const hasUnreadNoReward = (state.mailbox ?? []).some(
      (m) => !m.read && m.rewards.length === 0
    );
    if (hasUnreadNoReward) {
      onAction('mark-mailbox-read');
    }
  }, [state.mailbox, onAction]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) return;
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragStateRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const el = scrollRef.current;
    if (!el) return;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dy) >= 6) {
      d.moved = true;
    }
    if (d.moved) {
      el.scrollTop = d.startScrollTop - dy;
    }
  };

  const handlePointerEnd = () => {
    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    dragStateRef.current.moved = false;
  };

  const renderRewardRow = (reward: MailReward, idx: number, claimed: boolean) => {
    if (reward.kind === 'cursed-seal') {
      const def = CURSED_SEAL_TYPES[reward.typeId];
      const tierCfg = CURSED_SEAL_TIERS[reward.tier];
      const statVal = getCursedSealStatValue(reward.typeId, reward.tier, reward.level);
      const shortStat = reward.typeId === 'wrath' ? 'Wrath' : def.shortStatLabel;
      return (
        <div
          key={`seal-${idx}`}
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] border ${
            claimed
              ? 'bg-[#1a120d]/70 border-[#57422a]/70 opacity-75'
              : 'bg-[#1f0d0a]/90 border-[#b8924d]/85 shadow-inner'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-[5px] border-2 ${tierCfg.borderClass} bg-[#120705] flex items-center justify-center shrink-0`}
            style={{
              boxShadow: claimed ? undefined : `0 0 10px ${tierCfg.glowColor}`,
            }}
          >
            <CursedSealIcon typeId={reward.typeId} tier={reward.tier} className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11.5px] font-extrabold text-[#fef3c7] leading-tight">
                1× Cursed Seal of {def.name}
              </span>
              <span
                className={`px-1.5 py-[1px] rounded border text-[9px] font-black leading-none ${tierCfg.badgeBgClass}`}
              >
                Tier {reward.tier} ({TIER_ITALIAN_COLOR[reward.tier]})
              </span>
            </div>
            <div className="text-[10.5px] font-bold text-[#fde047] tabular-nums mt-0.5">
              {def.name} · Tier {reward.tier} ({TIER_ITALIAN_COLOR[reward.tier]}) · Lv.{reward.level} · +
              {statVal.toLocaleString('it-IT')} {shortStat}
            </div>
          </div>
        </div>
      );
    }

    if (reward.kind === 'silver') {
      return (
        <div
          key={`silver-${idx}`}
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] border ${
            claimed
              ? 'bg-[#1a120d]/70 border-[#57422a]/70 opacity-75'
              : 'bg-[#1c1009]/85 border-[#8a6a38]/80'
          }`}
        >
          <SilverCoinIcon className="w-5 h-5 shrink-0" />
          <span className="text-[11.5px] font-extrabold text-[#f1f5f9] tabular-nums">
            +{reward.amount.toLocaleString('it-IT')} Silver
          </span>
        </div>
      );
    }

    if (reward.kind === 'gold') {
      return (
        <div
          key={`gold-${idx}`}
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] border ${
            claimed
              ? 'bg-[#1a120d]/70 border-[#57422a]/70 opacity-75'
              : 'bg-[#1c1009]/85 border-[#c6a15b]/80'
          }`}
        >
          <GoldCoinIcon className="w-5 h-5 shrink-0" />
          <span className="text-[11.5px] font-extrabold text-[#fde047] tabular-nums">
            +{reward.amount.toLocaleString('it-IT')} Gold
          </span>
        </div>
      );
    }

    if (reward.kind === 'forge-stone') {
      const tier = Math.max(
        1,
        Math.min(5, Number(reward.stoneKey.replace('forge_stone_', '')) || 1)
      );
      return (
        <div
          key={`forge-stone-${reward.stoneKey}-${idx}`}
          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] border ${
            claimed
              ? 'bg-[#1a120d]/70 border-[#57422a]/70 opacity-75'
              : 'bg-[#1c1009]/85 border-[#c6a15b]/80'
          }`}
        >
          <ForgeStoneIcon tier={tier} className="w-6 h-6 shrink-0" />
          <span className="text-[11.5px] font-extrabold text-[#fef3c7] tabular-nums">
            Forge Stone {tier} ×{reward.amount.toLocaleString('it-IT')}
          </span>
        </div>
      );
    }

    return (
      <div
        key={`bs-${idx}`}
        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] border ${
          claimed
            ? 'bg-[#1a120d]/70 border-[#57422a]/70 opacity-75'
            : 'bg-[#240911]/85 border-[#e11d48]/70'
        }`}
      >
        <BloodlineStoneIcon className="w-5 h-5 shrink-0" />
        <span className="text-[11.5px] font-extrabold text-[#fecdd3] tabular-nums">
          +{reward.amount.toLocaleString('it-IT')} Bloodline Stone
        </span>
      </div>
    );
  };

  return (
    <div className="relative flex-1 min-h-0 flex flex-col px-2 pt-1.5 pb-1.5 select-none">
      {/* Top Folder Tab Row: Mailbox + Return */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5">
        <div className="flex items-center gap-1.5">
          <div className="h-[32px] px-3 rounded-t-[6px] rounded-b-[3px] bg-gradient-to-b from-[#4a1812] via-[#2b0f0b] to-[#190907] border-[1.5px] border-[#d6b168] shadow flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#fde047]" />
            <span className="font-display text-[13.5px] font-extrabold text-[#fde69e] text-stroke-dark tracking-wide">
              Mailbox
            </span>
            {sortedMails.length > 0 && (
              <span className="ml-0.5 px-1.5 py-[1px] rounded bg-[#140905] border border-[#b8924d]/80 text-[10px] font-extrabold text-[#fef08a] tabular-nums">
                {sortedMails.length}
              </span>
            )}
          </div>

          {hasUnclaimedSealMail && (
            <span
              className={`px-2 py-0.5 rounded border text-[10px] font-extrabold tabular-nums ${
                bagSealsCount >= CURSED_SEAL_BAG_CAPACITY
                  ? 'bg-[#450a0a]/90 border-red-400 text-red-200'
                  : 'bg-[#1a0d08]/90 border-[#9c783c] text-amber-200'
              }`}
            >
              Borsa Seal: {bagSealsCount}/{CURSED_SEAL_BAG_CAPACITY}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onBack}
          className="h-[32px] px-3.5 rounded-[5px] bg-gradient-to-b from-[#4a2b13] via-[#2b1709] to-[#1a0d05] border-[1.5px] border-[#d6b168] text-[12px] font-extrabold text-[#fde69e] shadow hover:brightness-115 active:scale-95 transition-all cursor-pointer"
        >
          Return
        </button>
      </div>

      {/* Main Parchment Container */}
      <div
        ref={scrollRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="flex-1 min-h-0 overflow-y-auto shinobi-scroll rounded-[8px] border-[1.5px] border-[#c6a15b] bg-gradient-to-b from-[#2b130a]/92 via-[#1d0c06]/94 to-[#160904]/95 p-2 space-y-2.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]"
      >
        {sortedMails.length === 0 ? (
          <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-6 py-10 gap-2.5">
            <div className="w-14 h-14 rounded-full bg-[#241109] border-2 border-[#8c6831]/70 flex items-center justify-center shadow-inner">
              <MailOpen className="w-7 h-7 text-amber-300/60" />
            </div>
            <div className="font-display text-sm font-extrabold text-[#fde69e]">
              Nessun messaggio nella Mailbox
            </div>
            <p className="text-[11px] text-amber-100/75 leading-relaxed max-w-[260px]">
              Le ricompense speciali dei traguardi Dungeon e gli avvisi del Villaggio arriveranno qui.
            </p>
          </div>
        ) : (
          sortedMails.map((mail) => {
            const hasRewards = mail.rewards.length > 0;
            const canClaim = hasRewards && !mail.claimed;
            const canDelete = mail.claimed || !hasRewards;

            return (
              <div
                key={mail.id}
                className={`relative rounded-[7px] border-[1.5px] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.65)] ${
                  canClaim
                    ? 'border-[#e8c36b]'
                    : 'border-[#7a582b]/85'
                }`}
                style={{
                  background:
                    'linear-gradient(180deg, rgba(226,204,170,0.94) 0%, rgba(203,174,132,0.92) 58%, rgba(182,148,104,0.94) 100%)',
                }}
              >
                {/* Header strip */}
                <div className="px-2.5 py-1.5 bg-gradient-to-r from-[#3e1610] via-[#290e0a] to-[#3a160f] border-b border-[#b8924d]/90 flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {canClaim ? (
                        <Gift className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                      <h3 className="text-[12.5px] font-extrabold text-[#fef3c7] leading-tight truncate">
                        {mail.title}
                      </h3>
                    </div>
                    <div className="text-[9.5px] font-semibold text-amber-200/70 mt-0.5 tabular-nums">
                      {formatMailDate(mail.createdAt)}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-0.5 rounded border text-[9.5px] font-black tracking-wide ${
                      canClaim
                        ? 'bg-[#7f1d1d] border-[#facc15] text-[#fde047]'
                        : mail.claimed
                          ? 'bg-[#14532d] border-emerald-400/80 text-emerald-100'
                          : 'bg-[#29170f] border-[#a88246] text-amber-200'
                    }`}
                  >
                    {canClaim ? 'Da riscattare' : mail.claimed ? 'Riscattata' : 'Letta'}
                  </span>
                </div>

                {/* Body & Rewards */}
                <div className="p-2.5 space-y-2">
                  <p className="text-[11.5px] font-semibold text-[#2e1508] leading-snug">
                    {mail.body}
                  </p>

                  {hasRewards && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-[#5a2c12]">
                        Allegati
                      </div>
                      <div className="space-y-1.5">
                        {mail.rewards.map((r, idx) => renderRewardRow(r, idx, mail.claimed))}
                      </div>
                    </div>
                  )}

                  {/* Footer actions */}
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#7a5024]/45">
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onAction('delete-mailbox-item', { mailId: mail.id })}
                        className="px-2.5 py-1.5 rounded-[5px] bg-gradient-to-b from-[#4c1d1d] to-[#2a0c0c] border border-[#b91c1c]/90 text-[11px] font-extrabold text-red-100 flex items-center gap-1 hover:brightness-115 active:scale-95 transition-all cursor-pointer shadow"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Elimina</span>
                      </button>
                    )}

                    {canClaim && (
                      <button
                        type="button"
                        onClick={() => onAction('claim-mailbox-item', { mailId: mail.id })}
                        className="gold-action-btn px-4 py-1.5 rounded-[5px] text-[11.5px] font-extrabold flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition-all cursor-pointer shadow"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Claim</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

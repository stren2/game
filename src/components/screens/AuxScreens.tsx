import React from 'react';
import { RotateCcw, Swords, Volume2, VolumeX, X } from 'lucide-react';
import { GameState, ModalType, ScreenRoute } from '../../types/game';
import { formatSilver } from '../../utils/combatPower';
import { OrnateNinjaCard } from '../artwork/GameArt';
import { SubScreenShell } from './SubScreenShell';

interface AuxScreenProps {
  route: Extract<ScreenRoute, 'shop' | 'arena'>;
  state: GameState;
  combatPower: number;
  onBack: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

export const AuxBottomScreen: React.FC<AuxScreenProps> = ({ route, state, combatPower, onBack, onAction }) => {
  const [shopCategory, setShopCategory] = React.useState<'all' | 'supplies' | 'items'>('all');

  if (route === 'shop') {
    const items: Array<{
      id: string;
      category: 'supplies' | 'items';
      name: string;
      desc: string;
      price: number;
      currency: 'gold' | 'silver';
      imageUrl?: string;
    }> = [
      { id: 'shop-stones', category: 'supplies', name: 'Breakthrough Stones ×10', desc: 'Awaken higher Limit tiers', price: 35, currency: 'gold' },
      { id: 'shop-frags', category: 'supplies', name: 'Tsunade Fragments ×10', desc: 'Recruit or ascend Fifth Hokage', price: 50, currency: 'gold' },
      { id: 'shop-pills', category: 'supplies', name: 'Training Pills ×20', desc: 'Use for Elite Training rolls', price: 35000, currency: 'silver' },
      { id: 'shop-food', category: 'supplies', name: 'Beast Summon Food ×15', desc: 'Feed Kurama & Contract Beasts', price: 28000, currency: 'silver' },
      { id: 'shop-ramen', category: 'supplies', name: 'Ichiraku Ramen Bowl ×2', desc: 'Restores +60 Stamina each', price: 25, currency: 'gold' },
      { id: 'shop-essence', category: 'supplies', name: 'Scroll Essence ×15', desc: 'Refine Secret Scrolls', price: 30000, currency: 'silver' },
    ];
    const filteredItems =
      shopCategory === 'all' ? items : items.filter((it) => it.category === shopCategory);

    return (
      <SubScreenShell title="Konoha Black Market" subtitle={`Gold: ${state.gold} · Silver: ${formatSilver(state.silver)}`} onBack={onBack}>
        <div className="flex items-center gap-1.5 pb-2">
          {[
            { id: 'all' as const, label: 'All' },
            { id: 'supplies' as const, label: 'Supplies' },
            { id: 'items' as const, label: 'Items' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setShopCategory(cat.id)}
              className={`px-3 py-1 rounded text-[11px] font-extrabold border transition-colors ${
                shopCategory === cat.id
                  ? 'bg-[#3d2312] border-[#facc15] text-[#fde047]'
                  : 'bg-[#120905] border-[#6b4f24] text-amber-200/75 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {filteredItems.map((it) => {
            const affordable = it.currency === 'gold' ? state.gold >= it.price : state.silver >= it.price;
            return (
              <div key={it.id} className="hud-plate rounded-md p-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {it.imageUrl && (
                    <div className="w-10 h-10 rounded border border-[#e5be5c] bg-[#120905] overflow-hidden shrink-0">
                      <img src={it.imageUrl} alt={it.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-extrabold text-white truncate">{it.name}</div>
                    <div className="text-[10.5px] text-amber-200/75">{it.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => onAction('buy-shop-item', { itemId: it.id, price: it.price, currency: it.currency })}
                  className="gold-action-btn px-3 py-1.5 rounded text-[11.5px] font-extrabold shrink-0 tabular-nums"
                >
                  {it.currency === 'gold' ? `${it.price} Gold` : `${formatSilver(it.price)}`}
                </button>
              </div>
            );
          })}
        </div>
      </SubScreenShell>
    );
  }

  const rivals = [
    { name: 'Madara_Eclipse', rank: Math.max(1, state.arenaRank - 3), power: Math.round(combatPower * 0.96) },
    { name: 'Rinnegan_Pain', rank: Math.max(1, state.arenaRank - 2), power: Math.round(combatPower * 0.92) },
    { name: 'Shisui_Mirage', rank: Math.max(1, state.arenaRank - 1), power: Math.round(combatPower * 0.88) },
  ];
  return (
    <SubScreenShell title="Shinobi Arena" subtitle={`Your Rank: #${state.arenaRank} · Combat: ${combatPower.toLocaleString()}`} onBack={onBack}>
      <div className="space-y-2">
        {rivals.map((r) => (
          <div key={r.name} className="hud-plate rounded-md p-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-[12.5px] font-extrabold text-white">
                Rank #{r.rank} · {r.name}
              </div>
              <div className="text-[11px] text-amber-300 font-bold tabular-nums">
                Combat {r.power.toLocaleString()}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onAction('arena-challenge', { targetRank: r.rank, targetPower: r.power, rivalName: r.name })}
              className="crimson-action-btn px-3 py-1.5 rounded text-[11.5px] font-extrabold flex items-center gap-1"
            >
              <Swords className="w-3.5 h-3.5" /> Challenge
            </button>
          </div>
        ))}
      </div>
    </SubScreenShell>
  );
};

/* =========================================================
   TOP HUD & UTILITY MODALS (Profile, Mail, Settings, Stamina)
   ========================================================= */
interface GameModalProps {
  modal: ModalType;
  state: GameState;
  combatPower: number;
  onClose: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

export const GameModal: React.FC<GameModalProps> = ({ modal, state, combatPower, onClose, onAction }) => {
  if (!modal) return null;

  const titles: Record<Exclude<ModalType, null>, string> = {
    profile: 'Shinobi Profile · VIP 9',
    mail: 'Hokage Mail Inbox',
    settings: 'Game Settings',
    stamina: 'Stamina Recovery',
    'tsunade-event': 'Tsunade · 1 Days Countdown',
  };

  const tsunade = state.ninjas.find((n) => n.id === 'tsunade-sannin');

  return (
    <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-[360px] hud-plate rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
          <h2 className="font-display text-sm font-extrabold text-[#fde69e]">{titles[modal]}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-3 max-h-[65vh] overflow-y-auto shinobi-scroll text-xs">
          {modal === 'profile' && (
            <>
              <div className="flex items-center justify-between bg-[#120905] rounded p-2.5 border border-[#5e4423]">
                <div>
                  <div className="text-base font-extrabold text-white">{state.playerName}</div>
                  <div className="text-[11px] text-amber-300">
                    LV.{state.level} · VIP {state.vip} · Clan: {state.clan.name}
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-[10px] text-amber-200/75">Combat Power</div>
                  <div className="font-condensed text-xl font-extrabold text-[#fde047]">
                    {combatPower.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 tabular-nums">
                <div className="bg-[#120905] rounded p-2 border border-[#5e4423]">
                  <div className="text-amber-200/70 text-[10px]">Arena Rank</div>
                  <div className="font-extrabold text-white text-sm">#{state.arenaRank}</div>
                </div>
                <div className="bg-[#120905] rounded p-2 border border-[#5e4423]">
                  <div className="text-amber-200/70 text-[10px]">Owned Ninjas</div>
                  <div className="font-extrabold text-white text-sm">
                    {state.ninjas.filter((n) => n.owned).length}/{state.ninjas.length}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-amber-200/80">
                VIP 9 Perks Active: +20% Silver from Dungeons, 3 Formation Presets, Daily Raid Bonus.
              </p>
            </>
          )}

          {modal === 'mail' && (
            <div className="space-y-2">
              {state.mails.map((m) => (
                <div key={m.id} className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-white">{m.title}</span>
                    <span className="text-[10px] text-amber-200/60">{m.date}</span>
                  </div>
                  <p className="text-[11px] text-amber-100/80 leading-snug">{m.body}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-bold text-[#fde047]">{m.rewardText}</span>
                    <button
                      type="button"
                      disabled={m.claimed}
                      onClick={() => onAction('claim-mail', { mailId: m.id })}
                      className="gold-action-btn px-2.5 py-1 rounded text-[11px] font-extrabold"
                    >
                      {m.claimed ? 'Claimed' : 'Claim'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modal === 'settings' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onAction('toggle-sound')}
                className="w-full bg-[#120905] border border-[#6e5229] rounded p-2.5 flex items-center justify-between text-amber-100 hover:border-amber-400"
              >
                <span className="font-bold flex items-center gap-2">
                  {state.soundEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-amber-500/60" />}
                  Sound Effects (SFX)
                </span>
                <span className="font-extrabold text-[#fde047]">{state.soundEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onAction('reset-save');
                  onClose();
                }}
                className="w-full crimson-action-btn rounded py-2 flex items-center justify-center gap-1.5 font-extrabold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Save to Initial State
              </button>
            </div>
          )}

          {modal === 'stamina' && (
            <div className="space-y-2.5">
              <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 text-center tabular-nums">
                <div className="text-[11px] text-amber-200/80">Current Stamina</div>
                <div className="font-condensed text-2xl font-extrabold text-sky-300">
                  {state.stamina} / {state.maxStamina}
                </div>
              </div>
              <button
                type="button"
                disabled={state.inventory.ramenBowls <= 0}
                onClick={() => onAction('use-ramen')}
                className="w-full gold-action-btn rounded py-2 font-extrabold"
              >
                Eat Ichiraku Ramen (+40 Stamina · Owned: {state.inventory.ramenBowls})
              </button>
              <button
                type="button"
                disabled={state.gold < 20}
                onClick={() => onAction('buy-stamina-gold')}
                className="w-full crimson-action-btn rounded py-2 font-extrabold"
              >
                Refill +80 Stamina (20 Gold)
              </button>
            </div>
          )}

          {modal === 'tsunade-event' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                {tsunade && <OrnateNinjaCard ninja={tsunade} size="small" />}
                <div>
                  <div className="font-extrabold text-[#fde047] text-sm">Spend Gold · Tsunade Event</div>
                  <p className="text-[11px] text-amber-100/85 mt-0.5">
                    Fragments: <strong>{tsunade?.fragments ?? 0}/{tsunade?.fragmentsNeeded ?? 80}</strong>
                  </p>
                  <p className="text-[10.5px] text-amber-200/75">1 days countdown remaining</p>
                </div>
              </div>
              <button
                type="button"
                disabled={state.gold < 30}
                onClick={() => onAction('draw-tsunade-event')}
                className="w-full crimson-action-btn rounded py-2 font-extrabold"
              >
                Draw Tsunade Chest (30 Gold → +8 Frags · +40K Silver)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

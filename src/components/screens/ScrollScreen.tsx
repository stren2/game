import React, { useEffect, useMemo, useState } from 'react';
import { Lock, X } from 'lucide-react';
import {
  ACTIVE_SKILL_CATALOG,
  formatActiveSkillBloodlineRequirements,
  getActiveSkillBloodlineProgress,
  getActiveSkillBurnRatio,
  getActiveSkillById,
  getActiveSkillDamagePct,
  getActiveSkillDescription,
  getActiveSkillUpgradeCost,
  getChakraStoneById,
  getOwnedActiveSkillLevel,
  getOwnedPassiveSkillLevel,
  getPassiveSkillById,
  getPassiveSkillDescription,
  getPassiveSkillStatBonusRows,
  getPassiveSkillUpgradeCost,
  getPassiveTriggerLabel,
  MAX_ACTIVE_SKILL_LEVEL,
  MAX_PASSIVE_SKILL_LEVEL,
  meetsActiveSkillBloodlineRequirements,
  normalizePassiveSlots,
  PASSIVE_SKILL_CATALOG,
} from '../../data/skillsData';
import {
  ActiveSkillEntry,
  GameState,
  Ninja,
  PassiveSkillEntry,
  ScreenRoute,
} from '../../types/game';
import { getCardCombatStats, getEvolutionStageConfig } from '../../utils/combatPower';
import { getFeatureUnlocks, UNLOCK_LABELS } from '../../utils/unlocks';
import {
  ChakraStoneIcon,
  NinjaPortraitArt,
  SkillIconArt,
} from '../artwork/GameArt';

interface ScrollScreenProps {
  state: GameState;
  selectedNinjaId: string;
  onSelectNinja: (id: string) => void;
  onBack: () => void;
  onNavigate: (screen: ScreenRoute, ninjaId?: string) => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

type ScrollTab = 'active' | 'passive';
type ScrollFilterMode = 'ALL' | 'EQUIPPED' | 'FREE';

const ROWS_PER_PAGE = 5;

export const ScrollScreen: React.FC<ScrollScreenProps> = ({
  state,
  onBack,
  onAction,
}) => {
  const [activeTab, setActiveTab] = useState<ScrollTab>('active');
  const [filterMode, setFilterMode] = useState<ScrollFilterMode>('ALL');
  const [page, setPage] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [managedActiveSkillId, setManagedActiveSkillId] = useState<string | null>(null);
  const [managedPassiveSkillId, setManagedPassiveSkillId] = useState<string | null>(null);

  const unlocks = useMemo(() => getFeatureUnlocks(state.dungeonStars), [state.dungeonStars]);

  useEffect(() => {
    if (!unlocks.passiveSkills && activeTab === 'passive') {
      setActiveTab('active');
      setManagedPassiveSkillId(null);
    }
  }, [unlocks.passiveSkills, activeTab]);

  const ownedNinjas = useMemo(() => state.ninjas.filter((n) => n.owned), [state.ninjas]);

  const ownedActiveEntries = useMemo(() => {
    const ownedMap = state.ownedActiveSkills ?? {};
    const ids = Object.keys(ownedMap);
    const catalogOrder = new Map<string, number>(
      ACTIVE_SKILL_CATALOG.map((s, idx) => [s.id, idx])
    );

    const list: {
      skill: ActiveSkillEntry;
      level: number;
      equippedNinjas: Ninja[];
    }[] = [];

    for (const id of ids) {
      const def = getActiveSkillById(id);
      if (!def) continue;
      const level = getOwnedActiveSkillLevel(ownedMap, id, 1);
      const equippedNinjas = ownedNinjas.filter((n) => n.activeSkill?.id === id);
      list.push({ skill: def, level, equippedNinjas });
    }

    return list.sort((a, b) => {
      const ia = catalogOrder.get(a.skill.id) ?? 999;
      const ib = catalogOrder.get(b.skill.id) ?? 999;
      if (ia !== ib) return ia - ib;
      return a.skill.name.localeCompare(b.skill.name);
    });
  }, [state.ownedActiveSkills, ownedNinjas]);

  const ownedPassiveEntries = useMemo(() => {
    const ownedMap = state.ownedPassiveSkills ?? {};
    const ids = Object.keys(ownedMap);
    const catalogOrder = new Map<string, number>(
      PASSIVE_SKILL_CATALOG.map((s, idx) => [s.id, idx])
    );

    const list: {
      skill: PassiveSkillEntry;
      level: number;
      equippedNinjas: Ninja[];
    }[] = [];

    for (const id of ids) {
      const def = getPassiveSkillById(id);
      if (!def) continue;
      const level = getOwnedPassiveSkillLevel(ownedMap, id, 1);
      const equippedNinjas = ownedNinjas.filter((n) => {
        const slots = normalizePassiveSlots(n.passiveSlots, ownedMap);
        return slots.some((s) => s.unlocked && s.skill?.id === id);
      });
      list.push({ skill: def, level, equippedNinjas });
    }

    return list.sort((a, b) => {
      const ia = catalogOrder.get(a.skill.id) ?? 999;
      const ib = catalogOrder.get(b.skill.id) ?? 999;
      if (ia !== ib) return ia - ib;
      return a.skill.name.localeCompare(b.skill.name);
    });
  }, [state.ownedPassiveSkills, ownedNinjas]);

  const filteredActiveEntries = useMemo(() => {
    if (filterMode === 'EQUIPPED') {
      return ownedActiveEntries.filter((e) => e.equippedNinjas.length > 0);
    }
    if (filterMode === 'FREE') {
      return ownedActiveEntries.filter((e) => e.equippedNinjas.length === 0);
    }
    return ownedActiveEntries;
  }, [ownedActiveEntries, filterMode]);

  const filteredPassiveEntries = useMemo(() => {
    if (filterMode === 'EQUIPPED') {
      return ownedPassiveEntries.filter((e) => e.equippedNinjas.length > 0);
    }
    if (filterMode === 'FREE') {
      return ownedPassiveEntries.filter((e) => e.equippedNinjas.length === 0);
    }
    return ownedPassiveEntries;
  }, [ownedPassiveEntries, filterMode]);

  const currentTotalCount =
    activeTab === 'active' ? ownedActiveEntries.length : ownedPassiveEntries.length;
  const currentFilteredLength =
    activeTab === 'active' ? filteredActiveEntries.length : filteredPassiveEntries.length;

  const totalPages = Math.max(1, Math.ceil(currentFilteredLength / ROWS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);

  const pageActiveEntries = filteredActiveEntries.slice(
    safePage * ROWS_PER_PAGE,
    safePage * ROWS_PER_PAGE + ROWS_PER_PAGE
  );
  const pagePassiveEntries = filteredPassiveEntries.slice(
    safePage * ROWS_PER_PAGE,
    safePage * ROWS_PER_PAGE + ROWS_PER_PAGE
  );

  const cycleFilter = () => {
    const order: ScrollFilterMode[] = ['ALL', 'EQUIPPED', 'FREE'];
    const next = order[(order.indexOf(filterMode) + 1) % order.length];
    setFilterMode(next);
    setPage(0);
  };

  const managedActiveEntry = useMemo(
    () =>
      managedActiveSkillId
        ? ownedActiveEntries.find((e) => e.skill.id === managedActiveSkillId) ?? null
        : null,
    [managedActiveSkillId, ownedActiveEntries]
  );

  const managedPassiveEntry = useMemo(
    () =>
      managedPassiveSkillId
        ? ownedPassiveEntries.find((e) => e.skill.id === managedPassiveSkillId) ?? null
        : null,
    [managedPassiveSkillId, ownedPassiveEntries]
  );

  const filterLabel =
    filterMode === 'ALL'
      ? 'Filter'
      : filterMode === 'EQUIPPED'
        ? 'Filter: Equip'
        : 'Filter: Free';

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1.5 min-h-0 select-none">
      {/* Top Folder Tab Row: Active / Passive + Help? + Return */}
      <div className="relative z-10 flex items-end justify-between pl-1 pr-0.5 shrink-0 gap-1">
        <div className="flex items-end gap-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('active');
              setPage(0);
            }}
            className={`relative flex items-center pl-4 pr-5 py-1 border-t-[1.5px] border-x-[1.5px] rounded-t-[8px] -mb-[1.5px] transition-all ${
              activeTab === 'active'
                ? 'z-20 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-[#d6b168] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]'
                : 'z-10 bg-gradient-to-b from-[#22140c] to-[#120905] border-[#7a5a32] opacity-80 hover:opacity-100'
            }`}
            style={{ clipPath: 'polygon(0 0, 89% 0, 100% 100%, 0 100%)' }}
          >
            <span
              className={`text-[12px] font-extrabold tracking-wide text-stroke-sm ${
                activeTab === 'active' ? 'text-white' : 'text-amber-200/80'
              }`}
            >
              Active
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!unlocks.passiveSkills) {
                onAction('show-lock-toast', {
                  message: `Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`,
                });
                return;
              }
              setActiveTab('passive');
              setPage(0);
            }}
            title={unlocks.passiveSkills ? 'Passive Skills' : UNLOCK_LABELS.passiveSkills}
            className={`relative flex items-center gap-1 pl-3.5 pr-4 py-1 border-t-[1.5px] border-x-[1.5px] rounded-t-[8px] -mb-[1.5px] transition-all ${
              !unlocks.passiveSkills
                ? 'z-10 bg-gradient-to-b from-[#1e120c] to-[#110804] border-[#5f4729] opacity-75 cursor-not-allowed'
                : activeTab === 'passive'
                  ? 'z-20 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-[#d6b168] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]'
                  : 'z-10 bg-gradient-to-b from-[#22140c] to-[#120905] border-[#7a5a32] opacity-80 hover:opacity-100'
            }`}
            style={{ clipPath: 'polygon(0 0, 91% 0, 100% 100%, 0 100%)' }}
          >
            {!unlocks.passiveSkills && <Lock className="w-3 h-3 text-[#fde047] shrink-0" />}
            <span
              className={`text-[11.5px] font-extrabold tracking-wide text-stroke-sm whitespace-nowrap ${
                !unlocks.passiveSkills
                  ? 'text-amber-200/75'
                  : activeTab === 'passive'
                    ? 'text-[#fde047]'
                    : 'text-amber-200/80'
              }`}
            >
              {unlocks.passiveSkills ? 'Passive' : `Passive · ${UNLOCK_LABELS.passiveSkills}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="mb-1 ml-1 text-[11.5px] font-extrabold text-[#fde047] text-stroke-dark hover:underline shrink-0"
          >
            Help?
          </button>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="h-[29px] px-4 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all shrink-0"
        >
          <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
        </button>
      </div>

      {/* Main Scroll List Area (5 rows per page + side pagination arrows) */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#3d1709]/45 border-[1.5px] border-[#d6b168]/85 rounded-[6px] rounded-tl-none px-3.5 py-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.55),0_4px_14px_rgba(0,0,0,0.7)] overflow-hidden">
        {/* Left Pagination Arrow (<) */}
        <button
          type="button"
          disabled={safePage <= 0}
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          aria-label="Pagina precedente"
          className="absolute left-0.5 top-1/2 -translate-y-1/2 z-20 w-5 h-12 flex items-center justify-center disabled:opacity-30 hover:scale-110 active:scale-95 transition-all"
        >
          <svg viewBox="0 0 16 24" className="w-3.5 h-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" aria-hidden="true">
            <polygon points="14,2 2,12 14,22" fill="#facc15" stroke="#5c2d0c" strokeWidth="1.8" />
          </svg>
        </button>

        {/* Right Pagination Arrow (>) */}
        <button
          type="button"
          disabled={safePage >= totalPages - 1}
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          aria-label="Pagina successiva"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 z-20 w-5 h-12 flex items-center justify-center disabled:opacity-30 hover:scale-110 active:scale-95 transition-all"
        >
          <svg viewBox="0 0 16 24" className="w-3.5 h-6 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" aria-hidden="true">
            <polygon points="2,2 14,12 2,22" fill="#facc15" stroke="#5c2d0c" strokeWidth="1.8" />
          </svg>
        </button>

        {/* Scroll Rows */}
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto shinobi-scroll pr-0.5">
          {activeTab === 'active' ? (
            pageActiveEntries.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 rounded-[6px] border border-[#8c6434]/60 bg-[#1a0b05]/65">
                <div className="text-[14px] font-extrabold text-[#fde047] text-stroke-dark">
                  Nessuna Active Skill trovata
                </div>
                <div className="mt-1 text-[11.5px] font-bold text-amber-100/80">
                  Cambia il filtro in basso per visualizzare tutte le tecniche dell&apos;account.
                </div>
              </div>
            ) : (
              pageActiveEntries.map(({ skill, level, equippedNinjas }) => {
                const reqText = formatActiveSkillBloodlineRequirements(skill);
                const statusText =
                  equippedNinjas.length === 0
                    ? 'Free'
                    : equippedNinjas.length === 1
                      ? `Equipped: ${equippedNinjas[0].shortName ?? equippedNinjas[0].name}`
                      : `Equipped: ${equippedNinjas.length}`;

                return (
                  <div
                    key={skill.id}
                    className="relative w-full min-h-[76px] rounded-[5px] border-[2px] border-[#4c2e13] bg-gradient-to-b from-[#d8b46e] via-[#c79e54] to-[#ab7c36] shadow-[inset_0_1px_0_rgba(255,246,214,0.65),inset_0_-2px_6px_rgba(68,36,10,0.45),0_3px_8px_rgba(0,0,0,0.7)] px-2 py-1.5 flex items-center gap-2 overflow-hidden"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[2px] rounded-[3px] border border-[#6e451e]/75"
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[#f8e1a6]" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[#f8e1a6]" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[#f8e1a6]" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[#f8e1a6]" />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[46px] top-0 bottom-0 w-[130px] opacity-20"
                      style={{
                        background:
                          'radial-gradient(ellipse at 35% 50%, #241106 0%, rgba(36,17,6,0.45) 45%, transparent 75%)',
                      }}
                    />

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[76px] top-1/2 -translate-y-1/2 font-serif italic font-black text-[34px] leading-none text-[#7c3416]/25 select-none tracking-tight"
                    >
                      Act
                    </span>

                    <div className="relative z-10 w-[54px] h-[54px] rounded-[5px] border-[2.5px] border-[#c026d3] bg-[#1a0a06] p-0.5 shrink-0 shadow-[0_0_8px_rgba(192,38,211,0.45),0_2px_5px_rgba(0,0,0,0.85)]">
                      <div className="w-full h-full rounded-[2px] overflow-hidden border border-[#f5d0fe]/40">
                        <SkillIconArt iconKey={skill.iconKey} />
                      </div>
                    </div>

                    <div className="relative z-10 min-w-0 flex-1 flex flex-col justify-center gap-0.5 pr-1">
                      <div className="text-[15.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                        {skill.name}
                      </div>
                      <div className="text-[11px] font-extrabold text-[#fde047] text-stroke-dark leading-[1.2] break-words tabular-nums">
                        LV {level} · Active · {reqText} · Chakra {skill.chakraCost}
                      </div>
                    </div>

                    <div className="relative z-10 shrink-0 flex flex-col items-end justify-between gap-1 max-w-[104px]">
                      <div
                        title={statusText}
                        className={`text-[12px] font-extrabold text-stroke-dark leading-none truncate max-w-[102px] tabular-nums ${
                          equippedNinjas.length > 0 ? 'text-[#fef08a]' : 'text-white'
                        }`}
                      >
                        {statusText}
                      </div>
                      <button
                        type="button"
                        onClick={() => setManagedActiveSkillId(skill.id)}
                        className="h-[30px] min-w-[78px] px-3 rounded-[6px] border-[1.5px] border-[#2e0712] bg-gradient-to-b from-[#e86a93] via-[#be1e52] to-[#750d2f] shadow-[inset_0_1px_0_rgba(255,220,235,0.65),0_2px_5px_rgba(0,0,0,0.75)] flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
                      >
                        <span className="text-[13px] font-extrabold text-white text-stroke-dark leading-none">
                          Manage
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : pagePassiveEntries.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 rounded-[6px] border border-[#8c6434]/60 bg-[#1a0b05]/65">
              <div className="text-[14px] font-extrabold text-[#fde047] text-stroke-dark">
                Nessuna Passive Skill trovata
              </div>
              <div className="mt-1 text-[11.5px] font-bold text-amber-100/80">
                Cambia il filtro in basso per visualizzare tutte le tecniche passive dell&apos;account.
              </div>
            </div>
          ) : (
            pagePassiveEntries.map(({ skill, level, equippedNinjas }) => {
              const reqText = formatActiveSkillBloodlineRequirements(skill);
              const statRows = getPassiveSkillStatBonusRows(skill, level);
              const statSummary = statRows
                .map((r) => `${r.label} +${r.value.toLocaleString('it-IT')}`)
                .join(' · ');
              const triggerLabel = getPassiveTriggerLabel(skill.trigger);
              const chancePct = Math.round(skill.procChance * 100);
              const statusText =
                equippedNinjas.length === 0
                  ? 'Free'
                  : equippedNinjas.length === 1
                    ? `Equipped: ${equippedNinjas[0].shortName ?? equippedNinjas[0].name}`
                    : `Equipped: ${equippedNinjas.length}`;

              return (
                <div
                  key={skill.id}
                  className="relative w-full min-h-[80px] rounded-[5px] border-[2px] border-[#4c2e13] bg-gradient-to-b from-[#d5b579] via-[#c39a56] to-[#a37634] shadow-[inset_0_1px_0_rgba(255,246,214,0.65),inset_0_-2px_6px_rgba(68,36,10,0.45),0_3px_8px_rgba(0,0,0,0.7)] px-2 py-1.5 flex items-center gap-2 overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[2px] rounded-[3px] border border-[#6e451e]/75"
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-[#f8e1a6]" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-[#f8e1a6]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-[#f8e1a6]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-[#f8e1a6]" />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[46px] top-0 bottom-0 w-[130px] opacity-20"
                    style={{
                      background:
                        'radial-gradient(ellipse at 35% 50%, #241106 0%, rgba(36,17,6,0.45) 45%, transparent 75%)',
                    }}
                  />

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[76px] top-1/2 -translate-y-1/2 font-serif italic font-black text-[34px] leading-none text-[#7c3416]/25 select-none tracking-tight"
                  >
                    Pas
                  </span>

                  <div className="relative z-10 w-[54px] h-[54px] rounded-[5px] border-[2.5px] border-[#f59e0b] bg-[#1a0a06] p-0.5 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.45),0_2px_5px_rgba(0,0,0,0.85)]">
                    <div className="w-full h-full rounded-[2px] overflow-hidden border border-[#fef3c7]/40">
                      <SkillIconArt iconKey={skill.iconKey} />
                    </div>
                  </div>

                  <div className="relative z-10 min-w-0 flex-1 flex flex-col justify-center gap-0.5 pr-1">
                    <div className="text-[15.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                      {skill.name}
                    </div>
                    <div className="text-[10.5px] font-extrabold text-[#fde047] text-stroke-dark leading-[1.2] break-words tabular-nums">
                      LV {level} · Passive · {reqText}
                    </div>
                    <div className="text-[10px] font-extrabold text-[#ecfccb] text-stroke-dark leading-[1.15] truncate tabular-nums">
                      {statSummary} · {triggerLabel} ({chancePct}%)
                    </div>
                  </div>

                  <div className="relative z-10 shrink-0 flex flex-col items-end justify-between gap-1 max-w-[104px]">
                    <div
                      title={statusText}
                      className={`text-[12px] font-extrabold text-stroke-dark leading-none truncate max-w-[102px] tabular-nums ${
                        equippedNinjas.length > 0 ? 'text-[#fef08a]' : 'text-white'
                      }`}
                    >
                      {statusText}
                    </div>
                    <button
                      type="button"
                      onClick={() => setManagedPassiveSkillId(skill.id)}
                      className="h-[30px] min-w-[78px] px-3 rounded-[6px] border-[1.5px] border-[#2e0712] bg-gradient-to-b from-[#e86a93] via-[#be1e52] to-[#750d2f] shadow-[inset_0_1px_0_rgba(255,220,235,0.65),0_2px_5px_rgba(0,0,0,0.75)] flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
                    >
                      <span className="text-[13px] font-extrabold text-white text-stroke-dark leading-none">
                        Manage
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Footer Bar: Filter | Page X/Y | Number N */}
      <div className="relative z-10 mt-1.5 flex items-center justify-between gap-2 px-0.5 shrink-0">
        <button
          type="button"
          onClick={cycleFilter}
          className="h-[28px] min-w-[88px] px-3 rounded-[5px] border-[1.5px] border-[#f3d48a] bg-gradient-to-b from-[#b7853b] via-[#8c5a1e] to-[#5e370e] shadow-[inset_0_1px_0_rgba(255,244,205,0.5),0_2px_6px_rgba(0,0,0,0.75)] flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
        >
          <span className="text-[12.5px] font-extrabold text-[#fef08a] text-stroke-dark leading-none whitespace-nowrap">
            {filterLabel}
          </span>
        </button>

        <div className="flex items-center gap-1.5 tabular-nums">
          <div
            className="h-[24px] px-3 bg-gradient-to-b from-[#2b190d] to-[#110804] border border-[#d6b168] rounded-[4px] flex items-center gap-2 shadow-inner"
            style={{ clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)' }}
          >
            <span className="text-[10.5px] font-bold text-[#e5c994]">Page</span>
            <span className="text-[12.5px] font-extrabold text-white text-stroke-sm">
              {safePage + 1}/{totalPages}
            </span>
          </div>

          <div
            className="h-[24px] px-3 bg-gradient-to-b from-[#2b190d] to-[#110804] border border-[#d6b168] rounded-[4px] flex items-center gap-2 shadow-inner"
            style={{ clipPath: 'polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%)' }}
          >
            <span className="text-[10.5px] font-bold text-[#e5c994]">Number</span>
            <span className="text-[12.5px] font-extrabold text-white text-stroke-sm">
              {currentTotalCount}
            </span>
          </div>
        </div>
      </div>

      {/* Help Modal */}
      {helpOpen && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                Guida Scroll · Active &amp; Passive
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Chiudi guida"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 text-[11.5px] text-amber-50/90 leading-relaxed">
              <p>
                <strong className="text-[#fde047]">Livello Condiviso (Lv.1–100):</strong> Active e Passive Skills sono condivise a livello di account, equipaggiabili su più ninja contemporaneamente e potenziabili con <strong className="text-emerald-300">Chakra Stone 1–10</strong> (senza Silver).
              </p>
              <p>
                <strong className="text-[#fde047]">Requisiti Bloodline:</strong> controllati <strong className="text-white">solo al momento di equipaggiare</strong>. Una volta equipaggiata, la skill resta attiva anche ri-rollando i Bloodline o evolvendo la carta con Train.
              </p>
              <p>
                <strong className="text-[#fde047]">Active Skills:</strong> richiedono il proprio costo in Chakra in battaglia (priorità: Unique &gt; Active &gt; Normale; nel turno di lancio non si recupera Chakra Rec).
              </p>
              <p>
                <strong className="text-[#fde047]">Passive Skills:</strong> forniscono bonus statistiche flat sempre attivi e un effetto speciale che si attiva al massimo 1 volta a battaglia nella sua finestra (Attacco, Difesa o Fine 1° Round). Non è possibile equipaggiare la stessa Passiva in entrambi gli slot dello stesso ninja.
              </p>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-full mt-1 gold-action-btn rounded py-1.5 font-extrabold text-xs"
              >
                Ho capito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Active Skill Modal */}
      {managedActiveEntry && (
        <ScrollManageActiveModal
          state={state}
          skill={managedActiveEntry.skill}
          level={managedActiveEntry.level}
          ownedNinjas={ownedNinjas}
          onClose={() => setManagedActiveSkillId(null)}
          onAction={onAction}
        />
      )}

      {/* Manage Passive Skill Modal */}
      {managedPassiveEntry && (
        <ScrollManagePassiveModal
          state={state}
          skill={managedPassiveEntry.skill}
          level={managedPassiveEntry.level}
          ownedNinjas={ownedNinjas}
          onClose={() => setManagedPassiveSkillId(null)}
          onAction={onAction}
        />
      )}
    </div>
  );
};

interface ScrollManageActiveModalProps {
  state: GameState;
  skill: ActiveSkillEntry;
  level: number;
  ownedNinjas: Ninja[];
  onClose: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

const ScrollManageActiveModal: React.FC<ScrollManageActiveModalProps> = ({
  state,
  skill,
  level,
  ownedNinjas,
  onClose,
  onAction,
}) => {
  const isMax = level >= MAX_ACTIVE_SKILL_LEVEL;
  const curDmgPct = getActiveSkillDamagePct(skill, level);
  const nextDmgPct = getActiveSkillDamagePct(skill, Math.min(MAX_ACTIVE_SKILL_LEVEL, level + 1));
  const curBurnRatio = getActiveSkillBurnRatio(skill, level);
  const nextBurnRatio = getActiveSkillBurnRatio(skill, Math.min(MAX_ACTIVE_SKILL_LEVEL, level + 1));
  const dynamicDesc = getActiveSkillDescription(skill, level);
  const reqText = formatActiveSkillBloodlineRequirements(skill);

  const upgradeCost = getActiveSkillUpgradeCost(level);
  const stoneDef = getChakraStoneById(upgradeCost.stoneId);
  const ownedStones = state.inventory[upgradeCost.stoneId] ?? 0;
  const canUpgrade = !isMax && !upgradeCost.isMaxLevel && ownedStones >= upgradeCost.amount;

  const ninjaRows = useMemo(() => {
    return ownedNinjas
      .map((ninja) => {
        const isEquipped = ninja.activeSkill?.id === skill.id;
        const progress = getActiveSkillBloodlineProgress(ninja, skill);
        const meetsBloodline = meetsActiveSkillBloodlineRequirements(ninja, skill);
        const stats = getCardCombatStats(
          ninja,
          state.equipment,
          state.ownedPassiveSkills,
          state.cursedSeals
        );
        const chakraInsufficient = stats.chakra < skill.chakraCost;
        return {
          ninja,
          isEquipped,
          progress,
          meetsBloodline,
          stats,
          chakraInsufficient,
        };
      })
      .sort((a, b) => {
        if (a.isEquipped !== b.isEquipped) return a.isEquipped ? -1 : 1;
        if (a.meetsBloodline !== b.meetsBloodline) return a.meetsBloodline ? -1 : 1;
        if (b.ninja.level !== a.ninja.level) return b.ninja.level - a.ninja.level;
        return b.stats.combat - a.stats.combat;
      });
  }, [ownedNinjas, skill, state.equipment, state.ownedPassiveSkills]);

  return (
    <div className="absolute inset-0 z-50 bg-black/82 backdrop-blur-[2px] flex items-center justify-center p-2.5">
      <div className="w-full max-w-[366px] max-h-[86vh] hud-plate rounded-lg overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#452413] to-[#1e1008] border-b border-[#c6a15b] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-[14px] font-extrabold text-[#fde69e] truncate">
              Manage · {skill.name}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#140a06] border border-[#c6a15b]/70 text-[10px] font-extrabold text-[#fde047] tabular-nums shrink-0">
              Lv.{level}/{MAX_ACTIVE_SKILL_LEVEL}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Manage"
            className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-2.5 space-y-2.5 overflow-y-auto shinobi-scroll flex-1 min-h-0">
          {/* Skill Summary Card */}
          <div className="rounded-[5px] border border-[#a86a30] bg-gradient-to-b from-[#3d1909]/95 to-[#1f0c05]/98 p-2.5 space-y-2">
            <div className="flex items-start gap-2.5">
              <div className="w-[54px] h-[54px] rounded-[5px] border-2 border-[#c026d3] bg-[#140a06] p-0.5 shrink-0 shadow">
                <SkillIconArt iconKey={skill.iconKey} />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-tight">
                    {skill.name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#0c192c]/95 border border-[#38bdf8]/75 text-[9.5px] font-extrabold text-[#bae6fd] tabular-nums">
                    Chakra: {skill.chakraCost} · {skill.damageType}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap text-[10.5px] font-extrabold">
                  <span className="px-1.5 py-0.5 rounded bg-[#2a1306] border border-[#d69e4e]/75 text-[#fde047]">
                    Bloodline: {reqText}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#140c06] border border-[#8c6434] text-amber-200/90">
                    Livello condiviso account
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11.5px] font-bold text-amber-50/95 bg-[#120804] border border-[#6e4b24] rounded px-2.5 py-1.5 leading-snug">
              {dynamicDesc}
            </p>

            <div className="grid grid-cols-1 gap-1 text-[11px] font-extrabold tabular-nums">
              <div className="bg-[#120804] border border-[#7c562c] rounded px-2.5 py-1 flex items-center justify-between">
                <span className="text-[#d6b384]">DMG:</span>
                <div className="flex items-center gap-1.5 text-white">
                  <span>{Number.isInteger(curDmgPct) ? `${curDmgPct}%` : `${curDmgPct.toFixed(1)}%`}</span>
                  {!isMax ? (
                    <>
                      <span className="text-[#facc15]">➤</span>
                      <span className="text-[#86efac]">
                        {Number.isInteger(nextDmgPct) ? `${nextDmgPct}%` : `${nextDmgPct.toFixed(1)}%`}
                      </span>
                    </>
                  ) : (
                    <span className="text-[#fde047]">(MAX)</span>
                  )}
                </div>
              </div>

              {curBurnRatio !== null &&
                nextBurnRatio !== null &&
                skill.secondaryEffect?.type === 'burn' && (
                  <div className="bg-[#120804] border border-[#7c562c] rounded px-2.5 py-1 flex items-center justify-between">
                    <span className="text-[#fb923c]">
                      BURN ({skill.secondaryEffect.durationTurns}{' '}
                      {skill.secondaryEffect.durationTurns === 1 ? 'turno' : 'turni'}):
                    </span>
                    <div className="flex items-center gap-1.5 text-white">
                      <span>{Math.round(curBurnRatio * 100)}% N.ATK</span>
                      {!isMax && (
                        <>
                          <span className="text-[#facc15]">➤</span>
                          <span className="text-[#86efac]">{Math.round(nextBurnRatio * 100)}% N.ATK</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

              {skill.secondaryEffect?.type === 'curse-mark-roll' && (
                <div className="bg-[#120804] border border-[#7c562c] rounded px-2.5 py-1 flex items-center justify-between gap-2">
                  <span className="text-[#f87171] shrink-0">CURSE MARK (Alleati):</span>
                  <span className="text-right text-amber-100">
                    {Math.round(skill.secondaryEffect.positiveChance * 100)}% +30% N.ATK (stack) ·{' '}
                    {Math.max(0, 100 - Math.round(skill.secondaryEffect.positiveChance * 100))}% -30% N.ATK
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Upgrade Section (Chakra Stones 1..10, NO Silver, Cap 100) */}
          <div className="rounded-[5px] border border-[#8c6434] bg-[#160b06] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-extrabold text-[#fde047] uppercase tracking-wide">
                Potenziamento Account
              </span>
              <span className="text-[10px] font-bold text-amber-200/75">
                No Silver · Cap Lv.{MAX_ACTIVE_SKILL_LEVEL}
              </span>
            </div>

            {isMax ? (
              <div className="flex items-center justify-between bg-[#120804] border border-[#6e4b24] rounded px-2.5 py-2">
                <span className="text-[12px] font-extrabold text-[#fde047]">Active Skill al Massimo</span>
                <span className="text-[12px] font-extrabold text-[#4ade80] tabular-nums">
                  Lv.{level}/{MAX_ACTIVE_SKILL_LEVEL} (MAX)
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 bg-[#120804] border border-[#6e4b24] rounded px-2 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-8 h-8 rounded-[4px] border bg-[#1c0f07] flex items-center justify-center shrink-0"
                    style={{ borderColor: stoneDef?.colors.main ?? '#c6a15b' }}
                  >
                    <ChakraStoneIcon tier={upgradeCost.tier} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div
                      className="text-[11.5px] font-extrabold truncate"
                      style={{ color: stoneDef?.colors.light ?? '#fde68a' }}
                    >
                      {upgradeCost.stoneName}
                    </div>
                    <div
                      className={`text-[11px] font-extrabold tabular-nums ${
                        ownedStones >= upgradeCost.amount ? 'text-[#4ade80]' : 'text-[#f87171]'
                      }`}
                    >
                      Possedute: {ownedStones} / {upgradeCost.amount}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canUpgrade}
                  onClick={() => onAction('upgrade-active-skill', { skillId: skill.id })}
                  className="gold-action-btn px-3.5 py-2 rounded-[5px] text-[12px] font-extrabold shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Upgrade
                </button>
              </div>
            )}
          </div>

          {/* Equip / Unequip on Owned Ninjas */}
          <div className="rounded-[5px] border border-[#8c6434] bg-[#160b06] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-extrabold text-[#fde047] uppercase tracking-wide">
                Equip / Unequip Ninja
              </span>
              <span className="text-[10px] font-bold text-amber-200/75 tabular-nums">
                {ninjaRows.filter((r) => r.isEquipped).length} equipaggiati
              </span>
            </div>

            <div className="space-y-1.5">
              {ninjaRows.map(({ ninja, isEquipped, progress, meetsBloodline, stats, chakraInsufficient }) => {
                const stageCfg = getEvolutionStageConfig(ninja);
                const missingLabels = progress
                  .filter((p) => !p.met)
                  .map((p) => `${p.name} ${p.current}/${p.required}`);

                return (
                  <div
                    key={ninja.id}
                    className={`rounded-[5px] border px-2 py-1.5 flex items-center gap-2 ${
                      isEquipped
                        ? 'bg-[#2a1709] border-[#f5d068]'
                        : meetsBloodline
                          ? 'bg-[#1b1109] border-[#78542a]'
                          : 'bg-[#120905] border-[#442d17]'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-[4px] overflow-hidden shrink-0 bg-[#1a0d07] border-2"
                      style={{ borderColor: stageCfg.borderColor }}
                    >
                      <NinjaPortraitArt
                        artKey={ninja.artKey}
                        imageUrl={ninja.imageUrl}
                        alt={ninja.shortName ?? ninja.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12px] font-extrabold text-white truncate">
                          {ninja.shortName ?? ninja.name}
                        </span>
                        <span className="text-[10px] font-extrabold text-[#fde047] tabular-nums shrink-0">
                          Lv.{ninja.level}
                        </span>
                        {isEquipped && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-900/80 border border-emerald-400/70 text-[9px] font-extrabold text-emerald-200 shrink-0">
                            Equipped
                          </span>
                        )}
                      </div>

                      <div className="mt-0.5 flex items-center gap-1.5 flex-wrap text-[10px] font-bold tabular-nums">
                        <span className="text-sky-300/90">Chakra Max: {stats.chakra}</span>
                        {!isEquipped && !meetsBloodline && missingLabels.length > 0 && (
                          <span className="text-[#f87171]">· Manca: {missingLabels.join(', ')}</span>
                        )}
                        {!isEquipped && meetsBloodline && (
                          <span className="text-emerald-300">· Bloodline OK</span>
                        )}
                      </div>

                      {chakraInsufficient && (isEquipped || meetsBloodline) && (
                        <div className="mt-0.5 text-[9.5px] font-bold text-[#fbbf24] leading-tight">
                          Chakra Max insufficiente per il cast in battaglia ({stats.chakra}/{skill.chakraCost})
                        </div>
                      )}
                    </div>

                    <div className="shrink-0">
                      {isEquipped ? (
                        <button
                          type="button"
                          onClick={() => onAction('unequip-active-skill', { ninjaId: ninja.id })}
                          className="px-2.5 py-1.5 rounded-[5px] border border-[#fca5a5]/70 bg-gradient-to-b from-[#991b1b] to-[#5f1111] text-[11px] font-extrabold text-white hover:brightness-110 active:scale-95 transition-all"
                        >
                          Unequip
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!meetsBloodline}
                          onClick={() =>
                            onAction('equip-ninja-skill', {
                              ninjaId: ninja.id,
                              kind: 'active',
                              slotIndex: 0,
                              skillId: skill.id,
                            })
                          }
                          className="gold-action-btn px-2.5 py-1.5 rounded-[5px] text-[11px] font-extrabold disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {meetsBloodline
                            ? 'Equip'
                            : missingLabels.length > 1
                              ? 'Bloccato'
                              : missingLabels[0] ?? 'Bloccato'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ScrollManagePassiveModalProps {
  state: GameState;
  skill: PassiveSkillEntry;
  level: number;
  ownedNinjas: Ninja[];
  onClose: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

const ScrollManagePassiveModal: React.FC<ScrollManagePassiveModalProps> = ({
  state,
  skill,
  level,
  ownedNinjas,
  onClose,
  onAction,
}) => {
  const isMax = level >= MAX_PASSIVE_SKILL_LEVEL;
  const curStatRows = getPassiveSkillStatBonusRows(skill, level);
  const nextStatRows = getPassiveSkillStatBonusRows(
    skill,
    Math.min(MAX_PASSIVE_SKILL_LEVEL, level + 1)
  );
  const dynamicDesc = getPassiveSkillDescription(skill, level);
  const reqText = formatActiveSkillBloodlineRequirements(skill);
  const triggerLabel = getPassiveTriggerLabel(skill.trigger);
  const chancePct = Math.round(skill.procChance * 100);

  const upgradeCost = getPassiveSkillUpgradeCost(level);
  const stoneDef = getChakraStoneById(upgradeCost.stoneId);
  const ownedStones = state.inventory[upgradeCost.stoneId] ?? 0;
  const canUpgrade = !isMax && !upgradeCost.isMaxLevel && ownedStones >= upgradeCost.amount;

  const ninjaRows = useMemo(() => {
    return ownedNinjas
      .map((ninja) => {
        const slots = normalizePassiveSlots(ninja.passiveSlots, state.ownedPassiveSkills);
        const equippedSlotIndex: 0 | 1 | null =
          slots[0].unlocked && slots[0].skill?.id === skill.id
            ? 0
            : slots[1].unlocked && slots[1].skill?.id === skill.id
              ? 1
              : null;
        const progress = getActiveSkillBloodlineProgress(ninja, skill);
        const meetsBloodline = meetsActiveSkillBloodlineRequirements(ninja, skill);
        const hasUnlockedSlot = slots[0].unlocked || slots[1].unlocked;
        const stats = getCardCombatStats(
          ninja,
          state.equipment,
          state.ownedPassiveSkills,
          state.cursedSeals
        );
        return {
          ninja,
          slots,
          equippedSlotIndex,
          progress,
          meetsBloodline,
          hasUnlockedSlot,
          stats,
        };
      })
      .sort((a, b) => {
        const aEq = a.equippedSlotIndex !== null;
        const bEq = b.equippedSlotIndex !== null;
        if (aEq !== bEq) return aEq ? -1 : 1;
        const aReady = a.meetsBloodline && a.hasUnlockedSlot;
        const bReady = b.meetsBloodline && b.hasUnlockedSlot;
        if (aReady !== bReady) return aReady ? -1 : 1;
        if (a.meetsBloodline !== b.meetsBloodline) return a.meetsBloodline ? -1 : 1;
        if (b.ninja.level !== a.ninja.level) return b.ninja.level - a.ninja.level;
        return b.stats.combat - a.stats.combat;
      });
  }, [ownedNinjas, skill, state.equipment, state.ownedPassiveSkills]);

  return (
    <div className="absolute inset-0 z-50 bg-black/82 backdrop-blur-[2px] flex items-center justify-center p-2.5">
      <div className="w-full max-w-[366px] max-h-[86vh] hud-plate rounded-lg overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#452413] to-[#1e1008] border-b border-[#c6a15b] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-[14px] font-extrabold text-[#fde69e] truncate">
              Manage · {skill.name}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#140a06] border border-[#c6a15b]/70 text-[10px] font-extrabold text-[#fde047] tabular-nums shrink-0">
              Lv.{level}/{MAX_PASSIVE_SKILL_LEVEL}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Manage"
            className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-2.5 space-y-2.5 overflow-y-auto shinobi-scroll flex-1 min-h-0">
          {/* Skill Summary Card */}
          <div className="rounded-[5px] border border-[#a86a30] bg-gradient-to-b from-[#3d1909]/95 to-[#1f0c05]/98 p-2.5 space-y-2">
            <div className="flex items-start gap-2.5">
              <div className="w-[54px] h-[54px] rounded-[5px] border-2 border-[#f59e0b] bg-[#140a06] p-0.5 shrink-0 shadow">
                <SkillIconArt iconKey={skill.iconKey} />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-tight">
                    {skill.name}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#271807]/95 border border-[#f59e0b]/75 text-[9.5px] font-extrabold text-[#fde68a] tabular-nums">
                    {chancePct}% · {triggerLabel}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap text-[10.5px] font-extrabold">
                  <span className="px-1.5 py-0.5 rounded bg-[#2a1306] border border-[#d69e4e]/75 text-[#fde047]">
                    Bloodline: {reqText}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#140c06] border border-[#8c6434] text-amber-200/90">
                    Livello condiviso account
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11.5px] font-bold text-amber-50/95 bg-[#120804] border border-[#6e4b24] rounded px-2.5 py-1.5 leading-snug">
              {dynamicDesc}
            </p>

            {/* Flat Stat Bonus Progression Rows */}
            <div className="grid grid-cols-1 gap-1 text-[11px] font-extrabold tabular-nums">
              {curStatRows.map((row, idx) => {
                const nextRow = nextStatRows[idx];
                return (
                  <div
                    key={row.key}
                    className="bg-[#120804] border border-[#7c562c] rounded px-2.5 py-1 flex items-center justify-between"
                  >
                    <span className="text-[#d6b384]">{row.label} (Flat):</span>
                    <div className="flex items-center gap-1.5 text-white">
                      <span>+{row.value.toLocaleString('it-IT')}</span>
                      {!isMax && nextRow ? (
                        <>
                          <span className="text-[#facc15]">➤</span>
                          <span className="text-[#86efac]">
                            +{nextRow.value.toLocaleString('it-IT')}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#fde047]">(MAX)</span>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="bg-[#120804] border border-[#7c562c] rounded px-2.5 py-1 flex items-center justify-between gap-2">
                <span className="text-[#fbbf24] shrink-0">TRIGGER:</span>
                <span className="text-right text-amber-100">
                  {triggerLabel} · {chancePct}% (max 1×/battaglia)
                </span>
              </div>
            </div>
          </div>

          {/* Upgrade Section (Chakra Stones 1..10, NO Silver, Cap 100) */}
          <div className="rounded-[5px] border border-[#8c6434] bg-[#160b06] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-extrabold text-[#fde047] uppercase tracking-wide">
                Potenziamento Account
              </span>
              <span className="text-[10px] font-bold text-amber-200/75">
                No Silver · Cap Lv.{MAX_PASSIVE_SKILL_LEVEL}
              </span>
            </div>

            {isMax ? (
              <div className="flex items-center justify-between bg-[#120804] border border-[#6e4b24] rounded px-2.5 py-2">
                <span className="text-[12px] font-extrabold text-[#fde047]">Passive Skill al Massimo</span>
                <span className="text-[12px] font-extrabold text-[#4ade80] tabular-nums">
                  Lv.{level}/{MAX_PASSIVE_SKILL_LEVEL} (MAX)
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 bg-[#120804] border border-[#6e4b24] rounded px-2 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-8 h-8 rounded-[4px] border bg-[#1c0f07] flex items-center justify-center shrink-0"
                    style={{ borderColor: stoneDef?.colors.main ?? '#c6a15b' }}
                  >
                    <ChakraStoneIcon tier={upgradeCost.tier} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div
                      className="text-[11.5px] font-extrabold truncate"
                      style={{ color: stoneDef?.colors.light ?? '#fde68a' }}
                    >
                      {upgradeCost.stoneName}
                    </div>
                    <div
                      className={`text-[11px] font-extrabold tabular-nums ${
                        ownedStones >= upgradeCost.amount ? 'text-[#4ade80]' : 'text-[#f87171]'
                      }`}
                    >
                      Possedute: {ownedStones} / {upgradeCost.amount}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canUpgrade}
                  onClick={() => onAction('upgrade-passive-skill', { skillId: skill.id })}
                  className="gold-action-btn px-3.5 py-2 rounded-[5px] text-[12px] font-extrabold shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Upgrade
                </button>
              </div>
            )}
          </div>

          {/* Equip / Unequip on Owned Ninjas (Slot 1 & Slot 2) */}
          <div className="rounded-[5px] border border-[#8c6434] bg-[#160b06] p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-extrabold text-[#fde047] uppercase tracking-wide">
                Equip / Unequip Ninja
              </span>
              <span className="text-[10px] font-bold text-amber-200/75 tabular-nums">
                {ninjaRows.filter((r) => r.equippedSlotIndex !== null).length} equipaggiati
              </span>
            </div>

            <div className="space-y-1.5">
              {ninjaRows.map(
                ({
                  ninja,
                  slots,
                  equippedSlotIndex,
                  progress,
                  meetsBloodline,
                  hasUnlockedSlot,
                }) => {
                  const isEquipped = equippedSlotIndex !== null;
                  const stageCfg = getEvolutionStageConfig(ninja);
                  const missingLabels = progress
                    .filter((p) => !p.met)
                    .map((p) => `${p.name} ${p.current}/${p.required}`);

                  return (
                    <div
                      key={ninja.id}
                      className={`rounded-[5px] border px-2 py-1.5 flex items-center gap-2 ${
                        isEquipped
                          ? 'bg-[#2a1709] border-[#f5d068]'
                          : meetsBloodline && hasUnlockedSlot
                            ? 'bg-[#1b1109] border-[#78542a]'
                            : 'bg-[#120905] border-[#442d17]'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-[4px] overflow-hidden shrink-0 bg-[#1a0d07] border-2"
                        style={{ borderColor: stageCfg.borderColor }}
                      >
                        <NinjaPortraitArt
                          artKey={ninja.artKey}
                          imageUrl={ninja.imageUrl}
                          alt={ninja.shortName ?? ninja.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] font-extrabold text-white truncate">
                            {ninja.shortName ?? ninja.name}
                          </span>
                          <span className="text-[10px] font-extrabold text-[#fde047] tabular-nums shrink-0">
                            Lv.{ninja.level}
                          </span>
                          {isEquipped && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-900/80 border border-emerald-400/70 text-[9px] font-extrabold text-emerald-200 shrink-0">
                              Slot {equippedSlotIndex + 1}
                            </span>
                          )}
                        </div>

                        <div className="mt-0.5 flex items-center gap-1.5 flex-wrap text-[10px] font-bold">
                          {!isEquipped && !hasUnlockedSlot && (
                            <span className="text-amber-300/80">Sblocca Slot in Ninja → Skill</span>
                          )}
                          {!isEquipped && hasUnlockedSlot && !meetsBloodline && missingLabels.length > 0 && (
                            <span className="text-[#f87171]">Manca: {missingLabels.join(', ')}</span>
                          )}
                          {!isEquipped && hasUnlockedSlot && meetsBloodline && (
                            <span className="text-emerald-300">Bloodline OK</span>
                          )}
                          {isEquipped && (
                            <span className="text-emerald-300">
                              Attiva su Slot {equippedSlotIndex + 1}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-1">
                        {isEquipped ? (
                          <button
                            type="button"
                            onClick={() =>
                              onAction('unequip-passive-skill', {
                                ninjaId: ninja.id,
                                slotIndex: equippedSlotIndex,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-[5px] border border-[#fca5a5]/70 bg-gradient-to-b from-[#991b1b] to-[#5f1111] text-[11px] font-extrabold text-white hover:brightness-110 active:scale-95 transition-all"
                          >
                            Unequip
                          </button>
                        ) : (
                          ([0, 1] as const).map((slotIdx) => {
                            const slotState = slots[slotIdx];
                            const canEquipHere = slotState.unlocked && meetsBloodline;
                            const label = !slotState.unlocked
                              ? `S${slotIdx + 1} Lock`
                              : `Slot ${slotIdx + 1}`;
                            return (
                              <button
                                key={slotIdx}
                                type="button"
                                disabled={!canEquipHere}
                                onClick={() =>
                                  onAction('equip-ninja-skill', {
                                    ninjaId: ninja.id,
                                    kind: 'passive',
                                    slotIndex: slotIdx,
                                    skillId: skill.id,
                                  })
                                }
                                className="gold-action-btn px-2 py-1.5 rounded-[5px] text-[10px] font-extrabold disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                {label}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

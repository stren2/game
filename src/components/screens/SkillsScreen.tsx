import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Search,
  X,
} from 'lucide-react';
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
  getCursedSandAbsorbFactor,
  getOwnedActiveSkillLevel,
  getOwnedPassiveSkillLevel,
  getPassiveSkillById,
  getPassiveSkillDescription,
  getPassiveSkillStatBonusRows,
  getPassiveSkillUpgradeCost,
  getPassiveTriggerLabel,
  getUniqueSkillConfig,
  getUniqueSkillDamagePct,
  getUniqueSkillDamageType,
  getUniqueSkillDescription,
  getUniqueSkillIconKey,
  getUniqueSkillLevel,
  getUniqueSkillUpgradeCost,
  getUnlockedUniqueSkills,
  MAX_ACTIVE_SKILL_LEVEL,
  MAX_PASSIVE_SKILL_LEVEL,
  MAX_UNIQUE_SKILL_LEVEL,
  meetsActiveSkillBloodlineRequirements,
  normalizePassiveSlots,
  PASSIVE_SKILL_CATALOG,
} from '../../data/skillsData';
import { GameState, Ninja, NinjaGrade } from '../../types/game';
import { getCardCombatStats, getNinjaLevelBorderClass } from '../../utils/combatPower';
import { getFeatureUnlocks, UNLOCK_LABELS } from '../../utils/unlocks';
import {
  ChakraStoneIcon,
  GoldCoinIcon,
  HexButtonWatermark,
  NinjaPortraitArt,
  OrnateNinjaCard,
  ScrollRollerCap,
  SkillIconArt,
} from '../artwork/GameArt';
import { CommonScreenProps, sortNinjasActiveTeamFirst } from './NinjaScreenShared';

/* =========================================================
   1C. SKILLS SCREEN (Overview + Skill Detail matching screenshots)
   ========================================================= */
type SkillDetailTarget =
  | null
  | { kind: 'unique' }
  | { kind: 'active' }
  | { kind: 'passive'; slotIndex: 0 | 1 };

export const SkillsScreen: React.FC<CommonScreenProps> = ({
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

  const [detailTarget, setDetailTarget] = useState<SkillDetailTarget>(null);
  const [pickerTarget, setPickerTarget] = useState<
    null | { kind: 'active' } | { kind: 'passive'; slotIndex: 0 | 1 }
  >(null);
  const [unlockModalSlot, setUnlockModalSlot] = useState<null | { slotIndex: 0 | 1; cost: 300 | 1000 }>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uniqueChangeOpen, setUniqueChangeOpen] = useState(false);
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
      'choji-akimichi',
      'naruto-lvl-0',
      'sasuke-uchiha-lvl-0',
      'sakura',
      'iruka',
      'mizuki',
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
  const selectedCombatStats = useMemo(
    () =>
      getCardCombatStats(
        selected,
        state.equipment,
        state.ownedPassiveSkills,
        state.cursedSeals
      ),
    [selected, state.equipment, state.ownedPassiveSkills, state.cursedSeals]
  );
  const passiveSlots = useMemo(
    () => normalizePassiveSlots(selected.passiveSlots, state.ownedPassiveSkills),
    [selected.passiveSlots, state.ownedPassiveSkills]
  );
  const uniqueLevel = getUniqueSkillLevel(selected);
  const uniqueCfg = getUniqueSkillConfig(selected);
  const uniqueDmgPct = getUniqueSkillDamagePct(uniqueCfg.baseDmgPct, uniqueLevel, uniqueCfg.perLevelPct);
  const activeSkill = useMemo(() => {
    if (!selected.activeSkill) return null;
    const def = getActiveSkillById(selected.activeSkill.id) ?? selected.activeSkill;
    const sharedLv = getOwnedActiveSkillLevel(
      state.ownedActiveSkills,
      def.id,
      selected.activeSkill.level
    );
    return { ...def, level: sharedLv };
  }, [selected.activeSkill, state.ownedActiveSkills]);

  const cycleFilter = () => {
    const order: ('ALL' | NinjaGrade | 'WAR')[] = ['ALL', 'SSS', 'SS', 'S', 'A', 'WAR'];
    const next = order[(order.indexOf(gradeFilter) + 1) % order.length];
    setGradeFilter(next);
    setPage(0);
  };

  /* ---------------------------------------------------------
     DETAIL VIEW (Screenshot 2: image_cf644a08.png)
     --------------------------------------------------------- */
  if (detailTarget) {
    const isUniqueDetail = detailTarget.kind === 'unique';
    const isActiveDetail = detailTarget.kind === 'active' && Boolean(activeSkill);
    const detailPassiveSlot =
      detailTarget.kind === 'passive' ? passiveSlots[detailTarget.slotIndex] : null;
    const detailPassiveSkill = detailPassiveSlot?.skill ?? null;
    const isPassiveDetail = detailTarget.kind === 'passive' && Boolean(detailPassiveSkill);
    const usesChakraStones = isUniqueDetail || isActiveDetail || isPassiveDetail;

    let skillName = selected.ultimateName;
    let skillDesc = isUniqueDetail ? getUniqueSkillDescription(selected, uniqueLevel) : selected.ultimateDesc;
    let skillLevel = uniqueLevel;
    let skillIconKey = getUniqueSkillIconKey(selected);
    let metricLabel = 'DMG:';
    let currentPct = uniqueDmgPct;
    let nextPct = getUniqueSkillDamagePct(
      uniqueCfg.baseDmgPct,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, uniqueLevel + 1),
      uniqueCfg.perLevelPct
    );

    if (isActiveDetail && activeSkill) {
      skillName = activeSkill.name;
      skillLevel = Math.max(1, Math.min(MAX_ACTIVE_SKILL_LEVEL, activeSkill.level));
      skillDesc = getActiveSkillDescription(activeSkill, skillLevel);
      skillIconKey = activeSkill.iconKey;
      metricLabel = 'DMG:';
      currentPct = getActiveSkillDamagePct(activeSkill, skillLevel);
      nextPct = getActiveSkillDamagePct(
        activeSkill,
        Math.min(MAX_ACTIVE_SKILL_LEVEL, skillLevel + 1)
      );
    } else if (isPassiveDetail && detailPassiveSkill) {
      skillName = detailPassiveSkill.name;
      skillLevel = getOwnedPassiveSkillLevel(
        state.ownedPassiveSkills,
        detailPassiveSkill.id,
        detailPassiveSkill.level
      );
      skillDesc = getPassiveSkillDescription(detailPassiveSkill, skillLevel);
      skillIconKey = detailPassiveSkill.iconKey;
      metricLabel = 'PROC:';
      currentPct = Math.round(detailPassiveSkill.procChance * 100);
      nextPct = currentPct;
    }

    const passiveStatRowsCur =
      isPassiveDetail && detailPassiveSkill
        ? getPassiveSkillStatBonusRows(detailPassiveSkill, skillLevel)
        : [];
    const passiveStatRowsNext =
      isPassiveDetail && detailPassiveSkill
        ? getPassiveSkillStatBonusRows(
            detailPassiveSkill,
            Math.min(MAX_PASSIVE_SKILL_LEVEL, skillLevel + 1)
          )
        : [];

    const activeBurnRatioCur =
      isActiveDetail && activeSkill ? getActiveSkillBurnRatio(activeSkill, skillLevel) : null;
    const activeBurnRatioNext =
      isActiveDetail && activeSkill
        ? getActiveSkillBurnRatio(activeSkill, Math.min(MAX_ACTIVE_SKILL_LEVEL, skillLevel + 1))
        : null;
    const activeChakraWarning =
      isActiveDetail && activeSkill ? selectedCombatStats.chakra < activeSkill.chakraCost : false;

    const skillMaxCap = isUniqueDetail
      ? MAX_UNIQUE_SKILL_LEVEL
      : isActiveDetail
        ? MAX_ACTIVE_SKILL_LEVEL
        : MAX_PASSIVE_SKILL_LEVEL;
    const isMaxSkill = skillLevel >= skillMaxCap;
    const stoneUpgradeCost = isActiveDetail
      ? getActiveSkillUpgradeCost(skillLevel)
      : isPassiveDetail
        ? getPassiveSkillUpgradeCost(skillLevel)
        : getUniqueSkillUpgradeCost(skillLevel);
    const stoneDef = getChakraStoneById(stoneUpgradeCost.stoneId);
    const ownedStones = state.inventory[stoneUpgradeCost.stoneId] ?? 0;
    const requiresCardLevel = isUniqueDetail && !isMaxSkill && skillLevel >= selected.level;
    const hasEnoughStones =
      usesChakraStones && !isMaxSkill && ownedStones >= stoneUpgradeCost.amount;
    const canUpgradeWithStones =
      usesChakraStones && !isMaxSkill && !requiresCardLevel && hasEnoughStones;
    const unlockedUniques = getUnlockedUniqueSkills(selected);

    /* -------------------------------------------------------
       UNIQUE SKILL CHANGE LIST (Screenshot: image_c31f88b8.png)
       ------------------------------------------------------- */
    if (detailTarget.kind === 'unique' && uniqueChangeOpen) {
      return (
        <div className="relative flex-1 flex flex-col justify-between px-2 pt-2 pb-1.5 min-h-0 select-none">
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Top Folder Tab Row: Change + Return */}
            <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
              <div
                className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
                style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
              >
                <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
                  Change
                </span>
              </div>

              <button
                type="button"
                onClick={() => setUniqueChangeOpen(false)}
                className="h-[30px] px-6 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
              >
                <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
              </button>
            </div>

            {/* Skill Change Scroll Panel */}
            <div className="relative flex-1 min-h-0 bg-gradient-to-b from-[#3a1608]/85 via-[#2b1005]/90 to-[#1f0b03]/95 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2.5 py-3 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)] overflow-y-auto shinobi-scroll space-y-2.5">
              {unlockedUniques.map((opt) => {
                const isEquipped = selected.ultimateName === opt.name;
                const optLv = getUniqueSkillLevel(selected, opt.id);
                const dmgPct = getUniqueSkillDamagePct(opt.baseDmgPct, optLv, opt.perLevelPct);
                const dmgLabel = Number.isInteger(dmgPct) ? `${dmgPct}%` : `${dmgPct.toFixed(1)}%`;

                return (
                  <div
                    key={opt.id}
                    className="relative flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] border-[1.5px] border-[#a1a1aa]/75 bg-gradient-to-b from-[#4a4c50]/95 via-[#2e3034]/95 to-[#1b1c1f]/98 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_10px_rgba(0,0,0,0.75)]"
                  >
                    {/* Skill Icon */}
                    <div className="w-[54px] h-[54px] rounded-[4px] border-2 border-[#c026d3] bg-[#160b07] p-0.5 shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                      <SkillIconArt iconKey={opt.iconKey} />
                    </div>

                    {/* Skill Name, Damage & Origin Tag */}
                    <div className="min-w-0 flex-1 flex flex-col justify-center">
                      <div className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                        {opt.name}
                      </div>
                      <div className="text-[14px] font-extrabold text-white text-stroke-dark tabular-nums leading-tight mt-0.5">
                        Damage:{dmgLabel} · <span className="text-[#93c5fd]">Lv.{optLv}</span>
                      </div>
                      <div className="text-[11.5px] font-extrabold text-[#fde047] text-stroke-dark leading-tight mt-0.5">
                        {opt.tagLabel}
                      </div>
                    </div>

                    {/* Right Action: In use OR Equip */}
                    <div className="shrink-0">
                      {isEquipped ? (
                        <span className="inline-block px-2 text-[15px] font-extrabold text-[#fde047] text-stroke-dark">
                          In use
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onAction('equip-unique-skill', {
                              ninjaId: selected.id,
                              skillId: opt.id,
                            })
                          }
                          className="h-[34px] px-4 rounded-[6px] border-2 border-[#fbcfe8] bg-gradient-to-b from-[#f472b6] via-[#db2777] to-[#831843] shadow-[0_3px_8px_rgba(0,0,0,0.75)] flex items-center justify-center hover:brightness-110 active:scale-95 transition-all"
                        >
                          <span className="text-[13.5px] font-extrabold text-white text-stroke-dark">
                            Equip
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative flex-1 flex flex-col justify-between px-2 pt-2 pb-1.5 min-h-0 select-none overflow-y-auto shinobi-scroll">
        <div>
          {/* Top Folder Tab Row: Skills + Return */}
          <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
            <div
              className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
              style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
            >
              <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
                Skills
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDetailTarget(null)}
              className="h-[30px] px-6 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
            >
              <span className="text-[12.5px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
            </button>
          </div>

          {/* Main Gold-Bordered Skill Detail Panel */}
          <div className="relative z-10 bg-gradient-to-b from-[#3a1608]/88 via-[#2b1005]/92 to-[#1f0b03]/95 border-[1.5px] border-[#d6b168] rounded-[5px] rounded-tl-none px-2.5 pt-3 pb-2.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)] space-y-2.5">
            {/* Upper 2 Columns: Ninja Card on Cloud Pedestal + Right Orange Skill Description Box */}
            <div className="flex items-stretch gap-2.5">
              {/* Left Column: Ninja Card + Cloud Pedestal + Lv */}
              <div className="w-[136px] shrink-0 flex flex-col items-center justify-between pt-1">
                <div className="relative flex flex-col items-center">
                  <div className="relative z-10">
                    <OrnateNinjaCard
                      ninja={selected}
                      size="medium"
                      showCenterSeal={selected.grade === 'SSS'}
                    />
                  </div>
                  {/* Decorative Cream Cloud Pedestal under Card */}
                  <svg
                    viewBox="0 0 160 36"
                    className="w-[138px] h-[30px] -mt-2 relative z-0 drop-shadow-[0_3px_4px_rgba(0,0,0,0.65)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M8,6 L152,6 L146,16 C140,16 136,24 128,24 C122,24 116,20 112,24 C106,30 94,30 88,24 C83,28 77,28 72,24 C66,30 54,30 48,24 C44,20 38,24 32,24 C24,24 20,16 14,16 Z"
                      fill="#cbb393"
                      stroke="#6d5034"
                      strokeWidth="2"
                    />
                    <path
                      d="M20,12 Q42,20 64,12 Q80,22 96,12 Q118,20 140,12"
                      fill="none"
                      stroke="#8a6c4c"
                      strokeWidth="1.4"
                      opacity="0.7"
                    />
                  </svg>
                </div>

                {/* Lv: X Box */}
                {isUniqueDetail ? (
                  <div className="w-full mt-1.5 bg-[#120804] border border-[#8c6434] rounded-[3px] px-2 py-1 flex items-center justify-between gap-1 tabular-nums shadow-inner">
                    <div className="flex items-baseline gap-1 min-w-0">
                      <span className="text-[12px] font-extrabold text-[#d6b384] text-stroke-dark">Lv.</span>
                      <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-none">
                        {skillLevel}/{selected.level}
                      </span>
                    </div>
                    <span className="text-[10px] font-extrabold text-[#fde047] bg-[#2a1609] border border-[#8c6434] rounded px-1 py-0.5 leading-none shrink-0">
                      Cap {MAX_UNIQUE_SKILL_LEVEL}
                    </span>
                  </div>
                ) : (
                  <div className="w-full mt-1.5 bg-[#120804] border border-[#8c6434] rounded-[3px] px-2 py-1 flex items-center justify-between gap-1 tabular-nums shadow-inner">
                    <div className="flex items-baseline gap-1 min-w-0">
                      <span className="text-[12px] font-extrabold text-[#d6b384] text-stroke-dark">Lv.</span>
                      <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-none">
                        {skillLevel}/{skillMaxCap}
                      </span>
                    </div>
                    <span className="text-[9.5px] font-extrabold text-[#fde047] bg-[#2a1609] border border-[#8c6434] rounded px-1 py-0.5 leading-none shrink-0">
                      Account
                    </span>
                  </div>
                )}
              </div>

              {/* Right Column: Orange-Brown Skill Info Box */}
              <div className="flex-1 min-w-0 rounded-[4px] border border-[#e08a38] bg-gradient-to-b from-[#a84214]/90 via-[#8d330c]/92 to-[#6f2205]/95 px-2.5 py-2 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,215,150,0.28)]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[14.5px] font-extrabold text-[#f59e0b] text-stroke-dark leading-none">
                      {detailTarget.kind === 'unique'
                        ? 'Unique Skill'
                        : detailTarget.kind === 'active'
                          ? 'Active Skill'
                          : `Passive Slot ${detailTarget.slotIndex + 1}`}
                    </span>
                    {detailTarget.kind === 'unique' && (
                      <span className="px-1.5 py-0.5 rounded bg-[#140a06]/85 border border-[#f59e0b]/70 text-[9.5px] font-extrabold text-[#fde047] tabular-nums">
                        100 Wrath · {getUniqueSkillDamageType(selected)}
                      </span>
                    )}
                    {detailTarget.kind === 'active' && activeSkill && (
                      <span className="px-1.5 py-0.5 rounded bg-[#0c192c]/90 border border-[#38bdf8]/70 text-[9.5px] font-extrabold text-[#bae6fd] tabular-nums">
                        {activeSkill.chakraCost} Chakra · {activeSkill.damageType}
                      </span>
                    )}
                    {isPassiveDetail && detailPassiveSkill && (
                      <span className="px-1.5 py-0.5 rounded bg-[#271807]/95 border border-[#f59e0b]/75 text-[9px] font-extrabold text-[#fde68a] tabular-nums">
                        {Math.round(detailPassiveSkill.procChance * 100)}% ·{' '}
                        {getPassiveTriggerLabel(detailPassiveSkill.trigger)}
                      </span>
                    )}
                  </div>

                  {/* Skill Icon + Name */}
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-[46px] h-[46px] rounded-[4px] border-2 bg-[#160b07] p-0.5 shrink-0 shadow-[0_2px_6px_rgba(0,0,0,0.75)] ${
                        isPassiveDetail ? 'border-[#f59e0b]' : 'border-[#c026d3]'
                      }`}
                    >
                      <SkillIconArt iconKey={skillIconKey} />
                    </div>
                    <div className="min-w-0 flex-1 text-[13.5px] font-extrabold text-white text-stroke-dark leading-tight break-words">
                      {skillName}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="pt-0.5">
                    <div className="text-[11px] font-bold text-[#f3d1a5]/85">Description:</div>
                    <p className="mt-0.5 text-[12.5px] font-extrabold text-white text-stroke-dark leading-[1.24]">
                      {skillDesc}
                    </p>
                    {isActiveDetail && activeSkill && (
                      <div className="mt-1.5 space-y-1">
                        <div className="text-[10px] font-extrabold text-[#fde047] text-stroke-dark">
                          Requisito equip: {formatActiveSkillBloodlineRequirements(activeSkill)}
                        </div>
                        {activeChakraWarning && (
                          <div className="text-[10px] font-extrabold text-[#fef08a] bg-[#451a03]/90 border border-[#f59e0b]/70 rounded px-1.5 py-0.5 leading-tight">
                            Chakra Max insufficiente per il cast in battaglia ({selectedCombatStats.chakra}/{activeSkill.chakraCost})
                          </div>
                        )}
                      </div>
                    )}
                    {isPassiveDetail && detailPassiveSkill && (
                      <div className="mt-1.5 text-[10px] font-extrabold text-[#fde047] text-stroke-dark">
                        Requisito equip: {formatActiveSkillBloodlineRequirements(detailPassiveSkill)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Preview Button */}
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="shinobi-menu-btn h-[32px] px-5 rounded-[5px] overflow-hidden flex items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-300"
                  >
                    <HexButtonWatermark />
                    <span className="relative z-10 text-[13.5px] font-extrabold text-[#16120e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                      Preview
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Full-Width DMG / Passive Flat Stat Progression Bars */}
            {isPassiveDetail && detailPassiveSkill ? (
              <div className="space-y-1.5">
                {passiveStatRowsCur.map((row, idx) => {
                  const nextRow = passiveStatRowsNext[idx];
                  return (
                    <div
                      key={row.key}
                      className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between tabular-nums shadow-inner"
                    >
                      <span className="text-[11.5px] font-bold text-[#d6b384]">{row.label}:</span>
                      <div className="flex-1 flex items-center justify-center gap-2 text-[15px] font-extrabold text-white text-stroke-dark">
                        <span>+{row.value.toLocaleString('it-IT')}</span>
                        {!isMaxSkill && nextRow && (
                          <>
                            <span
                              aria-hidden="true"
                              className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-b from-[#fde047] to-[#b45309] border border-[#451a03] text-[#1c0f06] text-[11px] font-black shadow"
                            >
                              ➤
                            </span>
                            <span className="text-[#86efac]">
                              +{nextRow.value.toLocaleString('it-IT')}
                            </span>
                          </>
                        )}
                        {isMaxSkill && <span className="text-[#fde047] text-[12px]">(MAX)</span>}
                      </div>
                    </div>
                  );
                })}
                <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between gap-2 tabular-nums shadow-inner">
                  <span className="text-[11.5px] font-bold text-[#fbbf24] shrink-0">TRIGGER:</span>
                  <span className="text-[11.5px] font-extrabold text-amber-100 text-right">
                    {getPassiveTriggerLabel(detailPassiveSkill.trigger)} ·{' '}
                    {Math.round(detailPassiveSkill.procChance * 100)}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between tabular-nums shadow-inner">
                <span className="text-[11.5px] font-bold text-[#d6b384]">{metricLabel}</span>
                <div className="flex-1 flex items-center justify-center gap-2 text-[15px] font-extrabold text-white text-stroke-dark">
                  <span>{currentPct.toFixed(1)}%</span>
                  {!isMaxSkill && (
                    <>
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-b from-[#fde047] to-[#b45309] border border-[#451a03] text-[#1c0f06] text-[11px] font-black shadow"
                      >
                        ➤
                      </span>
                      <span className="text-[#86efac]">{nextPct.toFixed(1)}%</span>
                    </>
                  )}
                  {isMaxSkill && <span className="text-[#fde047] text-[12px]">(MAX)</span>}
                </div>
              </div>
            )}
            {detailTarget.kind === 'unique' && uniqueCfg.healBase != null && (
              <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between tabular-nums shadow-inner">
                <span className="text-[11.5px] font-bold text-[#86efac]">HEAL/R:</span>
                <div className="flex-1 flex items-center justify-center gap-2 text-[15px] font-extrabold text-white text-stroke-dark">
                  <span>
                    {uniqueCfg.healBase + Math.max(0, skillLevel - 1) * (uniqueCfg.healPerLevel ?? 0)} HP
                  </span>
                  {!isMaxSkill && (
                    <>
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-b from-[#fde047] to-[#b45309] border border-[#451a03] text-[#1c0f06] text-[11px] font-black shadow"
                      >
                        ➤
                      </span>
                      <span className="text-[#86efac]">
                        {uniqueCfg.healBase + skillLevel * (uniqueCfg.healPerLevel ?? 0)} HP
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {detailTarget.kind === 'unique' && uniqueCfg.dodgeBase != null && (
              <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between tabular-nums shadow-inner">
                <span className="text-[11.5px] font-bold text-[#fca5a5]">DODGE:</span>
                <div className="flex-1 flex items-center justify-center gap-2 text-[15px] font-extrabold text-white text-stroke-dark">
                  <span>
                    +{uniqueCfg.dodgeBase + Math.max(0, skillLevel - 1) * (uniqueCfg.dodgePerLevel ?? 0)}
                  </span>
                  {!isMaxSkill && (
                    <>
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-b from-[#fde047] to-[#b45309] border border-[#451a03] text-[#1c0f06] text-[11px] font-black shadow"
                      >
                        ➤
                      </span>
                      <span className="text-[#86efac]">
                        +{uniqueCfg.dodgeBase + skillLevel * (uniqueCfg.dodgePerLevel ?? 0)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {detailTarget.kind === 'unique' &&
              (selected.ultimateName === 'Great Cursed Sand' ||
                selected.ultimateName === 'Cursed Sand' ||
                ((selected.templateId ?? selected.id).toLowerCase() === 'gaara-iii' &&
                  selected.ultimateName !== 'Sand Storm') ||
                ((selected.templateId ?? selected.id).toLowerCase() === 'gaara-ii' &&
                  selected.ultimateName !== 'Sand Storm')) && (
                <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between tabular-nums shadow-inner">
                  <span className="text-[11.5px] font-bold text-[#93c5fd]">ABSORB:</span>
                  <div className="flex-1 flex items-center justify-center gap-2 text-[15px] font-extrabold text-white text-stroke-dark">
                    <span>{Math.round(getCursedSandAbsorbFactor(skillLevel) * 100)}% Max HP</span>
                    {!isMaxSkill && (
                      <>
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-b from-[#fde047] to-[#b45309] border border-[#451a03] text-[#1c0f06] text-[11px] font-black shadow"
                        >
                          ➤
                        </span>
                        <span className="text-[#86efac]">
                          {Math.round(getCursedSandAbsorbFactor(skillLevel + 1) * 100)}% Max HP
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

            {isActiveDetail &&
              activeSkill &&
              activeSkill.secondaryEffect?.type === 'burn' &&
              activeBurnRatioCur !== null &&
              activeBurnRatioNext !== null && (
                <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between tabular-nums shadow-inner">
                  <span className="text-[11.5px] font-bold text-[#fb923c]">
                    BURN ({activeSkill.secondaryEffect.durationTurns}{' '}
                    {activeSkill.secondaryEffect.durationTurns === 1 ? 'turno' : 'turni'}):
                  </span>
                  <div className="flex-1 flex items-center justify-center gap-2 text-[15px] font-extrabold text-white text-stroke-dark">
                    <span>{Math.round(activeBurnRatioCur * 100)}% N.ATK</span>
                    {!isMaxSkill && (
                      <>
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-b from-[#fde047] to-[#b45309] border border-[#451a03] text-[#1c0f06] text-[11px] font-black shadow"
                        >
                          ➤
                        </span>
                        <span className="text-[#86efac]">
                          {Math.round(activeBurnRatioNext * 100)}% N.ATK
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}

            {isActiveDetail && activeSkill?.secondaryEffect?.type === 'curse-mark-roll' && (
              <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-3 py-1.5 flex items-center justify-between gap-2 tabular-nums shadow-inner">
                <span className="text-[11px] font-bold text-[#f87171] shrink-0">
                  CURSE MARK:
                </span>
                <span className="text-[11px] font-extrabold text-amber-100 text-right">
                  {Math.round(activeSkill.secondaryEffect.positiveChance * 100)}% +30% N.ATK (stack) ·{' '}
                  {Math.max(0, 100 - Math.round(activeSkill.secondaryEffect.positiveChance * 100))}% -30% N.ATK
                </span>
              </div>
            )}

            {/* Unique / Active / Passive Skill Chakra Stone Material Strip */}
            {usesChakraStones && (
              <div className="bg-[#120804] border border-[#8c6434] rounded-[3px] px-2.5 py-1.5 flex items-center justify-between gap-2 tabular-nums shadow-inner">
                {isMaxSkill ? (
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[11.5px] font-extrabold text-[#fde047]">
                      {isActiveDetail
                        ? 'Active Skill Mastered'
                        : isPassiveDetail
                          ? 'Passive Skill Mastered'
                          : 'Unique Skill Mastered'}
                    </span>
                    <span className="text-[12px] font-extrabold text-[#4ade80]">
                      Lv. {skillLevel} / {skillMaxCap} (MAX)
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-7 h-7 rounded-[3px] border bg-[#1c0f07] flex items-center justify-center shrink-0"
                        style={{ borderColor: stoneDef?.colors.main ?? '#c6a15b' }}
                      >
                        <ChakraStoneIcon tier={stoneUpgradeCost.tier} className="w-6 h-6" />
                      </div>
                      <div className="min-w-0 leading-tight">
                        <div
                          className="text-[11.5px] font-extrabold truncate"
                          style={{ color: stoneDef?.colors.light ?? '#fde68a' }}
                        >
                          {stoneUpgradeCost.stoneName}
                        </div>
                        <div className="text-[10px] font-bold text-amber-200/75">
                          {requiresCardLevel
                            ? `Requires Card Lv. ${skillLevel + 1}`
                            : isActiveDetail || isPassiveDetail
                              ? 'Livello condiviso account · No Silver'
                              : 'No Silver Required'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div
                        className={`text-[13.5px] font-extrabold leading-none ${
                          hasEnoughStones ? 'text-[#4ade80]' : 'text-[#f87171]'
                        }`}
                      >
                        {ownedStones} / {stoneUpgradeCost.amount}
                      </div>
                      {requiresCardLevel && (
                        <div className="text-[9.5px] font-extrabold text-[#fbbf24] mt-0.5">
                          Card Lv.{selected.level}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Bottom Action Row: Upgrade | 100.0% | Change */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 pt-0.5">
              <button
                type="button"
                disabled={!canUpgradeWithStones}
                onClick={() =>
                  onAction('upgrade-skill-slot', {
                    ninjaId: selected.id,
                    kind: detailTarget.kind,
                    slotIndex: detailTarget.kind === 'passive' ? detailTarget.slotIndex : 0,
                  })
                }
                className="shinobi-menu-btn h-[42px] rounded-[5px] overflow-hidden flex flex-col items-center justify-center px-1.5 disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <HexButtonWatermark />
                <span className="relative z-10 text-[13px] font-extrabold text-[#16120e] leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                  {isMaxSkill ? 'MAX LEVEL' : 'Upgrade'}
                </span>
                {!isMaxSkill && (
                  <span
                    className={`relative z-10 text-[9px] font-extrabold tabular-nums leading-tight mt-0.5 truncate max-w-full ${
                      requiresCardLevel || !hasEnoughStones
                        ? 'text-[#7f1d1d]'
                        : 'text-[#451a03]'
                    }`}
                  >
                    {requiresCardLevel
                      ? `Requires Card Lv. ${skillLevel + 1}`
                      : !hasEnoughStones
                        ? `${ownedStones}/${stoneUpgradeCost.amount} ${stoneUpgradeCost.stoneName}`
                        : `${stoneUpgradeCost.amount}× ${stoneUpgradeCost.stoneName}`}
                  </span>
                )}
              </button>

              <div className="text-[17px] font-extrabold text-white text-stroke-dark tabular-nums px-1">
                100.0%
              </div>

              <button
                type="button"
                onClick={() => {
                  if (detailTarget.kind === 'active') {
                    setPickerTarget({ kind: 'active' });
                  } else if (detailTarget.kind === 'passive') {
                    setPickerTarget({ kind: 'passive', slotIndex: detailTarget.slotIndex });
                  } else {
                    setUniqueChangeOpen(true);
                  }
                }}
                className="shinobi-menu-btn h-[40px] rounded-[5px] overflow-hidden flex items-center justify-center px-2 focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <HexButtonWatermark />
                <span className="relative z-10 text-[13.5px] font-extrabold text-[#16120e] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                  Change
                </span>
              </button>
            </div>
          </div>

          {/* Lower Tips Section matching Screenshot 2 */}
          <div className="px-1.5 pt-2.5 pb-1 space-y-0.5">
            <div className="text-[15px] font-extrabold text-[#f97316] text-stroke-dark leading-tight">
              Tips:
            </div>
            <p className="text-[13px] font-extrabold text-white text-stroke-dark leading-[1.35]">
              Each ninja is born with a Special Skill. You have chance to upgrade the ninja by merging cards. Train ninja can obtain new Special Skills.
            </p>
          </div>
        </div>

        {/* Preview Skill Modal */}
        {previewOpen && (
          <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-3">
            <div className="w-full max-w-[340px] hud-plate rounded-lg overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
                <h2 className="font-display text-sm font-extrabold text-[#fde69e]">Skill Preview</h2>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close skill preview"
                  className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3.5 space-y-3 text-center">
                <div className="relative mx-auto w-24 h-24 rounded-lg border-2 border-[#f5d068] bg-gradient-to-b from-[#4c1d95]/40 to-[#140a06] p-2 shadow-[0_0_24px_rgba(192,38,211,0.65)] animate-pulse">
                  <SkillIconArt iconKey={skillIconKey} />
                </div>
                <div>
                  <div className="text-base font-extrabold text-[#fde047] text-stroke-dark">{skillName}</div>
                  <div className="text-[11px] font-bold text-amber-200/85">
                    {isPassiveDetail && detailPassiveSkill
                      ? `${selected.shortName ?? selected.name} · Lv.${skillLevel} (${getPassiveTriggerLabel(detailPassiveSkill.trigger)} · ${Math.round(detailPassiveSkill.procChance * 100)}%)`
                      : `${selected.shortName ?? selected.name} · Lv.${skillLevel} (${metricLabel.replace(':', '')} ${currentPct.toFixed(1)}%)`}
                  </div>
                </div>
                <p className="text-xs text-amber-50/90 bg-[#120905] border border-[#5e4423] rounded p-2.5 leading-relaxed">
                  {skillDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="w-full gold-action-btn rounded py-2 font-extrabold text-xs"
                >
                  Chiudi Preview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active / Passive Skill Picker Modal inside Detail View */}
        {pickerTarget && (
          <SkillPickerModal
            state={state}
            ninja={selected}
            pickerTarget={pickerTarget}
            onClose={() => setPickerTarget(null)}
            onUnequipActive={() => {
              onAction('unequip-active-skill', { ninjaId: selected.id });
              setPickerTarget(null);
              setDetailTarget(null);
            }}
            onUnequipPassive={(slotIdx) => {
              onAction('unequip-passive-skill', { ninjaId: selected.id, slotIndex: slotIdx });
              setPickerTarget(null);
              setDetailTarget(null);
            }}
            onSelectSkill={(skillId) => {
              onAction('equip-ninja-skill', {
                ninjaId: selected.id,
                kind: pickerTarget.kind,
                slotIndex: pickerTarget.kind === 'passive' ? pickerTarget.slotIndex : 0,
                skillId,
              });
              setPickerTarget(null);
            }}
          />
        )}
      </div>
    );
  }

  /* ---------------------------------------------------------
     OVERVIEW VIEW (Screenshot 1: image_a572da3f.png)
     --------------------------------------------------------- */
  const slot0 = passiveSlots[0];
  const slot1 = passiveSlots[1];

  return (
    <div className="relative flex-1 flex flex-col justify-between px-2 pt-1.5 pb-1 min-h-0 select-none">
      {/* Top Folder Tab Row: Skill + Help? + Return */}
      <div className="relative z-10 flex items-end justify-between pl-1.5 pr-0.5">
        <div className="flex items-end gap-1.5">
          <div
            className="relative px-7 py-1 bg-gradient-to-b from-[#2b1d14] via-[#120a06] to-[#1a0d07] border-t-[1.5px] border-x-[1.5px] border-[#d6b168] rounded-t-[8px] -mb-[1.5px] shadow-[0_-2px_6px_rgba(0,0,0,0.65)]"
            style={{ clipPath: 'polygon(0 0, 88% 0, 100% 100%, 0 100%)' }}
          >
            <span className="text-[12.5px] font-extrabold text-white tracking-wide text-stroke-sm pr-3">
              Skill
            </span>
          </div>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="mb-1 text-[12px] font-extrabold text-[#fde047] text-stroke-dark hover:underline"
          >
            Help?
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('ninja', selected.id)}
          className="h-[28px] px-5 mb-0.5 bg-gradient-to-b from-[#3a2819] via-[#1b1009] to-[#0c0603] border-[1.5px] border-[#d6b168] rounded-[6px] flex items-center justify-center shadow hover:brightness-115 active:scale-95 transition-all"
        >
          <span className="text-[12px] font-extrabold text-[#f3dfb0] text-stroke-sm">Return</span>
        </button>
      </div>

      {/* Main Gold-Trimmed Skills Panel */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#1c0c06]/68 border-[1.5px] border-[#d6b168] rounded-[6px] rounded-tl-none px-2.5 py-2 shadow-[inset_0_0_24px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.75)] overflow-y-auto shinobi-scroll">
        {/* 1. Unique Skills */}
        <div className="space-y-1">
          <div className="inline-block px-2 py-0.5 rounded-[4px] border border-[#92713c] bg-[#0f0805]/90">
            <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-none">
              Unique Skills
            </span>
          </div>

          <button
            type="button"
            onClick={() => setDetailTarget({ kind: 'unique' })}
            className="relative w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-[4px] border-[1.5px] border-[#5f3d20] bg-gradient-to-b from-[#d8b47b] via-[#caa165] to-[#b58748] shadow-[inset_0_1px_0_rgba(255,248,225,0.5),0_3px_8px_rgba(0,0,0,0.55)] hover:brightness-105 active:scale-[0.99] transition-all"
          >
            {/* Scroll corner curls */}
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-1.5 h-2.5 bg-[#7a4e24] rounded-br-sm opacity-75" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-1.5 h-2.5 bg-[#7a4e24] rounded-tr-sm opacity-75" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-1.5 h-2.5 bg-[#7a4e24] rounded-bl-sm opacity-75" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-1.5 h-2.5 bg-[#7a4e24] rounded-tl-sm opacity-75" />

            <div className="w-[52px] h-[52px] rounded-[4px] border-2 border-[#c026d3] bg-[#1a0d07] p-0.5 shrink-0 shadow">
              <SkillIconArt iconKey={getUniqueSkillIconKey(selected)} />
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                  {selected.ultimateName}
                </span>
                <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#140a06]/85 border border-[#f59e0b]/70 text-[9.5px] font-extrabold text-[#fde047] tabular-nums">
                  100 Wrath · {getUniqueSkillDamageType(selected)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[13px] font-extrabold text-white text-stroke-dark tabular-nums">
                <span>
                  Lv.{uniqueLevel}/{selected.level}{' '}
                  <span className="text-[10.5px] text-[#fde047]">(Cap {MAX_UNIQUE_SKILL_LEVEL})</span>
                </span>
                <span>Damage:{Number.isInteger(uniqueDmgPct) ? uniqueDmgPct : uniqueDmgPct.toFixed(1)}%</span>
              </div>
            </div>
          </button>
        </div>

        {/* 2. Active Skills */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border border-[#92713c] bg-[#0f0805]/90">
            <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-none">
              Active Skills
            </span>
            {!unlocks.activeSkills && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-[#450a0a] border border-[#facc15]/80 text-[9.5px] font-black text-[#fde047] leading-none">
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span>{UNLOCK_LABELS.activeSkills}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!unlocks.activeSkills) {
                onAction('show-lock-toast', {
                  message: `Active Skills bloccate: ${UNLOCK_LABELS.activeSkills} (Dungeon Normal)!`,
                });
                return;
              }
              if (activeSkill) {
                setDetailTarget({ kind: 'active' });
              } else {
                setPickerTarget({ kind: 'active' });
              }
            }}
            className={`relative w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-[4px] border-[1.5px] border-[#5f3d20] bg-gradient-to-b from-[#c7ba91] via-[#b8aa7f] to-[#a19266] shadow-[inset_0_1px_0_rgba(255,248,225,0.45),0_3px_8px_rgba(0,0,0,0.55)] transition-all ${
              !unlocks.activeSkills
                ? 'opacity-75 grayscale-[0.55] cursor-not-allowed'
                : 'hover:brightness-105 active:scale-[0.99]'
            }`}
          >
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-1.5 h-2.5 bg-[#7a6432] rounded-br-sm opacity-75" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 w-1.5 h-2.5 bg-[#7a6432] rounded-tr-sm opacity-75" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-1.5 h-2.5 bg-[#7a6432] rounded-bl-sm opacity-75" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 w-1.5 h-2.5 bg-[#7a6432] rounded-tl-sm opacity-75" />

            {!unlocks.activeSkills ? (
              <>
                <div className="w-[52px] h-[52px] rounded-[4px] border-2 border-[#71717a] bg-[#24140d]/95 flex items-center justify-center shrink-0 shadow-inner">
                  <Lock className="w-5 h-5 text-[#fde047]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-extrabold text-white text-stroke-dark">
                    Active Skill Bloccata
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c0d07]/90 border border-[#f5d068] text-[10.5px] font-extrabold text-[#fde047]">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>{UNLOCK_LABELS.activeSkills}</span>
                  </div>
                </div>
              </>
            ) : activeSkill ? (
              <>
                <div className="w-[52px] h-[52px] rounded-[4px] border-2 border-[#c026d3] bg-[#1a0d07] p-0.5 shrink-0 shadow">
                  <SkillIconArt iconKey={activeSkill.iconKey} />
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-between gap-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                      {activeSkill.name}
                    </span>
                    <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#0c192c]/90 border border-[#38bdf8]/70 text-[9.5px] font-extrabold text-[#bae6fd] tabular-nums">
                      {activeSkill.chakraCost} Chakra · {activeSkill.damageType}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13px] font-extrabold text-white text-stroke-dark tabular-nums">
                    <span>
                      Lv.{activeSkill.level}{' '}
                      <span className="text-[10.5px] text-[#fde047]">(Cap {MAX_ACTIVE_SKILL_LEVEL})</span>
                    </span>
                    <span>
                      Damage:
                      {(() => {
                        const pct = getActiveSkillDamagePct(activeSkill, activeSkill.level);
                        return Number.isInteger(pct) ? pct : pct.toFixed(1);
                      })()}
                      %
                    </span>
                  </div>
                  {selectedCombatStats.chakra < activeSkill.chakraCost && (
                    <div className="text-[9.5px] font-extrabold text-[#fef08a] bg-[#451a03]/85 border border-[#f59e0b]/70 rounded px-1.5 py-0.5 leading-tight">
                      Chakra Max insufficiente per il cast in battaglia ({selectedCombatStats.chakra}/{activeSkill.chakraCost})
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="w-[52px] h-[52px] rounded-[4px] border-2 border-[#a1a1aa] bg-gradient-to-b from-[#44403c] to-[#292524] flex items-center justify-center shrink-0 shadow-inner">
                  <span className="text-lg font-extrabold text-stone-300/75">+</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-extrabold text-white text-stroke-dark">
                    Aggiungi Active Skill
                  </div>
                  <div className="text-[10.5px] font-bold text-[#fef3c7]/90 text-stroke-dark">
                    Tocca per scegliere una tecnica attiva
                  </div>
                </div>
              </>
            )}
          </button>
        </div>

        {/* 3. Passive Skills (2 Slots: 300 Gold & 1000 Gold) */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border border-[#92713c] bg-[#0f0805]/90">
            <span className="text-[14.5px] font-extrabold text-white text-stroke-dark leading-none">
              Passive Skills
            </span>
            {!unlocks.passiveSkills && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-[#450a0a] border border-[#facc15]/80 text-[9.5px] font-black text-[#fde047] leading-none">
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span>{UNLOCK_LABELS.passiveSkills}</span>
              </span>
            )}
          </div>

          {/* Red/Pink & Blue Split Card matching Screenshot 1 */}
          <div
            className={`relative w-full rounded-[4px] border-[1.5px] border-[#5f3d20] overflow-hidden flex items-stretch shadow-[0_3px_8px_rgba(0,0,0,0.55)] min-h-[78px] ${
              !unlocks.passiveSkills ? 'opacity-75 grayscale-[0.55]' : ''
            }`}
          >
            {/* Left Side: Passive Slot 1 (300 Gold) */}
            <button
              type="button"
              onClick={() => {
                if (!unlocks.passiveSkills) {
                  onAction('show-lock-toast', {
                    message: `Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`,
                  });
                  return;
                }
                if (!slot0.unlocked) {
                  setUnlockModalSlot({ slotIndex: 0, cost: 300 });
                } else if (slot0.skill) {
                  setDetailTarget({ kind: 'passive', slotIndex: 0 });
                } else {
                  setPickerTarget({ kind: 'passive', slotIndex: 0 });
                }
              }}
              className="relative flex-[2.1] text-left flex items-center gap-2 px-2.5 py-2 bg-gradient-to-b from-[#e4a3a7] via-[#d88f93] to-[#c47579] border-r-2 border-[#452414]/65 hover:brightness-105 active:scale-[0.99] transition-all"
            >
              {!unlocks.passiveSkills ? (
                <>
                  <div className="w-[50px] h-[50px] rounded-[4px] border-2 border-[#71717a] bg-[#291716]/95 flex items-center justify-center shrink-0 shadow-inner">
                    <Lock className="w-5 h-5 text-[#fde047]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-extrabold text-white text-stroke-dark leading-tight">
                      Passive Slot 1
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c0d07]/90 border border-[#f5d068] text-[10px] font-extrabold text-[#fde047]">
                      <Lock className="w-2.5 h-2.5 shrink-0" />
                      <span>{UNLOCK_LABELS.passiveSkills}</span>
                    </div>
                  </div>
                </>
              ) : !slot0.unlocked ? (
                <>
                  <div className="w-[50px] h-[50px] rounded-[4px] border-2 border-[#71717a] bg-[#291716]/90 flex items-center justify-center shrink-0 shadow-inner">
                    <Lock className="w-5 h-5 text-[#fde047]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-extrabold text-white text-stroke-dark leading-tight">
                      Passive Slot 1
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1c0d07]/90 border border-[#f5d068] text-[11px] font-extrabold text-[#fde047] tabular-nums">
                      <GoldCoinIcon className="w-3.5 h-3.5" />
                      300 Gold · Unlock
                    </div>
                  </div>
                </>
              ) : slot0.skill ? (
                <>
                  <div className="w-[50px] h-[50px] rounded-[4px] border-2 border-[#f59e0b] bg-[#1a0d07] p-0.5 shrink-0 shadow">
                    <SkillIconArt iconKey={slot0.skill.iconKey} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-extrabold text-white text-stroke-dark leading-tight truncate">
                      {slot0.skill.name}
                    </div>
                    <div className="text-[12px] font-extrabold text-white text-stroke-dark tabular-nums mt-0.5">
                      Lv.{slot0.skill.level}{' '}
                      <span className="text-[10px] text-[#fde047]">
                        ({Math.round(slot0.skill.procChance * 100)}%)
                      </span>
                    </div>
                    <div className="text-[9.5px] font-extrabold text-[#fef3c7] text-stroke-dark truncate tabular-nums">
                      {getPassiveSkillStatBonusRows(slot0.skill, slot0.skill.level)
                        .map((r) => `${r.label} +${r.value.toLocaleString('it-IT')}`)
                        .join(' · ')}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-[50px] h-[50px] rounded-[4px] border-2 border-[#d4d4d8] bg-[#3b201e]/85 flex items-center justify-center shrink-0">
                    <span className="text-lg font-extrabold text-white">+</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-extrabold text-white text-stroke-dark leading-tight">
                      Passive Slot 1
                    </div>
                    <div className="text-[10.5px] font-bold text-[#fef3c7] text-stroke-dark">
                      Tocca per equipaggiare
                    </div>
                  </div>
                </>
              )}
            </button>

            {/* Right Side: Passive Slot 2 (1000 Gold) */}
            <button
              type="button"
              onClick={() => {
                if (!unlocks.passiveSkills) {
                  onAction('show-lock-toast', {
                    message: `Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`,
                  });
                  return;
                }
                if (!slot1.unlocked) {
                  setUnlockModalSlot({ slotIndex: 1, cost: 1000 });
                } else if (slot1.skill) {
                  setDetailTarget({ kind: 'passive', slotIndex: 1 });
                } else {
                  setPickerTarget({ kind: 'passive', slotIndex: 1 });
                }
              }}
              className="relative flex-1 flex flex-col items-center justify-center px-1.5 py-1.5 bg-gradient-to-b from-[#9dc4de] via-[#8ab3cf] to-[#749ec0] hover:brightness-105 active:scale-[0.99] transition-all"
            >
              {!unlocks.passiveSkills ? (
                <>
                  <div className="w-[46px] h-[46px] rounded-[4px] border-2 border-[#71717a] bg-[#17212b]/95 flex items-center justify-center shadow-inner">
                    <Lock className="w-5 h-5 text-[#fde047]" />
                  </div>
                  <div className="mt-0.5 text-[9px] font-black text-[#fde047] text-stroke-dark leading-tight text-center">
                    {UNLOCK_LABELS.passiveSkills}
                  </div>
                </>
              ) : !slot1.unlocked ? (
                <>
                  <div className="w-[46px] h-[46px] rounded-[4px] border-2 border-[#71717a] bg-[#17212b]/90 flex items-center justify-center shadow-inner">
                    <Lock className="w-5 h-5 text-[#fde047]" />
                  </div>
                  <div className="mt-0.5 flex items-center gap-0.5 text-[11px] font-extrabold text-[#fde047] text-stroke-dark tabular-nums">
                    <GoldCoinIcon className="w-3.5 h-3.5" />
                    <span>1000</span>
                  </div>
                </>
              ) : slot1.skill ? (
                <>
                  <div className="w-[46px] h-[46px] rounded-[4px] border-2 border-[#f59e0b] bg-[#1a0d07] p-0.5 shadow">
                    <SkillIconArt iconKey={slot1.skill.iconKey} />
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-extrabold text-white text-stroke-dark tabular-nums leading-none">
                    Lv.{slot1.skill.level}
                  </div>
                </>
              ) : (
                <>
                  <div className="w-[46px] h-[46px] rounded-[4px] border-2 border-[#e2e8f0] bg-[#1e293b]/80 flex items-center justify-center">
                    <span className="text-lg font-extrabold text-white">+</span>
                  </div>
                  <div className="mt-0.5 text-[10px] font-extrabold text-white text-stroke-dark leading-none">
                    Slot 2
                  </div>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Lower Horizontal Scroll Selector Bar */}
      <div className="relative z-10 mt-1 flex items-center">
        <ScrollRollerCap />

        <div className="relative flex-1 -ml-2 pl-2 pr-1 h-[74px] bg-gradient-to-b from-[#2b1a10]/95 via-[#180d07]/95 to-[#28160c]/95 border-y-[1.5px] border-r-[1.5px] border-[#b8924d] rounded-r-[4px] flex items-center justify-between gap-1 shadow-md">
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
                  className={`relative h-[62px] rounded-[4px] border-2 ${levelBorder} overflow-visible bg-[#140a06] transition-transform duration-150 hover:brightness-110 active:scale-95 ${
                    isSelected ? 'ring-2 ring-[#ffedd5] shadow-[0_0_12px_rgba(251,146,60,0.8)]' : ''
                  }`}
                >
                  <div className="w-full h-full overflow-hidden rounded-[2px] relative">
                    <NinjaPortraitArt artKey={n.artKey} imageUrl={n.imageUrl} alt={n.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35 pointer-events-none" />

                    <span className="absolute top-0.5 left-1 font-condensed text-[13px] font-extrabold text-[#fde047] leading-none text-stroke-dark tabular-nums">
                      Lv{n.level}
                    </span>

                    {isInWar && (
                      <span className="absolute top-0.5 right-0.5 text-[10px] font-extrabold italic text-red-500 leading-none text-stroke-dark rotate-[-10deg]">
                        War
                      </span>
                    )}

                    <span className="absolute bottom-0.5 left-0.5 right-0.5 text-[9.5px] font-extrabold text-white leading-[1.05] text-center line-clamp-2 text-stroke-dark">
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

      {/* Help Modal */}
      {helpOpen && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[330px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">Skill Guide</h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 space-y-2 text-xs text-amber-100 leading-relaxed">
              <p>
                <span className="font-extrabold text-[#fde047]">• Unique Skill (100 Wrath):</span> Si attiva a <span className="text-amber-300 font-bold">100 Wrath</span> (inizia a 40, +40 a fine turno, resetta a 0 dopo il lancio) e ha priorità assoluta sull&apos;Active Skill.
              </p>
              <p>
                <span className="font-extrabold text-[#fde047]">• Active Skill (Chakra):</span> Richiede il costo in <span className="text-sky-300 font-bold">Chakra</span> indicato. Nel turno in cui viene lanciata, la carta non recupera Chakra.
              </p>
              <p>
                <span className="font-extrabold text-[#fde047]">• Passive Skills:</span> Bonus flat sempre attivi e trigger speciali in battaglia (max 1×/battaglia), livello condiviso account <span className="text-emerald-300 font-bold">Lv.1–100</span> con Chakra Stone. I 2 slot sono sbloccabili con <span className="text-[#fde047] font-bold">300 Gold</span> (Slot 1) e <span className="text-[#fde047] font-bold">1000 Gold</span> (Slot 2).
              </p>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-full gold-action-btn rounded py-2 font-extrabold mt-1"
              >
                Ho capito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unlock Passive Slot Modal (300 Gold / 1000 Gold) */}
      {unlockModalSlot && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[325px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                Sblocca Passive Slot {unlockModalSlot.slotIndex + 1}
              </h2>
              <button
                type="button"
                onClick={() => setUnlockModalSlot(null)}
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 space-y-3 text-xs text-amber-100">
              <p className="leading-relaxed">
                Vuoi sbloccare il <span className="font-extrabold text-white">Passive Slot {unlockModalSlot.slotIndex + 1}</span> su{' '}
                <span className="font-extrabold text-[#fde047]">{selected.shortName ?? selected.name}</span>?
              </p>
              <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 flex items-center justify-between tabular-nums">
                <span className="font-bold text-amber-200/85">Costo Sblocco:</span>
                <span className="inline-flex items-center gap-1.5 font-extrabold text-[#fde047] text-sm">
                  <GoldCoinIcon className="w-4 h-4" />
                  {unlockModalSlot.cost} Gold
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-amber-200/80 tabular-nums">
                <span>Gold Attuali:</span>
                <span className={state.gold >= unlockModalSlot.cost ? 'text-emerald-300' : 'text-red-400'}>
                  {state.gold} Gold
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setUnlockModalSlot(null)}
                  className="hud-plate rounded py-2 font-extrabold text-amber-200"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAction('unlock-passive-slot', {
                      ninjaId: selected.id,
                      slotIndex: unlockModalSlot.slotIndex,
                    });
                    setUnlockModalSlot(null);
                  }}
                  className="gold-action-btn rounded py-2 font-extrabold"
                >
                  Sblocca ({unlockModalSlot.cost} Gold)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active / Passive Skill Picker Modal inside Overview View */}
      {pickerTarget && (
        <SkillPickerModal
          state={state}
          ninja={selected}
          pickerTarget={pickerTarget}
          onClose={() => setPickerTarget(null)}
          onUnequipActive={() => {
            onAction('unequip-active-skill', { ninjaId: selected.id });
            setPickerTarget(null);
          }}
          onUnequipPassive={(slotIdx) => {
            onAction('unequip-passive-skill', { ninjaId: selected.id, slotIndex: slotIdx });
            setPickerTarget(null);
          }}
          onSelectSkill={(skillId) => {
            onAction('equip-ninja-skill', {
              ninjaId: selected.id,
              kind: pickerTarget.kind,
              slotIndex: pickerTarget.kind === 'passive' ? pickerTarget.slotIndex : 0,
              skillId,
            });
            setPickerTarget(null);
          }}
        />
      )}
    </div>
  );
};

/* Skill Picker Modal shared by Overview & Detail views */
const SkillPickerModal: React.FC<{
  state: GameState;
  ninja: Ninja;
  pickerTarget: { kind: 'active' } | { kind: 'passive'; slotIndex: 0 | 1 };
  onClose: () => void;
  onUnequipActive: () => void;
  onUnequipPassive: (slotIndex: 0 | 1) => void;
  onSelectSkill: (skillId: string) => void;
}> = ({
  state,
  ninja,
  pickerTarget,
  onClose,
  onUnequipActive,
  onUnequipPassive,
  onSelectSkill,
}) => {
  const isActive = pickerTarget.kind === 'active';
  const passiveSlots = normalizePassiveSlots(ninja.passiveSlots, state.ownedPassiveSkills);
  const currentId = isActive
    ? ninja.activeSkill?.id
    : passiveSlots[pickerTarget.slotIndex]?.skill?.id;
  const otherPassiveId = !isActive
    ? passiveSlots[pickerTarget.slotIndex === 0 ? 1 : 0]?.skill?.id
    : undefined;

  const ninjaStats = useMemo(
    () =>
      getCardCombatStats(
        ninja,
        state.equipment,
        state.ownedPassiveSkills,
        state.cursedSeals
      ),
    [ninja, state.equipment, state.ownedPassiveSkills, state.cursedSeals]
  );

  const ownedActiveList = useMemo(() => {
    const ownedMap = state.ownedActiveSkills ?? {};
    const catalogOrder = new Map(ACTIVE_SKILL_CATALOG.map((s, idx) => [s.id, idx]));
    return Object.keys(ownedMap)
      .map((id) => {
        const def = getActiveSkillById(id);
        if (!def) return null;
        return {
          skill: def,
          level: getOwnedActiveSkillLevel(ownedMap, id, 1),
        };
      })
      .filter((x): x is { skill: NonNullable<ReturnType<typeof getActiveSkillById>>; level: number } => Boolean(x))
      .sort((a, b) => (catalogOrder.get(a.skill.id) ?? 999) - (catalogOrder.get(b.skill.id) ?? 999));
  }, [state.ownedActiveSkills]);

  const ownedPassiveList = useMemo(() => {
    const ownedMap = state.ownedPassiveSkills ?? {};
    const catalogOrder = new Map(PASSIVE_SKILL_CATALOG.map((s, idx) => [s.id, idx]));
    return Object.keys(ownedMap)
      .map((id) => {
        const def = getPassiveSkillById(id);
        if (!def) return null;
        return {
          skill: def,
          level: getOwnedPassiveSkillLevel(ownedMap, id, 1),
        };
      })
      .filter((x): x is { skill: NonNullable<ReturnType<typeof getPassiveSkillById>>; level: number } => Boolean(x))
      .sort((a, b) => (catalogOrder.get(a.skill.id) ?? 999) - (catalogOrder.get(b.skill.id) ?? 999));
  }, [state.ownedPassiveSkills]);

  return (
    <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-3">
      <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
          <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
            {isActive
              ? 'Scegli Active Skill'
              : `Scegli Passive Skill (Slot ${pickerTarget.slotIndex + 1})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close skill picker"
            className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-2 max-h-[70vh] overflow-y-auto shinobi-scroll text-xs">
          {isActive
            ? ownedActiveList.length === 0
              ? (
                <div className="text-center py-4 text-amber-200/80 font-bold">
                  Nessuna Active Skill posseduta nell&apos;account.
                </div>
              )
              : ownedActiveList.map(({ skill, level }) => {
                const isEquippedHere = currentId === skill.id;
                const dmgPct = getActiveSkillDamagePct(skill, level);
                const dmgStr = Number.isInteger(dmgPct) ? `${dmgPct}%` : `${dmgPct.toFixed(1)}%`;
                const progress = getActiveSkillBloodlineProgress(ninja, skill);
                const meetsBloodline = meetsActiveSkillBloodlineRequirements(ninja, skill);
                const missingLabels = progress
                  .filter((p) => !p.met)
                  .map((p) => `${p.name} ${p.current}/${p.required}`);
                const chakraInsufficient = ninjaStats.chakra < skill.chakraCost;

                return (
                  <div
                    key={skill.id}
                    className={`bg-[#120905] border rounded p-2 flex items-center gap-2.5 ${
                      isEquippedHere ? 'border-[#f5d068]' : 'border-[#5e4423]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded border-2 border-[#c026d3] bg-[#1e1008] p-0.5 shrink-0">
                      <SkillIconArt iconKey={skill.iconKey} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-white truncate">{skill.name}</span>
                        <span className="text-[10px] font-extrabold text-[#93c5fd] shrink-0 tabular-nums">
                          Lv.{level}/{MAX_ACTIVE_SKILL_LEVEL}
                        </span>
                      </div>
                      <div className="text-[10px] text-amber-100/85 leading-snug">
                        {getActiveSkillDescription(skill, level)}
                      </div>
                      <div className="text-[10px] font-bold text-[#fde047] tabular-nums">
                        DMG: {dmgStr} · {skill.chakraCost} Chakra · {formatActiveSkillBloodlineRequirements(skill)}
                      </div>
                      {!isEquippedHere && !meetsBloodline && missingLabels.length > 0 && (
                        <div className="text-[9.5px] font-extrabold text-[#f87171]">
                          Manca Bloodline: {missingLabels.join(', ')}
                        </div>
                      )}
                      {chakraInsufficient && (isEquippedHere || meetsBloodline) && (
                        <div className="text-[9.5px] font-bold text-[#fbbf24] leading-tight">
                          Chakra Max insufficiente per il cast in battaglia ({ninjaStats.chakra}/{skill.chakraCost})
                        </div>
                      )}
                    </div>
                    {isEquippedHere ? (
                      <button
                        type="button"
                        onClick={onUnequipActive}
                        className="px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 border border-[#fca5a5]/70 bg-gradient-to-b from-[#991b1b] to-[#5f1111] text-white"
                      >
                        Unequip
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!meetsBloodline}
                        onClick={() => onSelectSkill(skill.id)}
                        className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {meetsBloodline ? 'Equip' : missingLabels[0] ?? 'Bloccato'}
                      </button>
                    )}
                  </div>
                );
              })
            : ownedPassiveList.length === 0
              ? (
                <div className="text-center py-4 text-amber-200/80 font-bold">
                  Nessuna Passive Skill posseduta nell&apos;account.
                </div>
              )
              : ownedPassiveList.map(({ skill, level }) => {
                const isEquippedHere = currentId === skill.id;
                const isInOtherSlot = otherPassiveId === skill.id;
                const progress = getActiveSkillBloodlineProgress(ninja, skill);
                const meetsBloodline = meetsActiveSkillBloodlineRequirements(ninja, skill);
                const missingLabels = progress
                  .filter((p) => !p.met)
                  .map((p) => `${p.name} ${p.current}/${p.required}`);
                const statSummary = getPassiveSkillStatBonusRows(skill, level)
                  .map((r) => `${r.label} +${r.value.toLocaleString('it-IT')}`)
                  .join(' · ');

                return (
                  <div
                    key={skill.id}
                    className={`bg-[#120905] border rounded p-2 flex items-center gap-2.5 ${
                      isEquippedHere ? 'border-[#f5d068]' : 'border-[#5e4423]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded border-2 border-[#f59e0b] bg-[#1e1008] p-0.5 shrink-0">
                      <SkillIconArt iconKey={skill.iconKey} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-white truncate">{skill.name}</span>
                        <span className="text-[10px] font-extrabold text-[#93c5fd] shrink-0 tabular-nums">
                          Lv.{level}/{MAX_PASSIVE_SKILL_LEVEL}
                        </span>
                      </div>
                      <div className="text-[10px] text-amber-100/85 leading-snug">
                        {getPassiveSkillDescription(skill, level)}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-300 tabular-nums">
                        {statSummary}
                      </div>
                      <div className="text-[10px] font-bold text-[#fde047] tabular-nums">
                        {getPassiveTriggerLabel(skill.trigger)} ({Math.round(skill.procChance * 100)}%) ·{' '}
                        {formatActiveSkillBloodlineRequirements(skill)}
                      </div>
                      {!isEquippedHere && !isInOtherSlot && !meetsBloodline && missingLabels.length > 0 && (
                        <div className="text-[9.5px] font-extrabold text-[#f87171]">
                          Manca Bloodline: {missingLabels.join(', ')}
                        </div>
                      )}
                    </div>
                    {isEquippedHere ? (
                      <button
                        type="button"
                        onClick={() => onUnequipPassive(pickerTarget.slotIndex)}
                        className="px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 border border-[#fca5a5]/70 bg-gradient-to-b from-[#991b1b] to-[#5f1111] text-white"
                      >
                        Unequip
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isInOtherSlot || !meetsBloodline}
                        onClick={() => onSelectSkill(skill.id)}
                        className="gold-action-btn px-2.5 py-1.5 rounded text-[11px] font-extrabold shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {isInOtherSlot
                          ? 'Altro Slot'
                          : meetsBloodline
                            ? 'Equip'
                            : missingLabels[0] ?? 'Bloccato'}
                      </button>
                    )}
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
};

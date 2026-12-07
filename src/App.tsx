import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ParchmentMapBg } from './components/artwork/GameArt';
import { BottomDock } from './components/BottomDock';
import { HomeView } from './components/HomeView';
import { AuxBottomScreen, GameModal } from './components/screens/AuxScreens';
import { DungeonBattleScreen } from './components/screens/DungeonBattleScreen';
import { EventScreen } from './components/screens/EventScreen';
import {
  getActiveRamenSushiSlot,
  pruneRamenSushiClaimedKeys,
  RAMEN_SUSHI_MEALS,
  RamenSushiMealType,
} from './data/ramenSushiData';
import {
  buildGamabuntaBattleStage,
  GAMABUNTA_MAX_DAILY_ATTEMPTS,
  GAMABUNTA_OPEN_DAYS_LABEL,
  GAMABUNTA_STAMINA_COST,
  GamabuntaBookReward,
  getLocalDateKey as getGamabuntaLocalDateKey,
  isGamabuntaEventOpen,
  normalizeGamabuntaEventState,
} from './data/gamabuntaEventData';
import {
  CardDropSpec,
  createBloodlineStoneDropSpec,
  DungeonScreen,
  DungeonStageDef,
  FragmentDropSpec,
  GearDropSpec,
  isDungeonStageUnlocked,
  ItemDropSpec,
} from './components/screens/DungeonScreen';
import { getGearSellValue, getNinjaSellValue, PackageScreen } from './components/screens/PackageScreen';
import {
  BloodlineScreen,
  BreakthroughScreen,
  EquipmentScreen,
  NinjaScreen,
  NinjaSoulScreen,
  SkillsScreen,
  UpgradeScreen,
} from './components/screens/NinjaScreens';
import { CursedSealFeedback, CursedSealScreen } from './components/screens/CursedSealScreen';
import { MailScreen } from './components/screens/MailScreen';
import { ScrollScreen } from './components/screens/ScrollScreen';
import {
  CHAPTER_1_FORGE_MAIL_ID,
  CHAPTER_7_REWARD_MAIL_ID,
  countUnclaimedOrUnreadMailbox,
  createChapter1ForgeRewardMail,
  createChapter7RewardMail,
  getFeatureUnlocks,
  getFightTheHeroStageUnlockInfo,
  UNLOCK_LABELS,
  UNLOCK_STAGE_KEYS,
} from './utils/unlocks';
import {
  ClanScreen,
  FormationScreen,
  RewardScreen,
  SummonBeastScreen,
  TrainScreen,
} from './components/screens/SquadScreens';
import { TopHud } from './components/TopHud';
import {
  createArmor2Gear,
  createChuninArmorGear,
  createChuninRingGear,
  createClayBirdGear,
  createClayBodyGear,
  createDroppedNinjaCard,
  createGamabuntaGear,
  createGloves2Gear,
  createHandBandagesGear,
  createHeadband2Gear,
  createItachiRingGear,
  createKamuiGear,
  createKunai2Gear,
  createKunaiGear,
  createLeafHeadbandGear,
  createLeafNecklaceGear,
  createLightShurikenGear,
  createMightGuySuitGear,
  createMightyBeltGear,
  createNecklace2Gear,
  createNinjaShoesGear,
  createOrochimaruRingGear,
  createRing2Gear,
  createSacrificeGear,
  createSakuraGlovesGear,
  createShoes2Gear,
  createShukakuBodyGear,
  createShuriken2Gear,
  createSlugGear,
  createSwordOfKusanagiGear,
  createTacticalGlovesGear,
  createTotsukaBladeGear,
  createTsunadeCoatGear,
  createTsunadeNecklaceGear,
  findGearCatalogTemplate,
  getFragmentSummonThreshold,
  INITIAL_GAME_STATE,
  STORAGE_KEY,
} from './data/initialData';
import {
  buildFightTheHeroBattleStage,
  FIGHT_THE_HERO_STAMINA_COST,
  getFightTheHeroStageById,
} from './data/fightTheHeroData';
import {
  applyCursedSealExp,
  CURSED_SEAL_BAG_CAPACITY,
  CURSED_SEAL_MAX_LEVEL,
  CURSED_SEAL_ONE_CLICK_MAX_ATTEMPTS,
  CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS,
  CURSED_SEAL_SUMMON_SANNIN_GOLD,
  CURSED_SEAL_TYPES,
  createCursedSealInstance,
  getBagCursedSeals,
  getCursedSealBonusLabel,
  getCursedSealFodderExp,
  getCursedSealHuntStageConfig,
  getCursedSealName,
  getCursedSealSellValue,
  isCursedSealSlotUnlocked,
  normalizeCursedSealHuntStage,
  rollRandomCursedSealType,
} from './data/cursedSealData';
import {
  ACTIVE_SKILL_POOL,
  CHAKRA_STONES,
  CURSED_SAND_UNIQUE,
  getActiveSkillBloodlineProgress,
  getActiveSkillById,
  getActiveSkillUpgradeCost,
  getOwnedActiveSkillLevel,
  getOwnedPassiveSkillLevel,
  getPassiveSkillById,
  getPassiveSkillUpgradeCost,
  getUniqueSkillIdForNinja,
  getUniqueSkillLevel,
  getUniqueSkillUpgradeCost,
  getUnlockedUniqueSkills,
  GREAT_CURSED_SAND_UNIQUE,
  HAKU_STAGE_2_UNIQUE,
  KAKASHI_STAGE_2_UNIQUE,
  KAKASHI_STAGE_3_UNIQUE,
  MAX_ACTIVE_SKILL_LEVEL,
  MAX_PASSIVE_SKILL_LEVEL,
  MAX_UNIQUE_SKILL_LEVEL,
  meetsActiveSkillBloodlineRequirements,
  NARUTO_STAGE_2_UNIQUE,
  NARUTO_STAGE_3_UNIQUE,
  normalizeOwnedActiveSkills,
  normalizeOwnedPassiveSkills,
  normalizePassiveSlots,
  SAKURA_STAGE_2_UNIQUE,
  SAKURA_STAGE_3_UNIQUE,
  SASUKE_STAGE_2_UNIQUE,
  SASUKE_STAGE_3_UNIQUE,
} from './data/skillsData';
import {
  BLOODLINE_BY_ID,
  BLOODLINE_SLOT_LEVEL_REQUIREMENTS,
  getAvailableBloodlinesForCard,
  getBloodlineSlotStoneCost,
  isBloodlineId,
  normalizeBloodlineSlots,
  rollRandomBloodlineFromPool,
} from './data/bloodlineData';
import {
  buildMineBattleStage,
  calculateMineOresProgress,
  getLocalDateKey,
  getMineShopItemById,
  getMineTierById,
  MINE_ATTACK_STAMINA_COST,
  MINE_BATTLE_HISTORY_LIMIT,
  MINE_DURATION_MS,
  MINE_MAX_DAILY_CAPTURES,
  normalizeMineState,
} from './data/mineData';
import { evaluateTrainRecipe, TRAIN_EVOLUTIONS } from './data/trainData';
import {
  applyExpToNinja,
  EXP_BOOK_BY_ID,
  EXP_BOOK_IDS,
  formatExpNumber,
  normalizeExpBooksInventory,
} from './data/expBooksData';
import {
  ExpBookInventory,
  ForgeStoneKey,
  GameState,
  GearPiece,
  MailItem,
  MineTierId,
  ModalType,
  Ninja,
  NinjaSoul,
  ScreenRoute,
  SecretScroll,
  TrainRoll,
} from './types/game';
import {
  applyNinjaExp,
  canCardEquipGear,
  computeTotalCombatPower,
  formatSilver,
  GEAR_MAX_REFINE_LEVEL,
  getCardIdentityKey,
  getEligibleRefineCopies,
  getEnhanceCosts,
  getEvolutionStageConfig,
  getGearForgeUpgradeCost,
  getGearRefineCost,
  getNinjaDerivedStats,
  getNinjaMaxLevel,
  MAX_GEAR_LEVEL,
  normalizeGearRefineLevel,
} from './utils/combatPower';
import { playSfx } from './utils/sound';
import {
  applyStaminaRegen,
  buildFreshInitialState,
  loadSavedState,
  MAX_NATURAL_STAMINA,
  STAMINA_REGEN_POLL_MS,
  syncStaminaRegenTimestamp,
} from './utils/saveMigrations';

const PUG_TIPS = [
  'Pakkun: Pair Itachi Crimson & Susanoo Duo in Formation for +14% Uchiha Bond!',
  'Pakkun: Tap Reward to claim free Gold, Silver & Tsunade Fragments!',
  'Pakkun: Feed Kurama in Summon Beast to massively boost total Combat Power!',
  'Pakkun: Upgrade Clan Tech in Clan Hall — it buffs every ninja in your squad!',
  'Pakkun: Roll Elite Training in Train and only Keep positive attribute gains!',
];

const NINJA_SECTION_ROUTES: readonly ScreenRoute[] = [
  'ninja',
  'equipment',
  'skills',
  'bloodline',
  'cursed-seal',
];

function getDefaultActiveFormationNinjaId(gameState: GameState): string {
  const activeSlots = gameState.formations[gameState.activeFormIndex] ?? [];
  const ownedIds = new Set(gameState.ninjas.filter((n) => n.owned).map((n) => n.id));
  const firstActiveId = activeSlots
    .slice(0, 6)
    .find((id): id is string => Boolean(id) && ownedIds.has(id));
  if (firstActiveId) return firstActiveId;
  return gameState.ninjas.find((n) => n.owned)?.id ?? gameState.ninjas[0]?.id ?? '';
}

export default function App() {
  const [state, setState] = useState<GameState>(loadSavedState);
  const stateRef = useRef<GameState>(state);
  stateRef.current = state;
  const [activeScreen, setActiveScreen] = useState<ScreenRoute>('home');
  const [selectedNinjaId, setSelectedNinjaId] = useState<string>(() =>
    getDefaultActiveFormationNinjaId(state)
  );
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [activeBattleStage, setActiveBattleStage] = useState<DungeonStageDef | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const tipIndexRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const tickStaminaRegen = () => {
      setState((prev) => {
        const now = Date.now();
        if (prev.stamina >= MAX_NATURAL_STAMINA) {
          if (prev.lastStaminaRegenAt !== null || prev.maxStamina !== MAX_NATURAL_STAMINA) {
            return { ...prev, maxStamina: MAX_NATURAL_STAMINA, lastStaminaRegenAt: null };
          }
          return prev;
        }
        const next = applyStaminaRegen(prev.stamina, prev.lastStaminaRegenAt, now);
        if (
          next.stamina === prev.stamina &&
          next.lastStaminaRegenAt === prev.lastStaminaRegenAt &&
          prev.maxStamina === MAX_NATURAL_STAMINA
        ) {
          return prev;
        }
        return {
          ...prev,
          maxStamina: MAX_NATURAL_STAMINA,
          stamina: next.stamina,
          lastStaminaRegenAt: next.lastStaminaRegenAt,
        };
      });
    };
    const intervalId = window.setInterval(tickStaminaRegen, STAMINA_REGEN_POLL_MS);
    return () => window.clearInterval(intervalId);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const combatPower = useMemo(() => computeTotalCombatPower(state), [state]);
  const unclaimedRewardsCount = useMemo(
    () => state.rewards.filter((r) => !r.claimed && r.requirementMet).length,
    [state.rewards]
  );
  const unreadMailsCount = useMemo(
    () => countUnclaimedOrUnreadMailbox(state.mailbox),
    [state.mailbox]
  );

  const handleNavigate = useCallback(
    (route: ScreenRoute, ninjaId?: string) => {
      const unlocks = getFeatureUnlocks(stateRef.current.dungeonStars);
      if (route === 'bloodline' && !unlocks.bloodline) {
        playSfx('error', stateRef.current.soundEnabled);
        showToast(`Bloodline bloccato: ${UNLOCK_LABELS.bloodline} (Dungeon Normal)!`);
        return;
      }
      if (route === 'cursed-seal' && !unlocks.cursedSeal) {
        playSfx('error', stateRef.current.soundEnabled);
        showToast(`Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`);
        return;
      }
      if (route === 'scroll' && !unlocks.activeSkills) {
        playSfx('error', stateRef.current.soundEnabled);
        showToast(`Scroll / Active Skills bloccato: ${UNLOCK_LABELS.activeSkills} (Dungeon Normal)!`);
        return;
      }

      playSfx('click', stateRef.current.soundEnabled);
      if (ninjaId) {
        setSelectedNinjaId(ninjaId);
      } else if (route === 'ninja' && !NINJA_SECTION_ROUTES.includes(activeScreen)) {
        const defaultId = getDefaultActiveFormationNinjaId(stateRef.current);
        if (defaultId) setSelectedNinjaId(defaultId);
      }
      setActiveScreen(route);
    },
    [activeScreen, showToast]
  );

  const handleOpenModal = useCallback(
    (modal: ModalType) => {
      if (modal === 'mail') {
        handleNavigate('mail');
        return;
      }
      playSfx('click', state.soundEnabled);
      setActiveModal(modal);
    },
    [state.soundEnabled, handleNavigate]
  );

  const handleUpgradeNinjaWithExpBooks = useCallback(
    (ninjaId: string, bookCounts: Partial<ExpBookInventory>) => {
      setState((prev) => {
        const sfx = prev.soundEnabled;
        const target = prev.ninjas.find((n) => n.id === ninjaId && n.owned);
        if (!target) {
          playSfx('error', sfx);
          return prev;
        }
        const maxLevel = getNinjaMaxLevel(target);
        if (target.level >= maxLevel) {
          playSfx('error', sfx);
          showToast(`${target.shortName ?? target.name} ha già raggiunto il livello massimo!`);
          return prev;
        }

        const currentBooks = normalizeExpBooksInventory(prev.expBooks);
        const nextBooks: ExpBookInventory = { ...currentBooks };
        let totalBooksUsed = 0;
        let totalExpGained = 0;

        for (const bookId of EXP_BOOK_IDS) {
          const qty = Math.floor(Number(bookCounts[bookId] ?? 0) || 0);
          if (qty <= 0) continue;
          if (qty > currentBooks[bookId]) {
            playSfx('error', sfx);
            showToast(`${EXP_BOOK_BY_ID[bookId].name} insufficienti!`);
            return prev;
          }
          nextBooks[bookId] = currentBooks[bookId] - qty;
          totalBooksUsed += qty;
          totalExpGained += qty * EXP_BOOK_BY_ID[bookId].expValue;
        }

        if (totalBooksUsed <= 0 || totalExpGained <= 0) {
          return prev;
        }

        const updatedNinja = applyExpToNinja(target, totalExpGained);
        const leveledUp = updatedNinja.level > target.level;
        playSfx(leveledUp ? 'breakthrough' : 'upgrade', sfx);
        showToast(
          leveledUp
            ? `${target.shortName ?? target.name} +${formatExpNumber(totalExpGained)} EXP (Lv.${target.level} → Lv.${updatedNinja.level})`
            : `${target.shortName ?? target.name} +${formatExpNumber(totalExpGained)} EXP`
        );

        return {
          ...prev,
          expBooks: nextBooks,
          ninjas: prev.ninjas.map((n) => (n.id === ninjaId ? updatedNinja : n)),
        };
      });
    },
    [showToast]
  );

  const handleSwitchForm = useCallback(() => {
    playSfx('switch', state.soundEnabled);
    setState((prev) => {
      const nextIdx = (prev.activeFormIndex + 1) % prev.formations.length;
      showToast(`Switched to Formation ${nextIdx + 1}`);
      return { ...prev, activeFormIndex: nextIdx };
    });
  }, [showToast, state.soundEnabled]);

  const handlePugClick = useCallback(() => {
    playSfx('bark', state.soundEnabled);
    const tip = PUG_TIPS[tipIndexRef.current % PUG_TIPS.length];
    tipIndexRef.current += 1;
    showToast(tip);
  }, [showToast, state.soundEnabled]);

  const handleAction = useCallback(
    (action: string, payload?: Record<string, unknown>) => {
      const sfx = state.soundEnabled;

      switch (action) {
        case 'recruit-ninja': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target || target.owned || target.fragments < target.fragmentsNeeded) return prev;
            playSfx('breakthrough', sfx);
            showToast(`Recruited ${target.name}!`);
            return {
              ...prev,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId
                  ? { ...n, owned: true, level: 0, fragments: n.fragments - n.fragmentsNeeded }
                  : n
              ),
            };
          });
          break;
        }

        case 'level-up-ninja': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const requestedTimes = Math.max(1, Number(payload?.times ?? 1));
          const silverCost = Number(payload?.silverCost ?? 15000);
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const maxLv = getNinjaMaxLevel(target);
            if (target.level >= maxLv) {
              playSfx('error', sfx);
              showToast(`${target.name} ha già raggiunto il livello massimo (${maxLv})!`);
              return prev;
            }
            const actualTimes = Math.min(requestedTimes, maxLv - target.level);
            const effectiveSilverCost = Math.round((silverCost / requestedTimes) * actualTimes);
            if (prev.silver < effectiveSilverCost || prev.inventory.expScrolls < actualTimes) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('upgrade', sfx);
            showToast(`${target.name} salito a Lv.${target.level + actualTimes}!`);
            return {
              ...prev,
              silver: prev.silver - effectiveSilverCost,
              inventory: {
                ...prev.inventory,
                expScrolls: prev.inventory.expScrolls - actualTimes,
              },
              ninjas: prev.ninjas.map((n) => {
                if (n.id !== ninjaId) return n;
                const nextLvl = Math.min(maxLv, n.level + actualTimes);
                return { ...n, level: nextLvl, xp: nextLvl >= maxLv ? 0 : (n.xp ?? 0) };
              }),
            };
          });
          break;
        }

        case 'ascend-star': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const silverCost = Number(payload?.silverCost ?? 65000);
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target || target.stars >= 6 || target.fragments < target.fragmentsNeeded || prev.silver < silverCost) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('breakthrough', sfx);
            showToast(`${target.name} ascended to ★${target.stars + 1}!`);
            return {
              ...prev,
              silver: prev.silver - silverCost,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId
                  ? {
                      ...n,
                      stars: n.stars + 1,
                      fragments: n.fragments - n.fragmentsNeeded,
                      fragmentsNeeded: n.fragmentsNeeded + 20,
                    }
                  : n
              ),
            };
          });
          break;
        }

        case 'equip-gear': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const gearId = String(payload?.gearId ?? '');
          setState((prev) => {
            const target = (prev.equipment ?? []).find((g) => g.id === gearId);
            const ninja = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target || !ninja) return prev;
            if (!canCardEquipGear(ninja, target)) {
              playSfx('error', sfx);
              const ownerLabel =
                target.uniqueOwnerLabel ??
                target.uniqueOwnerKeys?.join(' / ') ??
                target.uniqueOwnerKey;
              showToast(`${target.name} è un Unique Equipment esclusivo per ${ownerLabel}!`);
              return prev;
            }
            if (target.equippedTo && target.equippedTo !== ninjaId) {
              const owner = prev.ninjas.find((n) => n.id === target.equippedTo);
              playSfx('error', sfx);
              showToast(`${target.name} è già equipaggiato su ${owner?.shortName ?? owner?.name ?? 'un altro ninja'}!`);
              return prev;
            }
            playSfx('switch', sfx);
            showToast(`${target.name} equipaggiato su ${ninja.shortName ?? ninja.name}!`);
            return {
              ...prev,
              equipment: (prev.equipment ?? []).map((g) => {
                if (g.id === gearId) {
                  return { ...g, equipped: true, equippedTo: ninjaId };
                }
                if (g.equippedTo === ninjaId && g.slotKey === target.slotKey) {
                  return { ...g, equipped: false, equippedTo: null };
                }
                return g;
              }),
            };
          });
          break;
        }

        case 'toggle-equip-gear': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const gearId = String(payload?.gearId ?? '');
          setState((prev) => {
            const target = (prev.equipment ?? []).find((g) => g.id === gearId);
            const ninja = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const isUnequipping = target.equippedTo === ninjaId;
            if (!isUnequipping && ninja && !canCardEquipGear(ninja, target)) {
              playSfx('error', sfx);
              const ownerLabel =
                target.uniqueOwnerLabel ??
                target.uniqueOwnerKeys?.join(' / ') ??
                target.uniqueOwnerKey;
              showToast(`${target.name} è un Unique Equipment esclusivo per ${ownerLabel}!`);
              return prev;
            }
            if (!isUnequipping && target.equippedTo && target.equippedTo !== ninjaId) {
              const owner = prev.ninjas.find((n) => n.id === target.equippedTo);
              playSfx('error', sfx);
              showToast(`${target.name} è già equipaggiato su ${owner?.shortName ?? owner?.name ?? 'un altro ninja'}!`);
              return prev;
            }
            playSfx('switch', sfx);
            showToast(isUnequipping ? `${target.name} rimosso.` : `${target.name} equipaggiato!`);
            return {
              ...prev,
              equipment: (prev.equipment ?? []).map((g) => {
                if (g.id === gearId) {
                  return {
                    ...g,
                    equipped: !isUnequipping,
                    equippedTo: isUnequipping ? null : ninjaId,
                  };
                }
                if (!isUnequipping && g.equippedTo === ninjaId && g.slotKey === target.slotKey) {
                  return { ...g, equipped: false, equippedTo: null };
                }
                return g;
              }),
            };
          });
          break;
        }

        case 'equip-all-gear': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            const ninja = prev.ninjas.find((n) => n.id === ninjaId);
            if (!ninja) return prev;
            const occupiedSlots = new Set(
              (prev.equipment ?? [])
                .filter((g) => g.equippedTo === ninjaId && g.slotKey)
                .map((g) => g.slotKey!)
            );
            let added = 0;
            const nextEquipment = (prev.equipment ?? []).map((g) => {
              if (
                !g.equippedTo &&
                g.slotKey &&
                !occupiedSlots.has(g.slotKey) &&
                canCardEquipGear(ninja, g)
              ) {
                occupiedSlots.add(g.slotKey);
                added += 1;
                return { ...g, equipped: true, equippedTo: ninjaId };
              }
              return g;
            });
            if (added === 0) {
              playSfx('error', sfx);
              showToast('Nessun equipaggiamento libero disponibile per gli slot vuoti!');
              return prev;
            }
            playSfx('breakthrough', sfx);
            showToast(`Equipaggiati ${added} oggetti liberi!`);
            return {
              ...prev,
              equipment: nextEquipment,
            };
          });
          break;
        }

        case 'equipment-action': {
          const gearId = String(payload?.gearId ?? '');
          const mode = String(payload?.mode ?? 'enhance') as 'enhance' | 'refine' | 'polish' | 'embed' | 'awake';
          setState((prev) => {
            const targetGear = (prev.equipment ?? []).find((g) => g.id === gearId);
            if (!targetGear) return prev;
            const gearMaxLevel = targetGear.maxLevel ?? MAX_GEAR_LEVEL;
            if (mode === 'enhance') {
              if (targetGear.level >= gearMaxLevel) {
                playSfx('error', sfx);
                showToast(`${targetGear.name} ha raggiunto il livello massimo (Lv.${gearMaxLevel})!`);
                return prev;
              }
              const forgeCost = getGearForgeUpgradeCost(targetGear.level);
              if (!forgeCost) {
                playSfx('error', sfx);
                return prev;
              }
              const ownedStones = prev.inventory[forgeCost.stoneKey] ?? 0;
              if (ownedStones < forgeCost.quantity) {
                playSfx('error', sfx);
                showToast(`${forgeCost.stoneName} insufficienti (${ownedStones}/${forgeCost.quantity})!`);
                return prev;
              }
              playSfx('upgrade', sfx);
              showToast(
                `${targetGear.name} potenziato a Lv.${targetGear.level + 1} (-${forgeCost.quantity} ${forgeCost.stoneName})!`
              );
              return {
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [forgeCost.stoneKey]: ownedStones - forgeCost.quantity,
                },
                equipment: (prev.equipment ?? []).map((g) =>
                  g.id === gearId ? { ...g, level: g.level + 1 } : g
                ),
              };
            }
            if (mode === 'refine') {
              const currentRefine = normalizeGearRefineLevel(targetGear.refineLevel);
              const refineStep = getGearRefineCost(currentRefine);
              if (!refineStep) {
                playSfx('error', sfx);
                showToast(`${targetGear.name} è già al Refine massimo (+${GEAR_MAX_REFINE_LEVEL})!`);
                return prev;
              }
              if (prev.silver < refineStep.silverCost) {
                playSfx('error', sfx);
                showToast(`Silver insufficienti (${formatSilver(prev.silver)}/${formatSilver(refineStep.silverCost)})!`);
                return prev;
              }
              const eligibleCopies = getEligibleRefineCopies(
                targetGear,
                prev.equipment ?? [],
                findGearCatalogTemplate
              );
              if (eligibleCopies.length < refineStep.copiesRequired) {
                playSfx('error', sfx);
                showToast(
                  `Servono ${refineStep.copiesRequired} copie libere +0 (${eligibleCopies.length}/${refineStep.copiesRequired})!`
                );
                return prev;
              }
              const consumedIds = new Set(
                eligibleCopies.slice(0, refineStep.copiesRequired).map((c) => c.id)
              );
              playSfx('breakthrough', sfx);
              showToast(
                `${targetGear.name} raffinato a +${refineStep.nextLevel} (+${refineStep.bonusPct}% stats)!`
              );
              return {
                ...prev,
                silver: prev.silver - refineStep.silverCost,
                equipment: (prev.equipment ?? [])
                  .filter((g) => !consumedIds.has(g.id))
                  .map((g) => (g.id === gearId ? { ...g, refineLevel: refineStep.nextLevel } : g)),
              };
            }
            if (mode === 'polish' && prev.silver < 12000) {
              playSfx('error', sfx);
              return prev;
            }
            if (mode === 'embed' && prev.inventory.soulDust < 40) {
              playSfx('error', sfx);
              return prev;
            }
            if (mode === 'awake' && prev.inventory.breakthroughStones < 2) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx(mode === 'awake' ? 'breakthrough' : 'upgrade', sfx);
            const labels: Record<Exclude<typeof mode, 'enhance' | 'refine'>, string> = {
              polish: 'Polish completato (+ATK/DEF)!',
              embed: 'Chakra Jade incastonata!',
              awake: 'Awake risvegliato (+25% bonus)!',
            };
            showToast(labels[mode]);
            return {
              ...prev,
              silver: mode === 'polish' ? prev.silver - 12000 : prev.silver,
              inventory: {
                ...prev.inventory,
                soulDust: mode === 'embed' ? prev.inventory.soulDust - 40 : prev.inventory.soulDust,
                breakthroughStones:
                  mode === 'awake' ? prev.inventory.breakthroughStones - 2 : prev.inventory.breakthroughStones,
              },
              equipment: (prev.equipment ?? []).map((g) => {
                if (g.id !== gearId) return g;
                if (mode === 'polish') return { ...g, polishLevel: (g.polishLevel ?? 0) + 1 };
                if (mode === 'embed') return { ...g, embedLevel: (g.embedLevel ?? 0) + 1 };
                return { ...g, awakeLevel: (g.awakeLevel ?? 0) + 1 };
              }),
            };
          });
          break;
        }

        case 'refine-gear': {
          const gearId = String(payload?.gearId ?? '');
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).refine) {
              playSfx('error', sfx);
              showToast(`Refine bloccato: ${UNLOCK_LABELS.refine} (Dungeon Normal)!`);
              return prev;
            }
            const equipmentList = prev.equipment ?? [];
            const targetGear = equipmentList.find((g) => g.id === gearId);
            if (!targetGear) return prev;

            const currentRefine = normalizeGearRefineLevel(targetGear.refineLevel);
            const refineStep = getGearRefineCost(currentRefine);
            if (!refineStep) {
              playSfx('error', sfx);
              showToast(`${targetGear.name} è già al Refine massimo (+${GEAR_MAX_REFINE_LEVEL})!`);
              return prev;
            }

            if (prev.silver < refineStep.silverCost) {
              playSfx('error', sfx);
              showToast(
                `Silver insufficienti (${formatSilver(prev.silver)}/${formatSilver(refineStep.silverCost)})!`
              );
              return prev;
            }

            const eligibleCopies = getEligibleRefineCopies(
              targetGear,
              equipmentList,
              findGearCatalogTemplate
            );
            if (eligibleCopies.length < refineStep.copiesRequired) {
              playSfx('error', sfx);
              showToast(
                `Copie libere +0 insufficienti (${eligibleCopies.length}/${refineStep.copiesRequired})!`
              );
              return prev;
            }

            const consumedIds = new Set(
              eligibleCopies.slice(0, refineStep.copiesRequired).map((c) => c.id)
            );
            playSfx('breakthrough', sfx);
            showToast(
              `${targetGear.name} raffinato a +${refineStep.nextLevel} (+${refineStep.bonusPct}% stats)!`
            );
            return {
              ...prev,
              silver: prev.silver - refineStep.silverCost,
              equipment: equipmentList
                .filter((g) => !consumedIds.has(g.id))
                .map((g) => (g.id === gearId ? { ...g, refineLevel: refineStep.nextLevel } : g)),
            };
          });
          break;
        }

        case 'enhance-gear': {
          const gearId = String(payload?.gearId ?? '');
          const currency = payload?.currency === 'gold' ? 'gold' : 'forge';
          setState((prev) => {
            const targetGear = (prev.equipment ?? []).find((g) => g.id === gearId);
            if (!targetGear) return prev;

            const gearMaxLevel = targetGear.maxLevel ?? MAX_GEAR_LEVEL;
            if (targetGear.level >= gearMaxLevel) {
              playSfx('error', sfx);
              showToast(`${targetGear.name} ha raggiunto il livello massimo (Lv.${gearMaxLevel})!`);
              return prev;
            }

            if (currency === 'gold') {
              const { goldCost } = getEnhanceCosts(targetGear);
              if (prev.gold < goldCost) {
                playSfx('error', sfx);
                showToast('Gold insufficienti!');
                return prev;
              }
              playSfx('breakthrough', sfx);
              showToast(
                `${targetGear.name} Gold Enhanced a Lv.${targetGear.level + 1} (-${goldCost} Gold)!`
              );
              return {
                ...prev,
                gold: prev.gold - goldCost,
                spendGoldProgress: prev.spendGoldProgress + goldCost,
                equipment: (prev.equipment ?? []).map((g) =>
                  g.id === gearId ? { ...g, level: g.level + 1 } : g
                ),
              };
            }

            const forgeCost = getGearForgeUpgradeCost(targetGear.level);
            if (!forgeCost) {
              playSfx('error', sfx);
              showToast(`${targetGear.name} ha raggiunto il livello massimo (Lv.${gearMaxLevel})!`);
              return prev;
            }
            const ownedStones = prev.inventory[forgeCost.stoneKey] ?? 0;
            if (ownedStones < forgeCost.quantity) {
              playSfx('error', sfx);
              showToast(
                `${forgeCost.stoneName} insufficienti (${ownedStones}/${forgeCost.quantity})!`
              );
              return prev;
            }
            playSfx('upgrade', sfx);
            showToast(
              `${targetGear.name} potenziato a Lv.${targetGear.level + 1} (-${forgeCost.quantity} ${forgeCost.stoneName})!`
            );
            return {
              ...prev,
              inventory: {
                ...prev.inventory,
                [forgeCost.stoneKey]: ownedStones - forgeCost.quantity,
              },
              equipment: (prev.equipment ?? []).map((g) =>
                g.id === gearId ? { ...g, level: g.level + 1 } : g
              ),
            };
          });
          break;
        }

        case 'refine-scroll': {
          const scrollId = String(payload?.scrollId ?? '');
          const silverCost = Number(payload?.silverCost ?? 15000);
          setState((prev) => {
            if (prev.silver < silverCost || prev.inventory.scrollEssence < 3) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('upgrade', sfx);
            showToast('Secret Scroll refined +1 Lv!');
            return {
              ...prev,
              silver: prev.silver - silverCost,
              inventory: {
                ...prev.inventory,
                scrollEssence: prev.inventory.scrollEssence - 3,
              },
              scrolls: prev.scrolls.map((sc) => (sc.id === scrollId ? { ...sc, level: sc.level + 1 } : sc)),
            };
          });
          break;
        }

        case 'equip-scroll': {
          const scrollId = String(payload?.scrollId ?? '');
          const ninjaId = String(payload?.ninjaId ?? '');
          playSfx('switch', sfx);
          setState((prev) => ({
            ...prev,
            scrolls: prev.scrolls.map((sc) => (sc.id === scrollId ? { ...sc, equippedTo: ninjaId } : sc)),
          }));
          showToast('Secret Scroll equipped!');
          break;
        }

        case 'decrypt-scroll': {
          setState((prev) => {
            if (prev.silver < 25000) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('summon', sfx);
            const names = ['Rasenshuriken Codex', 'Chidori Nagashi Scroll', 'Reaper Death Seal', 'Sage Oil Scripture'];
            const elements: SecretScroll['element'][] = ['Wind', 'Lightning', 'Shadow', 'Fire'];
            const idx = Math.floor(Math.random() * names.length);
            const newScroll: SecretScroll = {
              id: `scr-${Date.now()}`,
              name: names[idx],
              rarity: Math.random() > 0.55 ? 'Mythic' : 'Legendary',
              element: elements[idx],
              level: 1,
              atkBonusPct: 14 + Math.floor(Math.random() * 8),
              defBonusPct: 8 + Math.floor(Math.random() * 8),
              hpBonusPct: 10 + Math.floor(Math.random() * 8),
              equippedTo: null,
              description: 'Ancient forbidden scroll newly decrypted from the Leaf Archives.',
            };
            showToast(`Decrypted ${newScroll.rarity} ${newScroll.name}!`);
            return {
              ...prev,
              silver: prev.silver - 25000,
              scrolls: [newScroll, ...prev.scrolls],
            };
          });
          break;
        }

        case 'hunt-soul': {
          const currency = payload?.currency as 'silver' | 'gold';
          setState((prev) => {
            if (currency === 'silver' && prev.silver < 20000) {
              playSfx('error', sfx);
              return prev;
            }
            if (currency === 'gold' && prev.gold < 25) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('summon', sfx);
            const isGoldHunt = currency === 'gold';
            const roll = Math.random();
            const rarity: NinjaSoul['rarity'] = isGoldHunt
              ? roll > 0.45
                ? 'Crimson'
                : 'Gold'
              : roll > 0.8
                ? 'Gold'
                : roll > 0.35
                  ? 'Purple'
                  : 'Blue';
            const statsPool: NinjaSoul['stat'][] = ['ATK', 'DEF', 'HP', 'CHAKRA', 'SPD'];
            const stat = statsPool[Math.floor(Math.random() * statsPool.length)];
            const basePower =
              rarity === 'Crimson' ? 4700 : rarity === 'Gold' ? 3500 : rarity === 'Purple' ? 2500 : 1650;
            const newSoul: NinjaSoul = {
              id: `soul-${Date.now()}`,
              name: `${rarity} ${stat} Soul`,
              rarity,
              stat,
              level: 1,
              powerValue: basePower,
              equippedTo: null,
            };
            showToast(`Extracted ${newSoul.name}!`);
            return {
              ...prev,
              silver: currency === 'silver' ? prev.silver - 20000 : prev.silver,
              gold: currency === 'gold' ? prev.gold - 25 : prev.gold,
              spendGoldProgress: currency === 'gold' ? prev.spendGoldProgress + 25 : prev.spendGoldProgress,
              souls: [newSoul, ...prev.souls],
            };
          });
          break;
        }

        case 'equip-soul': {
          const soulId = String(payload?.soulId ?? '');
          const ninjaId = String(payload?.ninjaId ?? '');
          playSfx('switch', sfx);
          setState((prev) => ({
            ...prev,
            souls: prev.souls.map((s) => (s.id === soulId ? { ...s, equippedTo: ninjaId } : s)),
          }));
          showToast('Ninja Soul infused into slot!');
          break;
        }

        case 'unequip-soul': {
          const soulId = String(payload?.soulId ?? '');
          playSfx('click', sfx);
          setState((prev) => ({
            ...prev,
            souls: prev.souls.map((s) => (s.id === soulId ? { ...s, equippedTo: null } : s)),
          }));
          break;
        }

        case 'upgrade-soul': {
          const soulId = String(payload?.soulId ?? '');
          const dustCost = Number(payload?.dustCost ?? 100);
          setState((prev) => {
            if (prev.inventory.soulDust < dustCost) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('upgrade', sfx);
            showToast('Ninja Soul leveled up!');
            return {
              ...prev,
              inventory: {
                ...prev.inventory,
                soulDust: prev.inventory.soulDust - dustCost,
              },
              souls: prev.souls.map((s) => (s.id === soulId ? { ...s, level: s.level + 1 } : s)),
            };
          });
          break;
        }

        case 'devour-soul': {
          const soulId = String(payload?.soulId ?? '');
          setState((prev) => {
            const target = prev.souls.find((s) => s.id === soulId);
            if (!target) return prev;
            playSfx('coin', sfx);
            const dustGain =
              target.rarity === 'Crimson' ? 320 : target.rarity === 'Gold' ? 210 : target.rarity === 'Purple' ? 140 : 85;
            showToast(`Dissolved for +${dustGain} Soul Dust!`);
            return {
              ...prev,
              inventory: { ...prev.inventory, soulDust: prev.inventory.soulDust + dustGain },
              souls: prev.souls.filter((s) => s.id !== soulId),
            };
          });
          break;
        }

        case 'breakthrough-ninja': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const stoneCost = Number(payload?.stoneCost ?? 6);
          const silverCost = Number(payload?.silverCost ?? 35000);
          const promoteStage = Boolean(payload?.promoteStage);
          setState((prev) => {
            if (prev.inventory.breakthroughStones < stoneCost || prev.silver < silverCost) {
              playSfx('error', sfx);
              return prev;
            }
            playSfx('breakthrough', sfx);
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            showToast(
              promoteStage
                ? `${target?.name} awakened Limit Stage ${(target?.limitStage ?? 1) + 1}!`
                : `${target?.name} Breakthrough +${(target?.breakthrough ?? 0) + 1}!`
            );
            return {
              ...prev,
              silver: prev.silver - silverCost,
              inventory: {
                ...prev.inventory,
                breakthroughStones: prev.inventory.breakthroughStones - stoneCost,
              },
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId
                  ? promoteStage
                    ? { ...n, limitStage: n.limitStage + 1, breakthrough: 0 }
                    : { ...n, breakthrough: n.breakthrough + 1 }
                  : n
              ),
            };
          });
          break;
        }

        case 'set-active-form': {
          const idx = Number(payload?.index ?? 0);
          playSfx('switch', sfx);
          setState((prev) => ({ ...prev, activeFormIndex: idx }));
          break;
        }

        case 'assign-formation-slot': {
          const slotIndex = Number(payload?.slotIndex ?? 0);
          const ninjaId = String(payload?.ninjaId ?? '');
          if (slotIndex < 0 || slotIndex > 5 || !ninjaId) break;
          setState((prev) => {
            const targetNinja = prev.ninjas.find((n) => n.id === ninjaId && n.owned);
            if (!targetNinja) return prev;

            const forms = prev.formations.map((f) => {
              const padded = [...f.slice(0, 6)];
              while (padded.length < 6) padded.push('');
              return padded;
            });
            const cur = forms[prev.activeFormIndex];
            const existingIdx = cur.indexOf(ninjaId);
            if (existingIdx !== -1 && existingIdx !== slotIndex) {
              // Swap positions within the 6 slots
              const prevInTarget = cur[slotIndex] ?? '';
              cur[slotIndex] = ninjaId;
              cur[existingIdx] = prevInTarget;
            } else if (existingIdx === -1) {
              const targetCardKey = getCardIdentityKey(targetNinja);
              const duplicateIdx = cur.findIndex((id, idx) => {
                if (!id || idx === slotIndex) return false;
                const other = prev.ninjas.find((n) => n.id === id);
                return other ? getCardIdentityKey(other) === targetCardKey : false;
              });
              if (duplicateIdx !== -1) {
                playSfx('error', sfx);
                showToast(
                  `Non puoi avere più di una carta ${targetNinja.shortName ?? targetNinja.name} nella squadra!`
                );
                return prev;
              }
              cur[slotIndex] = ninjaId;
            }

            playSfx('switch', sfx);
            showToast(`${targetNinja.shortName ?? targetNinja.name} posizionata nello slot ${slotIndex + 1}!`);
            return { ...prev, formations: forms };
          });
          break;
        }

        case 'swap-formation-slots': {
          const fromSlot = Number(payload?.fromSlot ?? 0);
          const toSlot = Number(payload?.toSlot ?? 0);
          if (fromSlot < 0 || fromSlot > 5 || toSlot < 0 || toSlot > 5 || fromSlot === toSlot) break;
          playSfx('switch', sfx);
          setState((prev) => {
            const forms = prev.formations.map((f) => {
              const padded = [...f.slice(0, 6)];
              while (padded.length < 6) padded.push('');
              return padded;
            });
            const cur = forms[prev.activeFormIndex];
            const temp = cur[toSlot];
            cur[toSlot] = cur[fromSlot];
            cur[fromSlot] = temp;
            showToast('Posizioni formazione aggiornate!');
            return { ...prev, formations: forms };
          });
          break;
        }

        case 'remove-formation-slot': {
          const slotIndex = Number(payload?.slotIndex ?? 0);
          if (slotIndex < 0 || slotIndex > 5) break;
          setState((prev) => {
            const forms = prev.formations.map((f) => {
              const padded = [...f.slice(0, 6)];
              while (padded.length < 6) padded.push('');
              return padded;
            });
            const cur = forms[prev.activeFormIndex];
            if (!cur[slotIndex]) return prev;
            const occupiedCount = cur.filter((id) => Boolean(id)).length;
            if (occupiedCount <= 1) {
              playSfx('error', sfx);
              showToast('Devi avere almeno 1 carta nella formazione!');
              return prev;
            }
            cur[slotIndex] = '';
            playSfx('switch', sfx);
            showToast('Carta rimossa dalla formazione!');
            return { ...prev, formations: forms };
          });
          break;
        }

        case 'auto-formation-best': {
          playSfx('breakthrough', sfx);
          setState((prev) => {
            const seenCardKeys = new Set<string>();
            const sortedIds: string[] = [];
            const ranked = prev.ninjas
              .filter((n) => n.owned)
              .sort((a, b) => getNinjaDerivedStats(b, prev).power - getNinjaDerivedStats(a, prev).power);
            for (const n of ranked) {
              const cardKey = getCardIdentityKey(n);
              if (seenCardKeys.has(cardKey)) continue;
              seenCardKeys.add(cardKey);
              sortedIds.push(n.id);
              if (sortedIds.length >= 6) break;
            }
            while (sortedIds.length < 6) sortedIds.push('');
            const forms = prev.formations.map((f, idx) => (idx === prev.activeFormIndex ? sortedIds : [...f]));
            showToast('Schierate le 6 carte uniche con Combat più alto!');
            return { ...prev, formations: forms };
          });
          break;
        }

        case 'spend-train-cost': {
          const mode = payload?.mode as 'Normal' | 'Elite' | 'Sage';
          playSfx('click', sfx);
          setState((prev) => ({
            ...prev,
            silver: mode === 'Normal' ? Math.max(0, prev.silver - 10000) : prev.silver,
            gold: mode === 'Sage' ? Math.max(0, prev.gold - 15) : prev.gold,
            spendGoldProgress: mode === 'Sage' ? prev.spendGoldProgress + 15 : prev.spendGoldProgress,
            inventory: {
              ...prev.inventory,
              trainingPills:
                mode === 'Elite' ? Math.max(0, prev.inventory.trainingPills - 5) : prev.inventory.trainingPills,
            },
          }));
          break;
        }

        case 'apply-train-roll': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const roll = payload?.roll as TrainRoll;
          if (!roll) break;
          playSfx('upgrade', sfx);
          setState((prev) => ({
            ...prev,
            ninjas: prev.ninjas.map((n) =>
              n.id === ninjaId
                ? {
                    ...n,
                    trainAtk: Math.max(0, n.trainAtk + roll.atk),
                    trainDef: Math.max(0, n.trainDef + roll.def),
                    trainHp: Math.max(0, n.trainHp + roll.hp),
                    trainSpd: Math.max(0, n.trainSpd + roll.spd),
                  }
                : n
            ),
          }));
          showToast('Training attributes applied!');
          break;
        }

        case 'execute-train-evolution': {
          const recipeId = String(payload?.recipeId ?? '');
          const sourceNinjaId = payload?.sourceNinjaId ? String(payload.sourceNinjaId) : undefined;
          const recipe = TRAIN_EVOLUTIONS.find((r) => r.id === recipeId);
          if (!recipe) break;

          setState((prev) => {
            const evaluation = evaluateTrainRecipe(prev, recipe, sourceNinjaId);
            if (!evaluation.sourceNinja) {
              playSfx('error', sfx);
              showToast(
                (recipe.sourceStage ?? 1) >= 2
                  ? `Serve ${recipe.sourcePreviewName ?? 'la 2ª forma'} nell’inventario!`
                  : 'Carta non trovata nell’inventario!'
              );
              return prev;
            }
            if (evaluation.alreadyEvolved) {
              playSfx('error', sfx);
              showToast(
                (recipe.targetStage ?? 2) >= 3
                  ? 'Terza forma già sbloccata!'
                  : 'Seconda forma già sbloccata!'
              );
              return prev;
            }
            if (!evaluation.hasRequiredLevel) {
              playSfx('error', sfx);
              showToast(`La carta deve raggiungere il Livello ${recipe.requiredLevel}!`);
              return prev;
            }
            if (!evaluation.available) {
              playSfx('error', sfx);
              const missingItem = evaluation.materialStatuses.find(
                (m) => m.requirement.kind === 'item' && !m.satisfied
              );
              showToast(
                missingItem
                  ? `Serve ${missingItem.requirement.count}× ${missingItem.requirement.label}!`
                  : 'Materiali insufficienti (escluse carte con lucchetto o in Formation)!'
              );
              return prev;
            }

            const consumedIds = new Set(
              evaluation.materialStatuses.flatMap((m) => m.matchedIds)
            );
            const nextInventory = { ...prev.inventory };
            for (const m of evaluation.materialStatuses) {
              if (m.consumedInventoryKey && (m.consumedInventoryCount ?? 0) > 0) {
                nextInventory[m.consumedInventoryKey] = Math.max(
                  0,
                  (nextInventory[m.consumedInventoryKey] ?? 0) - (m.consumedInventoryCount ?? 0)
                );
              }
            }
            const targetId = evaluation.sourceNinja.id;

            const updatedNinjas = prev.ninjas.flatMap((n) => {
              if (consumedIds.has(n.id)) {
                // Consume material card so it disappears from inventory
                return n.templateId ? [] : [{ ...n, owned: false, level: 0, xp: 0 }];
              }
              if (n.id === targetId) {
                const prevUniqueId = getUniqueSkillIdForNinja(n);
                const prevUniqueLv = getUniqueSkillLevel(n, prevUniqueId);
                const nextUniqueLevels: Record<string, number> = {
                  ...(n.uniqueSkillLevels ?? {}),
                  [prevUniqueId]: prevUniqueLv,
                };
                const unlockedSkill =
                  recipe.id === 'train-naruto-3'
                    ? NARUTO_STAGE_3_UNIQUE
                    : recipe.id === 'train-sasuke-3'
                      ? SASUKE_STAGE_3_UNIQUE
                      : recipe.id === 'train-sakura-3'
                        ? SAKURA_STAGE_3_UNIQUE
                        : recipe.sourceTemplateId === 'naruto-lvl-0'
                          ? NARUTO_STAGE_2_UNIQUE
                          : recipe.sourceTemplateId === 'sasuke-uchiha-lvl-0'
                            ? SASUKE_STAGE_2_UNIQUE
                            : recipe.sourceTemplateId === 'sakura'
                              ? SAKURA_STAGE_2_UNIQUE
                              : recipe.sourceTemplateId === 'haku'
                                ? HAKU_STAGE_2_UNIQUE
                                : recipe.id === 'train-gaara-2'
                                  ? CURSED_SAND_UNIQUE
                                  : recipe.id === 'train-gaara-3'
                                    ? GREAT_CURSED_SAND_UNIQUE
                                    : recipe.id === 'train-kakashi-2'
                                      ? KAKASHI_STAGE_2_UNIQUE
                                      : recipe.id === 'train-kakashi-3'
                                        ? KAKASHI_STAGE_3_UNIQUE
                                        : null;
                if (recipe.id === 'train-gaara-3') {
                  nextUniqueLevels['unique-gaara-1'] = Math.max(
                    1,
                    nextUniqueLevels['unique-gaara-1'] ?? 1
                  );
                  nextUniqueLevels[CURSED_SAND_UNIQUE.id] = Math.max(
                    1,
                    nextUniqueLevels[CURSED_SAND_UNIQUE.id] ?? 1
                  );
                }
                if (recipe.id === 'train-kakashi-3') {
                  nextUniqueLevels['unique-kakashi-1'] = Math.max(
                    1,
                    nextUniqueLevels['unique-kakashi-1'] ?? 1
                  );
                  nextUniqueLevels[KAKASHI_STAGE_2_UNIQUE.id] = Math.max(
                    1,
                    nextUniqueLevels[KAKASHI_STAGE_2_UNIQUE.id] ?? 1
                  );
                }
                if (recipe.id === 'train-sakura-3') {
                  nextUniqueLevels['unique-sakura-1'] = Math.max(
                    1,
                    nextUniqueLevels['unique-sakura-1'] ?? 1
                  );
                  nextUniqueLevels[SAKURA_STAGE_2_UNIQUE.id] = Math.max(
                    1,
                    nextUniqueLevels[SAKURA_STAGE_2_UNIQUE.id] ?? 1
                  );
                }
                if (unlockedSkill) {
                  nextUniqueLevels[unlockedSkill.id] = Math.max(
                    1,
                    nextUniqueLevels[unlockedSkill.id] ?? 1
                  );
                }
                return [
                  {
                    ...n,
                    evolutionStage: recipe.targetStage ?? 2,
                    name: recipe.evolvedName,
                    shortName: recipe.evolvedShortName,
                    title: recipe.evolvedTitle,
                    imageUrl: recipe.evolvedImageUrl,
                    artKey:
                      recipe.id === 'train-sakura-3'
                        ? 'sakura-iii'
                        : recipe.id === 'train-kakashi-3'
                          ? 'kakashi-iii'
                          : recipe.id === 'train-kakashi-2'
                            ? 'kakashi-ii'
                            : recipe.id === 'train-gaara-3'
                              ? 'gaara-iii'
                              : recipe.id === 'train-gaara-2'
                                ? 'gaara-ii'
                                : n.artKey,
                    grade: recipe.evolvedGrade,
                    frameStyle: recipe.evolvedFrameStyle,
                    bloodlineSlots: normalizeBloodlineSlots(n.bloodlineSlots),
                    passiveSlots: normalizePassiveSlots(n.passiveSlots, prev.ownedPassiveSkills),
                    uniqueSkillLevels: nextUniqueLevels,
                    ...(unlockedSkill
                      ? {
                          ultimateName: unlockedSkill.name,
                          ultimateDesc: unlockedSkill.description,
                          uniqueDamageType: unlockedSkill.damageType,
                          skillLevel: nextUniqueLevels[unlockedSkill.id],
                        }
                      : {}),
                  },
                ];
              }
              return [n];
            });

            const updatedEquipment = (prev.equipment ?? []).map((g) =>
              g.equippedTo && consumedIds.has(g.equippedTo)
                ? { ...g, equippedTo: null, equipped: false }
                : g
            );

            // Preserve all Cursed Seals on the evolved card (same ID) and safely unequip any seals on consumed materials
            const updatedCursedSeals = (prev.cursedSeals ?? []).map((seal) =>
              seal.equippedBy && consumedIds.has(seal.equippedBy)
                ? { ...seal, equippedBy: null, slotIndex: null }
                : seal
            );

            playSfx('breakthrough', sfx);
            showToast(
              `${recipe.evolvedShortName} sbloccato! Livello massimo portato a ${recipe.evolvedMaxLevel}.`
            );

            return {
              ...prev,
              ninjas: updatedNinjas,
              equipment: updatedEquipment,
              cursedSeals: updatedCursedSeals,
              inventory: nextInventory,
            };
          });
          break;
        }

        case 'claim-reward': {
          const rewardId = String(payload?.rewardId ?? '');
          setState((prev) => {
            const rew = prev.rewards.find((r) => r.id === rewardId);
            if (!rew || rew.claimed || !rew.requirementMet) return prev;
            playSfx('coin', sfx);
            showToast(`Claimed: ${rew.rewardText}`);
            const nextStamina = prev.stamina + (rew.stamina ?? 0);
            return {
              ...prev,
              gold: prev.gold + (rew.gold ?? 0),
              silver: prev.silver + (rew.silver ?? 0),
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              inventory: {
                ...prev.inventory,
                breakthroughStones: prev.inventory.breakthroughStones + (rew.breakthroughStones ?? 0),
                trainingPills: prev.inventory.trainingPills + (rew.trainingPills ?? 0),
              },
              ninjas: prev.ninjas.map((n) =>
                n.id === 'tsunade-sannin' && rew.tsunadeFragments
                  ? { ...n, fragments: n.fragments + rew.tsunadeFragments }
                  : n
              ),
              rewards: prev.rewards.map((r) => (r.id === rewardId ? { ...r, claimed: true } : r)),
            };
          });
          break;
        }

        case 'claim-all-rewards': {
          setState((prev) => {
            const claimable = prev.rewards.filter((r) => !r.claimed && r.requirementMet);
            if (claimable.length === 0) return prev;
            playSfx('coin', sfx);
            const sumGold = claimable.reduce((a, b) => a + (b.gold ?? 0), 0);
            const sumSilver = claimable.reduce((a, b) => a + (b.silver ?? 0), 0);
            const sumStamina = claimable.reduce((a, b) => a + (b.stamina ?? 0), 0);
            const sumStones = claimable.reduce((a, b) => a + (b.breakthroughStones ?? 0), 0);
            const sumPills = claimable.reduce((a, b) => a + (b.trainingPills ?? 0), 0);
            const sumTsunade = claimable.reduce((a, b) => a + (b.tsunadeFragments ?? 0), 0);
            showToast(`Claimed ${claimable.length} rewards!`);
            const nextStamina = prev.stamina + sumStamina;
            return {
              ...prev,
              gold: prev.gold + sumGold,
              silver: prev.silver + sumSilver,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              inventory: {
                ...prev.inventory,
                breakthroughStones: prev.inventory.breakthroughStones + sumStones,
                trainingPills: prev.inventory.trainingPills + sumPills,
              },
              ninjas: prev.ninjas.map((n) =>
                n.id === 'tsunade-sannin' ? { ...n, fragments: n.fragments + sumTsunade } : n
              ),
              rewards: prev.rewards.map((r) => (r.requirementMet ? { ...r, claimed: true } : r)),
            };
          });
          break;
        }

        case 'clan-donate': {
          const currency = payload?.currency as 'silver' | 'gold';
          setState((prev) => {
            if (currency === 'silver' && prev.silver < 30000) return prev;
            if (currency === 'gold' && prev.gold < 20) return prev;
            playSfx('coin', sfx);
            const contribGain = currency === 'gold' ? 850 : 350;
            const expGain = currency === 'gold' ? 1800 : 750;
            showToast(`Clan Tribute accepted! +${contribGain} Contribution`);
            return {
              ...prev,
              silver: currency === 'silver' ? prev.silver - 30000 : prev.silver,
              gold: currency === 'gold' ? prev.gold - 20 : prev.gold,
              spendGoldProgress: currency === 'gold' ? prev.spendGoldProgress + 20 : prev.spendGoldProgress,
              clan: {
                ...prev.clan,
                contribution: prev.clan.contribution + contribGain,
                clanExp: Math.min(prev.clan.clanExpMax, prev.clan.clanExp + expGain),
                donatedToday: true,
              },
            };
          });
          break;
        }

        case 'upgrade-clan-tech': {
          const techId = String(payload?.techId ?? '');
          setState((prev) => {
            const tech = prev.clan.techs.find((t) => t.id === techId);
            if (!tech || prev.clan.contribution < tech.costContribution || tech.level >= tech.maxLevel) return prev;
            playSfx('upgrade', sfx);
            showToast(`${tech.name} upgraded to Lv.${tech.level + 1}!`);
            return {
              ...prev,
              clan: {
                ...prev.clan,
                contribution: prev.clan.contribution - tech.costContribution,
                techs: prev.clan.techs.map((t) =>
                  t.id === techId
                    ? { ...t, level: t.level + 1, costContribution: t.costContribution + 45 }
                    : t
                ),
              },
            };
          });
          break;
        }

        case 'raid-clan-boss': {
          setState((prev) => {
            if (prev.clan.bossAttemptsLeft <= 0 || prev.clan.bossHp <= 0) return prev;
            playSfx('breakthrough', sfx);
            const dmg = 8500000 + Math.floor(Math.random() * 4500000);
            showToast(`Dealt ${(dmg / 1_000_000).toFixed(2)}M damage! +45K Silver`);
            return {
              ...prev,
              silver: prev.silver + 45000,
              clan: {
                ...prev.clan,
                bossHp: Math.max(0, prev.clan.bossHp - dmg),
                bossAttemptsLeft: prev.clan.bossAttemptsLeft - 1,
                contribution: prev.clan.contribution + 250,
              },
            };
          });
          break;
        }

        case 'feed-beast': {
          const beastId = String(payload?.beastId ?? '');
          setState((prev) => {
            const b = prev.beasts.find((x) => x.id === beastId);
            if (!b || !b.unlocked || prev.silver < b.feedCost || prev.inventory.summonFood < 2) return prev;
            playSfx('upgrade', sfx);
            showToast(`${b.name} grew to Lv.${b.level + 1}!`);
            return {
              ...prev,
              silver: prev.silver - b.feedCost,
              inventory: { ...prev.inventory, summonFood: prev.inventory.summonFood - 2 },
              beasts: prev.beasts.map((x) =>
                x.id === beastId ? { ...x, level: x.level + 1, feedCost: x.feedCost + 1500 } : x
              ),
            };
          });
          break;
        }

        case 'deploy-beast': {
          const beastId = String(payload?.beastId ?? '');
          playSfx('summon', sfx);
          setState((prev) => {
            const b = prev.beasts.find((x) => x.id === beastId);
            showToast(`${b?.name ?? 'Beast'} deployed to Formation!`);
            return { ...prev, activeBeastId: beastId };
          });
          break;
        }

        case 'unlock-beast': {
          const beastId = String(payload?.beastId ?? '');
          setState((prev) => {
            if (prev.gold < 60) return prev;
            playSfx('breakthrough', sfx);
            const b = prev.beasts.find((x) => x.id === beastId);
            showToast(`Signed Blood Contract with ${b?.name}!`);
            return {
              ...prev,
              gold: prev.gold - 60,
              spendGoldProgress: prev.spendGoldProgress + 60,
              beasts: prev.beasts.map((x) => (x.id === beastId ? { ...x, unlocked: true, level: 20 } : x)),
            };
          });
          break;
        }

        case 'raid-dungeon': {
          const stageId = Number(payload?.stageId ?? 22);
          const staminaCost = Number(payload?.staminaCost ?? 12);
          setState((prev) => {
            if (prev.stamina < staminaCost) return prev;
            playSfx('upgrade', sfx);
            const silverGain = 32000 + (stageId - 22) * 12000;
            const goldGain = stageId >= 25 ? 10 : 0;
            const fragGain = stageId === 24 ? 2 : 0;
            showToast(`Victory Ch.${stageId}! +${Math.floor(silverGain / 1000)}K Silver${goldGain ? ' · +10 Gold' : ''}`);
            const nextStamina = prev.stamina - staminaCost;
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              silver: prev.silver + silverGain,
              gold: prev.gold + goldGain,
              xp: Math.min(prev.xpMax, prev.xp + 2800),
              dungeonStage: Math.max(prev.dungeonStage, stageId),
              inventory: {
                ...prev.inventory,
                expScrolls: prev.inventory.expScrolls + 5,
                breakthroughStones: prev.inventory.breakthroughStones + (stageId === 23 ? 4 : 1),
              },
              ninjas: prev.ninjas.map((n) =>
                n.id === 'tsunade-sannin' ? { ...n, fragments: n.fragments + fragGain } : n
              ),
            };
          });
          break;
        }

        case 'buy-shop-item': {
          const itemId = String(payload?.itemId ?? '');
          const price = Number(payload?.price ?? 0);
          const currency = payload?.currency as 'gold' | 'silver';
          setState((prev) => {
            if (currency === 'gold' && prev.gold < price) return prev;
            if (currency === 'silver' && prev.silver < price) return prev;
            playSfx('coin', sfx);
            showToast('Purchase completed!');
            return {
              ...prev,
              gold: currency === 'gold' ? prev.gold - price : prev.gold,
              silver: currency === 'silver' ? prev.silver - price : prev.silver,
              spendGoldProgress: currency === 'gold' ? prev.spendGoldProgress + price : prev.spendGoldProgress,
              inventory: {
                ...prev.inventory,
                breakthroughStones: prev.inventory.breakthroughStones + (itemId === 'shop-stones' ? 10 : 0),
                trainingPills: prev.inventory.trainingPills + (itemId === 'shop-pills' ? 20 : 0),
                summonFood: prev.inventory.summonFood + (itemId === 'shop-food' ? 15 : 0),
                ramenBowls: prev.inventory.ramenBowls + (itemId === 'shop-ramen' ? 2 : 0),
                scrollEssence: prev.inventory.scrollEssence + (itemId === 'shop-essence' ? 15 : 0),
              },
              ninjas: prev.ninjas.map((n) =>
                n.id === 'tsunade-sannin' && itemId === 'shop-frags' ? { ...n, fragments: n.fragments + 10 } : n
              ),
            };
          });
          break;
        }

        case 'arena-challenge': {
          const targetRank = Number(payload?.targetRank ?? 10);
          const targetPower = Number(payload?.targetPower ?? 0);
          const rivalName = String(payload?.rivalName ?? 'Rival');
          const won = combatPower >= targetPower;
          playSfx(won ? 'breakthrough' : 'error', sfx);
          if (won) {
            setState((prev) => ({
              ...prev,
              arenaRank: Math.min(prev.arenaRank, targetRank),
              gold: prev.gold + 15,
              silver: prev.silver + 35000,
            }));
            showToast(`Defeated ${rivalName}! Rank #${targetRank} · +15 Gold`);
          } else {
            showToast(`Defeated by ${rivalName}. Upgrade your ninjas!`);
          }
          break;
        }

        case 'use-ramen': {
          setState((prev) => {
            if (prev.inventory.ramenBowls <= 0) return prev;
            playSfx('coin', sfx);
            showToast('Ate Ichiraku Ramen! +40 Stamina');
            const nextStamina = prev.stamina + 40;
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              inventory: { ...prev.inventory, ramenBowls: prev.inventory.ramenBowls - 1 },
            };
          });
          break;
        }

        case 'claim-ramen-sushi': {
          const mealTypeRaw = payload?.mealType;
          if (mealTypeRaw !== 'ramen' && mealTypeRaw !== 'sushi') break;
          const mealType: RamenSushiMealType = mealTypeRaw;
          const mealDef = RAMEN_SUSHI_MEALS[mealType];
          const now = new Date();
          const activeSlot = getActiveRamenSushiSlot(mealType, now);

          if (!activeSlot) {
            playSfx('error', sfx);
            showToast(`Nessuna fascia ${mealDef.title} attiva al momento.`);
            break;
          }

          setState((prev) => {
            const prunedKeys = pruneRamenSushiClaimedKeys(prev.ramenSushiState?.claimedSlotKeys, now);
            if (prunedKeys.includes(activeSlot.slotKey)) {
              playSfx('error', sfx);
              showToast(`${mealDef.title} già riscattato in questa fascia!`);
              return prev;
            }
            playSfx('coin', sfx);
            showToast(`+${mealDef.staminaReward} Stamina!`);
            const nextStamina = prev.stamina + mealDef.staminaReward;
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              ramenSushiState: {
                claimedSlotKeys: [...prunedKeys, activeSlot.slotKey],
              },
            };
          });
          break;
        }

        case 'buy-stamina-gold': {
          setState((prev) => {
            if (prev.gold < 20) return prev;
            playSfx('coin', sfx);
            showToast('Restored +80 Stamina!');
            const nextStamina = prev.stamina + 80;
            return {
              ...prev,
              gold: prev.gold - 20,
              spendGoldProgress: prev.spendGoldProgress + 20,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
            };
          });
          break;
        }

        case 'draw-tsunade-event': {
          setState((prev) => {
            if (prev.gold < 30) return prev;
            playSfx('summon', sfx);
            showToast('Event Chest: +8 Tsunade Frags · +40K Silver!');
            return {
              ...prev,
              gold: prev.gold - 30,
              silver: prev.silver + 40000,
              spendGoldProgress: prev.spendGoldProgress + 30,
              ninjas: prev.ninjas.map((n) =>
                n.id === 'tsunade-sannin' ? { ...n, fragments: n.fragments + 8 } : n
              ),
            };
          });
          break;
        }

        case 'claim-mail': {
          const mailId = String(payload?.mailId ?? '');
          setState((prev) => {
            const m = prev.mails.find((x) => x.id === mailId);
            if (!m || m.claimed) return prev;
            playSfx('coin', sfx);
            showToast(`Mail Claimed: ${m.rewardText}`);
            const nextStamina = prev.stamina + (m.stamina ?? 0);
            return {
              ...prev,
              gold: prev.gold + (m.gold ?? 0),
              silver: prev.silver + (m.silver ?? 0),
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              mails: prev.mails.map((x) => (x.id === mailId ? { ...x, claimed: true } : x)),
            };
          });
          break;
        }

        case 'show-lock-toast': {
          const msg = String(payload?.message ?? 'Funzionalità bloccata!');
          playSfx('error', sfx);
          showToast(msg);
          break;
        }

        case 'mark-mailbox-read': {
          setState((prev) => {
            const currentMailbox = prev.mailbox ?? [];
            const needsUpdate = currentMailbox.some((m) => !m.read && m.rewards.length === 0);
            if (!needsUpdate) return prev;
            return {
              ...prev,
              mailbox: currentMailbox.map((m) =>
                m.rewards.length === 0 ? { ...m, read: true } : m
              ),
            };
          });
          break;
        }

        case 'claim-mailbox-item': {
          const mailId = String(payload?.mailId ?? '');
          setState((prev) => {
            const currentMailbox = prev.mailbox ?? [];
            const mail = currentMailbox.find((m) => m.id === mailId);
            if (!mail || mail.claimed || mail.rewards.length === 0) return prev;

            const sealRewards = mail.rewards.filter(
              (r): r is Extract<(typeof mail.rewards)[number], { kind: 'cursed-seal' }> =>
                r.kind === 'cursed-seal'
            );
            if (sealRewards.length > 0) {
              const bagCount = getBagCursedSeals(prev.cursedSeals).length;
              if (bagCount + sealRewards.length > CURSED_SEAL_BAG_CAPACITY) {
                playSfx('error', sfx);
                showToast('Borsa Cursed Seal piena (50/50): libera almeno 1 slot');
                return prev;
              }
            }

            let addedSilver = 0;
            let addedGold = 0;
            let addedBloodlineStones = 0;
            const addedForgeStones: Partial<Record<ForgeStoneKey, number>> = {};
            const createdSeals = [];
            const summaryLabels: string[] = [];

            for (const reward of mail.rewards) {
              if (reward.kind === 'cursed-seal') {
                const baseSeal = createCursedSealInstance(reward.typeId, reward.tier, 'mail');
                const lv = Math.max(
                  1,
                  Math.min(CURSED_SEAL_MAX_LEVEL, Math.floor(reward.level || 1))
                );
                const exp = lv >= CURSED_SEAL_MAX_LEVEL ? 0 : Math.max(0, Math.floor(reward.exp ?? 0));
                const sealInstance = {
                  ...baseSeal,
                  level: lv,
                  exp,
                  equippedBy: null,
                  slotIndex: null,
                };
                createdSeals.push(sealInstance);
                summaryLabels.push(
                  `${getCursedSealName(reward.typeId, reward.tier)} Lv.${lv} (${getCursedSealBonusLabel(
                    reward.typeId,
                    reward.tier,
                    lv
                  )})`
                );
              } else if (reward.kind === 'silver') {
                addedSilver += reward.amount;
                summaryLabels.push(`+${reward.amount.toLocaleString('it-IT')} Silver`);
              } else if (reward.kind === 'gold') {
                addedGold += reward.amount;
                summaryLabels.push(`+${reward.amount.toLocaleString('it-IT')} Gold`);
              } else if (reward.kind === 'bloodline-stones') {
                addedBloodlineStones += reward.amount;
                summaryLabels.push(`+${reward.amount.toLocaleString('it-IT')} Bloodline Stone`);
              } else if (reward.kind === 'forge-stone') {
                addedForgeStones[reward.stoneKey] =
                  (addedForgeStones[reward.stoneKey] ?? 0) + reward.amount;
                const tierNum = Math.max(
                  1,
                  Math.min(5, Number(reward.stoneKey.replace('forge_stone_', '')) || 1)
                );
                summaryLabels.push(
                  `+${reward.amount.toLocaleString('it-IT')} Forge Stone ${tierNum}`
                );
              }
            }

            const hasForgeStoneAdditions = Object.keys(addedForgeStones).length > 0;
            playSfx(createdSeals.length > 0 ? 'breakthrough' : 'coin', sfx);
            showToast(`Riscattato dalla Mailbox: ${summaryLabels.join(', ')}!`);

            return {
              ...prev,
              silver: prev.silver + addedSilver,
              gold: prev.gold + addedGold,
              inventory:
                addedBloodlineStones > 0 || hasForgeStoneAdditions
                  ? {
                      ...prev.inventory,
                      bloodlineStones: (prev.inventory.bloodlineStones ?? 0) + addedBloodlineStones,
                      forge_stone_1:
                        (prev.inventory.forge_stone_1 ?? 0) + (addedForgeStones.forge_stone_1 ?? 0),
                      forge_stone_2:
                        (prev.inventory.forge_stone_2 ?? 0) + (addedForgeStones.forge_stone_2 ?? 0),
                      forge_stone_3:
                        (prev.inventory.forge_stone_3 ?? 0) + (addedForgeStones.forge_stone_3 ?? 0),
                      forge_stone_4:
                        (prev.inventory.forge_stone_4 ?? 0) + (addedForgeStones.forge_stone_4 ?? 0),
                      forge_stone_5:
                        (prev.inventory.forge_stone_5 ?? 0) + (addedForgeStones.forge_stone_5 ?? 0),
                    }
                  : prev.inventory,
              cursedSeals:
                createdSeals.length > 0
                  ? [...(prev.cursedSeals ?? []), ...createdSeals]
                  : prev.cursedSeals,
              mailbox: currentMailbox.map((m) =>
                m.id === mailId ? { ...m, claimed: true, read: true } : m
              ),
            };
          });
          break;
        }

        case 'delete-mailbox-item': {
          const mailId = String(payload?.mailId ?? '');
          setState((prev) => {
            const currentMailbox = prev.mailbox ?? [];
            const mail = currentMailbox.find((m) => m.id === mailId);
            if (!mail) return prev;
            if (mail.rewards.length > 0 && !mail.claimed) {
              playSfx('error', sfx);
              showToast('Riscatta prima gli allegati di questo messaggio!');
              return prev;
            }
            playSfx('switch', sfx);
            showToast('Messaggio eliminato dalla Mailbox.');
            return {
              ...prev,
              mailbox: currentMailbox.filter((m) => m.id !== mailId),
            };
          });
          break;
        }

        case 'toggle-costume': {
          const ninjaId = String(payload?.ninjaId ?? '');
          playSfx('switch', sfx);
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            const nextVal = !target?.costumeActive;
            showToast(nextVal ? `${target?.shortName ?? target?.name} Costume Equipped (+6% Stats)!` : 'Costume Unequipped');
            return {
              ...prev,
              ninjas: prev.ninjas.map((n) => (n.id === ninjaId ? { ...n, costumeActive: nextVal } : n)),
            };
          });
          break;
        }

        case 'upgrade-ninja-skill': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const skillId = getUniqueSkillIdForNinja(target);
            const curLvl = getUniqueSkillLevel(target, skillId);
            if (curLvl >= MAX_UNIQUE_SKILL_LEVEL) return prev;
            if (curLvl >= target.level) {
              playSfx('error', sfx);
              showToast(`Requires Card Lv. ${curLvl + 1}!`);
              return prev;
            }
            const cost = getUniqueSkillUpgradeCost(curLvl);
            const ownedStones = prev.inventory[cost.stoneId] ?? 0;
            if (cost.isMaxLevel || ownedStones < cost.amount) {
              playSfx('error', sfx);
              showToast(`Servono ${cost.amount}× ${cost.stoneName}!`);
              return prev;
            }
            playSfx('upgrade', sfx);
            showToast(`${target.ultimateName} potenziata a Lv.${curLvl + 1}!`);
            return {
              ...prev,
              inventory: {
                ...prev.inventory,
                [cost.stoneId]: ownedStones - cost.amount,
              },
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId
                  ? {
                      ...n,
                      skillLevel: curLvl + 1,
                      uniqueSkillLevels: {
                        ...(n.uniqueSkillLevels ?? {}),
                        [skillId]: curLvl + 1,
                      },
                    }
                  : n
              ),
            };
          });
          break;
        }

        case 'unlock-passive-slot': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const slotIndex = Number(payload?.slotIndex ?? 0) === 1 ? 1 : 0;
          const cost = slotIndex === 0 ? 300 : 1000;
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).passiveSkills) {
              playSfx('error', sfx);
              showToast(`Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`);
              return prev;
            }
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const slots = normalizePassiveSlots(target.passiveSlots, prev.ownedPassiveSkills);
            if (slots[slotIndex].unlocked) return prev;
            if (prev.gold < cost) {
              playSfx('error', sfx);
              showToast(`Servono ${cost} Gold per sbloccare Passive Slot ${slotIndex + 1}!`);
              return prev;
            }
            const nextSlots = slots.map((s, idx) =>
              idx === slotIndex ? { ...s, unlocked: true } : s
            );
            playSfx('breakthrough', sfx);
            showToast(`Passive Slot ${slotIndex + 1} sbloccato (-${cost} Gold)!`);
            return {
              ...prev,
              gold: prev.gold - cost,
              spendGoldProgress: prev.spendGoldProgress + cost,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId ? { ...n, passiveSlots: nextSlots } : n
              ),
            };
          });
          break;
        }

        case 'equip-unique-skill': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const skillId = String(payload?.skillId ?? '');
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const unlocked = getUnlockedUniqueSkills(target);
            const found = unlocked.find((u) => u.id === skillId);
            if (!found) {
              playSfx('error', sfx);
              return prev;
            }
            if (target.ultimateName === found.name) return prev;
            const curUniqueId = getUniqueSkillIdForNinja(target);
            const curUniqueLv = getUniqueSkillLevel(target, curUniqueId);
            const targetUniqueLv = getUniqueSkillLevel(target, found.id);
            playSfx('switch', sfx);
            showToast(`${found.name} (Lv.${targetUniqueLv}) equipaggiata su ${target.shortName ?? target.name}!`);
            return {
              ...prev,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId
                  ? {
                      ...n,
                      ultimateName: found.name,
                      ultimateDesc: found.description,
                      uniqueDamageType: found.damageType,
                      skillLevel: targetUniqueLv,
                      uniqueSkillLevels: {
                        ...(n.uniqueSkillLevels ?? {}),
                        [curUniqueId]: curUniqueLv,
                        [found.id]: targetUniqueLv,
                      },
                    }
                  : n
              ),
            };
          });
          break;
        }

        case 'equip-ninja-skill': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const kind = payload?.kind === 'passive' ? 'passive' : 'active';
          const slotIndex = Number(payload?.slotIndex ?? 0) === 1 ? 1 : 0;
          const skillId = String(payload?.skillId ?? '');
          setState((prev) => {
            const unlocks = getFeatureUnlocks(prev.dungeonStars);
            if (kind === 'active' && !unlocks.activeSkills) {
              playSfx('error', sfx);
              showToast(`Active Skills bloccate: ${UNLOCK_LABELS.activeSkills} (Dungeon Normal)!`);
              return prev;
            }
            if (kind === 'passive' && !unlocks.passiveSkills) {
              playSfx('error', sfx);
              showToast(`Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`);
              return prev;
            }
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;

            if (kind === 'active') {
              const ownedMap = normalizeOwnedActiveSkills(prev.ownedActiveSkills, false);
              const found = getActiveSkillById(skillId) ?? ACTIVE_SKILL_POOL.find((s) => s.id === skillId);
              if (!found || !ownedMap[found.id]) {
                playSfx('error', sfx);
                showToast('Active Skill non posseduta nell’account!');
                return prev;
              }
              if (!meetsActiveSkillBloodlineRequirements(target, found)) {
                const missing = getActiveSkillBloodlineProgress(target, found)
                  .filter((p) => !p.met)
                  .map((p) => `${p.name} ${p.current}/${p.required}`)
                  .join(', ');
                playSfx('error', sfx);
                showToast(`Requisito Bloodline non soddisfatto: ${missing}`);
                return prev;
              }
              const sharedLv = getOwnedActiveSkillLevel(ownedMap, found.id, 1);
              playSfx('switch', sfx);
              showToast(`${found.name} (Lv.${sharedLv}) equipaggiata su ${target.shortName ?? target.name}!`);
              return {
                ...prev,
                ownedActiveSkills: ownedMap,
                ninjas: prev.ninjas.map((n) =>
                  n.id === ninjaId
                    ? {
                        ...n,
                        activeSkill: { ...found, level: sharedLv },
                      }
                    : n
                ),
              };
            }

            const ownedMap = normalizeOwnedPassiveSkills(prev.ownedPassiveSkills, false);
            const slots = normalizePassiveSlots(target.passiveSlots, ownedMap);
            if (!slots[slotIndex].unlocked) {
              playSfx('error', sfx);
              showToast(`Sblocca prima Passive Slot ${slotIndex + 1}!`);
              return prev;
            }
            const found = getPassiveSkillById(skillId);
            if (!found || !ownedMap[found.id]) {
              playSfx('error', sfx);
              showToast('Passive Skill non posseduta nell’account!');
              return prev;
            }
            const otherSlotIndex = slotIndex === 0 ? 1 : 0;
            if (slots[otherSlotIndex]?.skill?.id === found.id) {
              playSfx('error', sfx);
              showToast(`${found.name} è già equipaggiata nello Slot ${otherSlotIndex + 1} di questo ninja!`);
              return prev;
            }
            if (!meetsActiveSkillBloodlineRequirements(target, found)) {
              const missing = getActiveSkillBloodlineProgress(target, found)
                .filter((p) => !p.met)
                .map((p) => `${p.name} ${p.current}/${p.required}`)
                .join(', ');
              playSfx('error', sfx);
              showToast(`Requisito Bloodline non soddisfatto: ${missing}`);
              return prev;
            }
            const sharedLv = getOwnedPassiveSkillLevel(ownedMap, found.id, 1);
            const nextSlots = slots.map((s, idx) =>
              idx === slotIndex ? { ...s, skill: { ...found, level: sharedLv } } : s
            );
            playSfx('switch', sfx);
            showToast(
              `${found.name} (Lv.${sharedLv}) equipaggiata nello Slot ${slotIndex + 1} di ${target.shortName ?? target.name}!`
            );
            return {
              ...prev,
              ownedPassiveSkills: ownedMap,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId
                  ? {
                      ...n,
                      passiveSlots: nextSlots,
                    }
                  : n
              ),
            };
          });
          break;
        }

        case 'upgrade-skill-slot': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const kind =
            payload?.kind === 'active' ? 'active' : payload?.kind === 'passive' ? 'passive' : 'unique';
          const slotIndex = Number(payload?.slotIndex ?? 0) === 1 ? 1 : 0;
          setState((prev) => {
            const unlocks = getFeatureUnlocks(prev.dungeonStars);
            if (kind === 'active' && !unlocks.activeSkills) {
              playSfx('error', sfx);
              showToast(`Active Skills bloccate: ${UNLOCK_LABELS.activeSkills} (Dungeon Normal)!`);
              return prev;
            }
            if (kind === 'passive' && !unlocks.passiveSkills) {
              playSfx('error', sfx);
              showToast(`Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`);
              return prev;
            }
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;

            if (kind === 'unique') {
              const skillId = getUniqueSkillIdForNinja(target);
              const curLvl = getUniqueSkillLevel(target, skillId);
              if (curLvl >= MAX_UNIQUE_SKILL_LEVEL) return prev;
              if (curLvl >= target.level) {
                playSfx('error', sfx);
                showToast(`Requires Card Lv. ${curLvl + 1}!`);
                return prev;
              }
              const cost = getUniqueSkillUpgradeCost(curLvl);
              const ownedStones = prev.inventory[cost.stoneId] ?? 0;
              if (cost.isMaxLevel || ownedStones < cost.amount) {
                playSfx('error', sfx);
                showToast(`Servono ${cost.amount}× ${cost.stoneName}!`);
                return prev;
              }
              playSfx('upgrade', sfx);
              showToast(`${target.ultimateName} potenziata a Lv.${curLvl + 1}!`);
              return {
                ...prev,
                inventory: {
                  ...prev.inventory,
                  [cost.stoneId]: ownedStones - cost.amount,
                },
                ninjas: prev.ninjas.map((n) =>
                  n.id === ninjaId
                    ? {
                        ...n,
                        skillLevel: curLvl + 1,
                        uniqueSkillLevels: {
                          ...(n.uniqueSkillLevels ?? {}),
                          [skillId]: curLvl + 1,
                        },
                      }
                    : n
                ),
              };
            }

            if (kind === 'active') {
              const active = target.activeSkill;
              if (!active) return prev;
              const ownedMap = normalizeOwnedActiveSkills(prev.ownedActiveSkills, false);
              const curLvl = getOwnedActiveSkillLevel(ownedMap, active.id, active.level);
              if (curLvl >= MAX_ACTIVE_SKILL_LEVEL) return prev;
              const cost = getActiveSkillUpgradeCost(curLvl);
              const ownedStones = prev.inventory[cost.stoneId] ?? 0;
              if (cost.isMaxLevel || ownedStones < cost.amount) {
                playSfx('error', sfx);
                showToast(`Servono ${cost.amount}× ${cost.stoneName}!`);
                return prev;
              }
              const nextLvl = curLvl + 1;
              const nextOwned = {
                ...ownedMap,
                [active.id]: { level: nextLvl },
              };
              const def = getActiveSkillById(active.id) ?? active;
              playSfx('upgrade', sfx);
              showToast(`${def.name} potenziata a Lv.${nextLvl}!`);
              return {
                ...prev,
                ownedActiveSkills: nextOwned,
                inventory: {
                  ...prev.inventory,
                  [cost.stoneId]: ownedStones - cost.amount,
                },
                ninjas: prev.ninjas.map((n) =>
                  n.activeSkill?.id === active.id
                    ? {
                        ...n,
                        activeSkill: { ...def, level: nextLvl },
                      }
                    : n
                ),
              };
            }

            const ownedMap = normalizeOwnedPassiveSkills(prev.ownedPassiveSkills, false);
            const slots = normalizePassiveSlots(target.passiveSlots, ownedMap);
            const passive = slots[slotIndex]?.skill;
            if (!slots[slotIndex]?.unlocked || !passive) return prev;
            const def = getPassiveSkillById(passive.id);
            if (!def || !ownedMap[def.id]) return prev;
            const curLvl = getOwnedPassiveSkillLevel(ownedMap, def.id, passive.level);
            if (curLvl >= MAX_PASSIVE_SKILL_LEVEL) return prev;
            const cost = getPassiveSkillUpgradeCost(curLvl);
            const ownedStones = prev.inventory[cost.stoneId] ?? 0;
            if (cost.isMaxLevel || ownedStones < cost.amount) {
              playSfx('error', sfx);
              showToast(`Servono ${cost.amount}× ${cost.stoneName}!`);
              return prev;
            }
            const nextLvl = curLvl + 1;
            const nextOwned = {
              ...ownedMap,
              [def.id]: { level: nextLvl },
            };
            playSfx('upgrade', sfx);
            showToast(`${def.name} potenziata a Lv.${nextLvl}!`);
            return {
              ...prev,
              ownedPassiveSkills: nextOwned,
              inventory: {
                ...prev.inventory,
                [cost.stoneId]: ownedStones - cost.amount,
              },
              ninjas: prev.ninjas.map((n) => {
                const nSlots = normalizePassiveSlots(n.passiveSlots, nextOwned);
                const hasMatch = nSlots.some((s) => s.skill?.id === def.id);
                if (!hasMatch) return n;
                return {
                  ...n,
                  passiveSlots: nSlots.map((s) =>
                    s.skill?.id === def.id ? { ...s, skill: { ...def, level: nextLvl } } : s
                  ),
                };
              }),
            };
          });
          break;
        }

        case 'unequip-active-skill': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).activeSkills) {
              playSfx('error', sfx);
              showToast(`Active Skills bloccate: ${UNLOCK_LABELS.activeSkills} (Dungeon Normal)!`);
              return prev;
            }
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target || !target.activeSkill) return prev;
            const removedName = target.activeSkill.name;
            playSfx('switch', sfx);
            showToast(`${removedName} rimossa da ${target.shortName ?? target.name}.`);
            return {
              ...prev,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId ? { ...n, activeSkill: null } : n
              ),
            };
          });
          break;
        }

        case 'unequip-passive-skill': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const slotIndex = Number(payload?.slotIndex ?? 0) === 1 ? 1 : 0;
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).passiveSkills) {
              playSfx('error', sfx);
              showToast(`Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`);
              return prev;
            }
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const slots = normalizePassiveSlots(target.passiveSlots, prev.ownedPassiveSkills);
            const removed = slots[slotIndex]?.skill;
            if (!removed) return prev;
            const nextSlots = slots.map((s, idx) =>
              idx === slotIndex ? { ...s, skill: null } : s
            );
            playSfx('switch', sfx);
            showToast(`${removed.name} rimossa dallo Slot ${slotIndex + 1} di ${target.shortName ?? target.name}.`);
            return {
              ...prev,
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId ? { ...n, passiveSlots: nextSlots } : n
              ),
            };
          });
          break;
        }

        case 'upgrade-active-skill': {
          const skillId = String(payload?.skillId ?? '');
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).activeSkills) {
              playSfx('error', sfx);
              showToast(`Active Skills bloccate: ${UNLOCK_LABELS.activeSkills} (Dungeon Normal)!`);
              return prev;
            }
            const ownedMap = normalizeOwnedActiveSkills(prev.ownedActiveSkills, false);
            if (!ownedMap[skillId]) return prev;
            const def = getActiveSkillById(skillId);
            if (!def) return prev;
            const curLvl = getOwnedActiveSkillLevel(ownedMap, skillId, 1);
            if (curLvl >= MAX_ACTIVE_SKILL_LEVEL) return prev;
            const cost = getActiveSkillUpgradeCost(curLvl);
            const ownedStones = prev.inventory[cost.stoneId] ?? 0;
            if (cost.isMaxLevel || ownedStones < cost.amount) {
              playSfx('error', sfx);
              showToast(`Servono ${cost.amount}× ${cost.stoneName}!`);
              return prev;
            }
            const nextLvl = curLvl + 1;
            playSfx('upgrade', sfx);
            showToast(`${def.name} potenziata a Lv.${nextLvl}!`);
            return {
              ...prev,
              ownedActiveSkills: {
                ...ownedMap,
                [skillId]: { level: nextLvl },
              },
              inventory: {
                ...prev.inventory,
                [cost.stoneId]: ownedStones - cost.amount,
              },
              ninjas: prev.ninjas.map((n) =>
                n.activeSkill?.id === skillId
                  ? {
                      ...n,
                      activeSkill: { ...def, level: nextLvl },
                    }
                  : n
              ),
            };
          });
          break;
        }

        case 'upgrade-passive-skill': {
          const skillId = String(payload?.skillId ?? '');
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).passiveSkills) {
              playSfx('error', sfx);
              showToast(`Passive Skills bloccate: ${UNLOCK_LABELS.passiveSkills} (Dungeon Normal)!`);
              return prev;
            }
            const ownedMap = normalizeOwnedPassiveSkills(prev.ownedPassiveSkills, false);
            if (!ownedMap[skillId]) return prev;
            const def = getPassiveSkillById(skillId);
            if (!def) return prev;
            const curLvl = getOwnedPassiveSkillLevel(ownedMap, skillId, 1);
            if (curLvl >= MAX_PASSIVE_SKILL_LEVEL) return prev;
            const cost = getPassiveSkillUpgradeCost(curLvl);
            const ownedStones = prev.inventory[cost.stoneId] ?? 0;
            if (cost.isMaxLevel || ownedStones < cost.amount) {
              playSfx('error', sfx);
              showToast(`Servono ${cost.amount}× ${cost.stoneName}!`);
              return prev;
            }
            const nextLvl = curLvl + 1;
            const nextOwned = {
              ...ownedMap,
              [skillId]: { level: nextLvl },
            };
            playSfx('upgrade', sfx);
            showToast(`${def.name} potenziata a Lv.${nextLvl}!`);
            return {
              ...prev,
              ownedPassiveSkills: nextOwned,
              inventory: {
                ...prev.inventory,
                [cost.stoneId]: ownedStones - cost.amount,
              },
              ninjas: prev.ninjas.map((n) => {
                const nSlots = normalizePassiveSlots(n.passiveSlots, nextOwned);
                const hasMatch = nSlots.some((s) => s.skill?.id === skillId);
                if (!hasMatch) return n;
                return {
                  ...n,
                  passiveSlots: nSlots.map((s) =>
                    s.skill?.id === skillId ? { ...s, skill: { ...def, level: nextLvl } } : s
                  ),
                };
              }),
            };
          });
          break;
        }

        case 'feed-ninja-pill': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            if (prev.inventory.trainingPills < 3) return prev;
            playSfx('upgrade', sfx);
            showToast('Consumed 3 Chakra Pills! +3 All Growth Stats');
            return {
              ...prev,
              inventory: { ...prev.inventory, trainingPills: prev.inventory.trainingPills - 3 },
              ninjas: prev.ninjas.map((n) =>
                n.id === ninjaId ? { ...n, pillsUsed: (n.pillsUsed ?? 0) + 1 } : n
              ),
            };
          });
          break;
        }

        case 'upgrade-cursed-seal': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            const cur = target?.cursedSealLevel ?? 0;
            if (!target || prev.inventory.breakthroughStones < 3 || prev.silver < 22000 || cur >= 10) return prev;
            playSfx('breakthrough', sfx);
            showToast(`Cursed Seal unsealed to Stage ${cur + 1}!`);
            return {
              ...prev,
              silver: prev.silver - 22000,
              inventory: { ...prev.inventory, breakthroughStones: prev.inventory.breakthroughStones - 3 },
              ninjas: prev.ninjas.map((n) => (n.id === ninjaId ? { ...n, cursedSealLevel: cur + 1 } : n)),
            };
          });
          break;
        }

        case 'upgrade-bloodline': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            const cur = target?.bloodlineLevel ?? 0;
            if (!target || prev.inventory.soulDust < 120 || cur >= 10) return prev;
            playSfx('breakthrough', sfx);
            showToast(`Bloodline awakened to Tier ${cur + 1}!`);
            return {
              ...prev,
              inventory: { ...prev.inventory, soulDust: prev.inventory.soulDust - 120 },
              ninjas: prev.ninjas.map((n) => (n.id === ninjaId ? { ...n, bloodlineLevel: cur + 1 } : n)),
            };
          });
          break;
        }

        case 'roll-bloodline-slot': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const slotIndex = Number(payload?.slotIndex ?? -1);
          const requestedBloodlineId = payload?.rolledBloodlineId;
          setState((prev) => {
            if (!getFeatureUnlocks(prev.dungeonStars).bloodline) {
              playSfx('error', sfx);
              showToast(`Bloodline bloccato: ${UNLOCK_LABELS.bloodline} (Dungeon Normal)!`);
              return prev;
            }
            const target = prev.ninjas.find((n) => n.id === ninjaId && n.owned);
            if (!target) return prev;

            const reqLv = BLOODLINE_SLOT_LEVEL_REQUIREMENTS[slotIndex];
            const currentSlots = normalizeBloodlineSlots(target.bloodlineSlots);
            const lockReason =
              slotIndex < 0 || slotIndex >= BLOODLINE_SLOT_LEVEL_REQUIREMENTS.length
                ? 'Slot non valido'
                : reqLv === null
                  ? 'Slot non ancora sbloccabile'
                  : target.level < reqLv
                    ? `Sbloccabile al Lv.${reqLv}`
                    : slotIndex > 0 && currentSlots[slotIndex - 1] === null
                      ? `Completa prima lo Slot ${slotIndex}`
                      : null;
            if (lockReason) {
              playSfx('error', sfx);
              showToast(lockReason);
              return prev;
            }

            const stoneCost = getBloodlineSlotStoneCost(slotIndex);
            const ownedBloodlineStones = prev.inventory.bloodlineStones ?? 0;
            if (ownedBloodlineStones < stoneCost) {
              playSfx('error', sfx);
              showToast(`Bloodline Stones insufficienti (servono ${stoneCost})`);
              return prev;
            }

            const pool = getAvailableBloodlinesForCard(target);
            const rolledId =
              isBloodlineId(requestedBloodlineId) && pool.includes(requestedBloodlineId)
                ? requestedBloodlineId
                : rollRandomBloodlineFromPool(pool);
            const rolledDef = BLOODLINE_BY_ID[rolledId];

            playSfx('upgrade', sfx);
            showToast(
              `Slot ${slotIndex + 1}: ${rolledDef.name} (${rolledDef.bonusLabel}) · -${stoneCost} Bloodline Stone${stoneCost === 1 ? '' : 's'}`
            );

            return {
              ...prev,
              inventory: {
                ...prev.inventory,
                bloodlineStones: ownedBloodlineStones - stoneCost,
              },
              ninjas: prev.ninjas.map((n) => {
                if (n.id !== ninjaId) return n;
                const nextSlots = normalizeBloodlineSlots(n.bloodlineSlots);
                nextSlots[slotIndex] = rolledId;
                return { ...n, bloodlineSlots: nextSlots };
              }),
            };
          });
          break;
        }

        case 'recast-growth': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            if (prev.silver < 18000) return prev;
            playSfx('upgrade', sfx);
            const boost = () => Math.floor(Math.random() * 5) + 1;
            showToast('Growth Pentagon recast complete!');
            return {
              ...prev,
              silver: prev.silver - 18000,
              ninjas: prev.ninjas.map((n) => {
                if (n.id !== ninjaId) return n;
                const g = n.growth ?? { nin: 280, tai: 260, gen: 240, vit: 155, int: 310 };
                return {
                  ...n,
                  growth: {
                    nin: g.nin + boost(),
                    tai: g.tai + boost(),
                    gen: g.gen + boost(),
                    vit: g.vit + boost(),
                    int: g.int + boost(),
                  },
                };
              }),
            };
          });
          break;
        }

        case 'dungeon-stage-battle': {
          const mode = String(payload?.mode ?? 'atk');
          const count = Number(payload?.count ?? 1);
          const stageKey = String(payload?.stageKey ?? '');
          const code = String(payload?.code ?? '1-1');
          const staminaCost = Number(payload?.staminaCost ?? 6 * count);
          const expReward = Number(payload?.expReward ?? 10 * count);
          const enemyPower = Number(payload?.enemyPower ?? 1000000);
          const silverReward = Number(payload?.silverReward ?? 10);
          const stonesReward = Number(payload?.stonesReward ?? 0);
          const fragsReward = Number(payload?.fragsReward ?? 0);
          const explicitWon = typeof payload?.won === 'boolean' ? payload.won : undefined;
          const explicitStars = typeof payload?.starsEarned === 'number' ? payload.starsEarned : undefined;
          const explicitDroppedIds = Array.isArray(payload?.droppedCardTemplateIds)
            ? payload.droppedCardTemplateIds.map(String)
            : undefined;
          const explicitDroppedGearKeys = Array.isArray(payload?.droppedGearKeys)
            ? payload.droppedGearKeys.map(String)
            : undefined;
          const explicitDroppedFragments = Array.isArray(payload?.droppedFragments)
            ? (payload.droppedFragments as Array<{ ninjaId: string; amount: number }>)
            : undefined;
          const explicitDroppedItems = Array.isArray(payload?.droppedItems)
            ? (payload.droppedItems as Array<{ itemKey: string; amount: number }>)
            : undefined;
          const cardDrops: CardDropSpec[] = Array.isArray(payload?.cardDrops)
            ? (payload.cardDrops as CardDropSpec[])
            : stageKey === 'normal-1-1' || stageKey === 'hero-1-1'
              ? [
                  { templateId: 'naruto-lvl-0', label: 'Naruto (Lv.0)', chance: 0.2 },
                  { templateId: 'sakura', label: 'Sakura (Lv.0)', chance: 0.2 },
                  { templateId: 'sasuke-uchiha-lvl-0', label: 'Sasuke (Lv.0)', chance: 0.2 },
                ]
              : stageKey === 'normal-1-6' || stageKey === 'hero-1-6'
                ? [{ templateId: 'sasuke-uchiha-lvl-0', label: 'Sasuke (Lv.0)', chance: 0.1 }]
                : stageKey === 'normal-2-1' || stageKey === 'hero-2-1'
                  ? [{ templateId: 'kakashi', label: 'Kakashi (Lv.0)', chance: 0.2 }]
                  : [];
          const gearDrops: GearDropSpec[] = Array.isArray(payload?.gearDrops)
            ? (payload.gearDrops as GearDropSpec[])
            : stageKey === 'normal-1-2' || stageKey === 'hero-1-2'
              ? [{ itemKey: 'kunai', label: 'Kunai (Lv.1)', chance: 0.1 }]
              : stageKey === 'normal-1-7' || stageKey === 'hero-1-7'
                ? [{ itemKey: 'leaf-headband', label: 'Leaf Headband (Lv.1)', chance: 0.2 }]
                : stageKey === 'normal-1-18' || stageKey === 'hero-1-19'
                  ? [{ itemKey: 'leaf-necklace', label: 'Leaf necklace (Lv.1)', chance: 0.45 }]
                  : stageKey === 'normal-2-2'
                    ? [{ itemKey: 'chunin-armor', label: 'Chunin armor (Lv.1)', chance: 0.25 }]
                    : stageKey === 'normal-2-4'
                      ? [{ itemKey: 'ninja-shoes', label: 'Ninja Shoes (Lv.1)', chance: 0.35 }]
                      : stageKey === 'normal-2-7'
                        ? [{ itemKey: 'tactical-gloves', label: 'Tactical Gloves (Lv.1)', chance: 0.35 }]
                        : stageKey === 'normal-2-11'
                          ? [{ itemKey: 'chunin-ring', label: 'Chunin Ring (Lv.1)', chance: 0.35 }]
                          : stageKey === 'normal-3-2'
                            ? [{ itemKey: 'light-shuriken', label: 'Light Shuriken (Lv.1)', chance: 0.2 }]
                            : stageKey === 'normal-3-15'
                              ? [
                                  {
                                    itemKey: 'shukaku-body',
                                    label: 'Shukaku Body (Lv.1)',
                                    chance: 0.02,
                                    isUnique: true,
                                    uniqueOwnerLabel: 'Gaara',
                                  },
                                ]
                                : stageKey === 'normal-4-3'
                                  ? [
                                      {
                                        itemKey: 'gamabunta',
                                        label: 'Gamabunta (Lv.1)',
                                        chance: 0.08,
                                        isUnique: true,
                                        uniqueOwnerLabel: 'Naruto / Jiraiya',
                                      },
                                    ]
                                  : stageKey === 'normal-6-8'
                                    ? [
                                        {
                                          itemKey: 'tsunade-coat',
                                          label: 'Tsunade Coat (Lv.1)',
                                          chance: 0.08,
                                          isUnique: true,
                                          uniqueOwnerLabel: 'Tsunade',
                                        },
                                      ]
                                    : stageKey === 'normal-6-9'
                                      ? [
                                          {
                                            itemKey: 'tsunade-necklace',
                                            label: 'Tsunade Necklace (Lv.1)',
                                            chance: 0.08,
                                            isUnique: true,
                                            uniqueOwnerLabel: 'Tsunade',
                                          },
                                        ]
                                      : stageKey === 'hero-4-1'
                                        ? [{ itemKey: 'kunai-ii', label: 'Kunai II (Lv.1)', chance: 0.1 }]
                                        : stageKey === 'hero-4-2'
                                          ? [{ itemKey: 'armor-ii', label: 'Armor II (Lv.1)', chance: 0.1 }]
                                          : stageKey === 'hero-4-3'
                                            ? [{ itemKey: 'necklace-ii', label: 'Necklace II (Lv.1)', chance: 0.1 }]
                                            : stageKey === 'hero-4-4'
                                              ? [{ itemKey: 'gloves-ii', label: 'Gloves II (Lv.1)', chance: 0.1 }]
                                              : stageKey === 'hero-4-5'
                                                ? [{ itemKey: 'shoes-ii', label: 'Shoes II (Lv.1)', chance: 0.1 }]
                                                : stageKey === 'hero-4-6'
                                                  ? [{ itemKey: 'headband-ii', label: 'Headband II (Lv.1)', chance: 0.1 }]
                                                  : stageKey === 'hero-4-7'
                                                    ? [{ itemKey: 'ring-ii', label: 'Ring II (Lv.1)', chance: 0.1 }]
                                                    : stageKey === 'hero-4-8'
                                                      ? [{ itemKey: 'shuriken-ii', label: 'Shuriken II (Lv.1)', chance: 0.1 }]
                                                      : stageKey === 'normal-7-6'
                                                    ? [
                                                        {
                                                          itemKey: 'sword-of-kusanagi',
                                                          label: 'Sword of Kusanagi (Lv.1)',
                                                          chance: 0.08,
                                                          isUnique: true,
                                                          uniqueOwnerLabel: 'Orochimaru',
                                                        },
                                                      ]
                                                    : stageKey === 'normal-7-11'
                                                      ? [
                                                          {
                                                            itemKey: 'orochimaru-ring',
                                                            label: 'Orochimaru Ring (Lv.1)',
                                                            chance: 0.08,
                                                            isUnique: true,
                                                            uniqueOwnerLabel: 'Orochimaru',
                                                          },
                                                        ]
                                                      : stageKey === 'normal-8-4'
                                                        ? [
                                                            {
                                                              itemKey: 'slug',
                                                              label: 'Slug (Lv.1)',
                                                              chance: 0.08,
                                                              isUnique: true,
                                                              uniqueOwnerLabel: 'Tsunade',
                                                            },
                                                          ]
                                                        : stageKey === 'normal-9-2'
                                                          ? [
                                                              {
                                                                itemKey: 'kamui',
                                                                label: 'Kamui (Lv.1)',
                                                                chance: 0.08,
                                                                isUnique: true,
                                                                uniqueOwnerLabel: 'Kakashi',
                                                              },
                                                            ]
                                                          : stageKey === 'normal-9-4'
                                                            ? [
                                                                {
                                                                  itemKey: 'clay-body',
                                                                  label: 'Clay Body (Lv.1)',
                                                                  chance: 0.08,
                                                                  isUnique: true,
                                                                  uniqueOwnerLabel: 'Deidara',
                                                                },
                                                              ]
                                                            : stageKey === 'normal-9-6'
                                                              ? [
                                                                  {
                                                                    itemKey: 'itachi-ring',
                                                                    label: 'Itachi Ring (Lv.1)',
                                                                    chance: 0.08,
                                                                    isUnique: true,
                                                                    uniqueOwnerLabel: 'Itachi',
                                                                  },
                                                                ]
                                                              : stageKey === 'normal-9-8'
                                                                ? [
                                                                    {
                                                                      itemKey: 'totsuka-blade',
                                                                      label: 'Totsuka Blade (Lv.1)',
                                                                      chance: 0.08,
                                                                      isUnique: true,
                                                                      uniqueOwnerLabel: 'Itachi',
                                                                    },
                                                                  ]
                                                                : stageKey === 'normal-9-9'
                                                                  ? [
                                                                      {
                                                                        itemKey: 'sacrifice',
                                                                        label: 'Sacrifice (Lv.1)',
                                                                        chance: 0.08,
                                                                        isUnique: true,
                                                                        uniqueOwnerLabel: 'Chiyo',
                                                                      },
                                                                    ]
                                                                  : stageKey === 'normal-9-10'
                                                                    ? [
                                                                        {
                                                                          itemKey: 'clay-bird',
                                                                          label: 'Clay Bird (Lv.1)',
                                                                          chance: 0.08,
                                                                          isUnique: true,
                                                                          uniqueOwnerLabel: 'Deidara',
                                                                        },
                                                                      ]
                                                                    : [];
          const fragmentDrops: FragmentDropSpec[] = Array.isArray(payload?.fragmentDrops)
            ? (payload.fragmentDrops as FragmentDropSpec[])
            : stageKey === 'normal-1-4' || stageKey === 'hero-1-4'
              ? [{ ninjaId: 'iruka', label: '1x Iruka Fragment', amount: 1, chance: 0.5 }]
              : stageKey === 'normal-1-6' || stageKey === 'hero-1-6'
                ? [{ ninjaId: 'mizuki', label: '1x Mizuki Fragment', amount: 1, chance: 0.5 }]
                : stageKey === 'normal-2-9'
                  ? [
                      { ninjaId: 'haku', label: '1x Haku Fragment', amount: 1, chance: 0.5 },
                      { ninjaId: 'zabuza', label: '1x Zabuza Fragment', amount: 1, chance: 0.5 },
                    ]
                  : stageKey === 'normal-3-2'
                    ? [
                        { ninjaId: 'kiba', label: '1x Kiba Fragment', amount: 1, chance: 0.5 },
                        { ninjaId: 'neji', label: '1x Neji Fragment', amount: 1, chance: 0.5 },
                      ]
                    : [];
          const fallbackItemDrops: ItemDropSpec[] =
            stageKey === 'normal-1-8' || stageKey === 'hero-1-8'
              ? [{ itemKey: 'single-sharingan', label: 'Single Sharingan', amount: 1, chance: 0.3 }]
              : stageKey === 'normal-1-17' || stageKey === 'hero-1-17'
                ? [{ itemKey: 'jutsu-scroll', label: 'Jutsu Scrolls', amount: 1, chance: 0.3 }]
                : stageKey === 'normal-2-10'
                  ? [{ itemKey: 'ice-mirror', label: 'Ice Mirror', amount: 1, chance: 0.15 }]
                  : stageKey === 'hero-1-5'
                    ? [{ itemKey: 'chakra_stone_1', label: 'Chakra Stone 1 ×3', amount: 3, chance: 1.0 }]
                    : stageKey === 'hero-1-10'
                      ? [{ itemKey: 'chakra_stone_2', label: 'Chakra Stone 2 ×3', amount: 3, chance: 0.9 }]
                      : stageKey === 'hero-1-18'
                        ? [{ itemKey: 'chakra_stone_3', label: 'Chakra Stone 3 ×3', amount: 3, chance: 0.85 }]
                        : stageKey === 'hero-3-12'
                          ? [{ itemKey: 'chakra_stone_4', label: 'Chakra Stone 4 ×3', amount: 3, chance: 0.8 }]
                          : [];
          const isNormalOrHeroDungeonStage =
            stageKey.startsWith('normal-') || stageKey.startsWith('hero-');
          const itemDrops: ItemDropSpec[] = Array.isArray(payload?.itemDrops)
            ? (payload.itemDrops as ItemDropSpec[])
            : isNormalOrHeroDungeonStage
              ? [...fallbackItemDrops, createBloodlineStoneDropSpec(Boolean(payload?.isBoss))]
              : fallbackItemDrops;

          setState((prev) => {
            const unlockCheck = isDungeonStageUnlocked(stageKey, prev.dungeonStars);
            if (!unlockCheck.unlocked) {
              playSfx('error', sfx);
              showToast(`Supera prima il dungeon ${unlockCheck.prevCode}!`);
              return prev;
            }
            if (prev.stamina < staminaCost) {
              playSfx('error', sfx);
              showToast('Not enough Stamina!');
              return prev;
            }
            const won = explicitWon !== undefined ? explicitWon : mode === 'swp' || combatPower >= enemyPower * 0.75;
            if (!won) {
              playSfx('error', sfx);
              showToast(`Stage ${code} failed! Upgrade your squad.`);
              const nextStamina = prev.stamina - Math.ceil(staminaCost / 2);
              return {
                ...prev,
                stamina: nextStamina,
                lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              };
            }

            playSfx('breakthrough', sfx);
            const starsEarned =
              explicitStars ?? (combatPower >= enemyPower * 1.1 ? 3 : combatPower >= enemyPower * 0.9 ? 2 : 1);
            const prevStars = prev.dungeonStars?.[stageKey] ?? 0;

            const rolledFragEntries: { ninjaId: string; amount: number }[] = [];
            if (explicitDroppedFragments) {
              rolledFragEntries.push(...explicitDroppedFragments);
            } else if (fragmentDrops.length > 0) {
              for (let r = 0; r < count; r++) {
                for (const fDrop of fragmentDrops) {
                  if (Math.random() < fDrop.chance) {
                    rolledFragEntries.push({ ninjaId: fDrop.ninjaId, amount: fDrop.amount });
                  }
                }
              }
            }
            const droppedFragMap = new Map<string, number>();
            for (const entry of rolledFragEntries) {
              droppedFragMap.set(entry.ninjaId, (droppedFragMap.get(entry.ninjaId) ?? 0) + entry.amount);
            }

            const activeFormIds = new Set((prev.formations[prev.activeFormIndex] ?? []).filter(Boolean));
            const leveledUpLabels: string[] = [];

            const updatedNinjas = prev.ninjas.map((n) => {
              const extraDropFrags = droppedFragMap.get(n.id) ?? 0;
              const tsunadeFrags = n.id === 'tsunade-sannin' && fragsReward > 0 ? fragsReward : 0;
              let nextNinja =
                extraDropFrags + tsunadeFrags > 0
                  ? { ...n, fragments: n.fragments + extraDropFrags + tsunadeFrags }
                  : n;

              if (n.owned && activeFormIds.has(n.id)) {
                const res = applyNinjaExp(nextNinja, expReward);
                nextNinja = res.ninja;
                if (res.levelsGained > 0) {
                  leveledUpLabels.push(`${nextNinja.shortName ?? nextNinja.name} Lv.${nextNinja.level}`);
                }
              }

              return nextNinja;
            });

            const rolledDropIds: string[] = [];
            if (explicitDroppedIds) {
              rolledDropIds.push(...explicitDroppedIds);
            } else if (cardDrops.length > 0) {
              for (let r = 0; r < count; r++) {
                for (const drop of cardDrops) {
                  if (Math.random() < drop.chance) {
                    rolledDropIds.push(drop.templateId);
                  }
                }
              }
            }

            const droppedCards = rolledDropIds
              .map((tid) => createDroppedNinjaCard(tid))
              .filter((c): c is NonNullable<typeof c> => c !== null);

            const finalNinjas = droppedCards.length > 0 ? [...updatedNinjas, ...droppedCards] : updatedNinjas;

            const rolledGearKeys: string[] = [];
            if (explicitDroppedGearKeys) {
              rolledGearKeys.push(...explicitDroppedGearKeys);
            } else if (gearDrops.length > 0) {
              for (let r = 0; r < count; r++) {
                for (const gDrop of gearDrops) {
                  if (Math.random() < gDrop.chance) {
                    rolledGearKeys.push(gDrop.itemKey);
                  }
                }
              }
            }

            const droppedGear = rolledGearKeys
              .map((k, idx) => {
                const uid = `${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
                if (k === 'kunai') return createKunaiGear(`eq-kunai-drop-${uid}`);
                if (k === 'kunai-ii') return createKunai2Gear(`eq-kunai-ii-drop-${uid}`);
                if (k === 'armor-ii') return createArmor2Gear(`eq-armor-ii-drop-${uid}`);
                if (k === 'necklace-ii') return createNecklace2Gear(`eq-necklace-ii-drop-${uid}`);
                if (k === 'gloves-ii') return createGloves2Gear(`eq-gloves-ii-drop-${uid}`);
                if (k === 'shoes-ii') return createShoes2Gear(`eq-shoes-ii-drop-${uid}`);
                if (k === 'headband-ii') return createHeadband2Gear(`eq-headband-ii-drop-${uid}`);
                if (k === 'ring-ii') return createRing2Gear(`eq-ring-ii-drop-${uid}`);
                if (k === 'shuriken-ii') return createShuriken2Gear(`eq-shuriken-ii-drop-${uid}`);
                if (k === 'leaf-headband') return createLeafHeadbandGear(`eq-leaf-hb-drop-${uid}`);
                if (k === 'chunin-armor') return createChuninArmorGear(`eq-chunin-armor-drop-${uid}`);
                if (k === 'ninja-shoes') return createNinjaShoesGear(`eq-ninja-shoes-drop-${uid}`);
                if (k === 'leaf-necklace') return createLeafNecklaceGear(`eq-leaf-necklace-drop-${uid}`);
                if (k === 'tactical-gloves') return createTacticalGlovesGear(`eq-tactical-gloves-drop-${uid}`);
                if (k === 'chunin-ring') return createChuninRingGear(`eq-chunin-ring-drop-${uid}`);
                if (k === 'light-shuriken') return createLightShurikenGear(`eq-light-shuriken-drop-${uid}`);
                if (k === 'shukaku-body') return createShukakuBodyGear(`eq-shukaku-body-drop-${uid}`);
                if (k === 'gamabunta') return createGamabuntaGear(`eq-gamabunta-drop-${uid}`);
                if (k === 'might-guy-suit') return createMightGuySuitGear(`eq-might-guy-suit-drop-${uid}`);
                if (k === 'mighty-belt') return createMightyBeltGear(`eq-mighty-belt-drop-${uid}`);
                if (k === 'hand-bandages') return createHandBandagesGear(`eq-hand-bandages-drop-${uid}`);
                if (k === 'tsunade-coat') return createTsunadeCoatGear(`eq-tsunade-coat-drop-${uid}`);
                if (k === 'tsunade-necklace') return createTsunadeNecklaceGear(`eq-tsunade-necklace-drop-${uid}`);
                if (k === 'orochimaru-ring') return createOrochimaruRingGear(`eq-orochimaru-ring-drop-${uid}`);
                if (k === 'sword-of-kusanagi') return createSwordOfKusanagiGear(`eq-sword-of-kusanagi-drop-${uid}`);
                if (k === 'slug') return createSlugGear(`eq-slug-drop-${uid}`);
                if (k === 'kamui') return createKamuiGear(`eq-kamui-drop-${uid}`);
                if (k === 'clay-body') return createClayBodyGear(`eq-clay-body-drop-${uid}`);
                if (k === 'itachi-ring') return createItachiRingGear(`eq-itachi-ring-drop-${uid}`);
                if (k === 'totsuka-blade') return createTotsukaBladeGear(`eq-totsuka-blade-drop-${uid}`);
                if (k === 'sacrifice') return createSacrificeGear(`eq-sacrifice-drop-${uid}`);
                if (k === 'clay-bird') return createClayBirdGear(`eq-clay-bird-drop-${uid}`);
                return null;
              })
              .filter((g): g is GearPiece => g !== null);

            const finalEquipment =
              droppedGear.length > 0 ? [...(prev.equipment ?? []), ...droppedGear] : prev.equipment ?? [];

            const rolledItemEntries: { itemKey: string; amount: number }[] = [];
            if (explicitDroppedItems) {
              rolledItemEntries.push(...explicitDroppedItems);
            } else if (itemDrops.length > 0) {
              for (let r = 0; r < count; r++) {
                for (const iDrop of itemDrops) {
                  if (Math.random() < iDrop.chance) {
                    rolledItemEntries.push({ itemKey: iDrop.itemKey, amount: iDrop.amount });
                  }
                }
              }
            }
            const jutsuScrollsGained = rolledItemEntries
              .filter((it) => it.itemKey === 'jutsu-scroll')
              .reduce((sum, it) => sum + it.amount, 0);
            const iceMirrorsGained = rolledItemEntries
              .filter((it) => it.itemKey === 'ice-mirror')
              .reduce((sum, it) => sum + it.amount, 0);
            const singleSharingansGained = rolledItemEntries
              .filter((it) => it.itemKey === 'single-sharingan')
              .reduce((sum, it) => sum + it.amount, 0);
            const shukakuEssencesGained = rolledItemEntries
              .filter((it) => it.itemKey === 'shukaku-essence')
              .reduce((sum, it) => sum + it.amount, 0);
            const sandsGained = rolledItemEntries
              .filter((it) => it.itemKey === 'sand')
              .reduce((sum, it) => sum + it.amount, 0);
            const sealOfOrochimaruGained = rolledItemEntries
              .filter((it) => it.itemKey === 'seal-of-orochimaru')
              .reduce((sum, it) => sum + it.amount, 0);
            const bloodlineStonesGained = rolledItemEntries
              .filter((it) => it.itemKey === 'bloodline-stone')
              .reduce((sum, it) => sum + it.amount, 0);
            const chakraStonesGained = CHAKRA_STONES.reduce<Record<string, number>>((acc, stone) => {
              const total = rolledItemEntries
                .filter((it) => it.itemKey === stone.id)
                .reduce((sum, it) => sum + it.amount, 0);
              if (total > 0) acc[stone.id] = total;
              return acc;
            }, {});

            let nextXp = prev.xp + expReward;
            let nextLevel = prev.level;
            let nextXpMax = prev.xpMax;
            while (nextXp >= nextXpMax) {
              nextXp -= nextXpMax;
              nextLevel += 1;
              nextXpMax = Math.round(nextXpMax * 1.05);
            }

            const lvlNotice = leveledUpLabels.length > 0 ? ` · ${leveledUpLabels.join(', ')}!` : '';
            const fragDropLabels = Array.from(droppedFragMap.entries()).map(([nid, amt]) => {
              const target = prev.ninjas.find((n) => n.id === nid);
              const name = target?.shortName ?? target?.name ?? nid;
              return `+${amt} ${name} Fragment`;
            });
            const chakraStoneDropLabels = CHAKRA_STONES.flatMap((stone) => {
              const amt = chakraStonesGained[stone.id] ?? 0;
              return amt > 0 ? [`+${amt} ${stone.name}`] : [];
            });
            const allDropLabels = [
              ...droppedCards.map((c) => `${c.shortName ?? c.name} Lv.0`),
              ...droppedGear.map((g) => `${g.name} Lv.${g.level}`),
              ...fragDropLabels,
              ...(jutsuScrollsGained > 0 ? [`+${jutsuScrollsGained} Jutsu Scrolls`] : []),
              ...(iceMirrorsGained > 0 ? [`+${iceMirrorsGained} Ice Mirror`] : []),
              ...(singleSharingansGained > 0 ? [`+${singleSharingansGained} Single Sharingan`] : []),
              ...(shukakuEssencesGained > 0 ? [`+${shukakuEssencesGained} Shukaku Essence`] : []),
              ...(sandsGained > 0 ? [`+${sandsGained} Sand`] : []),
              ...(sealOfOrochimaruGained > 0 ? [`+${sealOfOrochimaruGained} Seal of Orochimaru`] : []),
              ...(bloodlineStonesGained > 0 ? [`+${bloodlineStonesGained} Bloodline Stone`] : []),
              ...chakraStoneDropLabels,
            ];
            const dropNotice = allDropLabels.length > 0 ? ` · Drop: ${allDropLabels.join(', ')}!` : '';

            const shouldSendCh1ForgeMail =
              stageKey === 'normal-1-20' &&
              !prev.chapter1ForgeMailSent &&
              !(prev.mailbox ?? []).some((m) => m.id === CHAPTER_1_FORGE_MAIL_ID);
            const shouldSendCh7Mail =
              stageKey === UNLOCK_STAGE_KEYS.cursedSeal &&
              !prev.chapter7SealMailSent &&
              !(prev.mailbox ?? []).some((m) => m.id === CHAPTER_7_REWARD_MAIL_ID);
            const newMails: MailItem[] = [];
            if (shouldSendCh1ForgeMail) newMails.push(createChapter1ForgeRewardMail());
            if (shouldSendCh7Mail) newMails.push(createChapter7RewardMail());
            const nextMailbox =
              newMails.length > 0 ? [...newMails, ...(prev.mailbox ?? [])] : prev.mailbox ?? [];
            const mailNotice = shouldSendCh1ForgeMail
              ? ' · ✉ Ricompensa Cap. 1 inviata nella Mailbox!'
              : shouldSendCh7Mail
                ? ' · ✉ Ricompensa Cap. 7 inviata nella Mailbox!'
                : '';

            showToast(
              `${mode === 'swp' ? `Sweep ×${count}` : `Victory ${code}`}! +${expReward} EXP/carta · +${formatSilver(
                silverReward
              )} Silver${lvlNotice}${dropNotice}${mailNotice}`
            );

            const nextStamina = prev.stamina - staminaCost;
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              silver: prev.silver + silverReward,
              level: nextLevel,
              xp: nextXp,
              xpMax: nextXpMax,
              inventory: {
                ...prev.inventory,
                breakthroughStones: prev.inventory.breakthroughStones + stonesReward,
                jutsuScrolls: (prev.inventory.jutsuScrolls ?? 0) + jutsuScrollsGained,
                iceMirrors: (prev.inventory.iceMirrors ?? 0) + iceMirrorsGained,
                singleSharingans: (prev.inventory.singleSharingans ?? 0) + singleSharingansGained,
                shukakuEssences: (prev.inventory.shukakuEssences ?? 0) + shukakuEssencesGained,
                sands: (prev.inventory.sands ?? 0) + sandsGained,
                sealOfOrochimaru: (prev.inventory.sealOfOrochimaru ?? 0) + sealOfOrochimaruGained,
                bloodlineStones: (prev.inventory.bloodlineStones ?? 0) + bloodlineStonesGained,
                ...Object.fromEntries(
                  CHAKRA_STONES.map((stone) => [
                    stone.id,
                    (prev.inventory[stone.id] ?? 0) + (chakraStonesGained[stone.id] ?? 0),
                  ])
                ),
              },
              ninjas: finalNinjas,
              equipment: finalEquipment,
              dungeonStars: {
                ...(prev.dungeonStars ?? {}),
                [stageKey]: Math.max(prevStars, starsEarned),
              },
              mailbox: nextMailbox,
              chapter7SealMailSent: Boolean(prev.chapter7SealMailSent || shouldSendCh7Mail),
              chapter1ForgeMailSent: Boolean(
                prev.chapter1ForgeMailSent || shouldSendCh1ForgeMail
              ),
            };
          });
          break;
        }

        case 'toggle-ninja-lock': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const currentLocked = Boolean(payload?.currentLocked);
          playSfx('switch', sfx);
          setState((prev) => ({
            ...prev,
            ninjas: prev.ninjas.map((n) =>
              n.id === ninjaId ? { ...n, locked: !currentLocked } : n
            ),
          }));
          break;
        }

        case 'toggle-gear-lock': {
          const gearId = String(payload?.gearId ?? '');
          const currentLocked = Boolean(payload?.currentLocked);
          playSfx('switch', sfx);
          setState((prev) => ({
            ...prev,
            equipment: (prev.equipment ?? []).map((g) =>
              g.id === gearId ? { ...g, locked: !currentLocked } : g
            ),
          }));
          break;
        }

        case 'use-ninja-fragments': {
          const ninjaId = String(payload?.ninjaId ?? '');
          setState((prev) => {
            const target = prev.ninjas.find((n) => n.id === ninjaId);
            if (!target) return prev;
            const baseTemplateId = target.templateId ?? target.id;
            const baseTemplate =
              INITIAL_GAME_STATE.ninjas.find((t) => t.id === baseTemplateId) ?? target;
            const displayName = baseTemplate.shortName ?? baseTemplate.name;
            const needed = getFragmentSummonThreshold(baseTemplate.id, target.fragmentsNeeded);
            if (target.fragments < needed) {
              playSfx('error', sfx);
              showToast(`Need ${needed - target.fragments} more ${displayName} Fragments!`);
              return prev;
            }
            const freshCard = createDroppedNinjaCard(baseTemplate.id, 'frag');
            if (!freshCard) return prev;
            const stageLabel = getEvolutionStageConfig(freshCard.evolutionStage ?? 1).label;
            const summonedLevel = freshCard.level;
            playSfx('breakthrough', sfx);
            if (!target.owned) {
              showToast(`Recruited ${displayName} (${stageLabel} · Lv.${summonedLevel})!`);
              return {
                ...prev,
                ninjas: prev.ninjas.map((n) =>
                  n.id === ninjaId
                    ? {
                        ...freshCard,
                        id: n.id,
                        templateId: undefined,
                        fragments: n.fragments - needed,
                        fragmentsNeeded: needed,
                      }
                    : n
                ),
              };
            }
            showToast(`Evocata nuova copia di ${displayName} (${stageLabel} · Lv.${summonedLevel})!`);
            return {
              ...prev,
              ninjas: [
                ...prev.ninjas.map((n) =>
                  n.id === ninjaId
                    ? { ...n, fragments: n.fragments - needed, fragmentsNeeded: needed }
                    : n
                ),
                freshCard,
              ],
            };
          });
          break;
        }

        case 'package-one-click-sale': {
          const category = String(payload?.category ?? 'ninja');
          setState((prev) => {
            if (category === 'ninja') {
              const deployed = new Set<string>();
              prev.formations.forEach((f) => f.forEach((id) => id && deployed.add(id)));
              const ownedNinjas = prev.ninjas.filter((n) => n.owned);
              let soldCount = 0;
              let gainedSilver = 0;
              const soldNinjaIds = new Set<string>();

              const updatedNinjas = prev.ninjas.flatMap((n) => {
                if (!n.owned) return [n];
                const isLocked = n.locked ?? deployed.has(n.id);
                if (isLocked || deployed.has(n.id)) return [n];
                if (ownedNinjas.length - soldCount <= 1) return [n]; // never sell last remaining ninja
                soldCount += 1;
                soldNinjaIds.add(n.id);
                gainedSilver += getNinjaSellValue(n);
                return n.templateId ? [] : [{ ...n, owned: false }];
              });

              if (soldCount === 0) {
                playSfx('error', sfx);
                showToast('No unlocked non-formation Ninjas to sell!');
                return prev;
              }
              const updatedCursedSeals = (prev.cursedSeals ?? []).map((seal) =>
                seal.equippedBy && soldNinjaIds.has(seal.equippedBy)
                  ? { ...seal, equippedBy: null, slotIndex: null }
                  : seal
              );
              playSfx('coin', sfx);
              showToast(`Sold ${soldCount} Ninja(s) for +${formatSilver(gainedSilver)} Silver!`);
              return {
                ...prev,
                silver: prev.silver + gainedSilver,
                ninjas: updatedNinjas,
                cursedSeals: updatedCursedSeals,
              };
            }

            if (category === 'equip') {
              let soldCount = 0;
              let gainedSilver = 0;

              const keptEquipment = (prev.equipment ?? []).filter((g) => {
                if (g.equippedTo || g.equipped || g.locked) return true;
                soldCount += 1;
                gainedSilver += getGearSellValue(g);
                return false;
              });

              if (soldCount === 0) {
                playSfx('error', sfx);
                showToast('No unlocked unequipped gear to sell!');
                return prev;
              }
              playSfx('coin', sfx);
              showToast(`Sold ${soldCount} Equipment item(s) for +${formatSilver(gainedSilver)} Silver!`);
              return {
                ...prev,
                silver: prev.silver + gainedSilver,
                equipment: keptEquipment,
              };
            }

            if (category === 'progression') {
              playSfx('error', sfx);
              showToast('Gli oggetti Progression non possono essere venduti!');
              return prev;
            }

            if (category === 'experience') {
              playSfx('error', sfx);
              showToast('Gli Exp Books non possono essere venduti!');
              return prev;
            }

            // Fragment One-click Sale: sell leftover fragments from owned ninjas
            let soldFrags = 0;
            let gainedSilver = 0;
            const updatedNinjas = prev.ninjas.map((n) => {
              if (!n.owned || n.fragments <= 0) return n;
              soldFrags += n.fragments;
              gainedSilver += n.fragments * 500;
              return { ...n, fragments: 0 };
            });

            if (soldFrags === 0) {
              playSfx('error', sfx);
              showToast('No excess Fragments to sell!');
              return prev;
            }
            playSfx('coin', sfx);
            showToast(`Sold ${soldFrags} Fragments for +${formatSilver(gainedSilver)} Silver!`);
            return {
              ...prev,
              silver: prev.silver + gainedSilver,
              ninjas: updatedNinjas,
            };
          });
          break;
        }

        case 'mine-sync-daily-reset': {
          const todayKey = getLocalDateKey();
          setState((prev) => {
            if (prev.mineState.lastResetDate === todayKey) return prev;
            return {
              ...prev,
              mineState: {
                ...prev.mineState,
                dailyCapturesUsed: 0,
                lastResetDate: todayKey,
              },
            };
          });
          break;
        }

        case 'mine-buy-forge-stone': {
          const stoneId = String(payload?.stoneId ?? '') as ForgeStoneKey;
          const quantity = Math.max(0, Math.floor(Number(payload?.quantity ?? 0)));
          const shopItem = getMineShopItemById(stoneId);
          if (!shopItem || quantity <= 0) break;

          setState((prev) => {
            const totalCost = shopItem.priceOres * quantity;
            if ((prev.ores ?? 0) < totalCost) {
              playSfx('error', sfx);
              showToast('Ores insufficienti!');
              return prev;
            }
            playSfx('upgrade', sfx);
            showToast(
              `Acquistato ${shopItem.name} ×${quantity} (-${totalCost.toLocaleString('it-IT')} Ores)`
            );
            return {
              ...prev,
              ores: (prev.ores ?? 0) - totalCost,
              inventory: {
                ...prev.inventory,
                [stoneId]: (prev.inventory[stoneId] ?? 0) + quantity,
              },
            };
          });
          break;
        }

        case 'mine-start-battle': {
          const mineId = String(payload?.mineId ?? '') as MineTierId;
          const tier = getMineTierById(mineId);
          const nowDate = new Date();
          const currentState = stateRef.current;
          if (!getFeatureUnlocks(currentState.dungeonStars).mine) {
            playSfx('error', sfx);
            showToast(`Capture PVE Mine bloccato: ${UNLOCK_LABELS.mine} (Dungeon Normal)!`);
            break;
          }
          const syncedMine = normalizeMineState(currentState.mineState, nowDate);
          const activeFormIds = (currentState.formations[currentState.activeFormIndex] ?? []).slice(0, 6);
          const hasValidNinja = activeFormIds.some(
            (nid) => Boolean(nid) && currentState.ninjas.some((n) => n.id === nid && n.owned)
          );

          if (syncedMine.activeOccupation) {
            playSfx('error', sfx);
            showToast('Hai già una miniera attiva: usa Collect o Leave prima di attaccare.');
            break;
          }
          if (syncedMine.dailyCapturesUsed >= MINE_MAX_DAILY_CAPTURES) {
            playSfx('error', sfx);
            showToast('Hai esaurito le 4 conquiste giornaliere di oggi.');
            break;
          }
          if (currentState.stamina < MINE_ATTACK_STAMINA_COST) {
            playSfx('error', sfx);
            showToast(`Stamina insufficiente (${MINE_ATTACK_STAMINA_COST} richiesta).`);
            break;
          }
          if (!hasValidNinja) {
            playSfx('error', sfx);
            showToast('Inserisci almeno 1 ninja nella formazione attiva prima di attaccare.');
            break;
          }

          // Immediately deduct 6 Stamina on battle start (kept even if defeated)
          setState((prev) => {
            const latestMine = normalizeMineState(prev.mineState, nowDate);
            if (
              latestMine.activeOccupation ||
              latestMine.dailyCapturesUsed >= MINE_MAX_DAILY_CAPTURES ||
              prev.stamina < MINE_ATTACK_STAMINA_COST
            ) {
              return prev;
            }
            const nextStamina = Math.max(0, prev.stamina - MINE_ATTACK_STAMINA_COST);
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              mineState: latestMine,
            };
          });
          playSfx('switch', sfx);
          setActiveBattleStage(buildMineBattleStage(tier));
          break;
        }

        case 'fight-the-hero-start-battle': {
          const stageId = String(payload?.stageId ?? '');
          const heroStage = getFightTheHeroStageById(stageId);
          if (!heroStage) break;

          const currentState = stateRef.current;
          const bossUnlock = getFightTheHeroStageUnlockInfo(stageId, currentState.dungeonStars);
          if (!bossUnlock.unlocked) {
            playSfx('error', sfx);
            showToast(`Boss bloccato: ${bossUnlock.requirementLabel} (Dungeon Normal)!`);
            break;
          }
          const activeFormIds = (currentState.formations[currentState.activeFormIndex] ?? []).slice(0, 6);
          const hasValidNinja = activeFormIds.some(
            (nid) => Boolean(nid) && currentState.ninjas.some((n) => n.id === nid && n.owned)
          );

          if (!hasValidNinja) {
            playSfx('error', sfx);
            showToast('Inserisci almeno 1 ninja nella formazione attiva prima di sfidare il Boss.');
            break;
          }
          if (currentState.stamina < FIGHT_THE_HERO_STAMINA_COST) {
            playSfx('error', sfx);
            showToast(`Stamina insufficiente (${FIGHT_THE_HERO_STAMINA_COST} richiesta).`);
            break;
          }

          // Immediately deduct 20 Stamina on battle start (kept even on defeat)
          setState((prev) => {
            if (prev.stamina < FIGHT_THE_HERO_STAMINA_COST) return prev;
            const nextStamina = Math.max(0, prev.stamina - FIGHT_THE_HERO_STAMINA_COST);
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
            };
          });
          playSfx('switch', sfx);
          setActiveBattleStage(buildFightTheHeroBattleStage(heroStage));
          break;
        }

        case 'fight-the-hero-battle-resolve': {
          const won = Boolean(payload?.won);
          const droppedGearKeys = Array.isArray(payload?.droppedGearKeys)
            ? (payload.droppedGearKeys as string[])
            : [];
          const droppedItems = Array.isArray(payload?.droppedItems)
            ? (payload.droppedItems as Array<{ itemKey: string; amount: number }>)
            : [];

          if (!won) {
            playSfx('error', sfx);
            break;
          }

          const createdGear = droppedGearKeys
            .map((k, idx) => {
              const uid = `${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
              if (k === 'might-guy-suit') return createMightGuySuitGear(`eq-might-guy-suit-drop-${uid}`);
              if (k === 'mighty-belt') return createMightyBeltGear(`eq-mighty-belt-drop-${uid}`);
              if (k === 'hand-bandages') return createHandBandagesGear(`eq-hand-bandages-drop-${uid}`);
              if (k === 'tsunade-coat') return createTsunadeCoatGear(`eq-tsunade-coat-drop-${uid}`);
              if (k === 'tsunade-necklace') return createTsunadeNecklaceGear(`eq-tsunade-necklace-drop-${uid}`);
              if (k === 'orochimaru-ring') return createOrochimaruRingGear(`eq-orochimaru-ring-drop-${uid}`);
              if (k === 'sword-of-kusanagi') return createSwordOfKusanagiGear(`eq-sword-of-kusanagi-drop-${uid}`);
              if (k === 'slug') return createSlugGear(`eq-slug-drop-${uid}`);
              if (k === 'sacrifice') return createSacrificeGear(`eq-sacrifice-drop-${uid}`);
              if (k === 'sakura-gloves') return createSakuraGlovesGear(`eq-sakura-gloves-drop-${uid}`);
              if (k === 'gamabunta') return createGamabuntaGear(`eq-gamabunta-drop-${uid}`);
              if (k === 'shukaku-body') return createShukakuBodyGear(`eq-shukaku-body-drop-${uid}`);
              return null;
            })
            .filter((g): g is GearPiece => g !== null);

          const bloodlineStonesGained = droppedItems
            .filter((it) => it.itemKey === 'bloodline-stone')
            .reduce((sum, it) => sum + it.amount, 0);

          if (createdGear.length > 0 || bloodlineStonesGained > 0) {
            setState((prev) => ({
              ...prev,
              equipment:
                createdGear.length > 0
                  ? [...(prev.equipment ?? []), ...createdGear]
                  : prev.equipment ?? [],
              inventory:
                bloodlineStonesGained > 0
                  ? {
                      ...prev.inventory,
                      bloodlineStones:
                        (prev.inventory.bloodlineStones ?? 0) + bloodlineStonesGained,
                    }
                  : prev.inventory,
            }));
            const dropSummary = [
              ...createdGear.map((g) => `${g.name} (Lv.1)`),
              ...(bloodlineStonesGained > 0 ? [`+${bloodlineStonesGained} Bloodline Stone`] : []),
            ];
            playSfx('breakthrough', sfx);
            showToast(`Drop ottenuto: ${dropSummary.join(', ')}!`);
            break;
          }

          playSfx('upgrade', sfx);
          break;
        }

        case 'gamabunta-event-start-battle': {
          const now = new Date();
          const currentState = stateRef.current;

          if (!isGamabuntaEventOpen(now)) {
            playSfx('error', sfx);
            showToast(`Evento chiuso — Aperto ${GAMABUNTA_OPEN_DAYS_LABEL}.`);
            break;
          }

          const syncedEvent = normalizeGamabuntaEventState(currentState.gamabuntaEventState, now);
          if (syncedEvent.attemptsUsed >= GAMABUNTA_MAX_DAILY_ATTEMPTS) {
            playSfx('error', sfx);
            showToast(`Tentativi giornalieri esauriti (0 / ${GAMABUNTA_MAX_DAILY_ATTEMPTS}).`);
            break;
          }

          const activeFormIds = (currentState.formations[currentState.activeFormIndex] ?? []).slice(0, 6);
          const hasValidNinja = activeFormIds.some(
            (nid) => Boolean(nid) && currentState.ninjas.some((n) => n.id === nid && n.owned)
          );
          if (!hasValidNinja) {
            playSfx('error', sfx);
            showToast('Inserisci almeno 1 ninja nella formazione attiva prima di sfidare Gamabunta.');
            break;
          }

          if (currentState.stamina < GAMABUNTA_STAMINA_COST) {
            playSfx('error', sfx);
            showToast(`Stamina insufficiente (${GAMABUNTA_STAMINA_COST} richiesta).`);
            break;
          }

          const todayKey = getGamabuntaLocalDateKey(now);
          setState((prev) => {
            const prevEvent = normalizeGamabuntaEventState(prev.gamabuntaEventState, now);
            if (
              prev.stamina < GAMABUNTA_STAMINA_COST ||
              prevEvent.attemptsUsed >= GAMABUNTA_MAX_DAILY_ATTEMPTS
            ) {
              return prev;
            }
            const nextStamina = Math.max(0, prev.stamina - GAMABUNTA_STAMINA_COST);
            return {
              ...prev,
              stamina: nextStamina,
              lastStaminaRegenAt: syncStaminaRegenTimestamp(nextStamina, prev.lastStaminaRegenAt),
              gamabuntaEventState: {
                dateKey: todayKey,
                attemptsUsed: prevEvent.attemptsUsed + 1,
              },
            };
          });
          playSfx('switch', sfx);
          setActiveBattleStage(buildGamabuntaBattleStage());
          break;
        }

        case 'gamabunta-event-battle-resolve': {
          const won = Boolean(payload?.won);
          const droppedExpBooks = Array.isArray(payload?.droppedExpBooks)
            ? (payload.droppedExpBooks as GamabuntaBookReward[])
            : [];

          if (!won) {
            playSfx('error', sfx);
            break;
          }

          if (droppedExpBooks.length > 0) {
            setState((prev) => {
              const nextBooks = normalizeExpBooksInventory(prev.expBooks);
              for (const entry of droppedExpBooks) {
                if (entry.amount > 0 && entry.bookId in nextBooks) {
                  nextBooks[entry.bookId] += Math.floor(entry.amount);
                }
              }
              return {
                ...prev,
                expBooks: nextBooks,
              };
            });
            const gotBonus = droppedExpBooks.some((b) => b.bookId === 'exp_book_6' && b.amount > 0);
            playSfx('breakthrough', sfx);
            showToast(
              gotBonus
                ? 'Vittoria! Exp Books 1–5 + Bonus Exp Book 6 accreditati!'
                : 'Vittoria! Exp Books 1–5 accreditati in Package → Experience!'
            );
            break;
          }

          playSfx('upgrade', sfx);
          break;
        }

        case 'mine-battle-resolve': {
          const mineId = String(payload?.mineId ?? '') as MineTierId;
          const won = Boolean(payload?.won);
          const tier = getMineTierById(mineId);
          const now = Date.now();

          setState((prev) => {
            const syncedMine = normalizeMineState(prev.mineState, new Date(now));
            if (!won) {
              return {
                ...prev,
                mineState: {
                  ...syncedMine,
                  battleHistory: [
                    {
                      id: `mine-log-${now}-${Math.random().toString(36).slice(2, 6)}`,
                      timestamp: now,
                      mineId: tier.id,
                      result: 'defeat' as const,
                      message: `Assalto a ${tier.name} Mine respinto (${MINE_ATTACK_STAMINA_COST} Stamina consumati, nessuna conquista giornaliera scalata).`,
                    },
                    ...syncedMine.battleHistory,
                  ].slice(0, MINE_BATTLE_HISTORY_LIMIT),
                },
              };
            }

            return {
              ...prev,
              mineState: {
                ...syncedMine,
                dailyCapturesUsed: Math.min(
                  MINE_MAX_DAILY_CAPTURES,
                  syncedMine.dailyCapturesUsed + 1
                ),
                activeOccupation: {
                  mineId: tier.id,
                  capturedAt: now,
                  endsAt: now + MINE_DURATION_MS,
                  totalOres: tier.totalOres,
                },
                battleHistory: [
                  {
                    id: `mine-log-${now}-${Math.random().toString(36).slice(2, 6)}`,
                    timestamp: now,
                    mineId: tier.id,
                    result: 'victory' as const,
                    message: `${tier.name} Mine conquistata! Occupazione di 2 ore avviata (${tier.totalOres.toLocaleString('it-IT')} Ores).`,
                  },
                  ...syncedMine.battleHistory,
                ].slice(0, MINE_BATTLE_HISTORY_LIMIT),
              },
            };
          });

          if (won) {
            showToast(`${tier.name} Mine conquistata! Timer 02:00:00 avviato.`);
          } else {
            showToast(`Assalto a ${tier.name} Mine fallito (-${MINE_ATTACK_STAMINA_COST} Stamina).`);
          }
          break;
        }

        case 'mine-collect-ores': {
          setState((prev) => {
            const occ = prev.mineState.activeOccupation;
            const now = Date.now();
            if (!occ || now < occ.endsAt) {
              playSfx('error', sfx);
              return prev;
            }
            const tier = getMineTierById(occ.mineId);
            const earned = occ.totalOres;
            playSfx('upgrade', sfx);
            showToast(`Raccolti +${earned.toLocaleString('it-IT')} Ores da ${tier.name} Mine!`);
            return {
              ...prev,
              ores: (prev.ores ?? 0) + earned,
              mineState: {
                ...prev.mineState,
                activeOccupation: null,
                battleHistory: [
                  {
                    id: `mine-log-${now}-${Math.random().toString(36).slice(2, 6)}`,
                    timestamp: now,
                    mineId: occ.mineId,
                    result: 'collected' as const,
                    oresEarned: earned,
                    message: `Ciclo 2h completato in ${tier.name} Mine: raccolti ${earned.toLocaleString('it-IT')} Ores.`,
                  },
                  ...prev.mineState.battleHistory,
                ].slice(0, MINE_BATTLE_HISTORY_LIMIT),
              },
            };
          });
          break;
        }

        case 'mine-leave-occupation': {
          setState((prev) => {
            const occ = prev.mineState.activeOccupation;
            if (!occ) return prev;
            const now = Date.now();
            const tier = getMineTierById(occ.mineId);
            const earned = calculateMineOresProgress(occ, now);
            playSfx('click', sfx);
            showToast(
              `Hai lasciato ${tier.name} Mine (+${earned.toLocaleString('it-IT')} Ores proporzionali).`
            );
            return {
              ...prev,
              ores: (prev.ores ?? 0) + earned,
              mineState: {
                ...prev.mineState,
                activeOccupation: null,
                battleHistory: [
                  {
                    id: `mine-log-${now}-${Math.random().toString(36).slice(2, 6)}`,
                    timestamp: now,
                    mineId: occ.mineId,
                    result: 'abandoned' as const,
                    oresEarned: earned,
                    message: `Abbandono anticipato di ${tier.name} Mine: raccolti ${earned.toLocaleString('it-IT')} Ores proporzionali.`,
                  },
                  ...prev.mineState.battleHistory,
                ].slice(0, MINE_BATTLE_HISTORY_LIMIT),
              },
            };
          });
          break;
        }

        case 'mine-fast-forward-test': {
          setState((prev) => {
            const occ = prev.mineState.activeOccupation;
            if (!occ) return prev;
            const now = Date.now();
            if (now >= occ.endsAt) return prev;
            playSfx('switch', sfx);
            showToast('Timer miniera portato a 00:00:00 (Test) — pronto per Collect!');
            return {
              ...prev,
              mineState: {
                ...prev.mineState,
                activeOccupation: {
                  ...occ,
                  capturedAt: now - MINE_DURATION_MS,
                  endsAt: now,
                },
              },
            };
          });
          break;
        }

        case 'cursed-seal-hunt': {
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }
          const currentSeals = curr.cursedSeals ?? [];
          const bagCount = getBagCursedSeals(currentSeals).length;
          const stage = normalizeCursedSealHuntStage(curr.cursedSealHuntStage);
          const stageCfg = getCursedSealHuntStageConfig(stage);

          if (bagCount >= CURSED_SEAL_BAG_CAPACITY) {
            playSfx('error', sfx);
            const text = `Borsa piena (${CURSED_SEAL_BAG_CAPACITY}/${CURSED_SEAL_BAG_CAPACITY})! Vendi o equipaggia un Seal prima di continuare.`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          if (curr.silver < stageCfg.silverCost) {
            playSfx('error', sfx);
            const text = `Silver insufficienti per ${stageCfg.name} (servono ${stageCfg.silverCost.toLocaleString('it-IT')} Silver).`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const success = Math.random() < stageCfg.successRate;
          if (success) {
            const typeId = rollRandomCursedSealType();
            const newSeal = createCursedSealInstance(typeId, stageCfg.rewardTier);
            const nextStage = stageCfg.nextStageOnSuccess;
            const nextCfg = getCursedSealHuntStageConfig(nextStage);
            const sealName = getCursedSealName(typeId, stageCfg.rewardTier);
            const bonusText = getCursedSealBonusLabel(typeId, stageCfg.rewardTier, 1);

            playSfx(stageCfg.rewardTier === 3 ? 'breakthrough' : 'upgrade', sfx);
            const stageNote =
              stage === 4
                ? 'Rango resettato a Genin.'
                : `Avanzi a ${nextCfg.name}!`;
            const text = `Successo su ${stageCfg.name}! Ottenuto ${sealName} (${bonusText}) · ${stageNote}`;
            showToast(text);
            onFeedback?.({ tone: 'ok', text });

            setState((prev) => ({
              ...prev,
              silver: Math.max(0, prev.silver - stageCfg.silverCost),
              cursedSealHuntStage: nextStage,
              cursedSeals: [...(prev.cursedSeals ?? []), newSeal],
            }));
          } else {
            const nextStage = stageCfg.nextStageOnFail;
            playSfx('error', sfx);
            const resetNote = stage === 0 ? 'Resti su Genin.' : 'Rango resettato a Genin.';
            const text = `Hunt fallito su ${stageCfg.name} (-${stageCfg.silverCost.toLocaleString('it-IT')} Silver) · ${resetNote}`;
            showToast(text);
            onFeedback?.({ tone: 'fail', text });

            setState((prev) => ({
              ...prev,
              silver: Math.max(0, prev.silver - stageCfg.silverCost),
              cursedSealHuntStage: nextStage,
            }));
          }
          break;
        }

        case 'cursed-seal-summon-sannin': {
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }
          const stage = normalizeCursedSealHuntStage(curr.cursedSealHuntStage);

          if (stage >= 3) {
            playSfx('error', sfx);
            const text = 'Sei già al rango Sannin o Kage!';
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          if (curr.gold < CURSED_SEAL_SUMMON_SANNIN_GOLD) {
            playSfx('error', sfx);
            const text = `Gold insufficienti per Summon Sannin (servono ${CURSED_SEAL_SUMMON_SANNIN_GOLD} Gold).`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          playSfx('breakthrough', sfx);
          const text = `Summon Sannin attivato! Rango portato a Sannin (-${CURSED_SEAL_SUMMON_SANNIN_GOLD} Gold).`;
          showToast(text);
          onFeedback?.({ tone: 'ok', text });

          setState((prev) => ({
            ...prev,
            gold: Math.max(0, prev.gold - CURSED_SEAL_SUMMON_SANNIN_GOLD),
            cursedSealHuntStage: 3,
          }));
          break;
        }

        case 'cursed-seal-one-click-hunt': {
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }
          const currentSeals = curr.cursedSeals ?? [];
          let bagCount = getBagCursedSeals(currentSeals).length;
          let stage = normalizeCursedSealHuntStage(curr.cursedSealHuntStage);
          let remainingSilver = curr.silver;

          if (bagCount >= CURSED_SEAL_BAG_CAPACITY) {
            playSfx('error', sfx);
            const text = `Borsa piena (${CURSED_SEAL_BAG_CAPACITY}/${CURSED_SEAL_BAG_CAPACITY})! Libera almeno uno slot prima di usare One-click Hunt.`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const initialCfg = getCursedSealHuntStageConfig(stage);
          if (remainingSilver < initialCfg.silverCost) {
            playSfx('error', sfx);
            const text = `Silver insufficienti per ${initialCfg.name} (servono ${initialCfg.silverCost.toLocaleString('it-IT')} Silver).`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          let attempts = 0;
          let silverSpent = 0;
          let t1Count = 0;
          let t2Count = 0;
          let t3Count = 0;
          const obtainedSeals: typeof currentSeals = [];

          while (attempts < CURSED_SEAL_ONE_CLICK_MAX_ATTEMPTS && bagCount < CURSED_SEAL_BAG_CAPACITY) {
            const cfg = getCursedSealHuntStageConfig(stage);
            if (remainingSilver < cfg.silverCost) break;

            attempts += 1;
            remainingSilver -= cfg.silverCost;
            silverSpent += cfg.silverCost;

            if (Math.random() < cfg.successRate) {
              const typeId = rollRandomCursedSealType();
              const newSeal = createCursedSealInstance(typeId, cfg.rewardTier);
              obtainedSeals.push(newSeal);
              bagCount += 1;
              if (cfg.rewardTier === 1) t1Count += 1;
              else if (cfg.rewardTier === 2) t2Count += 1;
              else t3Count += 1;
              stage = cfg.nextStageOnSuccess;
            } else {
              stage = cfg.nextStageOnFail;
            }
          }

          const finalCfg = getCursedSealHuntStageConfig(stage);
          const tierParts: string[] = [];
          if (t1Count > 0) tierParts.push(`${t1Count}× T1`);
          if (t2Count > 0) tierParts.push(`${t2Count}× T2`);
          if (t3Count > 0) tierParts.push(`${t3Count}× T3`);
          const obtainedText =
            obtainedSeals.length > 0
              ? `${obtainedSeals.length} Seal (${tierParts.join(', ')})`
              : '0 Seal';

          playSfx(t3Count > 0 ? 'breakthrough' : obtainedSeals.length > 0 ? 'upgrade' : 'error', sfx);
          const text = `One-click Hunt: ${attempts} tentativi · -${silverSpent.toLocaleString('it-IT')} Silver · ${obtainedText} · Rango: ${finalCfg.name}`;
          showToast(text);
          onFeedback?.({ tone: obtainedSeals.length > 0 ? 'ok' : 'fail', text });

          setState((prev) => ({
            ...prev,
            silver: Math.max(0, prev.silver - silverSpent),
            cursedSealHuntStage: stage,
            cursedSeals: [...(prev.cursedSeals ?? []), ...obtainedSeals],
          }));
          break;
        }

        case 'cursed-seal-sell': {
          const sealId = String(payload?.sealId ?? '');
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }
          const targetSeal = (curr.cursedSeals ?? []).find(
            (s) => s.id === sealId && s.equippedBy === null
          );
          if (!targetSeal) {
            playSfx('error', sfx);
            break;
          }

          const sellSilver = getCursedSealSellValue(targetSeal.tier);
          const sealName = getCursedSealName(targetSeal.typeId, targetSeal.tier);
          playSfx('coin', sfx);
          const text = `Venduto ${sealName} per +${sellSilver.toLocaleString('it-IT')} Silver.`;
          showToast(text);
          onFeedback?.({ tone: 'ok', text });

          setState((prev) => ({
            ...prev,
            silver: prev.silver + sellSilver,
            cursedSeals: (prev.cursedSeals ?? []).filter((s) => s.id !== sealId),
          }));
          break;
        }

        case 'cursed-seal-equip': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const slotIndex = Number(payload?.slotIndex ?? -1);
          const sealId = String(payload?.sealId ?? '');
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const ninja = curr.ninjas.find((n) => n.id === ninjaId && n.owned);
          if (!ninja) break;

          if (
            !Number.isInteger(slotIndex) ||
            slotIndex < 0 ||
            slotIndex >= CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS.length
          ) {
            break;
          }

          if (!isCursedSealSlotUnlocked(ninja.level, slotIndex)) {
            const reqLv = CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS[slotIndex];
            playSfx('error', sfx);
            const text = `Slot ${slotIndex + 1} bloccato: richiede Lv.${reqLv}.`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const seals = curr.cursedSeals ?? [];
          const bagSeal = seals.find((s) => s.id === sealId && s.equippedBy === null);
          if (!bagSeal) {
            playSfx('error', sfx);
            const text = 'Seal non disponibile nella borsa.';
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          // Enforce max 1 Seal per typeId across all OTHER slots of the same ninja
          const duplicateInOtherSlot = seals.some(
            (s) =>
              s.equippedBy === ninjaId &&
              s.slotIndex !== slotIndex &&
              s.typeId === bagSeal.typeId
          );
          if (duplicateInOtherSlot) {
            playSfx('error', sfx);
            const text = `${ninja.shortName ?? ninja.name} ha già un Seal di tipo ${CURSED_SEAL_TYPES[bagSeal.typeId].name} equipaggiato!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const sealName = getCursedSealName(bagSeal.typeId, bagSeal.tier);
          const bonusText = getCursedSealBonusLabel(bagSeal.typeId, bagSeal.tier, bagSeal.level);
          playSfx('upgrade', sfx);
          const text = `Equipaggiato ${sealName} (${bonusText}) nello Slot ${slotIndex + 1}.`;
          showToast(text);
          onFeedback?.({ tone: 'ok', text });

          setState((prev) => ({
            ...prev,
            cursedSeals: (prev.cursedSeals ?? []).map((s) => {
              // If another seal was in this slot, cleanly swap it back to the bag
              if (s.equippedBy === ninjaId && s.slotIndex === slotIndex) {
                return { ...s, equippedBy: null, slotIndex: null };
              }
              if (s.id === sealId) {
                return { ...s, equippedBy: ninjaId, slotIndex };
              }
              return s;
            }),
          }));
          break;
        }

        case 'cursed-seal-unequip': {
          const ninjaId = String(payload?.ninjaId ?? '');
          const slotIndex = Number(payload?.slotIndex ?? -1);
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const seals = curr.cursedSeals ?? [];
          const equippedSeal = seals.find(
            (s) => s.equippedBy === ninjaId && s.slotIndex === slotIndex
          );
          if (!equippedSeal) break;

          const bagCount = getBagCursedSeals(seals).length;
          if (bagCount >= CURSED_SEAL_BAG_CAPACITY) {
            playSfx('error', sfx);
            const text = `Borsa piena (${CURSED_SEAL_BAG_CAPACITY}/${CURSED_SEAL_BAG_CAPACITY})! Vendi un Seal prima di rimuovere.`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const sealName = getCursedSealName(equippedSeal.typeId, equippedSeal.tier);
          playSfx('switch', sfx);
          const text = `${sealName} rimosso e spostato nella Borsa.`;
          showToast(text);
          onFeedback?.({ tone: 'ok', text });

          setState((prev) => ({
            ...prev,
            cursedSeals: (prev.cursedSeals ?? []).map((s) =>
              s.id === equippedSeal.id ? { ...s, equippedBy: null, slotIndex: null } : s
            ),
          }));
          break;
        }

        case 'cursed-seal-upgrade': {
          const targetSealId = String(payload?.targetSealId ?? '');
          const rawFodderIds = Array.isArray(payload?.fodderSealIds)
            ? payload.fodderSealIds.map((id) => String(id))
            : [];
          const onFeedback = payload?.onFeedback as ((fb: CursedSealFeedback) => void) | undefined;
          const curr = stateRef.current;
          if (!getFeatureUnlocks(curr.dungeonStars).cursedSeal) {
            playSfx('error', sfx);
            const text = `Cursed Seal bloccato: ${UNLOCK_LABELS.cursedSeal} (Dungeon Normal)!`;
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const seals = curr.cursedSeals ?? [];
          const targetSeal = seals.find((s) => s.id === targetSealId);
          if (!targetSeal) {
            playSfx('error', sfx);
            break;
          }

          if (targetSeal.level >= CURSED_SEAL_MAX_LEVEL) {
            playSfx('error', sfx);
            const text = 'Questa Seal ha già raggiunto il livello massimo (Lv.10).';
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const requestedFodderSet = new Set(
            rawFodderIds.filter((id) => id && id !== targetSealId)
          );
          // Strictly absorb ONLY bag seals (equippedBy === null), never equipped seals or the target itself
          const validFodders = seals.filter(
            (s) => requestedFodderSet.has(s.id) && s.equippedBy === null && s.id !== targetSealId
          );

          if (validFodders.length === 0) {
            playSfx('error', sfx);
            const text = 'Seleziona almeno una Seal dalla Borsa per l’upgrade.';
            showToast(text);
            onFeedback?.({ tone: 'warn', text });
            break;
          }

          const consumedIdSet = new Set(validFodders.map((s) => s.id));
          const gainedExp = validFodders.reduce(
            (sum, seal) => sum + getCursedSealFodderExp(seal),
            0
          );
          const upgradedSeal = applyCursedSealExp(targetSeal, gainedExp);
          const leveledUp = upgradedSeal.level > targetSeal.level;
          const sealName = getCursedSealName(upgradedSeal.typeId, upgradedSeal.tier);
          const newBonus = getCursedSealBonusLabel(
            upgradedSeal.typeId,
            upgradedSeal.tier,
            upgradedSeal.level
          );

          playSfx(leveledUp ? 'breakthrough' : 'upgrade', sfx);
          const text = leveledUp
            ? `${sealName} potenziata a Lv.${upgradedSeal.level} (${newBonus}) · +${gainedExp.toLocaleString('it-IT')} EXP!`
            : `${sealName} +${gainedExp.toLocaleString('it-IT')} EXP (${validFodders.length} Seal assorbite).`;
          showToast(text);
          onFeedback?.({ tone: 'ok', text });

          setState((prev) => ({
            ...prev,
            cursedSeals: (prev.cursedSeals ?? [])
              .filter((s) => !consumedIdSet.has(s.id))
              .map((s) => (s.id === targetSealId ? upgradedSeal : s)),
          }));
          break;
        }

        case 'toggle-sound': {
          setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
          break;
        }

        case 'reset-save': {
          localStorage.removeItem(STORAGE_KEY);
          setState(buildFreshInitialState());
          setActiveScreen('home');
          showToast('Save data restored to initial state.');
          break;
        }

        default:
          break;
      }
    },
    [combatPower, showToast, state.soundEnabled]
  );

  return (
    <div className="w-screen h-[100dvh] bg-[#0b0503] flex items-center justify-center md:p-3 overflow-hidden">
      {/* Classic Portrait Mobile Game Viewport */}
      <main className="relative w-full h-full md:max-w-[430px] md:max-h-[850px] md:rounded-[12px] md:border-2 md:border-[#6e4e23] md:shadow-[0_24px_75px_rgba(0,0,0,0.92)] overflow-hidden flex flex-col bg-[#2d1208]">
        {/* Persistent Parchment Shinobi World Map Backdrop */}
        <ParchmentMapBg />

        {/* Persistent Top HUD */}
        <TopHud state={state} onOpenModal={handleOpenModal} />

        {/* Dynamic Center Game Area */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col">
          {activeScreen === 'home' && (
            <HomeView
              state={state}
              combatPower={combatPower}
              unclaimedRewardsCount={unclaimedRewardsCount}
              unreadMailsCount={unreadMailsCount}
              onNavigate={handleNavigate}
              onSwitchForm={handleSwitchForm}
              onOpenModal={handleOpenModal}
              onPugClick={handlePugClick}
            />
          )}

          {activeScreen === 'ninja' && (
            <NinjaScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'equipment' && (
            <EquipmentScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('ninja')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'skills' && (
            <SkillsScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('ninja')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'bloodline' && (
            <BloodlineScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('ninja')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'cursed-seal' && (
            <CursedSealScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('ninja')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'upgrade' && (
            <UpgradeScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onNavigate={handleNavigate}
              onAction={handleAction}
              onUpgradeNinjaWithExpBooks={handleUpgradeNinjaWithExpBooks}
            />
          )}

          {activeScreen === 'scroll' && (
            <ScrollScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'ninja-soul' && (
            <NinjaSoulScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'breakthrough' && (
            <BreakthroughScreen
              state={state}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onNavigate={handleNavigate}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'formation' && (
            <FormationScreen
              state={state}
              combatPower={combatPower}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'train' && (
            <TrainScreen
              state={state}
              combatPower={combatPower}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'reward' && (
            <RewardScreen
              state={state}
              combatPower={combatPower}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'clan' && (
            <ClanScreen
              state={state}
              combatPower={combatPower}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'summon-beast' && (
            <SummonBeastScreen
              state={state}
              combatPower={combatPower}
              selectedNinjaId={selectedNinjaId}
              onSelectNinja={setSelectedNinjaId}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'dungeon' && (
            <DungeonScreen
              state={state}
              combatPower={combatPower}
              onAction={handleAction}
              onStartBattle={(st) => {
                const unlockCheck = isDungeonStageUnlocked(st.key, state.dungeonStars);
                if (!unlockCheck.unlocked) {
                  playSfx('error', state.soundEnabled);
                  showToast(`Supera prima il dungeon ${unlockCheck.prevCode}!`);
                  return;
                }
                if (state.stamina < st.stamina) {
                  playSfx('error', state.soundEnabled);
                  showToast('Not enough Stamina!');
                  return;
                }
                playSfx('click', state.soundEnabled);
                setActiveBattleStage(st);
              }}
            />
          )}

          {activeScreen === 'package' && (
            <PackageScreen state={state} onAction={handleAction} />
          )}

          {(activeScreen === 'shop' || activeScreen === 'arena') && (
            <AuxBottomScreen
              route={activeScreen}
              state={state}
              combatPower={combatPower}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}

          {activeScreen === 'event' && (
            <EventScreen state={state} onAction={handleAction} />
          )}

          {activeScreen === 'mail' && (
            <MailScreen
              state={state}
              onBack={() => handleNavigate('home')}
              onAction={handleAction}
            />
          )}
        </div>

        {/* Persistent Marquee + 6-Button Bottom Navigation Dock */}
        <BottomDock
          activeScreen={activeScreen}
          onNavigate={(route) => handleNavigate(route)}
          marqueeText={`Welcome back to the Shinobi World, ${state.playerName}!  ★  Spend gold to obtain Tsunade Ninja Fragments (1 days countdown)  ★  Clan ${state.clan.name} Raid Boss active!`}
        />

        {/* Floating RPG Action Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute top-[94px] left-1/2 -translate-x-1/2 z-50 max-w-[90%] px-3.5 py-1.5 rounded-md bg-[#180c06]/95 border border-[#f5d068] text-[11.5px] font-extrabold text-[#fef08a] text-center shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
          >
            {toast}
          </div>
        )}

        {/* Top Bar & Utility Modals */}
        <GameModal
          modal={activeModal}
          state={state}
          combatPower={combatPower}
          onClose={() => setActiveModal(null)}
          onAction={handleAction}
        />

        {/* Full-Screen Animated Dungeon / PvE Mine Battle Arena */}
        {activeBattleStage && (
          <DungeonBattleScreen
            state={state}
            stage={activeBattleStage}
            onResolve={({
              won,
              starsEarned,
              droppedCardTemplateIds,
              droppedGearKeys,
              droppedFragments,
              droppedItems,
              droppedExpBooks,
            }) => {
              if (activeBattleStage.battleMode === 'mine' && activeBattleStage.mineId) {
                handleAction('mine-battle-resolve', {
                  mineId: activeBattleStage.mineId,
                  won,
                });
                return;
              }
              if (activeBattleStage.battleMode === 'fight-the-hero') {
                handleAction('fight-the-hero-battle-resolve', {
                  stageId: activeBattleStage.heroStageId,
                  won,
                  droppedGearKeys,
                  droppedItems,
                });
                return;
              }
              if (activeBattleStage.battleMode === 'gamabunta-event') {
                handleAction('gamabunta-event-battle-resolve', {
                  won,
                  droppedExpBooks: droppedExpBooks ?? [],
                });
                return;
              }
              handleAction('dungeon-stage-battle', {
                mode: 'atk',
                count: 1,
                stageKey: activeBattleStage.key,
                code: activeBattleStage.code,
                title: activeBattleStage.title,
                staminaCost: activeBattleStage.stamina,
                expReward: activeBattleStage.expReward,
                enemyPower: activeBattleStage.enemyPower,
                silverReward: activeBattleStage.silverReward,
                stonesReward: activeBattleStage.stonesReward ?? 0,
                fragsReward: activeBattleStage.fragsReward ?? 0,
                cardDrops: activeBattleStage.cardDrops ?? [],
                droppedCardTemplateIds,
                gearDrops: activeBattleStage.gearDrops ?? [],
                droppedGearKeys,
                fragmentDrops: activeBattleStage.fragmentDrops ?? [],
                droppedFragments,
                itemDrops: activeBattleStage.itemDrops ?? [],
                droppedItems,
                won,
                starsEarned,
              });
            }}
            onClose={() => setActiveBattleStage(null)}
          />
        )}
      </main>
    </div>
  );
}

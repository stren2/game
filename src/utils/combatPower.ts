import { BLOODLINE_BY_ID, normalizeBloodlineSlots } from '../data/bloodlineData';
import {
  CURSED_SEAL_BASE_WRATH,
  CURSED_SEAL_MAX_WRATH,
  getCursedSealStatValue,
} from '../data/cursedSealData';
import {
  computePassiveSkillStatBonusesAtLevel,
  getOwnedPassiveSkillLevel,
  getPassiveSkillById,
} from '../data/skillsData';
import {
  CursedSealInstance,
  EquipmentSlotKey,
  EquipmentSpecialEffectTrigger,
  ForgeStoneKey,
  GameState,
  GearPiece,
  Ninja,
  NinjaGrowth,
  OwnedPassiveSkillState,
} from '../types/game';

export const MAX_NINJA_LEVEL = 30;
export const MAX_EVOLVED_NINJA_LEVEL = 40;
export const MAX_CARD_LEVEL = 100;
export const MAX_GEAR_LEVEL = 50;

export type EvolutionStage = 1 | 2 | 3 | 4 | 5;

export interface EvolutionStageConfig {
  stage: EvolutionStage;
  label: string;
  evolutionMult: number;
  maxLevel: number;
  requiredLevelToUnlock: number;
  borderClass: string;
  glowBorderClass: string;
  borderColor: string;
}

export const EVOLUTION_STAGE_TABLE: Record<EvolutionStage, EvolutionStageConfig> = {
  1: {
    stage: 1,
    label: 'Forma I',
    evolutionMult: 1.0,
    maxLevel: 30,
    requiredLevelToUnlock: 0,
    borderClass: 'border-[#22c55e]',
    glowBorderClass:
      'border-2 border-[#22c55e] shadow-[0_0_14px_rgba(34,197,94,0.52),0_8px_20px_rgba(0,0,0,0.85)]',
    borderColor: '#22c55e',
  },
  2: {
    stage: 2,
    label: 'Forma II',
    evolutionMult: 1.2,
    maxLevel: 40,
    requiredLevelToUnlock: 30,
    borderClass: 'border-[#3b82f6]',
    glowBorderClass:
      'border-2 border-[#3b82f6] shadow-[0_0_16px_rgba(59,130,246,0.68),0_8px_20px_rgba(0,0,0,0.85)]',
    borderColor: '#3b82f6',
  },
  3: {
    stage: 3,
    label: 'Forma III',
    evolutionMult: 1.7,
    maxLevel: 60,
    requiredLevelToUnlock: 40,
    borderClass: 'border-[#a855f7]',
    glowBorderClass:
      'border-2 border-[#a855f7] shadow-[0_0_16px_rgba(168,85,247,0.72),0_8px_20px_rgba(0,0,0,0.85)]',
    borderColor: '#a855f7',
  },
  4: {
    stage: 4,
    label: 'Forma IV',
    evolutionMult: 2.2,
    maxLevel: 80,
    requiredLevelToUnlock: 60,
    borderClass: 'border-[#f59e0b]',
    glowBorderClass:
      'border-2 border-[#f59e0b] shadow-[0_0_18px_rgba(245,158,11,0.72),0_8px_20px_rgba(0,0,0,0.85)]',
    borderColor: '#f59e0b',
  },
  5: {
    stage: 5,
    label: 'Forma V',
    evolutionMult: 2.8,
    maxLevel: 100,
    requiredLevelToUnlock: 80,
    borderClass: 'border-[#ef4444]',
    glowBorderClass:
      'border-2 border-[#ef4444] shadow-[0_0_18px_rgba(239,68,68,0.76),0_8px_20px_rgba(0,0,0,0.85)]',
    borderColor: '#ef4444',
  },
};

export function normalizeEvolutionStage(
  ninjaOrStage?: Pick<Ninja, 'evolutionStage'> | number
): EvolutionStage {
  const raw =
    typeof ninjaOrStage === 'number'
      ? ninjaOrStage
      : ninjaOrStage?.evolutionStage ?? 1;
  const floored = Math.floor(Number.isFinite(raw) ? raw : 1);
  if (floored <= 1) return 1;
  if (floored >= 5) return 5;
  return floored as EvolutionStage;
}

export function getEvolutionStageConfig(
  ninjaOrStage?: Pick<Ninja, 'evolutionStage'> | number
): EvolutionStageConfig {
  return EVOLUTION_STAGE_TABLE[normalizeEvolutionStage(ninjaOrStage)];
}

export function getEvolutionMult(
  ninjaOrStage?: Pick<Ninja, 'evolutionStage'> | number
): number {
  return getEvolutionStageConfig(ninjaOrStage).evolutionMult;
}

export function getNinjaMaxLevel(ninjaOrStage?: Pick<Ninja, 'evolutionStage'> | number): number {
  return getEvolutionStageConfig(ninjaOrStage).maxLevel;
}

export function getNinjaStageBorderClass(
  ninjaOrStage?: Pick<Ninja, 'evolutionStage'> | number
): string {
  return getEvolutionStageConfig(ninjaOrStage).borderClass;
}

export function getNinjaStageGlowBorderClass(
  ninjaOrStage?: Pick<Ninja, 'evolutionStage'> | number
): string {
  return getEvolutionStageConfig(ninjaOrStage).glowBorderClass;
}

/**
 * Border color is tied strictly to the card's Evolution Form (1..5), never to its level.
 */
export function getNinjaLevelBorderClass(_level: number, evolutionStage = 1): string {
  return getNinjaStageBorderClass(evolutionStage);
}

export function getCardIdentityKey(ninja: Pick<Ninja, 'id' | 'templateId'>): string {
  return ninja.templateId ?? ninja.id;
}

const CANONICAL_CHARACTER_FAMILY_MAP: Record<string, string> = {
  'naruto-lvl-0': 'naruto',
  'sasuke-uchiha-lvl-0': 'sasuke',
};

/**
 * Resolves the canonical character family key across all 5 Evolution Forms (I -> V)
 * and any level or copy suffix, without conflating distinct characters
 * (e.g. 'orochimaru' vs 'orochimaru-sasuke', 'edo-hashirama' vs 'edo-tobirama').
 */
export function getCharacterBaseKey(
  card: Pick<Ninja, 'id' | 'templateId' | 'name' | 'shortName'>
): string {
  const rawId = (card.templateId ?? card.id ?? '').trim().toLowerCase();
  if (rawId) {
    const baseTemplateId = rawId.split('__')[0].trim();
    const mapped = CANONICAL_CHARACTER_FAMILY_MAP[baseTemplateId];
    if (mapped) return mapped;
    const strippedId = baseTemplateId.replace(/-(?:ii|iii|iv|v)$/i, '');
    if (strippedId) return strippedId;
  }

  return (card.shortName ?? card.name ?? '')
    .trim()
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+(?:ii|iii|iv|v)$/i, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export function canCardEquipGear(
  card: Pick<Ninja, 'id' | 'templateId' | 'name' | 'shortName'>,
  gear: Pick<GearPiece, 'uniqueOwnerKey' | 'uniqueOwnerKeys' | 'exclusiveToCharacter'>
): boolean {
  const allowedKeys =
    gear.uniqueOwnerKeys && gear.uniqueOwnerKeys.length > 0
      ? gear.uniqueOwnerKeys
      : gear.uniqueOwnerKey
        ? [gear.uniqueOwnerKey]
        : gear.exclusiveToCharacter
          ? [gear.exclusiveToCharacter]
          : [];
  if (allowedKeys.length === 0) return true;
  const cardKey = getCharacterBaseKey(card);
  return allowedKeys.some(
    (k) => k.trim().toLowerCase().replace(/\s+/g, '-') === cardKey
  );
}

/**
 * Fixed equipment trigger evaluation order matching the Equipment UI
 * (Top-to-Bottom: Left Column then Right Column).
 */
export const EQUIPMENT_TRIGGER_SLOT_ORDER: readonly EquipmentSlotKey[] = [
  'headband',
  'armor',
  'gauntlet',
  'kunai',
  'necklace',
  'ring',
  'shuriken',
  'boots',
] as const;

export function getEquipmentTriggerLabel(
  trigger: EquipmentSpecialEffectTrigger,
  onlySkillDamage?: boolean
): string {
  switch (trigger) {
    case 'after-unique-skill':
      return 'Dopo Unique Skill';
    case 'after-active-skill':
      return 'Dopo Active Skill';
    case 'after-damage-taken':
      return onlySkillDamage ? 'Dopo Danno da Skill' : 'Dopo Danno Subito';
  }
}

export function getOrderedEquippedGearForCard(
  cardId: string,
  equipment?: GearPiece[]
): GearPiece[] {
  if (!equipment || equipment.length === 0) return [];
  const slotRank = (slotKey?: EquipmentSlotKey): number => {
    if (!slotKey) return 99;
    const idx = EQUIPMENT_TRIGGER_SLOT_ORDER.indexOf(slotKey);
    return idx === -1 ? 99 : idx;
  };
  return equipment
    .filter((g) => g.equippedTo === cardId)
    .sort((a, b) => slotRank(a.slotKey) - slotRank(b.slotKey));
}

/**
 * EXP required to advance from `currentLevel` to `currentLevel + 1` (Lv.0 -> Lv.100):
 * - 0..39  (Lv.1-40):   5 + 50 * currentLevel
 * - 40..59 (Lv.41-60):  2000 * (currentLevel - 39)
 * - 60..79 (Lv.61-80):  150000 + 50000 * (currentLevel - 60)
 * - 80..99 (Lv.81-100): 2000000 fixed
 */
export function getNinjaXpNeeded(level: number, maxLevel = MAX_CARD_LEVEL): number {
  const currentLevel = Math.max(0, Math.floor(level));
  if (currentLevel >= maxLevel || currentLevel >= MAX_CARD_LEVEL) return 0;
  if (currentLevel <= 39) return 5 + 50 * currentLevel;
  if (currentLevel <= 59) return 2000 * (currentLevel - 39);
  if (currentLevel <= 79) return 150000 + 50000 * (currentLevel - 60);
  if (currentLevel <= 99) return 2000000;
  return 0;
}

export function applyNinjaExp(
  ninja: Ninja,
  gainedExp: number
): { ninja: Ninja; levelsGained: number } {
  const maxLevel = getNinjaMaxLevel(ninja);
  if (ninja.level >= maxLevel) {
    return { ninja: { ...ninja, level: maxLevel, xp: 0 }, levelsGained: 0 };
  }
  if (gainedExp <= 0) {
    return { ninja, levelsGained: 0 };
  }

  let curLevel = Math.max(0, Math.floor(ninja.level));
  let curXp = Math.max(0, Math.floor(ninja.xp ?? 0)) + Math.floor(gainedExp);
  let levelsGained = 0;

  while (curLevel < maxLevel) {
    const needed = getNinjaXpNeeded(curLevel, maxLevel);
    if (curXp < needed) break;
    curXp -= needed;
    curLevel += 1;
    levelsGained += 1;
  }

  if (curLevel >= maxLevel) {
    curLevel = maxLevel;
    curXp = 0;
  }

  return {
    ninja: { ...ninja, level: curLevel, xp: curXp },
    levelsGained,
  };
}

export interface CardCombatStats {
  chakra: number;
  initialChakra: number;
  dodge: number;
  tAtk: number;
  nAtk: number;
  gAtk: number;
  hit: number;
  chakraRecovery: number;
  tDef: number;
  nDef: number;
  gDef: number;
  critRate: number;
  critRes: number;
  critScaler: number;
  critDef: number;
  startingWrath?: number;
  hp: number;
  combat: number;
}

export interface DerivedNinjaStats {
  atk: number;
  def: number;
  hp: number;
  spd: number;
  power: number;
  cardStats: CardCombatStats;
}

export function getNinjaGrowth(ninja: Ninja): NinjaGrowth {
  const g = ninja.growth ?? {
    nin: 280,
    tai: 260,
    gen: 240,
    vit: 155,
    int: 310,
  };
  const pillBoost = (ninja.pillsUsed ?? 0) * 3;
  const sealBoost = (ninja.cursedSealLevel ?? 0) * 6;
  const bloodBoost = (ninja.bloodlineLevel ?? 0) * 8;
  return {
    nin: g.nin + pillBoost + sealBoost + bloodBoost,
    tai: g.tai + Math.round(pillBoost * 0.9) + sealBoost,
    gen: g.gen + Math.round(pillBoost * 0.8) + bloodBoost,
    vit: g.vit + Math.round(pillBoost * 0.6) + Math.round(sealBoost * 0.5),
    int: g.int + pillBoost + bloodBoost,
  };
}

export interface GearForgeUpgradeCost {
  tier: 1 | 2 | 3 | 4 | 5;
  stoneKey: ForgeStoneKey;
  stoneName: string;
  quantity: number;
  silverCost: 0;
}

/**
 * Equipment Enhance cost using Forge Stone 1..5 (Lv.1 -> Lv.50, 0 Silver):
 * - Lv.1..10  -> Forge Stone 1 (1..10, total 55)
 * - Lv.11..20 -> Forge Stone 2 (1..10, total 55)
 * - Lv.21..30 -> Forge Stone 3 (1..10, total 55)
 * - Lv.31..40 -> Forge Stone 4 (1..10, total 55)
 * - Lv.41..49 -> Forge Stone 5 (1..9, total 45, up to Cap Lv.50)
 */
export function getGearForgeUpgradeCost(currentLevel: number): GearForgeUpgradeCost | null {
  const lvl = Math.floor(currentLevel);
  if (lvl < 1 || lvl >= MAX_GEAR_LEVEL) return null;
  const tier = (Math.floor((lvl - 1) / 10) + 1) as 1 | 2 | 3 | 4 | 5;
  const quantity = ((lvl - 1) % 10) + 1;
  return {
    tier,
    stoneKey: `forge_stone_${tier}` as ForgeStoneKey,
    stoneName: `Forge Stone ${tier}`,
    quantity,
    silverCost: 0,
  };
}

export function getEnhanceCosts(pieceOrLevel: GearPiece | number): { silverCost: number; goldCost: number } {
  if (typeof pieceOrLevel === 'object' && pieceOrLevel.baseEnhanceSilver != null) {
    const maxLvl = pieceOrLevel.maxLevel ?? MAX_GEAR_LEVEL;
    const lvl = Math.max(1, Math.min(maxLvl, Math.floor(pieceOrLevel.level)));
    const pct = pieceOrLevel.enhanceSilverPct ?? 30;
    let silverCost = pieceOrLevel.baseEnhanceSilver;
    for (let i = 1; i < lvl; i++) {
      silverCost = Math.round(silverCost * (1 + pct / 100));
    }
    return {
      silverCost,
      goldCost: Math.max(1, Math.ceil(silverCost / 100)),
    };
  }
  const lvl = Math.max(
    1,
    Math.floor(typeof pieceOrLevel === 'number' ? pieceOrLevel : pieceOrLevel.level)
  );
  return {
    silverCost: lvl * 500,
    goldCost: 10 + lvl,
  };
}

export interface GearBonusBreakdown {
  hp: number;
  chakra: number;
  initialChakra: number;
  dodge: number;
  tAtk: number;
  nAtk: number;
  gAtk: number;
  hit: number;
  chakraRecovery: number;
  chakraRec: number;
  tDef: number;
  nDef: number;
  gDef: number;
  critRate: number;
  critRes: number;
  critScaler: number;
  critDef: number;
}

export const GEAR_MAX_REFINE_LEVEL = 3;

export interface GearRefineStepConfig {
  nextLevel: 1 | 2 | 3;
  copiesRequired: number;
  silverCost: number;
  multiplier: number;
  bonusPct: number;
}

export const GEAR_REFINE_STEPS: readonly GearRefineStepConfig[] = [
  { nextLevel: 1, copiesRequired: 1, silverCost: 100000, multiplier: 1.15, bonusPct: 15 },
  { nextLevel: 2, copiesRequired: 2, silverCost: 300000, multiplier: 1.35, bonusPct: 35 },
  { nextLevel: 3, copiesRequired: 3, silverCost: 500000, multiplier: 1.6, bonusPct: 60 },
] as const;

export function normalizeGearRefineLevel(refineLevel?: number): 0 | 1 | 2 | 3 {
  const raw = Math.floor(Number.isFinite(refineLevel) ? (refineLevel as number) : 0);
  if (raw <= 0) return 0;
  if (raw >= GEAR_MAX_REFINE_LEVEL) return 3;
  return raw as 0 | 1 | 2 | 3;
}

export function getGearRefineMultiplier(refineLevel?: number): number {
  const level = normalizeGearRefineLevel(refineLevel);
  if (level === 1) return 1.15;
  if (level === 2) return 1.35;
  if (level === 3) return 1.6;
  return 1;
}

export function getGearRefineBonusPct(refineLevel?: number): number {
  const level = normalizeGearRefineLevel(refineLevel);
  if (level === 1) return 15;
  if (level === 2) return 35;
  if (level === 3) return 60;
  return 0;
}

export function getGearRefineCost(currentRefineLevel: number): GearRefineStepConfig | null {
  const level = normalizeGearRefineLevel(currentRefineLevel);
  if (level >= GEAR_MAX_REFINE_LEVEL) return null;
  return GEAR_REFINE_STEPS[level] ?? null;
}

export function getGearCanonicalKey(
  gear: Pick<GearPiece, 'id' | 'name' | 'slot' | 'slotKey'>,
  resolveCatalogTemplate?: (
    g: Pick<GearPiece, 'id' | 'name' | 'slotKey'>
  ) => GearPiece | undefined
): string {
  const catalogTpl = resolveCatalogTemplate?.(gear);
  if (catalogTpl) return catalogTpl.id;
  const normName = (gear.name ?? '').trim().toLowerCase();
  const normSlot = (gear.slotKey ?? gear.slot ?? '').trim().toLowerCase();
  return `${normName}::${normSlot}`;
}

/**
 * Returns all eligible duplicate copies in the player's inventory that can be consumed to Refine `targetGear`:
 * - copy.id !== targetGear.id
 * - unequipped (!copy.equippedTo && !copy.equipped)
 * - Refine +0 (normalizeGearRefineLevel(copy.refineLevel) === 0)
 * - same canonical equipment key (template/name + slot)
 * Sorted by `level` ascending (consuming Lv.1 copies first, deterministic tie-break by original order).
 */
export function getEligibleRefineCopies(
  targetGear: GearPiece,
  equipmentPool: GearPiece[],
  resolveCatalogTemplate?: (
    g: Pick<GearPiece, 'id' | 'name' | 'slotKey'>
  ) => GearPiece | undefined
): GearPiece[] {
  const targetKey = getGearCanonicalKey(targetGear, resolveCatalogTemplate);
  const indexed: Array<{ piece: GearPiece; index: number }> = [];
  for (let i = 0; i < equipmentPool.length; i++) {
    const copy = equipmentPool[i];
    if (copy.id === targetGear.id) continue;
    if (copy.equippedTo || copy.equipped) continue;
    if (normalizeGearRefineLevel(copy.refineLevel) !== 0) continue;
    if (getGearCanonicalKey(copy, resolveCatalogTemplate) !== targetKey) continue;
    indexed.push({ piece: copy, index: i });
  }
  indexed.sort((a, b) => {
    const lvlDiff = (a.piece.level ?? 1) - (b.piece.level ?? 1);
    if (lvlDiff !== 0) return lvlDiff;
    return a.index - b.index;
  });
  return indexed.map((entry) => entry.piece);
}

export function formatGearGrowthPerLevel(value: number): string {
  const clean = Number(value.toFixed(2));
  return Number.isInteger(clean) ? String(clean) : String(clean);
}

export function computeSingleGearBonuses(
  g: GearPiece,
  levelOverride?: number,
  refineLevelOverride?: number
): GearBonusBreakdown {
  const maxLvl = g.maxLevel ?? MAX_GEAR_LEVEL;
  const effectiveLevel = Math.max(1, Math.min(maxLvl, Math.floor(levelOverride ?? g.level)));
  const delta = Math.max(0, effectiveLevel - 1);
  const enhanceScale = 1 + delta * 0.2;
  const refineMult = getGearRefineMultiplier(
    refineLevelOverride !== undefined ? refineLevelOverride : g.refineLevel
  );
  const polishAdd = (g.polishLevel ?? 0) * 4;
  const embedAdd = (g.embedLevel ?? 0) * 6;
  const awakeMult = 1 + (g.awakeLevel ?? 0) * 0.25;

  const hasLinearGrowth =
    g.hpPerLevel !== undefined ||
    g.tAtkPerLevel !== undefined ||
    g.nAtkPerLevel !== undefined ||
    g.gAtkPerLevel !== undefined ||
    g.tDefPerLevel !== undefined ||
    g.nDefPerLevel !== undefined ||
    g.gDefPerLevel !== undefined;

  // Combat primary stats (HP, T/N/G.ATK, T/N/G.DEF): scaled by Refine multiplier
  const scalePrimary = (base?: number, perLevel?: number) => {
    const baseVal = base ?? 0;
    const perVal = perLevel ?? 0;
    if (baseVal === 0 && perVal === 0) return 0;
    if (hasLinearGrowth) {
      const linearVal = Number((baseVal + perVal * delta).toFixed(6));
      return Math.round(Number(((linearVal + polishAdd + embedAdd) * refineMult * awakeMult).toFixed(6)));
    }
    return Math.round(Number(((baseVal * enhanceScale + polishAdd + embedAdd) * refineMult * awakeMult).toFixed(6)));
  };

  // Combat secondary stats (Hit, Dodge, Crit Rate, Crit Res, Crit Scaler, Crit Def): scaled by Refine multiplier
  const scaleSecondaryCombat = (base?: number, perLevel?: number) => {
    const baseVal = base ?? 0;
    const perVal = perLevel ?? 0;
    if (baseVal === 0 && perVal === 0) return 0;
    if (perLevel !== undefined) {
      const linearVal = Number((baseVal + perVal * delta).toFixed(6));
      return Math.round(Number((linearVal * refineMult * awakeMult).toFixed(6)));
    }
    return Math.round(Number((baseVal * (1 + delta * 0.1) * refineMult * awakeMult).toFixed(6)));
  };

  // Resource stats (Chakra Max, Ch. Init, Chakra Rec): 0% Refine influence
  const scaleResource = (base?: number, perLevel?: number) => {
    const baseVal = base ?? 0;
    const perVal = perLevel ?? 0;
    if (baseVal === 0 && perVal === 0) return 0;
    if (perLevel !== undefined) {
      const linearVal = Number((baseVal + perVal * delta).toFixed(6));
      return Math.round(Number((linearVal * awakeMult).toFixed(6)));
    }
    return Math.round(Number((baseVal * (1 + delta * 0.1) * awakeMult).toFixed(6)));
  };

  const gAtkBase = g.gAtkBonus ?? g.gAtk;
  const gDefBase = g.gDefBonus ?? g.gDef;
  const critRateBase = g.critRateBonus ?? g.critRate;
  const critResBase = g.critResBonus ?? g.critRes;
  const critDefBase = g.critDefBonus ?? g.critDef;
  const chakraBase = g.chakraBonus ?? g.chakraMax;
  const chakraPerLevel =
    g.chakraMaxPerLevel ?? g.chakraPerLevel ?? (g.chakraMax !== undefined ? 0 : undefined);
  const initialChakraBase = g.initialChakraBonus ?? g.initialChakra;
  const chakraRecBase = g.chakraRecoveryBonus ?? g.chakraRec;
  const chakraRecPerLevel =
    g.chakraRecPerLevel ?? g.chakraRecoveryPerLevel ?? (g.chakraRec !== undefined ? 0 : undefined);
  const resolvedChakraRecovery = scaleResource(chakraRecBase, chakraRecPerLevel);

  return {
    hp: scalePrimary(g.hpBonus, g.hpPerLevel),
    chakra: scaleResource(chakraBase, chakraPerLevel),
    initialChakra: scaleResource(initialChakraBase, g.initialChakraPerLevel),
    dodge: scaleSecondaryCombat(g.dodgeBonus, g.dodgePerLevel),
    tAtk: scalePrimary(g.tAtkBonus, g.tAtkPerLevel),
    nAtk: scalePrimary(g.nAtkBonus, g.nAtkPerLevel),
    gAtk: scalePrimary(gAtkBase, g.gAtkPerLevel),
    hit: scaleSecondaryCombat(g.hitBonus, g.hitPerLevel),
    chakraRecovery: resolvedChakraRecovery,
    chakraRec: resolvedChakraRecovery,
    tDef: scalePrimary(g.tDefBonus, g.tDefPerLevel),
    nDef: scalePrimary(g.nDefBonus, g.nDefPerLevel),
    gDef: scalePrimary(gDefBase, g.gDefPerLevel),
    critRate: scaleSecondaryCombat(critRateBase, g.critRatePerLevel),
    critRes: scaleSecondaryCombat(critResBase, g.critResPerLevel),
    critScaler: scaleSecondaryCombat(g.critScalerBonus, g.critScalerPerLevel),
    critDef: scaleSecondaryCombat(critDefBase, g.critDefPerLevel),
  };
}

export function getGearPieceStatRows(
  g: GearPiece,
  levelOverride?: number,
  refineLevelOverride?: number
): Array<{ label: string; value: number }> {
  const b = computeSingleGearBonuses(g, levelOverride, refineLevelOverride);
  const candidates: Array<{ label: string; value: number }> = [
    { label: 'HP', value: b.hp },
    { label: 'T.ATK', value: b.tAtk },
    { label: 'N.ATK', value: b.nAtk },
    { label: 'G.ATK', value: b.gAtk },
    { label: 'T.DEF', value: b.tDef },
    { label: 'N.DEF', value: b.nDef },
    { label: 'G.DEF', value: b.gDef },
    { label: 'Hit', value: b.hit },
    { label: 'Dodge', value: b.dodge },
    { label: 'Chakra Max', value: b.chakra },
    { label: 'Ch. Init', value: b.initialChakra },
    { label: 'Chakra Rec', value: b.chakraRecovery },
    { label: 'Crit Rate', value: b.critRate },
    { label: 'Crit Res', value: b.critRes },
    { label: 'Crit Scaler', value: b.critScaler },
    { label: 'Crit Def', value: b.critDef },
  ];
  const rows = candidates.filter((row) => row.value > 0);
  if (rows.length > 0) return rows;

  const effectiveLevel = Math.max(1, Math.floor(levelOverride ?? g.level));
  const refineMult = getGearRefineMultiplier(
    refineLevelOverride !== undefined ? refineLevelOverride : g.refineLevel
  );
  const fallbackVal = Math.round(
    Number((g.bonusValue * (1 + Math.max(0, effectiveLevel - 1) * 0.2) * refineMult).toFixed(6))
  );
  return [{ label: g.bonusStat.toUpperCase(), value: fallbackVal }];
}

export interface BloodlineBonusBreakdown {
  hp: number;
  tAtk: number;
  nAtk: number;
  gAtk: number;
  tDef: number;
  nDef: number;
  gDef: number;
  hit: number;
  dodge: number;
  critRate: number;
  critRes: number;
  critScaler: number;
  critDef: number;
}

export function computeBloodlineBonuses(
  card: Pick<Ninja, 'bloodlineSlots'>
): BloodlineBonusBreakdown {
  const totals: BloodlineBonusBreakdown = {
    hp: 0,
    tAtk: 0,
    nAtk: 0,
    gAtk: 0,
    tDef: 0,
    nDef: 0,
    gDef: 0,
    hit: 0,
    dodge: 0,
    critRate: 0,
    critRes: 0,
    critScaler: 0,
    critDef: 0,
  };

  const slots = normalizeBloodlineSlots(card.bloodlineSlots);
  for (let i = 0; i < 7; i++) {
    const id = slots[i];
    if (!id) continue;
    const def = BLOODLINE_BY_ID[id];
    if (!def) continue;
    const b = def.bonuses;
    totals.hp += b.hp ?? 0;
    totals.tAtk += b.tAtk ?? 0;
    totals.nAtk += b.nAtk ?? 0;
    totals.gAtk += b.gAtk ?? 0;
    totals.tDef += b.tDef ?? 0;
    totals.nDef += b.nDef ?? 0;
    totals.gDef += b.gDef ?? 0;
    totals.hit += b.hit ?? 0;
    totals.dodge += b.dodge ?? 0;
    totals.critRate += b.critRate ?? 0;
    totals.critRes += b.critRes ?? 0;
    totals.critScaler += b.critScaler ?? 0;
    totals.critDef += b.critDef ?? 0;
  }

  return totals;
}

export interface PassiveBonusBreakdown {
  hp: number;
  tAtk: number;
  nAtk: number;
  gAtk: number;
  tDef: number;
  nDef: number;
  gDef: number;
  hit: number;
  dodge: number;
  critRate: number;
  critRes: number;
  critScaler: number;
  critDef: number;
  chakra: number;
  initialChakra: number;
  chakraRecovery: number;
}

export function computePassiveBonuses(
  card: Pick<Ninja, 'passiveSlots'>,
  ownedPassiveSkills?: Record<string, OwnedPassiveSkillState>
): PassiveBonusBreakdown {
  const totals: PassiveBonusBreakdown = {
    hp: 0,
    tAtk: 0,
    nAtk: 0,
    gAtk: 0,
    tDef: 0,
    nDef: 0,
    gDef: 0,
    hit: 0,
    dodge: 0,
    critRate: 0,
    critRes: 0,
    critScaler: 0,
    critDef: 0,
    chakra: 0,
    initialChakra: 0,
    chakraRecovery: 0,
  };

  const seenIds = new Set<string>();
  for (const slot of card.passiveSlots ?? []) {
    if (!slot?.unlocked || !slot.skill) continue;
    const catalogDef = getPassiveSkillById(slot.skill.id);
    if (!catalogDef || seenIds.has(catalogDef.id)) continue;
    seenIds.add(catalogDef.id);
    const sharedLevel = getOwnedPassiveSkillLevel(
      ownedPassiveSkills,
      catalogDef.id,
      slot.skill.level ?? 1
    );
    const b = computePassiveSkillStatBonusesAtLevel(catalogDef, sharedLevel);
    totals.hp += b.hp ?? 0;
    totals.tAtk += b.tAtk ?? 0;
    totals.nAtk += b.nAtk ?? 0;
    totals.gAtk += b.gAtk ?? 0;
    totals.tDef += b.tDef ?? 0;
    totals.nDef += b.nDef ?? 0;
    totals.gDef += b.gDef ?? 0;
    totals.hit += b.hit ?? 0;
    totals.dodge += b.dodge ?? 0;
    totals.critRate += b.critRate ?? 0;
    totals.critRes += b.critRes ?? 0;
    totals.critScaler += b.critScaler ?? 0;
    totals.critDef += b.critDef ?? 0;
    totals.chakra += b.chakra ?? 0;
    totals.initialChakra += b.initialChakra ?? 0;
    totals.chakraRecovery += b.chakraRecovery ?? 0;
  }

  return totals;
}

export interface CursedSealBonusBreakdown {
  nAtk: number;
  critRes: number;
  critDef: number;
  chakraMax: number;
  chakraRec: number;
  startingWrath: number;
}

export function computeCursedSealBonuses(
  card: Ninja,
  cursedSeals?: CursedSealInstance[]
): CursedSealBonusBreakdown {
  const totals: CursedSealBonusBreakdown = {
    nAtk: 0,
    critRes: 0,
    critDef: 0,
    chakraMax: 0,
    chakraRec: 0,
    startingWrath: 0,
  };
  if (!Array.isArray(cursedSeals) || cursedSeals.length === 0) return totals;

  for (const seal of cursedSeals) {
    if (seal.equippedBy !== card.id || seal.slotIndex === null) continue;
    const val = getCursedSealStatValue(seal.typeId, seal.tier, seal.level);
    switch (seal.typeId) {
      case 'wrath':
        totals.startingWrath += val;
        break;
      case 'fire':
        totals.chakraMax += val;
        break;
      case 'water':
        totals.chakraRec += val;
        break;
      case 'stone':
        totals.critRes += val;
        break;
      case 'wind':
        totals.nAtk += val;
        break;
      case 'devil':
        totals.critDef += val;
        break;
    }
  }

  return totals;
}

export function getCardCombatStats(
  ninja: Ninja,
  equipment?: GearPiece[],
  ownedPassiveSkills?: Record<string, OwnedPassiveSkillState>,
  cursedSeals?: CursedSealInstance[]
): CardCombatStats {
  const maxLv = getNinjaMaxLevel(ninja);
  const lvl = Math.max(0, Math.min(maxLv, Math.floor(ninja.level)));

  let gearHp = 0;
  let gearChakra = 0;
  let gearInitialChakra = 0;
  let gearDodge = 0;
  let gearTAtk = 0;
  let gearNAtk = 0;
  let gearGAtk = 0;
  let gearHit = 0;
  let gearChakraRecovery = 0;
  let gearTDef = 0;
  let gearNDef = 0;
  let gearGDef = 0;
  let gearCritRate = 0;
  let gearCritRes = 0;
  let gearCritScaler = 0;
  let gearCritDef = 0;

  const wornGear = equipment
    ? equipment.filter((g) => g.equippedTo === ninja.id)
    : ninja.gear.filter((g) => g.equipped);

  for (const g of wornGear) {
    const b = computeSingleGearBonuses(g);
    gearHp += b.hp;
    gearChakra += b.chakra;
    gearInitialChakra += b.initialChakra;
    gearDodge += b.dodge;
    gearTAtk += b.tAtk;
    gearNAtk += b.nAtk;
    gearGAtk += b.gAtk;
    gearHit += b.hit;
    gearChakraRecovery += b.chakraRecovery;
    gearTDef += b.tDef;
    gearNDef += b.nDef;
    gearGDef += b.gDef;
    gearCritRate += b.critRate;
    gearCritRes += b.critRes;
    gearCritScaler += b.critScaler;
    gearCritDef += b.critDef;
  }

  // Universal 5-Form Base Stat Growth (Lv.0..100):
  // evolutionMult (1.0 / 1.2 / 1.7 / 2.2 / 2.8) applies ONLY to base HP, T/N/G.ATK, T/N/G.DEF.
  // Never applied to Hit, Dodge, Crit, Chakra, Equipment, Bloodline, Passives, or Cursed Seals.
  const baseStats = getCardBaseStats(lvl, ninja.evolutionStage ?? 1);
  const bloodline = computeBloodlineBonuses(ninja);
  const passive = computePassiveBonuses(ninja, ownedPassiveSkills);
  const cursedSeal = computeCursedSealBonuses(ninja, cursedSeals);

  const chakra = 100 + gearChakra + passive.chakra + cursedSeal.chakraMax;
  const initialChakra = Math.min(chakra, gearInitialChakra + passive.initialChakra);
  const dodge = baseStats.baseDodge + gearDodge + bloodline.dodge + passive.dodge;
  const tAtk = baseStats.baseTAtk + gearTAtk + bloodline.tAtk + passive.tAtk;
  const nAtk = baseStats.baseNAtk + gearNAtk + bloodline.nAtk + passive.nAtk + cursedSeal.nAtk;
  const gAtk = baseStats.baseGAtk + gearGAtk + bloodline.gAtk + passive.gAtk;
  const hit = baseStats.baseHit + gearHit + bloodline.hit + passive.hit;
  const chakraRecovery = 20 + gearChakraRecovery + passive.chakraRecovery + cursedSeal.chakraRec;
  const tDef = baseStats.baseTDef + gearTDef + bloodline.tDef + passive.tDef;
  const nDef = baseStats.baseNDef + gearNDef + bloodline.nDef + passive.nDef;
  const gDef = baseStats.baseGDef + gearGDef + bloodline.gDef + passive.gDef;
  const critRate = gearCritRate + bloodline.critRate + passive.critRate;
  const critRes = gearCritRes + bloodline.critRes + passive.critRes + cursedSeal.critRes;
  const critScaler = gearCritScaler + bloodline.critScaler + passive.critScaler;
  const critDef = gearCritDef + bloodline.critDef + passive.critDef + cursedSeal.critDef;
  const startingWrath = Math.min(
    CURSED_SEAL_MAX_WRATH,
    CURSED_SEAL_BASE_WRATH + cursedSeal.startingWrath
  );

  const combat =
    chakra +
    initialChakra +
    dodge +
    tAtk +
    nAtk +
    gAtk +
    hit +
    chakraRecovery +
    tDef +
    nDef +
    gDef +
    critRate +
    critRes +
    critScaler +
    critDef;

  const hp = baseStats.baseHp + gearHp + bloodline.hp + passive.hp;

  return {
    chakra,
    initialChakra,
    dodge,
    tAtk,
    nAtk,
    gAtk,
    hit,
    chakraRecovery,
    tDef,
    nDef,
    gDef,
    critRate,
    critRes,
    critScaler,
    critDef,
    startingWrath,
    hp,
    combat,
  };
}

export interface CardBaseStats {
  baseTAtk: number;
  baseNAtk: number;
  baseGAtk: number;
  baseTDef: number;
  baseNDef: number;
  baseGDef: number;
  baseHp: number;
  baseHit: number;
  baseDodge: number;
}

export function getCardBaseStats(level: number, evolutionStage = 1): CardBaseStats {
  const maxLv = getNinjaMaxLevel(evolutionStage);
  const lvl = Math.max(0, Math.min(maxLv, Math.floor(level)));
  const l1 = Math.min(30, lvl);
  const l2 = Math.max(0, Math.min(40, lvl) - 30);
  const l3 = Math.max(0, Math.min(60, lvl) - 40);
  const l4 = Math.max(0, Math.min(80, lvl) - 60);
  const l5 = Math.max(0, Math.min(100, lvl) - 80);
  const evolutionMult = getEvolutionMult(evolutionStage);

  return {
    baseTAtk: Math.round((100 + l1 * 10 + l2 * 20 + l3 * 40 + l4 * 60 + l5 * 90) * evolutionMult),
    baseNAtk: Math.round((100 + l1 * 10 + l2 * 20 + l3 * 40 + l4 * 60 + l5 * 90) * evolutionMult),
    baseGAtk: 0,
    baseTDef: Math.round((80 + l1 * 7 + l2 * 10 + l3 * 30 + l4 * 45 + l5 * 65) * evolutionMult),
    baseNDef: Math.round((80 + l1 * 7 + l2 * 10 + l3 * 30 + l4 * 45 + l5 * 65) * evolutionMult),
    baseGDef: Math.round((80 + l1 * 2 + l2 * 4 + l3 * 8 + l4 * 12 + l5 * 18) * evolutionMult),
    baseHp: Math.round((1000 + l1 * 25 + l2 * 50 + l3 * 80 + l4 * 120 + l5 * 180) * evolutionMult),
    baseHit: 5 + (l3 + l4 + l5) * 3,
    baseDodge: (l3 + l4 + l5) * 3,
  };
}

export function getCardMaxHp(level: number, evolutionStage = 1): number {
  return getCardBaseStats(level, evolutionStage).baseHp;
}

export interface DungeonEnemyStats extends CardCombatStats {
  hp: number;
}

export function getDungeonEnemyStats(
  dungeonStep: number,
  isBoss = false,
  stageCode?: string
): DungeonEnemyStats {
  if (stageCode && stageCode.startsWith('H1-')) {
    const base = getDungeonEnemyStats(dungeonStep, isBoss);
    const chakra = base.chakra * 3;
    const initialChakra = base.initialChakra * 3;
    const dodge = base.dodge * 3;
    const tAtk = base.tAtk * 3;
    const nAtk = base.nAtk * 3;
    const gAtk = base.gAtk * 3;
    const hit = base.hit * 3;
    const chakraRecovery = base.chakraRecovery * 3;
    const tDef = base.tDef * 3;
    const nDef = base.nDef * 3;
    const gDef = base.gDef * 3;
    const critRate = base.critRate * 3;
    const critRes = base.critRes * 3;
    const critScaler = base.critScaler * 3;
    const critDef = base.critDef * 3;
    const hp = base.hp * 3;
    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('2-')) {
    const ch2Num = Math.max(1, Math.min(15, Number(stageCode.slice(2)) || 1));
    const delta = ch2Num - 1;
    // 2-1 starts with exact Dungeon 1-20 stats (step 19, Boss)
    const base120 = getDungeonEnemyStats(19, true);

    const chakra = 0;
    const initialChakra = 0;
    const dodge = 0;
    const chakraRecovery = 0;
    const critScaler = 0;
    const gAtk = 0;

    const baseTAtk = base120.tAtk + delta * 25;
    const baseNAtk = base120.nAtk + delta * 35;
    const baseHit = base120.hit + delta * 3;
    const baseTDef = base120.tDef + delta * 20;
    const baseNDef = base120.nDef + delta * 20;
    const gDef = base120.gDef + delta * 5;
    const critRes = base120.critRes + delta * 3;
    const baseCritDef = base120.critDef + delta * 1;
    const critRate = base120.critRate + delta * 1;
    const hp = Math.round(base120.hp * Math.pow(1.1, delta));

    let tAtk = baseTAtk;
    let nAtk = baseNAtk;
    let tDef = baseTDef;
    let nDef = baseNDef;
    let critDef = baseCritDef;
    let hit = baseHit;

    if (ch2Num === 8) {
      // Boss 2-8: +5% T/N.ATK, +5% T/N.DEF, +10 extra Crit Def
      tAtk = Math.round(baseTAtk * 1.05);
      nAtk = Math.round(baseNAtk * 1.05);
      tDef = Math.round(baseTDef * 1.05);
      nDef = Math.round(baseNDef * 1.05);
      critDef = baseCritDef + 10;
    } else if (ch2Num === 14) {
      // 2-14: +15 extra Hit
      hit = baseHit + 15;
    } else if (ch2Num === 15) {
      // Boss 2-15: +50% T/N.ATK, +50% T/N.DEF, +15 extra Crit Def, +40 extra Hit
      tAtk = Math.round(baseTAtk * 1.5);
      nAtk = Math.round(baseNAtk * 1.5);
      tDef = Math.round(baseTDef * 1.5);
      nDef = Math.round(baseNDef * 1.5);
      critDef = baseCritDef + 15;
      hit = baseHit + 40;
    }

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('H2-')) {
    const ch2Num = Math.max(1, Math.min(15, Number(stageCode.slice(3)) || 1));
    const normal = getDungeonEnemyStats(
      19 + ch2Num,
      isBoss || ch2Num === 8 || ch2Num === 15,
      `2-${ch2Num}`
    );

    const hp = Math.round(normal.hp * 1.1);
    const tAtk = Math.round(normal.tAtk * 1.1);
    const nAtk = Math.round(normal.nAtk * 1.1);
    const gAtk = 0;
    const tDef = Math.round(normal.tDef * 1.1);
    const nDef = Math.round(normal.nDef * 1.1);
    const gDef = Math.round(normal.gDef * 1.1);
    const hit = Math.round(normal.hit * 1.1);
    const dodge = Math.round(normal.dodge * 1.1);
    const critRate = Math.round(normal.critRate * 1.1);
    const critRes = Math.round(normal.critRes * 1.1);
    const critScaler = Math.round(normal.critScaler * 1.1);
    const critDef = Math.round(normal.critDef * 1.1);

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('3-')) {
    const ch3Num = Math.max(1, Math.min(15, Number(stageCode.slice(2)) || 1));
    const statMult =
      ch3Num === 13
        ? 1.2
        : ch3Num === 14
          ? 1.3
          : ch3Num === 15
            ? 1.5
            : (100 + 5 * (ch3Num - 1)) / 100;

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;
    const critScaler = 0;

    const hp = 13000 + 500 * (ch3Num - 1);
    const tAtk = Math.round(1500 * statMult);
    const nAtk = Math.round(1200 * statMult);
    const tDef = Math.round(1100 * statMult);
    const nDef = Math.round(1000 * statMult);
    const gDef = Math.round(400 * statMult);
    const hit = Math.round(90 * statMult);
    const dodge = Math.round(15 * statMult);
    const critRate = Math.round(20 * statMult);
    const critRes = Math.round(15 * statMult);
    const critDef = Math.round(10 * statMult);

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('H3-')) {
    const ch3Num = Math.max(1, Math.min(15, Number(stageCode.slice(3)) || 1));
    const normal = getDungeonEnemyStats(
      34 + ch3Num,
      isBoss || ch3Num >= 13,
      `3-${ch3Num}`
    );

    const hp = Math.round(normal.hp * 1.15);
    const tAtk = Math.round(normal.tAtk * 1.15);
    const nAtk = Math.round(normal.nAtk * 1.15);
    const gAtk = 0;
    const tDef = Math.round(normal.tDef * 1.15);
    const nDef = Math.round(normal.nDef * 1.15);
    const gDef = Math.round(normal.gDef * 1.15);
    const hit = Math.round(normal.hit * 1.15);
    const dodge = Math.round(normal.dodge * 1.15);
    const critRate = Math.round(normal.critRate * 1.15);
    const critRes = Math.round(normal.critRes * 1.15);
    const critScaler = Math.round(normal.critScaler * 1.15);
    const critDef = Math.round(normal.critDef * 1.15);

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('4-')) {
    const ch4Num = Math.max(1, Math.min(15, Number(stageCode.slice(2)) || 1));

    // Fixed across all 15 Chapter 4 stages (4-1 -> 4-15, never scale by stage or Boss)
    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;
    const hit = 200;
    const dodge = 50;
    const critRate = 50;
    const critRes = 20;
    const critScaler = 20;
    const critDef = 30;

    let hp: number;
    let tAtk: number;
    let nAtk: number;
    let tDef: number;
    let nDef: number;
    let gDef: number;

    if (ch4Num === 15) {
      // Dedicated Final Boss 4-15 balance (4 units)
      hp = 19500;
      tAtk = 2650;
      nAtk = 2050;
      tDef = 2000;
      nDef = 1850;
      gDef = 1050;
    } else {
      const stageMult = 1 + 0.03 * (ch4Num - 1);
      const isCh4Boss = ch4Num === 7 || ch4Num === 10;
      const offMult = isCh4Boss ? 1.2 : 1;
      const defMult = isCh4Boss ? 1.1 : 1;
      hp = Math.round(16000 * stageMult * offMult);
      tAtk = Math.round(2100 * stageMult * offMult);
      nAtk = Math.round(1650 * stageMult * offMult);
      tDef = Math.round(1550 * stageMult * defMult);
      nDef = Math.round(1400 * stageMult * defMult);
      gDef = Math.round(800 * stageMult * defMult);
    }

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('H4-')) {
    const ch4Num = Math.max(1, Math.min(15, Number(stageCode.slice(3)) || 1));
    const normal = getDungeonEnemyStats(
      49 + ch4Num,
      isBoss || ch4Num === 7 || ch4Num === 10 || ch4Num === 15,
      `4-${ch4Num}`
    );

    const hp = Math.round(normal.hp * 1.15);
    const tAtk = Math.round(normal.tAtk * 1.15);
    const nAtk = Math.round(normal.nAtk * 1.15);
    const gAtk = 0;
    const tDef = Math.round(normal.tDef * 1.15);
    const nDef = Math.round(normal.nDef * 1.15);
    const gDef = Math.round(normal.gDef * 1.15);
    const hit = Math.round(normal.hit * 1.15);
    const dodge = Math.round(normal.dodge * 1.15);
    const critRate = Math.round(normal.critRate * 1.15);
    const critRes = Math.round(normal.critRes * 1.15);
    const critScaler = Math.round(normal.critScaler * 1.15);
    const critDef = Math.round(normal.critDef * 1.15);

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('5-')) {
    const ch5Num = Math.max(1, Math.min(11, Number(stageCode.slice(2)) || 1));
    const stageMult = 1 + 0.03 * ch5Num;
    const isCh5Boss = isBoss || ch5Num === 6 || ch5Num === 11;

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;

    const hp = Math.round(22240 * stageMult * (isCh5Boss ? 2 : 1));
    const tAtk = Math.round(2919 * stageMult);
    const nAtk = Math.round(2294 * stageMult);
    const tDef = Math.round(2155 * stageMult);
    const nDef = Math.round(1946 * stageMult);
    const gDef = Math.round(1112 * stageMult);
    const hit = Math.round(200 * stageMult);
    const dodge = Math.round(50 * stageMult);
    const critRate = 50 + 2 * ch5Num;
    const critRes = 20 + 2 * ch5Num + (isCh5Boss ? 20 : 0);
    const critScaler = 20 + ch5Num;
    const critDef = 30 + ch5Num + (isCh5Boss ? 20 : 0);

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('6-')) {
    const ch6Num = Math.max(1, Math.min(11, Number(stageCode.slice(2)) || 1));
    const stageMult = 1 + 0.03 * ch6Num;
    const isCh6Boss = isBoss || ch6Num === 6 || ch6Num === 11;

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;

    const hp = Math.round(29579 * stageMult * (isCh6Boss ? 2 : 1));
    const tAtk = Math.round(3882 * stageMult);
    const nAtk = Math.round(3051 * stageMult);
    const tDef = Math.round(2866 * stageMult);
    const nDef = Math.round(2588 * stageMult);
    const gDef = Math.round(1479 * stageMult);
    const hit = Math.round(266 * stageMult);
    const dodge = Math.round(67 * stageMult);
    const critRate = 72 + 2 * ch6Num;
    const critRes = 42 + 2 * ch6Num + (isCh6Boss ? 20 : 0);
    const critScaler = 31 + ch6Num;
    const critDef = 41 + ch6Num + (isCh6Boss ? 20 : 0);

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('7-')) {
    const ch7Num = Math.max(1, Math.min(11, Number(stageCode.slice(2)) || 1));
    const stageMult = 1 + 0.03 * ch7Num;
    const isCh7Boss = isBoss || ch7Num === 6 || ch7Num === 11;

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;

    const hp = Math.round(39340 * stageMult * (isCh7Boss ? 2 : 1));
    const tAtk = Math.round(5163 * stageMult);
    const nAtk = Math.round(4058 * stageMult);
    const tDef = Math.round(3812 * stageMult);
    const nDef = Math.round(3442 * stageMult);
    const gDef = Math.round(1967 * stageMult);
    const hit = Math.round(354 * stageMult);
    const dodge = Math.round(89 * stageMult);
    const critRate = 94 + 2 * ch7Num;
    const critRes = 64 + 2 * ch7Num + (isCh7Boss ? 20 : 0);
    const critScaler = 42 + ch7Num;
    const critDef = 52 + ch7Num + (isCh7Boss ? 20 : 0);

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('8-')) {
    const ch8Num = Math.max(1, Math.min(10, Number(stageCode.slice(2)) || 1));
    const stageMult = 1 + 0.03 * ch8Num;
    const isCh8Boss = isBoss || ch8Num === 8 || ch8Num === 10;

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;

    const hp = Math.round(52322 * stageMult * (isCh8Boss ? 2 : 1));
    const tAtk = Math.round(6867 * stageMult);
    const nAtk = Math.round(5397 * stageMult);
    const tDef = Math.round(5070 * stageMult);
    const nDef = Math.round(4578 * stageMult);
    const gDef = Math.round(2616 * stageMult);
    const hit = Math.round(471 * stageMult);
    const dodge = Math.round(118 * stageMult);
    const critRate = 116 + 2 * ch8Num;
    const critRes = 86 + 2 * ch8Num + (isCh8Boss ? 20 : 0);
    const critScaler = 53 + ch8Num;
    const critDef = 63 + ch8Num + (isCh8Boss ? 20 : 0);

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (stageCode && stageCode.startsWith('9-')) {
    const ch9Num = Math.max(1, Math.min(11, Number(stageCode.slice(2)) || 1));
    const isCh9Boss = isBoss || ch9Num === 6 || ch9Num === 11;
    // Chapter 9 — Kazekage Rescue Mission:
    // Base reference = 8-10 non-boss (HP 68019, T.ATK 8927, N.ATK 7016, T.DEF 6591, N.DEF 5951, G.DEF 3401,
    // Hit 612, Dodge 153, Crit Rate 136, Crit Res 106, Crit Scaler 63, Crit Def 73, G.ATK 0).
    // Stage multiplier: stageMult = 1 + 0.02 * k (1.02 .. 1.22).
    // Crit linear per stage: Crit Rate +2*k, Crit Res +2*k, Crit Scaler +k, Crit Def +k.
    // Boss (9-6, 9-11): HP * 1.75, Crit Res +20, Crit Def +20.
    const stageMult = 1 + 0.02 * ch9Num;

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;
    const gAtk = 0;

    const hp = Math.round(68019 * stageMult * (isCh9Boss ? 1.75 : 1));
    const tAtk = Math.round(8927 * stageMult);
    const nAtk = Math.round(7016 * stageMult);
    const tDef = Math.round(6591 * stageMult);
    const nDef = Math.round(5951 * stageMult);
    const gDef = Math.round(3401 * stageMult);
    const hit = Math.round(612 * stageMult);
    const dodge = Math.round(153 * stageMult);
    const critRate = 136 + 2 * ch9Num;
    const critRes = 106 + 2 * ch9Num + (isCh9Boss ? 20 : 0);
    const critScaler = 63 + ch9Num;
    const critDef = 73 + ch9Num + (isCh9Boss ? 20 : 0);

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  if (
    stageCode &&
    (stageCode.startsWith('H5-') ||
      stageCode.startsWith('H6-') ||
      stageCode.startsWith('H7-') ||
      stageCode.startsWith('H8-') ||
      stageCode.startsWith('H9-'))
  ) {
    const chIdx = Number(stageCode[1]);
    const maxStage = chIdx === 8 ? 10 : 11;
    const stageNum = Math.max(1, Math.min(maxStage, Number(stageCode.slice(3)) || 1));
    const baseStepOffset =
      chIdx === 5 ? 64 : chIdx === 6 ? 75 : chIdx === 7 ? 86 : chIdx === 8 ? 97 : 107;
    const isChapterBoss =
      isBoss ||
      (chIdx === 8
        ? stageNum === 8 || stageNum === 10
        : stageNum === 6 || stageNum === 11);
    const normal = getDungeonEnemyStats(
      baseStepOffset + stageNum,
      isChapterBoss,
      `${chIdx}-${stageNum}`
    );

    const hp = Math.round(normal.hp * 1.1);
    const tAtk = Math.round(normal.tAtk * 1.1);
    const nAtk = Math.round(normal.nAtk * 1.1);
    const gAtk = 0;
    const tDef = Math.round(normal.tDef * 1.1);
    const nDef = Math.round(normal.nDef * 1.1);
    const gDef = Math.round(normal.gDef * 1.1);
    const hit = Math.round(normal.hit * 1.1);
    const dodge = Math.round(normal.dodge * 1.1);
    const critRate = Math.round(normal.critRate * 1.1);
    const critRes = Math.round(normal.critRes * 1.1);
    const critScaler = Math.round(normal.critScaler * 1.1);
    const critDef = Math.round(normal.critDef * 1.1);

    const chakra = 100;
    const initialChakra = 0;
    const chakraRecovery = 20;

    const combat =
      chakra +
      initialChakra +
      dodge +
      tAtk +
      nAtk +
      gAtk +
      hit +
      chakraRecovery +
      tDef +
      nDef +
      gDef +
      critRate +
      critRes +
      critScaler +
      critDef;

    return {
      chakra,
      initialChakra,
      dodge,
      tAtk,
      nAtk,
      gAtk,
      hit,
      chakraRecovery,
      tDef,
      nDef,
      gDef,
      critRate,
      critRes,
      critScaler,
      critDef,
      combat,
      hp,
    };
  }

  const step = Math.max(0, Math.floor(dungeonStep));
  const statMult = Math.pow(1.05, step);
  const hpMult = Math.pow(1.1, step);
  const atkBossMult = isBoss ? 2 : 1;
  const defBossMult = isBoss ? 1.5 : 1;

  // Base enemy stats on 1-1 (step 0):
  // Chakra 0, Initial Chakra 0, Dodge 0, T.ATK 100, N.ATK 100, G.ATK 0, Hit 5, Chakra Recovery 0,
  // T.DEF 80, N.DEF 80, G.DEF 80, Crit Rate 0, Crit Res 0, Crit Scaler 0, Crit Def 0, HP 500
  // Subsequent dungeons: +5% per stage to attack/defense/hit; +10% per stage to HP.
  // Boss dungeons: +100% to T.ATK/N.ATK/G.ATK and +50% to T.DEF/N.DEF/G.DEF.
  const chakra = 0;
  const initialChakra = 0;
  const dodge = 0;
  const chakraRecovery = 0;
  const critRate = 0;
  const critRes = 0;
  const critScaler = 0;
  const critDef = 0;
  const tAtk = Math.round(100 * statMult * atkBossMult);
  const nAtk = Math.round(100 * statMult * atkBossMult);
  const gAtk = Math.round(0 * atkBossMult);
  const hit = Math.round(5 * statMult);
  const tDef = Math.round(80 * statMult * defBossMult);
  const nDef = Math.round(80 * statMult * defBossMult);
  const gDef = Math.round(80 * statMult * defBossMult);
  const hp = Math.round(500 * hpMult);

  const combat =
    chakra +
    initialChakra +
    dodge +
    tAtk +
    nAtk +
    gAtk +
    hit +
    chakraRecovery +
    tDef +
    nDef +
    gDef +
    critRate +
    critRes +
    critScaler +
    critDef;

  return {
    chakra,
    initialChakra,
    dodge,
    tAtk,
    nAtk,
    gAtk,
    hit,
    chakraRecovery,
    tDef,
    nDef,
    gDef,
    critRate,
    critRes,
    critScaler,
    critDef,
    combat,
    hp,
  };
}

export function getNinjaDerivedStats(ninja: Ninja, state?: GameState): DerivedNinjaStats {
  const cardStats = getCardCombatStats(
    ninja,
    state?.equipment,
    state?.ownedPassiveSkills,
    state?.cursedSeals
  );
  const maxLv = getNinjaMaxLevel(ninja);
  const lvl = Math.max(0, Math.min(maxLv, Math.floor(ninja.level)));

  const atk = cardStats.tAtk + cardStats.nAtk + cardStats.gAtk;
  const def = cardStats.tDef + cardStats.nDef + cardStats.gDef;
  const hp = cardStats.hp;
  const spd = 100 + lvl * 3 + cardStats.dodge * 4;
  const power = cardStats.combat;

  return { atk, def, hp, spd, power, cardStats };
}

export function getActiveBondsCount(formIds: string[], ninjas: Ninja[]): { count: number; totalBonusPct: number } {
  let count = 0;
  let totalBonusPct = 0;
  const set = new Set(formIds.filter(Boolean));

  for (const id of formIds) {
    if (!id) continue;
    const n = ninjas.find((x) => x.id === id);
    if (!n) continue;
    for (const bond of n.bonds) {
      if (bond.partnerIds.every((pid) => set.has(pid))) {
        count += 1;
        totalBonusPct += bond.bonusPct;
      }
    }
  }
  return { count, totalBonusPct };
}

export function computeTotalCombatPower(state: GameState): number {
  const activeIds = (state.formations[state.activeFormIndex] ?? []).slice(0, 6);
  let sum = 0;

  for (const id of activeIds) {
    if (!id) continue;
    const ninja = state.ninjas.find((n) => n.id === id && n.owned);
    if (!ninja) continue;
    sum += getCardCombatStats(
      ninja,
      state.equipment,
      state.ownedPassiveSkills,
      state.cursedSeals
    ).combat;
  }

  return sum;
}

export function formatSilver(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 10_000) {
    return `${Math.floor(amount / 1000)}K`;
  }
  return amount.toLocaleString();
}

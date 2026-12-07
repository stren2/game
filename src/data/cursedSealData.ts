import {
  CursedSealHuntStage,
  CursedSealInstance,
  CursedSealTier,
  CursedSealTypeId,
} from '../types/game';

export const CURSED_SEAL_BAG_CAPACITY = 50;
export const CURSED_SEAL_MAX_LEVEL = 10;
export const CURSED_SEAL_ONE_CLICK_MAX_ATTEMPTS = 500;
export const CURSED_SEAL_SUMMON_SANNIN_GOLD = 300;
export const CURSED_SEAL_BASE_WRATH = 40;
export const CURSED_SEAL_MAX_WRATH = 100;

/** Base EXP needed per level step (Lv.1->2 ... Lv.9->10) for Tier 1 (Green). Total: 9,200 EXP. */
export const CURSED_SEAL_BASE_EXP_TABLE = [
  100, 200, 350, 550, 800, 1100, 1500, 2000, 2600,
] as const;

export const CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS = [10, 20, 30, 40, 50, 60, 70, 80] as const;

export const CURSED_SEAL_TYPE_IDS: readonly CursedSealTypeId[] = [
  'wrath',
  'fire',
  'water',
  'stone',
  'wind',
  'devil',
] as const;

export type CursedSealStatKey =
  | 'startingWrath'
  | 'chakraMax'
  | 'chakraRec'
  | 'critRes'
  | 'nAtk'
  | 'critDef';

export interface CursedSealTypeDefinition {
  id: CursedSealTypeId;
  name: string;
  statKey: CursedSealStatKey;
  statLabel: string;
  shortStatLabel: string;
  baseValueLv1: number;
  description: string;
}

export const CURSED_SEAL_TYPES: Record<CursedSealTypeId, CursedSealTypeDefinition> = {
  wrath: {
    id: 'wrath',
    name: 'Wrath',
    statKey: 'startingWrath',
    statLabel: 'Wrath Iniziale',
    shortStatLabel: 'Wrath Iniz.',
    baseValueLv1: 5,
    description: 'Aumenta la Wrath iniziale del ninja a inizio battaglia (massimo 100).',
  },
  fire: {
    id: 'fire',
    name: 'Fire',
    statKey: 'chakraMax',
    statLabel: 'Chakra Max',
    shortStatLabel: 'Chakra Max',
    baseValueLv1: 20,
    description: 'Aumenta il Chakra massimo utilizzabile dal ninja in battaglia.',
  },
  water: {
    id: 'water',
    name: 'Water',
    statKey: 'chakraRec',
    statLabel: 'Chakra Rec',
    shortStatLabel: 'Chakra Rec',
    baseValueLv1: 5,
    description: 'Aumenta il recupero di Chakra ad ogni turno personale del ninja.',
  },
  stone: {
    id: 'stone',
    name: 'Stone',
    statKey: 'critRes',
    statLabel: 'Crit Res',
    shortStatLabel: 'Crit Res',
    baseValueLv1: 10,
    description: 'Aumenta la resistenza ai colpi critici nemici (Crit Res).',
  },
  wind: {
    id: 'wind',
    name: 'Wind',
    statKey: 'nAtk',
    statLabel: 'N.ATK',
    shortStatLabel: 'N.ATK',
    baseValueLv1: 100,
    description: 'Aumenta direttamente il Ninjutsu Attack (N.ATK) del ninja.',
  },
  devil: {
    id: 'devil',
    name: 'Devil',
    statKey: 'critDef',
    statLabel: 'Crit Def',
    shortStatLabel: 'Crit Def',
    baseValueLv1: 50,
    description: 'Riduce il danno subito dai colpi critici avversari (Crit Def).',
  },
};

export interface CursedSealTierConfig {
  tier: CursedSealTier;
  roman: 'I' | 'II' | 'III';
  label: string;
  qualityName: 'Green' | 'Blue' | 'Red';
  multiplier: number;
  pctPerLevel: number;
  pctPerLevelInt: number;
  expMultiplier: number;
  baseFodderExp: number;
  color: string;
  glowColor: string;
  borderClass: string;
  textClass: string;
  badgeBgClass: string;
  sellSilver: number;
}

export const CURSED_SEAL_TIERS: Record<CursedSealTier, CursedSealTierConfig> = {
  1: {
    tier: 1,
    roman: 'I',
    label: 'Tier 1 (Verde)',
    qualityName: 'Green',
    multiplier: 1.0,
    pctPerLevel: 0.05,
    pctPerLevelInt: 5,
    expMultiplier: 1,
    baseFodderExp: 50,
    color: '#22c55e',
    glowColor: 'rgba(34, 197, 94, 0.55)',
    borderClass: 'border-[#22c55e]',
    textClass: 'text-[#4ade80]',
    badgeBgClass: 'bg-[#14532d]/90 border-[#22c55e]/80 text-[#bbf7d0]',
    sellSilver: 2000,
  },
  2: {
    tier: 2,
    roman: 'II',
    label: 'Tier 2 (Blu)',
    qualityName: 'Blue',
    multiplier: 1.5,
    pctPerLevel: 0.2,
    pctPerLevelInt: 20,
    expMultiplier: 5,
    baseFodderExp: 300,
    color: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.6)',
    borderClass: 'border-[#3b82f6]',
    textClass: 'text-[#60a5fa]',
    badgeBgClass: 'bg-[#1e3a8a]/90 border-[#3b82f6]/80 text-[#bfdbfe]',
    sellSilver: 5000,
  },
  3: {
    tier: 3,
    roman: 'III',
    label: 'Tier 3 (Rosso)',
    qualityName: 'Red',
    multiplier: 2.5,
    pctPerLevel: 0.7,
    pctPerLevelInt: 70,
    expMultiplier: 25,
    baseFodderExp: 5000,
    color: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 0.65)',
    borderClass: 'border-[#ef4444]',
    textClass: 'text-[#f87171]',
    badgeBgClass: 'bg-[#7f1d1d]/90 border-[#ef4444]/80 text-[#fecaca]',
    sellSilver: 15000,
  },
};

export interface CursedSealHuntStageConfig {
  stage: CursedSealHuntStage;
  name: string;
  shortRank: string;
  silverCost: number;
  successRate: number; // 0..1
  successPct: number; // 0..100
  rewardTier: CursedSealTier;
  nextStageOnSuccess: CursedSealHuntStage;
  nextStageOnFail: CursedSealHuntStage;
  accentColor: string;
}

export const CURSED_SEAL_HUNT_STAGES: readonly CursedSealHuntStageConfig[] = [
  {
    stage: 0,
    name: 'Genin',
    shortRank: 'GENIN',
    silverCost: 10000,
    successRate: 0.5,
    successPct: 50,
    rewardTier: 1,
    nextStageOnSuccess: 1,
    nextStageOnFail: 0,
    accentColor: '#22c55e',
  },
  {
    stage: 1,
    name: 'Chunin',
    shortRank: 'CHUNIN',
    silverCost: 12000,
    successRate: 0.4,
    successPct: 40,
    rewardTier: 2,
    nextStageOnSuccess: 2,
    nextStageOnFail: 0,
    accentColor: '#3b82f6',
  },
  {
    stage: 2,
    name: 'Jonin',
    shortRank: 'JONIN',
    silverCost: 15000,
    successRate: 0.3,
    successPct: 30,
    rewardTier: 2,
    nextStageOnSuccess: 3,
    nextStageOnFail: 0,
    accentColor: '#60a5fa',
  },
  {
    stage: 3,
    name: 'Sannin',
    shortRank: 'SANNIN',
    silverCost: 20000,
    successRate: 0.2,
    successPct: 20,
    rewardTier: 2,
    nextStageOnSuccess: 4,
    nextStageOnFail: 0,
    accentColor: '#f59e0b',
  },
  {
    stage: 4,
    name: 'Kage',
    shortRank: 'KAGE',
    silverCost: 30000,
    successRate: 0.05,
    successPct: 5,
    rewardTier: 3,
    nextStageOnSuccess: 0,
    nextStageOnFail: 0,
    accentColor: '#ef4444',
  },
] as const;

export function isCursedSealTypeId(value: unknown): value is CursedSealTypeId {
  return typeof value === 'string' && (CURSED_SEAL_TYPE_IDS as readonly string[]).includes(value);
}

export function isCursedSealTier(value: unknown): value is CursedSealTier {
  return value === 1 || value === 2 || value === 3;
}

export function normalizeCursedSealHuntStage(raw: unknown): CursedSealHuntStage {
  const num = Math.floor(Number(raw));
  if (num === 0 || num === 1 || num === 2 || num === 3 || num === 4) {
    return num;
  }
  return 0;
}

export function getCursedSealHuntStageConfig(stage: CursedSealHuntStage): CursedSealHuntStageConfig {
  return CURSED_SEAL_HUNT_STAGES[normalizeCursedSealHuntStage(stage)];
}

/**
 * Computes exact stat value for a Cursed Seal at any level (Lv.1..Lv.10):
 * - baseLv1: Math.round(baseValueLv1 * tierMultiplier)
 * - stat(Lv) = Math.round(baseLv1 * (1 + pctPerLevel * (level - 1)))
 *   - Tier 1 (Green): +5%/lv (x1.45 at Lv.10)
 *   - Tier 2 (Blue):  +20%/lv (x2.80 at Lv.10)
 *   - Tier 3 (Red):   +70%/lv (x7.30 at Lv.10)
 */
export function getCursedSealStatValue(
  typeId: CursedSealTypeId,
  tier: CursedSealTier,
  level = 1
): number {
  const def = CURSED_SEAL_TYPES[typeId];
  const tierCfg = CURSED_SEAL_TIERS[tier];
  const clampedLv = Math.max(1, Math.min(CURSED_SEAL_MAX_LEVEL, Math.floor(level || 1)));
  const baseLv1 = Math.round(def.baseValueLv1 * tierCfg.multiplier);
  return Math.round((baseLv1 * (100 + tierCfg.pctPerLevelInt * (clampedLv - 1))) / 100);
}

/** Backwards-compatible alias for getCursedSealStatValue. */
export function getCursedSealValue(
  typeId: CursedSealTypeId,
  tier: CursedSealTier,
  level = 1
): number {
  return getCursedSealStatValue(typeId, tier, level);
}

/**
 * EXP required to level up from `currentLevel` to `currentLevel + 1` (1 <= currentLevel <= 9).
 * Returns 0 if already at max level (Lv.10).
 */
export function getCursedSealExpRequired(
  tier: CursedSealTier,
  currentLevel: number
): number {
  const lv = Math.floor(currentLevel);
  if (lv < 1 || lv >= CURSED_SEAL_MAX_LEVEL) return 0;
  const baseStep = CURSED_SEAL_BASE_EXP_TABLE[lv - 1] ?? 0;
  return baseStep * CURSED_SEAL_TIERS[tier].expMultiplier;
}

/**
 * Computes total EXP provided when sacrificing a Cursed Seal:
 * - Base EXP: Tier 1 = 50, Tier 2 = 300, Tier 3 = 5,000
 * - Plus 80% (floored) of all EXP previously accumulated into that Seal.
 */
export function getCursedSealFodderExp(seal: Pick<CursedSealInstance, 'tier' | 'level' | 'exp'>): number {
  const baseFodderExp = CURSED_SEAL_TIERS[seal.tier].baseFodderExp;
  const clampedLv = Math.max(1, Math.min(CURSED_SEAL_MAX_LEVEL, Math.floor(seal.level || 1)));
  let accumulatedExp = 0;
  for (let lv = 1; lv < clampedLv; lv++) {
    accumulatedExp += getCursedSealExpRequired(seal.tier, lv);
  }
  if (clampedLv < CURSED_SEAL_MAX_LEVEL) {
    accumulatedExp += Math.max(0, Math.floor(seal.exp || 0));
  }
  return baseFodderExp + Math.floor(accumulatedExp * 0.8);
}

/**
 * Applies gained EXP to a Cursed Seal, supporting multiple level-ups in one absorption.
 * Preserves leftover EXP below Lv.10 and resets `exp = 0` upon reaching Lv.10.
 */
export function applyCursedSealExp(
  seal: CursedSealInstance,
  gainedExp: number
): CursedSealInstance {
  let level = Math.max(1, Math.min(CURSED_SEAL_MAX_LEVEL, Math.floor(seal.level || 1)));
  if (level >= CURSED_SEAL_MAX_LEVEL) {
    return { ...seal, level: CURSED_SEAL_MAX_LEVEL, exp: 0 };
  }

  let exp = Math.max(0, Math.floor(seal.exp || 0)) + Math.max(0, Math.floor(gainedExp || 0));
  while (level < CURSED_SEAL_MAX_LEVEL) {
    const req = getCursedSealExpRequired(seal.tier, level);
    if (req <= 0 || exp < req) break;
    exp -= req;
    level += 1;
  }

  if (level >= CURSED_SEAL_MAX_LEVEL) {
    level = CURSED_SEAL_MAX_LEVEL;
    exp = 0;
  }

  return { ...seal, level, exp };
}

export function getCursedSealName(typeId: CursedSealTypeId, tier: CursedSealTier): string {
  return `${CURSED_SEAL_TYPES[typeId].name} ${CURSED_SEAL_TIERS[tier].roman}`;
}

export function getCursedSealBonusLabel(
  typeId: CursedSealTypeId,
  tier: CursedSealTier,
  level = 1
): string {
  const def = CURSED_SEAL_TYPES[typeId];
  const val = getCursedSealStatValue(typeId, tier, level);
  return `+${val.toLocaleString('it-IT')} ${def.statLabel}`;
}

export function getCursedSealShortBonusLabel(
  typeId: CursedSealTypeId,
  tier: CursedSealTier,
  level = 1
): string {
  const def = CURSED_SEAL_TYPES[typeId];
  const val = getCursedSealStatValue(typeId, tier, level);
  return `+${val.toLocaleString('it-IT')} ${def.shortStatLabel}`;
}

export function getCursedSealSellValue(tier: CursedSealTier): number {
  return CURSED_SEAL_TIERS[tier].sellSilver;
}

export function isCursedSealSlotUnlocked(cardLevel: number, slotIndex: number): boolean {
  if (slotIndex < 0 || slotIndex >= CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS.length) return false;
  return Math.floor(cardLevel) >= CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS[slotIndex];
}

export function rollRandomCursedSealType(): CursedSealTypeId {
  const idx = Math.floor(Math.random() * CURSED_SEAL_TYPE_IDS.length);
  return CURSED_SEAL_TYPE_IDS[idx] ?? 'wrath';
}

let sealIdCounter = 0;

export function createCursedSealInstance(
  typeId: CursedSealTypeId,
  tier: CursedSealTier,
  idPrefix = 'cs'
): CursedSealInstance {
  sealIdCounter += 1;
  const uid = `${Date.now().toString(36)}-${sealIdCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
  return {
    id: `${idPrefix}-${typeId}-t${tier}-${uid}`,
    typeId,
    tier,
    level: 1,
    exp: 0,
    equippedBy: null,
    slotIndex: null,
  };
}

export function getBagCursedSeals(seals?: CursedSealInstance[]): CursedSealInstance[] {
  if (!Array.isArray(seals)) return [];
  return seals.filter((s) => s.equippedBy === null);
}

export function getEquippedCursedSealsForNinja(
  ninjaId: string,
  seals?: CursedSealInstance[]
): CursedSealInstance[] {
  if (!Array.isArray(seals) || !ninjaId) return [];
  return seals.filter((s) => s.equippedBy === ninjaId && s.slotIndex !== null);
}

export function normalizeCursedSeals(
  raw: unknown,
  validNinjaIds?: Set<string>
): CursedSealInstance[] {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set<string>();
  const usedSlotsByNinja = new Map<string, Set<number>>();
  const usedTypesByNinja = new Map<string, Set<CursedSealTypeId>>();
  const normalized: CursedSealInstance[] = [];

  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Partial<CursedSealInstance>;
    if (!isCursedSealTypeId(obj.typeId) || !isCursedSealTier(obj.tier)) continue;

    let id = typeof obj.id === 'string' && obj.id.trim().length > 0 ? obj.id : `cs-migrated-${i}`;
    while (seenIds.has(id)) {
      id = `${id}-${i}`;
    }
    seenIds.add(id);

    const level = Math.max(
      1,
      Math.min(CURSED_SEAL_MAX_LEVEL, Math.floor(Number(obj.level ?? 1) || 1))
    );
    const exp =
      level >= CURSED_SEAL_MAX_LEVEL ? 0 : Math.max(0, Math.floor(Number(obj.exp ?? 0) || 0));

    let equippedBy =
      typeof obj.equippedBy === 'string' && obj.equippedBy.trim().length > 0
        ? obj.equippedBy
        : null;
    let slotIndex =
      equippedBy !== null &&
      typeof obj.slotIndex === 'number' &&
      Number.isInteger(obj.slotIndex) &&
      obj.slotIndex >= 0 &&
      obj.slotIndex < CURSED_SEAL_SLOT_LEVEL_REQUIREMENTS.length
        ? obj.slotIndex
        : null;

    if (equippedBy !== null && validNinjaIds && !validNinjaIds.has(equippedBy)) {
      equippedBy = null;
      slotIndex = null;
    }

    if (equippedBy !== null && slotIndex === null) {
      equippedBy = null;
    }

    if (equippedBy !== null && slotIndex !== null) {
      const ninjaSlots = usedSlotsByNinja.get(equippedBy) ?? new Set<number>();
      const ninjaTypes = usedTypesByNinja.get(equippedBy) ?? new Set<CursedSealTypeId>();
      if (ninjaSlots.has(slotIndex) || ninjaTypes.has(obj.typeId)) {
        // Conflict detected on save load: safely return duplicate/colliding seal to bag
        equippedBy = null;
        slotIndex = null;
      } else {
        ninjaSlots.add(slotIndex);
        ninjaTypes.add(obj.typeId);
        usedSlotsByNinja.set(equippedBy, ninjaSlots);
        usedTypesByNinja.set(equippedBy, ninjaTypes);
      }
    }

    normalized.push({
      id,
      typeId: obj.typeId,
      tier: obj.tier,
      level,
      exp,
      equippedBy,
      slotIndex,
    });
  }

  return normalized;
}

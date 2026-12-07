import { BloodlineId, Ninja } from '../types/game';

export interface BloodlineBonuses {
  hp?: number;
  tAtk?: number;
  nAtk?: number;
  gAtk?: number;
  tDef?: number;
  nDef?: number;
  gDef?: number;
  hit?: number;
  dodge?: number;
  critRate?: number;
  critRes?: number;
  critScaler?: number;
  critDef?: number;
}

export interface BloodlineDefinition {
  id: BloodlineId;
  name: string;
  bonusLabel: string;
  bonuses: BloodlineBonuses;
}

export const BLOODLINE_SLOT_COUNT = 8;

/**
 * Exponential Bloodline Stone cost per slot (indices 0..7):
 * Slot 1 -> 1, Slot 2 -> 2, Slot 3 -> 4, Slot 4 -> 8,
 * Slot 5 -> 16, Slot 6 -> 32, Slot 7 -> 64, Slot 8 -> 128.
 */
export const BLOODLINE_SLOT_STONE_COSTS = [1, 2, 4, 8, 16, 32, 64, 128] as const;

export function getBloodlineSlotStoneCost(slotIndex: number): number {
  if (slotIndex < 0 || slotIndex >= BLOODLINE_SLOT_STONE_COSTS.length) {
    return BLOODLINE_SLOT_STONE_COSTS[BLOODLINE_SLOT_STONE_COSTS.length - 1];
  }
  return BLOODLINE_SLOT_STONE_COSTS[slotIndex];
}

export const BLOODLINE_STONE_NORMAL_DROP_CHANCE = 0.05;
export const BLOODLINE_STONE_BOSS_DROP_CHANCE = 0.15;
export const BLOODLINE_STONE_FIGHT_THE_HERO_DROP_CHANCE = 0.3;

export function getBloodlineStoneDropChance(isBoss?: boolean): number {
  return isBoss ? BLOODLINE_STONE_BOSS_DROP_CHANCE : BLOODLINE_STONE_NORMAL_DROP_CHANCE;
}

/**
 * Sequential unlock level requirement per slot (indices 0..7):
 * - Slot 1..7: Lv. 10, 20, 30, 40, 60, 80, 100
 * - Slot 8: null (not yet unlockable — always remains Seal)
 */
export const BLOODLINE_SLOT_LEVEL_REQUIREMENTS: (number | null)[] = [
  10,
  20,
  30,
  40,
  60,
  80,
  100,
  null,
];

export const BASE_BLOODLINE_POOL: BloodlineId[] = ['earth', 'fire', 'wind'];

export const BLOODLINE_CATALOG: BloodlineDefinition[] = [
  {
    id: 'earth',
    name: 'Earth',
    bonusLabel: 'T.ATK +40',
    bonuses: { tAtk: 40 },
  },
  {
    id: 'fire',
    name: 'Fire',
    bonusLabel: 'N.ATK +40',
    bonuses: { nAtk: 40 },
  },
  {
    id: 'wind',
    name: 'Wind',
    bonusLabel: 'T.DEF +50',
    bonuses: { tDef: 50 },
  },
  {
    id: 'byakugan',
    name: 'Byakugan',
    bonusLabel: 'Hit +30',
    bonuses: { hit: 30 },
  },
  {
    id: 'lightning-release',
    name: 'Lightning Release',
    bonusLabel: 'N.ATK +60',
    bonuses: { nAtk: 60 },
  },
  {
    id: 'sand',
    name: 'Sand',
    bonusLabel: 'T.DEF +100',
    bonuses: { tDef: 100 },
  },
  {
    id: 'ice',
    name: 'Ice',
    bonusLabel: 'N.ATK +120',
    bonuses: { nAtk: 120 },
  },
  {
    id: 'sharingan',
    name: 'Sharingan',
    bonusLabel: 'Hit +30',
    bonuses: { hit: 30 },
  },
  {
    id: 'wood',
    name: 'Wood',
    bonusLabel: 'N.ATK +120',
    bonuses: { nAtk: 120 },
  },
  {
    id: 'water',
    name: 'Water',
    bonusLabel: 'N.DEF +120',
    bonuses: { nDef: 120 },
  },
  {
    id: 'curse',
    name: 'Curse',
    bonusLabel: 'N.ATK +80',
    bonuses: { nAtk: 80 },
  },
  {
    id: 'snake',
    name: 'Snake',
    bonusLabel: 'HP +300',
    bonuses: { hp: 300 },
  },
  {
    id: 'nine-tails',
    name: '9 Tails',
    bonusLabel: 'N.ATK +150',
    bonuses: { nAtk: 150 },
  },
  {
    id: 'healing',
    name: 'Healing',
    bonusLabel: 'HP +500',
    bonuses: { hp: 500 },
  },
  {
    id: 'sage',
    name: 'Sage',
    bonusLabel: 'N.ATK +250',
    bonuses: { nAtk: 250 },
  },
  {
    id: 'explosive',
    name: 'Explosive',
    bonusLabel: 'N.ATK +120',
    bonuses: { nAtk: 120 },
  },
  {
    id: 'puppet',
    name: 'Puppet',
    bonusLabel: 'T.DEF +200',
    bonuses: { tDef: 200 },
  },
];

export const BLOODLINE_BY_ID: Record<BloodlineId, BloodlineDefinition> = BLOODLINE_CATALOG.reduce(
  (acc, entry) => {
    acc[entry.id] = entry;
    return acc;
  },
  {} as Record<BloodlineId, BloodlineDefinition>
);

const VALID_BLOODLINE_IDS = new Set<string>(BLOODLINE_CATALOG.map((b) => b.id));

export function isBloodlineId(value: unknown): value is BloodlineId {
  return typeof value === 'string' && VALID_BLOODLINE_IDS.has(value);
}

export function createEmptyBloodlineSlots(): (BloodlineId | null)[] {
  return Array.from({ length: BLOODLINE_SLOT_COUNT }, () => null);
}

export function normalizeBloodlineSlots(slots?: unknown): (BloodlineId | null)[] {
  const normalized = createEmptyBloodlineSlots();
  if (!Array.isArray(slots)) return normalized;
  for (let i = 0; i < BLOODLINE_SLOT_COUNT - 1; i++) {
    const val = slots[i];
    normalized[i] = isBloodlineId(val) ? val : null;
  }
  // Slot 8 (index 7) is not yet unlockable and must remain null
  normalized[BLOODLINE_SLOT_COUNT - 1] = null;
  return normalized;
}

const CANONICAL_CHARACTER_KEY_MAP: Record<string, string> = {
  'naruto-lvl-0': 'naruto',
  'sasuke-uchiha-lvl-0': 'sasuke',
};

function resolveBloodlineCharacterKey(
  card: Pick<Ninja, 'id' | 'templateId' | 'name' | 'shortName'>
): string {
  const rawId = (card.templateId ?? card.id ?? '').trim().toLowerCase();
  if (rawId) {
    const baseTemplateId = rawId.split('__')[0].trim();
    const mapped = CANONICAL_CHARACTER_KEY_MAP[baseTemplateId];
    if (mapped) return mapped;
    const stripped = baseTemplateId.replace(/-(?:ii|iii|iv|v)$/i, '');
    if (stripped) return stripped;
  }

  return (card.shortName ?? card.name ?? '')
    .trim()
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+(?:ii|iii|iv|v)$/i, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

/**
 * Returns the exact Bloodline pool available for a given ninja card.
 * - Base for ALL ninjas (all forms): Earth, Fire, Wind
 * - Character-specific extras strictly limited to:
 *   - Hinata: + Byakugan
 *   - Sasuke (Form I): + Sharingan
 *   - Sasuke II (evolutionStage === 2): + Sharingan, Lightning Release
 *   - Sasuke III+ (evolutionStage >= 3): + Sharingan, Lightning Release, Curse
 *   - Naruto III+ (evolutionStage >= 3): + 9 Tails
 *   - Kakashi / Kakashi II (stage 1–2): + Lightning Release
 *   - Kakashi III+ (evolutionStage >= 3): + Lightning Release, Sharingan
 *   - Gaara / Gaara II / Gaara III (all forms): + Sand
 *   - Haku / Haku II (all forms): + Ice
 *   - Itachi (playable Form III card 'itachi'): + Sharingan
 *   - Edo Hashirama: + Wood
 *   - Edo Tobirama: + Water
 *   - Orochimaru (playable Form III+ card 'orochimaru', NOT legacy 'orochimaru-sasuke'): + Curse, Snake
 *   - Tsunade (playable Form III+ card 'tsunade', NOT legacy 'tsunade-sannin'): + Healing
 *   - Jiraiya (playable Form III+ card 'jiraiya', NOT legacy 'jiraiya-sage'): + Sage
 */
export function getAvailableBloodlinesForCard(
  card: Pick<Ninja, 'id' | 'templateId' | 'name' | 'shortName' | 'evolutionStage'>
): BloodlineId[] {
  const pool: BloodlineId[] = [...BASE_BLOODLINE_POOL];
  const charKey = resolveBloodlineCharacterKey(card);
  const stage = Math.max(1, Math.floor(card.evolutionStage ?? 1));

  if (charKey === 'hinata') {
    pool.push('byakugan');
  } else if (charKey === 'sasuke') {
    pool.push('sharingan');
    if (stage >= 2) {
      pool.push('lightning-release');
    }
    if (stage >= 3) {
      pool.push('curse');
    }
  } else if (charKey === 'naruto') {
    if (stage >= 3) {
      pool.push('nine-tails');
    }
  } else if (charKey === 'kakashi') {
    pool.push('lightning-release');
    if (stage >= 3) {
      pool.push('sharingan');
    }
  } else if (charKey === 'gaara') {
    pool.push('sand');
  } else if (charKey === 'haku') {
    pool.push('ice');
  } else if (charKey === 'itachi') {
    pool.push('sharingan');
  } else if (charKey === 'edo-hashirama') {
    pool.push('wood');
  } else if (charKey === 'edo-tobirama') {
    pool.push('water');
  } else if (charKey === 'orochimaru') {
    pool.push('curse', 'snake');
  } else if (charKey === 'tsunade') {
    pool.push('healing');
  } else if (charKey === 'jiraiya') {
    pool.push('sage');
  } else if (charKey === 'deidara') {
    pool.push('explosive');
  } else if (charKey === 'sasori') {
    pool.push('puppet');
  } else if (charKey === 'chiyo') {
    pool.push('puppet', 'healing');
  } else if (charKey === 'sakura') {
    if (stage >= 3) {
      pool.push('healing');
    }
  }

  return pool;
}

export function isBloodlineSlotUnlocked(
  card: Pick<Ninja, 'level' | 'bloodlineSlots'>,
  slotIndex: number
): boolean {
  if (slotIndex < 0 || slotIndex >= BLOODLINE_SLOT_COUNT) return false;
  const reqLevel = BLOODLINE_SLOT_LEVEL_REQUIREMENTS[slotIndex];
  if (reqLevel === null) return false;
  if (card.level < reqLevel) return false;
  if (slotIndex === 0) return true;
  const slots = normalizeBloodlineSlots(card.bloodlineSlots);
  return slots[slotIndex - 1] !== null;
}

export function getBloodlineSlotLockReason(
  card: Pick<Ninja, 'level' | 'bloodlineSlots'>,
  slotIndex: number
): string | null {
  if (slotIndex < 0 || slotIndex >= BLOODLINE_SLOT_COUNT) {
    return 'Slot non valido';
  }
  const reqLevel = BLOODLINE_SLOT_LEVEL_REQUIREMENTS[slotIndex];
  if (reqLevel === null) {
    return 'Slot 8 non ancora sbloccabile';
  }
  if (card.level < reqLevel) {
    return `Richiede Lv. ${reqLevel}`;
  }
  if (slotIndex > 0) {
    const slots = normalizeBloodlineSlots(card.bloodlineSlots);
    if (slots[slotIndex - 1] === null) {
      return `Completa prima lo Slot ${slotIndex}`;
    }
  }
  return null;
}

export function rollRandomBloodlineFromPool(pool: BloodlineId[]): BloodlineId {
  const safePool = pool.length > 0 ? pool : BASE_BLOODLINE_POOL;
  const idx = Math.floor(Math.random() * safePool.length);
  return safePool[idx];
}

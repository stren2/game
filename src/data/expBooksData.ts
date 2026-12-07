import { ExpBookId, ExpBookInventory, Ninja } from '../types/game';
import {
  EVOLUTION_STAGE_TABLE,
  getNinjaXpNeeded,
  normalizeEvolutionStage,
} from '../utils/combatPower';

export interface ExpBookDefinition {
  id: ExpBookId;
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  expValue: number;
  borderColor: string;
  accentColor: string;
}

export const EXP_BOOK_IDS: readonly ExpBookId[] = [
  'exp_book_1',
  'exp_book_2',
  'exp_book_3',
  'exp_book_4',
  'exp_book_5',
  'exp_book_6',
] as const;

export const EXP_BOOKS_CATALOG: readonly ExpBookDefinition[] = [
  {
    id: 'exp_book_1',
    tier: 1,
    name: 'Exp Book 1',
    expValue: 1_000,
    borderColor: '#4ade80',
    accentColor: '#22c55e',
  },
  {
    id: 'exp_book_2',
    tier: 2,
    name: 'Exp Book 2',
    expValue: 3_000,
    borderColor: '#10b981',
    accentColor: '#059669',
  },
  {
    id: 'exp_book_3',
    tier: 3,
    name: 'Exp Book 3',
    expValue: 8_000,
    borderColor: '#38bdf8',
    accentColor: '#0284c7',
  },
  {
    id: 'exp_book_4',
    tier: 4,
    name: 'Exp Book 4',
    expValue: 15_000,
    borderColor: '#c084fc',
    accentColor: '#9333ea',
  },
  {
    id: 'exp_book_5',
    tier: 5,
    name: 'Exp Book 5',
    expValue: 50_000,
    borderColor: '#facc15',
    accentColor: '#d97706',
  },
  {
    id: 'exp_book_6',
    tier: 6,
    name: 'Exp Book 6',
    expValue: 150_000,
    borderColor: '#ef4444',
    accentColor: '#dc2626',
  },
] as const;

export const EXP_BOOK_BY_ID: Record<ExpBookId, ExpBookDefinition> = {
  exp_book_1: EXP_BOOKS_CATALOG[0],
  exp_book_2: EXP_BOOKS_CATALOG[1],
  exp_book_3: EXP_BOOKS_CATALOG[2],
  exp_book_4: EXP_BOOKS_CATALOG[3],
  exp_book_5: EXP_BOOKS_CATALOG[4],
  exp_book_6: EXP_BOOKS_CATALOG[5],
};

export const DEFAULT_EXP_BOOKS_INVENTORY: ExpBookInventory = {
  exp_book_1: 0,
  exp_book_2: 0,
  exp_book_3: 0,
  exp_book_4: 0,
  exp_book_5: 0,
  exp_book_6: 0,
};

export function normalizeExpBooksInventory(
  raw?: Partial<Record<string, unknown>> | null
): ExpBookInventory {
  const next: ExpBookInventory = { ...DEFAULT_EXP_BOOKS_INVENTORY };
  if (!raw || typeof raw !== 'object') return next;
  for (const id of EXP_BOOK_IDS) {
    const val = Number(raw[id]);
    next[id] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  }
  return next;
}

export function formatExpNumber(value: number): string {
  return Math.max(0, Math.floor(value)).toLocaleString('it-IT');
}

export function getCardFormMaxLevel(card: Pick<Ninja, 'evolutionStage'>): number {
  const stage = normalizeEvolutionStage(card);
  return EVOLUTION_STAGE_TABLE[stage].maxLevel;
}

export interface NinjaUpgradePreview {
  currentLevel: number;
  currentExp: number;
  currentExpToNextLevel: number;
  nextLevel: number;
  nextExp: number;
  expToNextLevel: number;
  maxLevel: number;
  levelsGained: number;
  reachedCap: boolean;
}

/**
 * Simulates applying `addedExp` to a card using the Form Cap from EVOLUTION_STAGE_TABLE
 * and the canonical EXP curve from combatPower.ts.
 * Multi-level ups are handled in one shot; upon reaching maxLevel, exp becomes 0 and
 * any excess EXP is discarded.
 */
export function previewNinjaUpgrade(
  card: Pick<Ninja, 'level' | 'xp' | 'evolutionStage'>,
  addedExp: number
): NinjaUpgradePreview {
  const maxLevel = getCardFormMaxLevel(card);
  const startLevel = Math.min(maxLevel, Math.max(0, Math.floor(card.level)));
  const startExp = startLevel >= maxLevel ? 0 : Math.max(0, Math.floor(card.xp ?? 0));
  const currentExpToNextLevel =
    startLevel >= maxLevel ? 0 : getNinjaXpNeeded(startLevel, maxLevel);

  if (startLevel >= maxLevel) {
    return {
      currentLevel: maxLevel,
      currentExp: 0,
      currentExpToNextLevel: 0,
      nextLevel: maxLevel,
      nextExp: 0,
      expToNextLevel: 0,
      maxLevel,
      levelsGained: 0,
      reachedCap: true,
    };
  }

  const cleanAdded = Number.isFinite(addedExp) && addedExp > 0 ? Math.floor(addedExp) : 0;
  let curLevel = startLevel;
  let curExp = startExp + cleanAdded;
  let levelsGained = 0;

  while (curLevel < maxLevel) {
    const needed = getNinjaXpNeeded(curLevel, maxLevel);
    if (needed <= 0 || curExp < needed) break;
    curExp -= needed;
    curLevel += 1;
    levelsGained += 1;
  }

  const reachedCap = curLevel >= maxLevel;
  if (reachedCap) {
    curLevel = maxLevel;
    curExp = 0;
  }

  return {
    currentLevel: startLevel,
    currentExp: startExp,
    currentExpToNextLevel,
    nextLevel: curLevel,
    nextExp: curExp,
    expToNextLevel: reachedCap ? 0 : getNinjaXpNeeded(curLevel, maxLevel),
    maxLevel,
    levelsGained,
    reachedCap,
  };
}

/**
 * Pure helper returning an updated Ninja card after applying `addedExp`.
 */
export function applyExpToNinja(card: Ninja, addedExp: number): Ninja {
  const preview = previewNinjaUpgrade(card, addedExp);
  return {
    ...card,
    level: preview.nextLevel,
    xp: preview.reachedCap ? 0 : preview.nextExp,
  };
}

/**
 * Computes optimal Exp Book counts to cover the EXP needed for the next single level
 * (`req - card.exp`), minimizing EXP waste first and book count second.
 * If total owned EXP is insufficient, selects all owned books.
 */
export function selectBookCountsForNextLevel(
  card: Pick<Ninja, 'level' | 'xp' | 'evolutionStage'>,
  expBooks: ExpBookInventory
): ExpBookInventory {
  const result: ExpBookInventory = { ...DEFAULT_EXP_BOOKS_INVENTORY };
  const maxLevel = getCardFormMaxLevel(card);
  const currentLevel = Math.max(0, Math.floor(card.level));
  if (currentLevel >= maxLevel) return result;

  const req = getNinjaXpNeeded(currentLevel, maxLevel);
  const currentExp = Math.max(0, Math.floor(card.xp ?? 0));
  const missingExp = Math.max(0, req - currentExp);
  if (missingExp <= 0) return result;

  const owned = normalizeExpBooksInventory(expBooks);
  const totalOwnedExp = EXP_BOOKS_CATALOG.reduce(
    (sum, book) => sum + owned[book.id] * book.expValue,
    0
  );
  if (totalOwnedExp <= 0) return result;

  // If total owned EXP cannot cover the next level, select every owned book
  if (totalOwnedExp <= missingExp) {
    return owned;
  }

  // All Exp Book values are multiples of 1,000 EXP -> scale down to units of 1,000
  const UNIT_SCALE = 1_000;
  const units = EXP_BOOKS_CATALOG.map((b) => Math.round(b.expValue / UNIT_SCALE));
  const maxUnit = Math.max(...units); // 150
  const targetUnits = Math.ceil(missingExp / UNIT_SCALE);
  const limit = targetUnits + maxUnit;

  // Bounded knapsack with binary splitting minimizing total book count per reachable sum
  const INF = 1e9;
  const dp = new Int32Array(limit + 1);
  dp.fill(INF);
  dp[0] = 0;

  const numTypes = EXP_BOOKS_CATALOG.length;
  const counts = new Int32Array((limit + 1) * numTypes);

  for (let b = 0; b < numTypes; b++) {
    const bookId = EXP_BOOKS_CATALOG[b].id;
    const unit = units[b];
    const maxUseful = Math.min(owned[bookId], Math.ceil(limit / unit));
    if (maxUseful <= 0) continue;

    let rem = maxUseful;
    let k = 1;
    while (rem > 0) {
      const take = Math.min(k, rem);
      const weight = take * unit;
      for (let s = limit; s >= weight; s--) {
        const prevCost = dp[s - weight];
        if (prevCost >= INF) continue;
        const nextCost = prevCost + take;
        if (nextCost < dp[s]) {
          dp[s] = nextCost;
          const srcBase = (s - weight) * numTypes;
          const dstBase = s * numTypes;
          for (let j = 0; j < numTypes; j++) {
            counts[dstBase + j] = counts[srcBase + j];
          }
          counts[dstBase + b] += take;
        }
      }
      rem -= take;
      k <<= 1;
    }
  }

  // Smallest reachable s >= targetUnits guarantees minimum EXP waste; dp[s] is min books
  let bestSum = -1;
  for (let s = targetUnits; s <= limit; s++) {
    if (dp[s] < INF) {
      bestSum = s;
      break;
    }
  }

  if (bestSum === -1) {
    return owned;
  }

  const baseOffset = bestSum * numTypes;
  for (let b = 0; b < numTypes; b++) {
    result[EXP_BOOKS_CATALOG[b].id] = counts[baseOffset + b];
  }
  return result;
}

/**
 * Returns individual row keys (`${bookId}#${index}`) for the Next LV quick-select button.
 */
export function selectBookRowsForNextLevel(
  card: Pick<Ninja, 'level' | 'xp' | 'evolutionStage'>,
  expBooks: ExpBookInventory
): string[] {
  const counts = selectBookCountsForNextLevel(card, expBooks);
  const rowKeys: string[] = [];
  for (const book of EXP_BOOKS_CATALOG) {
    const qty = counts[book.id] ?? 0;
    for (let i = 0; i < qty; i++) {
      rowKeys.push(`${book.id}#${i}`);
    }
  }
  return rowKeys;
}

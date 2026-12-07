import type { DungeonStageDef } from '../components/screens/DungeonScreen';
import { ExpBookId, GamabuntaEventState, Ninja } from '../types/game';

export const GAMABUNTA_BOSS_ID = 'boss-gamabunta';
export const GAMABUNTA_STAGE_KEY = 'event-fight-gamabunta';
export const GAMABUNTA_EVENT_TITLE = 'Fight Gamabunta';
export const GAMABUNTA_PORTRAIT_URL = '/assets/aistudio/image_36b9c762.png';
export const GAMABUNTA_ARENA_BG_URL = '/assets/aistudio/image_e03e98c4.png';

export const GAMABUNTA_STAMINA_COST = 15;
export const GAMABUNTA_MAX_DAILY_ATTEMPTS = 10;
export const GAMABUNTA_BOSS_LEVEL = 60;
export const GAMABUNTA_BOSS_EVOLUTION_STAGE = 3 as const;

/** Local device weekdays when Fight Gamabunta is open: Mon(1), Wed(3), Sat(6), Sun(0). */
export const GAMABUNTA_OPEN_WEEKDAYS: readonly number[] = [1, 3, 6, 0] as const;
export const GAMABUNTA_OPEN_DAYS_LABEL = 'Lun / Mer / Sab / Dom';

export interface GamabuntaBookReward {
  bookId: ExpBookId;
  amount: number;
  isBonus?: boolean;
}

export const GAMABUNTA_GUARANTEED_DROPS: readonly GamabuntaBookReward[] = [
  { bookId: 'exp_book_1', amount: 5 },
  { bookId: 'exp_book_2', amount: 4 },
  { bookId: 'exp_book_3', amount: 3 },
  { bookId: 'exp_book_4', amount: 2 },
  { bookId: 'exp_book_5', amount: 1 },
] as const;

export const GAMABUNTA_BONUS_DROP = {
  bookId: 'exp_book_6' as ExpBookId,
  amount: 1,
  chance: 0.1,
} as const;

/**
 * Pure Forma III Lv.60 stats from EVOLUTION_STAGE_TABLE (evolutionMult = 1.7).
 */
export const GAMABUNTA_BOSS_STATS = {
  hp: 6545,
  tAtk: 2380,
  nAtk: 2380,
  gAtk: 0,
  tDef: 1683,
  nDef: 1683,
  gDef: 578,
  hit: 65,
  dodge: 60,
  critRate: 0,
  critRes: 0,
  critScaler: 0,
  critDef: 0,
  chakra: 100,
  initialChakra: 0,
  chakraRecovery: 20,
  startingWrath: 40,
  combat: 100 + 0 + 60 + 2380 + 2380 + 0 + 65 + 20 + 1683 + 1683 + 578,
} as const;

/**
 * Returns local calendar date string YYYY-MM-DD (device local time, no UTC drift).
 */
export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns true if Fight Gamabunta is open on the current local device weekday
 * (Monday=1, Wednesday=3, Saturday=6, Sunday=0).
 */
export function isGamabuntaEventOpen(now: Date = new Date()): boolean {
  const day = now.getDay();
  return GAMABUNTA_OPEN_WEEKDAYS.includes(day);
}

export function createDefaultGamabuntaEventState(now: Date = new Date()): GamabuntaEventState {
  return {
    dateKey: getLocalDateKey(now),
    attemptsUsed: 0,
  };
}

/**
 * Backward-compatible, idempotent normalizer for gamabuntaEventState.
 * Resets attemptsUsed to 0 whenever dateKey differs from today's local YYYY-MM-DD.
 */
export function normalizeGamabuntaEventState(
  raw: unknown,
  now: Date = new Date()
): GamabuntaEventState {
  const todayKey = getLocalDateKey(now);
  if (!raw || typeof raw !== 'object') {
    return { dateKey: todayKey, attemptsUsed: 0 };
  }
  const obj = raw as { dateKey?: unknown; attemptsUsed?: unknown };
  if (typeof obj.dateKey !== 'string' || obj.dateKey !== todayKey) {
    return { dateKey: todayKey, attemptsUsed: 0 };
  }
  const parsedAttempts = Number(obj.attemptsUsed);
  const attemptsUsed = Number.isFinite(parsedAttempts)
    ? Math.max(0, Math.min(GAMABUNTA_MAX_DAILY_ATTEMPTS, Math.floor(parsedAttempts)))
    : 0;
  return {
    dateKey: todayKey,
    attemptsUsed,
  };
}

export function getGamabuntaRemainingAttempts(
  eventState?: GamabuntaEventState | null,
  now: Date = new Date()
): number {
  const normalized = normalizeGamabuntaEventState(eventState, now);
  return Math.max(0, GAMABUNTA_MAX_DAILY_ATTEMPTS - normalized.attemptsUsed);
}

/**
 * Rolls victory rewards for Fight Gamabunta once per battle (identical across x1/x2 and Skip).
 * Guaranteed Exp Books 1..5 + independent 10% roll for 1x Exp Book 6.
 */
export function rollGamabuntaRewards(): GamabuntaBookReward[] {
  const rewards: GamabuntaBookReward[] = GAMABUNTA_GUARANTEED_DROPS.map((entry) => ({
    bookId: entry.bookId,
    amount: entry.amount,
  }));
  if (Math.random() < GAMABUNTA_BONUS_DROP.chance) {
    rewards.push({
      bookId: GAMABUNTA_BONUS_DROP.bookId,
      amount: GAMABUNTA_BONUS_DROP.amount,
      isBonus: true,
    });
  }
  return rewards;
}

/**
 * Synthetic enemy-only boss template for Gamabunta (never added to playable inventory).
 * Reuses Jiraiya's exact 'flame-goemon' Unique Skill at Lv.1 via ultimateName: 'Flame Goemon'.
 */
export function createGamabuntaBossNinja(): Ninja {
  return {
    id: GAMABUNTA_BOSS_ID,
    name: 'Gamabunta',
    shortName: 'Gamabunta',
    title: 'Chief Toad Boss',
    imageUrl: GAMABUNTA_PORTRAIT_URL,
    artKey: 'jiraiya',
    grade: 'SSS',
    role: 'Assaulter',
    frameStyle: 'purple',
    emblem: 'shuriken',
    owned: false,
    evolutionStage: GAMABUNTA_BOSS_EVOLUTION_STAGE,
    level: GAMABUNTA_BOSS_LEVEL,
    xp: 0,
    stars: 5,
    breakthrough: 0,
    limitStage: GAMABUNTA_BOSS_EVOLUTION_STAGE,
    fragments: 0,
    fragmentsNeeded: 30,
    baseAtk: GAMABUNTA_BOSS_STATS.tAtk,
    baseDef: GAMABUNTA_BOSS_STATS.tDef,
    baseHp: GAMABUNTA_BOSS_STATS.hp,
    baseSpd: GAMABUNTA_BOSS_STATS.dodge,
    trainAtk: 0,
    trainDef: 0,
    trainHp: 0,
    trainSpd: 0,
    skillLevel: 1,
    uniqueSkillLevels: { 'flame-goemon': 1 },
    uniqueDamageType: 'Ninjutsu',
    ultimateName: 'Flame Goemon',
    ultimateDesc:
      '130% Ninjutsu su tutti i nemici vivi; applica 1 Ninjutsu Shield (2 turni) alla Front Row alleata e 20% Burn (2 turni, 50% N.ATK) a tutti i bersagli vivi.',
    bonds: [],
    gear: [],
  };
}

/**
 * Builds the DungeonStageDef executed by simulateBattle & DungeonBattleScreen.
 * Single unit in Front Row Center (slot 1), Forma III (Purple), Lv.60, Flame Goemon Lv.1.
 */
export function buildGamabuntaBattleStage(): DungeonStageDef {
  return {
    key: GAMABUNTA_STAGE_KEY,
    code: 'EVENT',
    title: GAMABUNTA_EVENT_TITLE,
    enemyKey: 'boss-gamabunta',
    enemySlots: [null, GAMABUNTA_BOSS_ID, null, null, null, null],
    enemyLineup: [GAMABUNTA_BOSS_ID],
    isBoss: true,
    dungeonStep: GAMABUNTA_BOSS_LEVEL - 1,
    enemyCount: 1,
    stamina: GAMABUNTA_STAMINA_COST,
    expReward: 0,
    enemyPower: GAMABUNTA_BOSS_STATS.combat,
    silverReward: 0,
    stonesReward: 0,
    fragsReward: 0,
    cardDrops: [],
    gearDrops: [],
    fragmentDrops: [],
    itemDrops: [],
    dropLabel:
      '5× Exp Book 1 · 4× Exp Book 2 · 3× Exp Book 3 · 2× Exp Book 4 · 1× Exp Book 5 · 10% 1× Exp Book 6',
    battleMode: 'gamabunta-event',
    customArenaBgUrl: GAMABUNTA_ARENA_BG_URL,
    customEnemySkillLevel: 1,
    customEnemyStartingWrath: GAMABUNTA_BOSS_STATS.startingWrath,
    customEnemyNinjas: {
      [GAMABUNTA_BOSS_ID]: createGamabuntaBossNinja(),
    },
    customEnemyStats: {
      chakra: GAMABUNTA_BOSS_STATS.chakra,
      initialChakra: GAMABUNTA_BOSS_STATS.initialChakra,
      dodge: GAMABUNTA_BOSS_STATS.dodge,
      tAtk: GAMABUNTA_BOSS_STATS.tAtk,
      nAtk: GAMABUNTA_BOSS_STATS.nAtk,
      gAtk: GAMABUNTA_BOSS_STATS.gAtk,
      hit: GAMABUNTA_BOSS_STATS.hit,
      chakraRecovery: GAMABUNTA_BOSS_STATS.chakraRecovery,
      tDef: GAMABUNTA_BOSS_STATS.tDef,
      nDef: GAMABUNTA_BOSS_STATS.nDef,
      gDef: GAMABUNTA_BOSS_STATS.gDef,
      critRate: GAMABUNTA_BOSS_STATS.critRate,
      critRes: GAMABUNTA_BOSS_STATS.critRes,
      critScaler: GAMABUNTA_BOSS_STATS.critScaler,
      critDef: GAMABUNTA_BOSS_STATS.critDef,
      combat: GAMABUNTA_BOSS_STATS.combat,
      hp: GAMABUNTA_BOSS_STATS.hp,
    },
  };
}

import type { DungeonStageDef } from '../components/screens/DungeonScreen';
import {
  ActiveMineOccupation,
  ForgeStoneKey,
  MineBattleLogEntry,
  MineState,
  MineTierId,
} from '../types/game';

export const MINE_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours
export const MINE_MAX_DAILY_CAPTURES = 4;
export const MINE_ATTACK_STAMINA_COST = 6;
export const MINE_BATTLE_HISTORY_LIMIT = 30;

export interface MineUnitStatsSpec {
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

export interface MineTierDef {
  id: MineTierId;
  name: string;
  multiplier: number;
  multiplierLabel: string;
  totalOres: number;
  difficultyLabel: string;
  ringPosition: 'top' | 'left' | 'right' | 'center';
  description: string;
  skillLevel: number;
  enemyKey: DungeonStageDef['enemyKey'];
  /** 3x2 grid slots: [Front 0, Front 1, Front 2, Back 3, Back 4, Back 5] */
  enemySlots: Array<string | null>;
  unitStats: MineUnitStatsSpec;
}

export function computeMineUnitCombat(stats: MineUnitStatsSpec): number {
  return (
    stats.chakra +
    stats.initialChakra +
    stats.dodge +
    stats.tAtk +
    stats.nAtk +
    stats.gAtk +
    stats.hit +
    stats.chakraRecovery +
    stats.tDef +
    stats.nDef +
    stats.gDef +
    stats.critRate +
    stats.critRes +
    stats.critScaler +
    stats.critDef
  );
}

export function computeMineDefenderCombat(tier: MineTierDef): number {
  const unitCount = tier.enemySlots.filter(Boolean).length;
  return computeMineUnitCombat(tier.unitStats) * unitCount;
}

export const MINE_TIERS: MineTierDef[] = [
  {
    id: 'copper',
    name: 'Copper',
    multiplier: 0.75,
    multiplierLabel: '0.75x',
    totalOres: 4950,
    difficultyLabel: 'Cap. 3',
    ringPosition: 'top',
    description: 'Miniera di Rame presidiata da 4 difensori PvE (Skill Lv. 20).',
    skillLevel: 20,
    enemyKey: 'gaara',
    enemySlots: ['kiba', 'neji', 'rock-lee', null, 'kabuto', null],
    unitStats: {
      hp: 14000,
      tAtk: 1650,
      nAtk: 1320,
      gAtk: 0,
      tDef: 1210,
      nDef: 1100,
      gDef: 440,
      hit: 99,
      dodge: 17,
      critRate: 22,
      critRes: 17,
      critScaler: 0,
      critDef: 11,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
  },
  {
    id: 'silver',
    name: 'Silver',
    multiplier: 1.0,
    multiplierLabel: '1.00x',
    totalOres: 6600,
    difficultyLabel: 'Cap. 4–5',
    ringPosition: 'left',
    description: 'Miniera d’Argento sorvegliata da 5 difensori PvE (Skill Lv. 25).',
    skillLevel: 25,
    enemyKey: 'gaara',
    enemySlots: ['gaara-ii', 'naruto-iii', 'kankuro', 'temari', null, 'sakura-ii'],
    unitStats: {
      hp: 24000,
      tAtk: 3150,
      nAtk: 2480,
      gAtk: 0,
      tDef: 2320,
      nDef: 2100,
      gDef: 1200,
      hit: 215,
      dodge: 55,
      critRate: 55,
      critRes: 25,
      critScaler: 22,
      critDef: 32,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
  },
  {
    id: 'gold',
    name: 'Gold',
    multiplier: 1.25,
    multiplierLabel: '1.25x',
    totalOres: 8250,
    difficultyLabel: 'Cap. 6–7',
    ringPosition: 'right',
    description: 'Miniera d’Oro difesa da 6 shinobi d’élite PvE (Skill Lv. 35).',
    skillLevel: 35,
    enemyKey: 'itachi',
    enemySlots: ['jirobo', 'sakon', 'kisame', 'kidomaru', 'itachi', 'tayuya'],
    unitStats: {
      hp: 42000,
      tAtk: 5500,
      nAtk: 4300,
      gAtk: 0,
      tDef: 4050,
      nDef: 3650,
      gDef: 2100,
      hit: 375,
      dodge: 95,
      critRate: 98,
      critRes: 68,
      critScaler: 44,
      critDef: 54,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
  },
  {
    id: 'diamond',
    name: 'Diamond',
    multiplier: 1.5,
    multiplierLabel: '1.50x',
    totalOres: 9900,
    difficultyLabel: 'Cap. 8',
    ringPosition: 'center',
    description: 'Miniera di Diamante al centro dell’anello, difesa da 6 leggende PvE (Skill Lv. 40).',
    skillLevel: 40,
    enemyKey: 'orochimaru',
    enemySlots: ['edo-hashirama', 'kimimaro', 'edo-tobirama', 'sarutobi', 'orochimaru', 'tsunade'],
    unitStats: {
      hp: 65000,
      tAtk: 8500,
      nAtk: 6700,
      gAtk: 0,
      tDef: 6300,
      nDef: 5700,
      gDef: 3250,
      hit: 585,
      dodge: 146,
      critRate: 132,
      critRes: 102,
      critScaler: 61,
      critDef: 71,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
  },
];

export function buildMineBattleStage(tier: MineTierDef): DungeonStageDef {
  const unitCombat = computeMineUnitCombat(tier.unitStats);
  const enemyCount = tier.enemySlots.filter(Boolean).length;
  return {
    key: `mine-${tier.id}`,
    code: `${tier.name} Mine`,
    title: `${tier.name} Mine`,
    enemyKey: tier.enemyKey,
    enemySlots: [...tier.enemySlots],
    isBoss: false,
    dungeonStep: tier.skillLevel - 1,
    enemyCount,
    stamina: MINE_ATTACK_STAMINA_COST,
    expReward: 0,
    enemyPower: unitCombat * enemyCount,
    silverReward: 0,
    stonesReward: 0,
    fragsReward: 0,
    cardDrops: [],
    gearDrops: [],
    fragmentDrops: [],
    itemDrops: [],
    dropLabel: `${tier.totalOres.toLocaleString('it-IT')} Ores / 2h`,
    battleMode: 'mine',
    mineId: tier.id,
    mineOresPerCycle: tier.totalOres,
    customEnemySkillLevel: tier.skillLevel,
    customEnemyStats: {
      ...tier.unitStats,
      combat: unitCombat,
    },
  };
}

export interface MineShopItemDef {
  id: ForgeStoneKey;
  tier: 1 | 2 | 3 | 4 | 5;
  name: string;
  priceOres: number;
  enhanceRangeLabel: string;
  colors: {
    light: string;
    main: string;
    dark: string;
    rim: string;
  };
}

export const MINE_SHOP_ITEMS: MineShopItemDef[] = [
  {
    id: 'forge_stone_1',
    tier: 1,
    name: 'Forge Stone 1',
    priceOres: 5,
    enhanceRangeLabel: 'Enhance Equip Lv.1–10',
    colors: {
      light: '#fed7aa',
      main: '#cd7f32',
      dark: '#5c2d0c',
      rim: '#fdba74',
    },
  },
  {
    id: 'forge_stone_2',
    tier: 2,
    name: 'Forge Stone 2',
    priceOres: 10,
    enhanceRangeLabel: 'Enhance Equip Lv.11–20',
    colors: {
      light: '#f8fafc',
      main: '#94a3b8',
      dark: '#334155',
      rim: '#e2e8f0',
    },
  },
  {
    id: 'forge_stone_3',
    tier: 3,
    name: 'Forge Stone 3',
    priceOres: 15,
    enhanceRangeLabel: 'Enhance Equip Lv.21–30',
    colors: {
      light: '#fef08a',
      main: '#eab308',
      dark: '#713f12',
      rim: '#fde047',
    },
  },
  {
    id: 'forge_stone_4',
    tier: 4,
    name: 'Forge Stone 4',
    priceOres: 90,
    enhanceRangeLabel: 'Enhance Equip Lv.31–40',
    colors: {
      light: '#e9d5ff',
      main: '#a855f7',
      dark: '#4c1d95',
      rim: '#d8b4fe',
    },
  },
  {
    id: 'forge_stone_5',
    tier: 5,
    name: 'Forge Stone 5',
    priceOres: 180,
    enhanceRangeLabel: 'Enhance Equip Lv.41–50',
    colors: {
      light: '#fecaca',
      main: '#ef4444',
      dark: '#7f1d1d',
      rim: '#fca5a5',
    },
  },
];

export const FORGE_STONE_KEYS: ForgeStoneKey[] = MINE_SHOP_ITEMS.map((item) => item.id);

export function getMineTierById(id: MineTierId): MineTierDef {
  return MINE_TIERS.find((tier) => tier.id === id) ?? MINE_TIERS[0];
}

export function getMineShopItemById(id: ForgeStoneKey): MineShopItemDef | undefined {
  return MINE_SHOP_ITEMS.find((item) => item.id === id);
}

/**
 * Returns local calendar date key in YYYY-MM-DD format for midnight daily capture resets.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultMineState(now: Date = new Date()): MineState {
  return {
    activeOccupation: null,
    dailyCapturesUsed: 0,
    lastResetDate: getLocalDateKey(now),
    battleHistory: [],
  };
}

function isValidMineTierId(value: unknown): value is MineTierId {
  return value === 'copper' || value === 'silver' || value === 'gold' || value === 'diamond';
}

/**
 * Normalizes saved MineState and automatically resets dailyCapturesUsed when the local date changes
 * without interrupting any activeOccupation currently in progress.
 */
export function normalizeMineState(
  raw?: Partial<MineState> | null,
  now: Date = new Date()
): MineState {
  const todayKey = getLocalDateKey(now);
  if (!raw || typeof raw !== 'object') {
    return createDefaultMineState(now);
  }

  let activeOccupation: ActiveMineOccupation | null = null;
  if (
    raw.activeOccupation &&
    typeof raw.activeOccupation === 'object' &&
    isValidMineTierId(raw.activeOccupation.mineId)
  ) {
    const tier = getMineTierById(raw.activeOccupation.mineId);
    const capturedAt = Number(raw.activeOccupation.capturedAt);
    const endsAt = Number(raw.activeOccupation.endsAt);
    const totalOres = Number(raw.activeOccupation.totalOres);
    if (Number.isFinite(capturedAt) && Number.isFinite(endsAt)) {
      activeOccupation = {
        mineId: raw.activeOccupation.mineId,
        capturedAt,
        endsAt,
        totalOres: Number.isFinite(totalOres) && totalOres > 0 ? totalOres : tier.totalOres,
      };
    }
  }

  const savedResetDate = typeof raw.lastResetDate === 'string' ? raw.lastResetDate : '';
  const isSameDay = savedResetDate === todayKey;
  const dailyCapturesUsed = isSameDay
    ? Math.max(0, Math.min(MINE_MAX_DAILY_CAPTURES, Math.floor(Number(raw.dailyCapturesUsed) || 0)))
    : 0;

  const battleHistory: MineBattleLogEntry[] = Array.isArray(raw.battleHistory)
    ? raw.battleHistory
        .filter(
          (entry): entry is MineBattleLogEntry =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof entry.id === 'string' &&
            isValidMineTierId(entry.mineId) &&
            typeof entry.message === 'string'
        )
        .slice(0, MINE_BATTLE_HISTORY_LIMIT)
    : [];

  return {
    activeOccupation,
    dailyCapturesUsed,
    lastResetDate: todayKey,
    battleHistory,
  };
}

/**
 * Computes proportional Ores earned if leaving early, or full totalOres once completed.
 */
export function calculateMineOresProgress(
  occupation: ActiveMineOccupation,
  nowMs: number = Date.now()
): number {
  if (nowMs >= occupation.endsAt) {
    return occupation.totalOres;
  }
  const elapsed = Math.max(0, nowMs - occupation.capturedAt);
  const ratio = Math.min(1, Math.max(0, elapsed / MINE_DURATION_MS));
  return Math.floor(occupation.totalOres * ratio);
}

/**
 * Formats remaining milliseconds as HH:MM:SS.
 */
export function formatMineCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

/**
 * Formats elapsed milliseconds as HH:MM:SS.
 */
export function formatMineElapsed(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

import { BLOODLINE_STONE_FIGHT_THE_HERO_DROP_CHANCE } from './bloodlineData';
import {
  createSacrificeGear,
  createSakuraGlovesGear,
  createSlugGear,
  createTsunadeCoatGear,
  createTsunadeNecklaceGear,
} from './initialData';
import { GearPiece } from '../types/game';
import {
  createBloodlineStoneDropSpec,
  type DungeonStageDef,
  type GearDropSpec,
} from '../components/screens/DungeonScreen';

export const FIGHT_THE_HERO_STAMINA_COST = 20;

export type FightTheHeroStageId =
  | 'the-monster'
  | 'best-konoha-smile'
  | 'not-a-hero-a-traitor'
  | 'konoha-healer'
  | 'sacrifice';

export interface FightTheHeroUnitStatsSpec {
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

export interface FightTheHeroSlotUnitSpec {
  slot: number;
  positionLabel: string;
  ninjaId: string;
  displayName: string;
  formLabel: string;
  evolutionStage: 2 | 3;
  uniqueSkillName: string;
  skillLevel: number;
  startingWrath: number;
  passiveSkills?: Array<{ skillId: string; name: string; level: number }>;
  equippedGear?: GearPiece[];
}

export interface FightTheHeroStageDef {
  id: FightTheHeroStageId;
  code: string;
  title: string;
  bossNinjaId: string;
  bossDisplayName: string;
  bossFormLabel: string;
  bossEvolutionStage: 2 | 3;
  enemyKey: DungeonStageDef['enemyKey'];
  uniqueSkillName: string;
  skillLevel: number;
  startingWrath?: number;
  passiveSkills?: Array<{ skillId: string; name: string; level: number }>;
  equippedGear?: GearPiece[];
  slotUnits?: FightTheHeroSlotUnitSpec[];
  staminaCost: number;
  /** 3x2 grid slots: [Front 0, Front 1, Front 2, Back 3, Back 4, Back 5] */
  enemySlots: Array<string | null>;
  unitStats: FightTheHeroUnitStatsSpec;
  gearDrops?: GearDropSpec[];
  rewardLabel: string;
}

export function computeHeroBossCombat(stats: FightTheHeroUnitStatsSpec): number {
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

export const FIGHT_THE_HERO_STAGES: FightTheHeroStageDef[] = [
  {
    id: 'the-monster',
    code: 'H-1',
    title: 'The Monster',
    bossNinjaId: 'gaara-ii',
    bossDisplayName: 'Gaara II',
    bossFormLabel: 'Forma II · Blu',
    bossEvolutionStage: 2,
    enemyKey: 'gaara',
    uniqueSkillName: 'Cursed Sand',
    skillLevel: 50,
    staminaCost: FIGHT_THE_HERO_STAMINA_COST,
    enemySlots: [null, 'gaara-ii', null, null, null, null],
    unitStats: {
      hp: 35000,
      tAtk: 1000,
      nAtk: 1000,
      gAtk: 0,
      tDef: 2000,
      nDef: 2000,
      gDef: 1000,
      hit: 300,
      dodge: 150,
      critRate: 0,
      critRes: 0,
      critScaler: 0,
      critDef: 50,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
    gearDrops: [],
    rewardLabel: '30% Bloodline Stone',
  },
  {
    id: 'best-konoha-smile',
    code: 'H-2',
    title: 'Best Konoha Smile',
    bossNinjaId: 'might-guy',
    bossDisplayName: 'Might Guy',
    bossFormLabel: 'Forma III · Viola',
    bossEvolutionStage: 3,
    enemyKey: 'naruto',
    uniqueSkillName: 'Strong Fist',
    skillLevel: 40,
    staminaCost: FIGHT_THE_HERO_STAMINA_COST,
    enemySlots: [null, 'might-guy', null, null, null, null],
    unitStats: {
      hp: 55000,
      tAtk: 5000,
      nAtk: 3000,
      gAtk: 0,
      tDef: 4000,
      nDef: 4000,
      gDef: 2000,
      hit: 500,
      dodge: 500,
      critRate: 50,
      critRes: 0,
      critScaler: 25,
      critDef: 100,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
    gearDrops: [
      {
        itemKey: 'might-guy-suit',
        label: 'Might Guy Suit (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Might Guy',
      },
      {
        itemKey: 'mighty-belt',
        label: 'Mighty Belt (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Might Guy',
      },
      {
        itemKey: 'hand-bandages',
        label: 'Hand Bandages (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Might Guy',
      },
    ],
    rewardLabel: '8% Might Guy Suit / 8% Mighty Belt / 8% Hand Bandages (Lv.1) · 30% Bloodline Stone',
  },
  {
    id: 'not-a-hero-a-traitor',
    code: 'H-3',
    title: 'Not a Hero, A Traitor',
    bossNinjaId: 'orochimaru',
    bossDisplayName: 'Orochimaru',
    bossFormLabel: 'Forma III · Viola',
    bossEvolutionStage: 3,
    enemyKey: 'orochimaru',
    uniqueSkillName: 'Snake Curse Seal',
    skillLevel: 40,
    staminaCost: FIGHT_THE_HERO_STAMINA_COST,
    enemySlots: [null, 'orochimaru', null, null, null, null],
    unitStats: {
      hp: 85000,
      tAtk: 6500,
      nAtk: 6000,
      gAtk: 0,
      tDef: 6000,
      nDef: 8000,
      gDef: 4000,
      hit: 600,
      dodge: 600,
      critRate: 50,
      critRes: 25,
      critScaler: 200,
      critDef: 300,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
    gearDrops: [
      {
        itemKey: 'orochimaru-ring',
        label: 'Orochimaru Ring (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Orochimaru',
      },
      {
        itemKey: 'sword-of-kusanagi',
        label: 'Sword of Kusanagi (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Orochimaru',
      },
    ],
    rewardLabel: '8% Orochimaru Ring / 8% Sword of Kusanagi (Lv.1) · 30% Bloodline Stone',
  },
  {
    id: 'konoha-healer',
    code: 'H-4',
    title: 'Konoha Healer',
    bossNinjaId: 'tsunade',
    bossDisplayName: 'Tsunade',
    bossFormLabel: 'Forma III · Viola',
    bossEvolutionStage: 3,
    enemyKey: 'naruto',
    uniqueSkillName: 'Advanced Healing',
    skillLevel: 35,
    startingWrath: 100,
    passiveSkills: [
      {
        skillId: 'passive-medical-cleanse',
        name: 'Medical Cleanse',
        level: 40,
      },
    ],
    equippedGear: [
      createTsunadeCoatGear('boss-h4-tsunade-coat'),
      createTsunadeNecklaceGear('boss-h4-tsunade-necklace'),
      createSlugGear('boss-h4-slug'),
    ],
    staminaCost: FIGHT_THE_HERO_STAMINA_COST,
    enemySlots: [null, 'tsunade', null, null, null, null],
    unitStats: {
      hp: 127500,
      tAtk: 8125,
      nAtk: 7500,
      gAtk: 0,
      tDef: 7500,
      nDef: 10000,
      gDef: 5000,
      hit: 700,
      dodge: 650,
      critRate: 63,
      critRes: 31,
      critScaler: 250,
      critDef: 375,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
    gearDrops: [
      {
        itemKey: 'tsunade-coat',
        label: 'Tsunade Coat (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Tsunade',
      },
      {
        itemKey: 'tsunade-necklace',
        label: 'Tsunade Necklace (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Tsunade',
      },
      {
        itemKey: 'slug',
        label: 'Slug (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Tsunade',
      },
    ],
    rewardLabel:
      '8% Tsunade Coat / 8% Tsunade Necklace / 8% Slug (Lv.1) · 30% Bloodline Stone',
  },
  {
    id: 'sacrifice',
    code: 'H-5',
    title: 'Sacrifice',
    bossNinjaId: 'sakura-iii',
    bossDisplayName: 'Sakura III & Chiyo',
    bossFormLabel: 'Forma III · Viola (×2)',
    bossEvolutionStage: 3,
    enemyKey: 'naruto',
    uniqueSkillName: 'Healing Principle / Poison Hands',
    skillLevel: 40,
    slotUnits: [
      {
        slot: 1,
        positionLabel: 'Front Row (Centro)',
        ninjaId: 'sakura-iii',
        displayName: 'Sakura III',
        formLabel: 'Forma III · Viola',
        evolutionStage: 3,
        uniqueSkillName: 'Healing Principle',
        skillLevel: 40,
        startingWrath: 100,
        passiveSkills: [
          {
            skillId: 'passive-medical-cleanse',
            name: 'Medical Cleanse',
            level: 40,
          },
        ],
        equippedGear: [createSakuraGlovesGear('boss-h5-sakura-gloves')],
      },
      {
        slot: 4,
        positionLabel: 'Back Row (Centro)',
        ninjaId: 'chiyo',
        displayName: 'Chiyo',
        formLabel: 'Forma III · Viola',
        evolutionStage: 3,
        uniqueSkillName: 'Poison Hands',
        skillLevel: 40,
        startingWrath: 40,
        equippedGear: [createSacrificeGear('boss-h5-sacrifice')],
      },
    ],
    staminaCost: FIGHT_THE_HERO_STAMINA_COST,
    enemySlots: [null, 'sakura-iii', null, null, 'chiyo', null],
    unitStats: {
      hp: 127500,
      tAtk: 8125,
      nAtk: 7500,
      gAtk: 0,
      tDef: 7500,
      nDef: 10000,
      gDef: 5000,
      hit: 700,
      dodge: 650,
      critRate: 63,
      critRes: 31,
      critScaler: 250,
      critDef: 375,
      chakra: 100,
      initialChakra: 0,
      chakraRecovery: 20,
    },
    gearDrops: [
      {
        itemKey: 'sacrifice',
        label: 'Sacrifice (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Chiyo',
      },
      {
        itemKey: 'sakura-gloves',
        label: 'Sakura Gloves (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Sakura',
      },
    ],
    rewardLabel: '8% Sacrifice / 8% Sakura Gloves (Lv.1) · 30% Bloodline Stone',
  },
];

export function getFightTheHeroStageById(id: string): FightTheHeroStageDef | undefined {
  return FIGHT_THE_HERO_STAGES.find((stage) => stage.id === id);
}

export function buildFightTheHeroBattleStage(stage: FightTheHeroStageDef): DungeonStageDef {
  const unitCombat = computeHeroBossCombat(stage.unitStats);
  const activeEnemyCount = Math.max(1, stage.enemySlots.filter(Boolean).length);
  const customEnemySlotOverrides: DungeonStageDef['customEnemySlotOverrides'] =
    stage.slotUnits && stage.slotUnits.length > 0
      ? stage.slotUnits.reduce<NonNullable<DungeonStageDef['customEnemySlotOverrides']>>(
          (acc, u) => {
            acc[u.slot] = {
              skillLevel: u.skillLevel,
              startingWrath: u.startingWrath,
              passiveSkills: u.passiveSkills
                ? u.passiveSkills.map(({ skillId, level }) => ({ skillId, level }))
                : [],
              equippedGear: u.equippedGear ? [...u.equippedGear] : [],
            };
            return acc;
          },
          {}
        )
      : undefined;
  return {
    key: `fight-the-hero-${stage.id}`,
    code: stage.code,
    title: stage.title,
    enemyKey: stage.enemyKey,
    enemySlots: [...stage.enemySlots],
    isBoss: true,
    dungeonStep: stage.skillLevel - 1,
    enemyCount: activeEnemyCount,
    stamina: stage.staminaCost,
    expReward: 0,
    enemyPower: unitCombat * activeEnemyCount,
    silverReward: 0,
    stonesReward: 0,
    fragsReward: 0,
    cardDrops: [],
    gearDrops: stage.gearDrops ? [...stage.gearDrops] : [],
    fragmentDrops: [],
    itemDrops: [createBloodlineStoneDropSpec(true, BLOODLINE_STONE_FIGHT_THE_HERO_DROP_CHANCE)],
    dropLabel: stage.rewardLabel,
    battleMode: 'fight-the-hero',
    heroStageId: stage.id,
    customEnemySkillLevel: stage.skillLevel,
    customEnemyStartingWrath: stage.startingWrath,
    customEnemyPassiveSkills: stage.passiveSkills
      ? stage.passiveSkills.map(({ skillId, level }) => ({ skillId, level }))
      : undefined,
    customEnemyGear: stage.equippedGear ? [...stage.equippedGear] : undefined,
    customEnemySlotOverrides,
    customEnemyStats: {
      ...stage.unitStats,
      combat: unitCombat,
    },
  };
}

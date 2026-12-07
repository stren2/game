import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Star, Swords, X } from 'lucide-react';
import { ChakraStoneId, GameState, GearPiece, Ninja } from '../../types/game';
import { getBloodlineStoneDropChance } from '../../data/bloodlineData';
import { getChakraStoneById } from '../../data/skillsData';
import { resolveDungeonEnemyNinja } from '../../data/trainData';
import { formatSilver, getDungeonEnemyStats } from '../../utils/combatPower';
import { GamabuntaEventPanel } from './GamabuntaEventPanel';
import {
  BloodlineStoneIcon,
  ChakraStoneIcon,
  CrimsonCloudWing,
  DungeonEnemyPortrait,
  GEAR_ITEM_IMAGE_MAP,
  SandIcon,
  SealOfOrochimaruIcon,
  ShukakuEssenceIcon,
  ShurikenActionButton,
} from '../artwork/GameArt';

export interface CardDropSpec {
  templateId: string;
  label: string;
  chance: number; // e.g. 0.1 = 10%
}

export interface GearDropSpec {
  itemKey:
    | 'kunai'
    | 'kunai-ii'
    | 'armor-ii'
    | 'necklace-ii'
    | 'gloves-ii'
    | 'shoes-ii'
    | 'headband-ii'
    | 'ring-ii'
    | 'shuriken-ii'
    | 'leaf-headband'
    | 'chunin-armor'
    | 'ninja-shoes'
    | 'leaf-necklace'
    | 'tactical-gloves'
    | 'chunin-ring'
    | 'light-shuriken'
    | 'shukaku-body'
    | 'gamabunta'
    | 'might-guy-suit'
    | 'mighty-belt'
    | 'hand-bandages'
    | 'tsunade-coat'
    | 'tsunade-necklace'
    | 'orochimaru-ring'
    | 'sword-of-kusanagi'
    | 'slug'
    | 'kamui'
    | 'clay-body'
    | 'itachi-ring'
    | 'totsuka-blade'
    | 'sacrifice'
    | 'sakura-gloves'
    | 'clay-bird';
  label: string;
  chance: number; // e.g. 0.1 = 10%
  isUnique?: boolean;
  uniqueOwnerLabel?: string;
}

export interface FragmentDropSpec {
  ninjaId: string;
  label: string;
  amount: number;
  chance: number; // e.g. 0.05 = 5%
}

export interface ItemDropSpec {
  itemKey:
    | 'jutsu-scroll'
    | 'ice-mirror'
    | 'single-sharingan'
    | 'shukaku-essence'
    | 'sand'
    | 'seal-of-orochimaru'
    | 'bloodline-stone'
    | ChakraStoneId;
  label: string;
  amount: number;
  chance: number; // e.g. 0.02 = 2%
}

export function createBloodlineStoneDropSpec(
  isBoss?: boolean,
  chanceOverride?: number
): ItemDropSpec {
  return {
    itemKey: 'bloodline-stone',
    label: 'Bloodline Stone',
    amount: 1,
    chance: chanceOverride ?? getBloodlineStoneDropChance(isBoss),
  };
}

function withGlobalBloodlineStoneDrop(stages: DungeonStageDef[]): DungeonStageDef[] {
  return stages.map((st) => {
    const existing = st.itemDrops ?? [];
    if (existing.some((d) => d.itemKey === 'bloodline-stone')) return st;
    const bsDrop = createBloodlineStoneDropSpec(st.isBoss);
    const bsLabel = `${Math.round(bsDrop.chance * 100)}% ${bsDrop.label}`;
    return {
      ...st,
      itemDrops: [...existing, bsDrop],
      dropLabel: st.dropLabel ? `${st.dropLabel} · ${bsLabel}` : bsLabel,
    };
  });
}

export interface DungeonStageDef {
  key: string;
  code: string;
  title: string;
  enemyKey:
    | 'iruka'
    | 'mizuki'
    | 'naruto'
    | 'kakashi'
    | 'zabuza'
    | 'gaara'
    | 'orochimaru'
    | 'itachi'
    | 'kurama'
    | 'boss-gamabunta';
  enemyLineup?: string[];
  enemySlots?: Array<string | null>;
  isBoss?: boolean;
  dungeonStep: number;
  enemyCount: number;
  stamina: number;
  expReward: number;
  enemyPower: number;
  silverReward: number;
  stonesReward?: number;
  fragsReward?: number;
  cardDrops?: CardDropSpec[];
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
  itemDrops?: ItemDropSpec[];
  dropLabel: string;
  battleMode?: 'dungeon' | 'mine' | 'fight-the-hero' | 'gamabunta-event';
  customArenaBgUrl?: string;
  customEnemyNinjas?: Record<string, Ninja>;
  mineId?: 'copper' | 'silver' | 'gold' | 'diamond';
  mineOresPerCycle?: number;
  heroStageId?: string;
  customEnemySkillLevel?: number;
  customEnemyStartingWrath?: number;
  customEnemyPassiveSkills?: Array<{ skillId: string; level: number }>;
  customEnemyGear?: GearPiece[];
  customEnemySlotOverrides?: Partial<
    Record<
      number,
      {
        skillLevel?: number;
        startingWrath?: number;
        passiveSkills?: Array<{ skillId: string; level: number }>;
        equippedGear?: GearPiece[];
      }
    >
  >;
  customEnemyStats?: {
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
    combat: number;
    hp: number;
  };
}

export function getChapter1EnemyCount(stageNum: number): number {
  if (stageNum >= 19) return 6;
  if (stageNum >= 15) return 5;
  if (stageNum >= 10) return 4;
  if (stageNum >= 5) return 3;
  return 2;
}

const CHAPTER_1_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemyLineup?: string[];
  isBoss?: boolean;
  stonesReward?: number;
}> = [
  { num: 1, title: 'The Academy', enemyKey: 'iruka', enemyLineup: ['iruka'] },
  { num: 2, title: 'Team 7 Assembles', enemyKey: 'mizuki', enemyLineup: ['mizuki'] },
  { num: 3, title: 'Iruka-sensei', enemyKey: 'iruka', enemyLineup: ['iruka'] },
  { num: 4, title: 'Take the Bells', enemyKey: 'naruto', enemyLineup: ['naruto-lvl-0'] },
  { num: 5, title: 'Exam Passed', enemyKey: 'naruto', enemyLineup: ['sasuke-uchiha-lvl-0'], stonesReward: 2 },
  { num: 6, title: 'Clone Jutsu Test', enemyKey: 'naruto', enemyLineup: ['sakura'] },
  { num: 7, title: 'Scroll of Sealing', enemyKey: 'naruto', enemyLineup: ['naruto-lvl-0', 'sasuke-uchiha-lvl-0'] },
  { num: 8, title: 'Genin Registration', enemyKey: 'naruto', enemyLineup: ['sasuke-uchiha-lvl-0', 'sakura'] },
  {
    num: 9,
    title: 'D-Rank: Tora Capture',
    enemyKey: 'naruto',
    enemyLineup: ['sasuke-uchiha-lvl-0', 'sasuke-uchiha-lvl-0'],
  },
  {
    num: 10,
    title: 'Bell Survival Drill',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'sasuke-uchiha-lvl-0'],
    stonesReward: 2,
  },
  {
    num: 11,
    title: 'Chakra Tree Climb',
    enemyKey: 'iruka',
    enemyLineup: ['iruka', 'naruto-lvl-0'],
  },
  {
    num: 12,
    title: 'Demon Brothers Ambush',
    enemyKey: 'iruka',
    enemyLineup: ['iruka', 'naruto-lvl-0', 'mizuki'],
  },
  {
    num: 13,
    title: 'Water Prison Trap',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0'],
  },
  {
    num: 14,
    title: 'Sharingan Awakening',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0'],
  },
  {
    num: 15,
    title: 'Crystal Ice Mirrors',
    enemyKey: 'iruka',
    enemyLineup: ['iruka', 'mizuki'],
    stonesReward: 3,
  },
  {
    num: 16,
    title: 'Nine-Tails Chakra',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0'],
  },
  {
    num: 17,
    title: 'Great Bridge Clash',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0'],
  },
  {
    num: 18,
    title: 'Forest Gate Trial',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'mizuki'],
  },
  {
    num: 19,
    title: 'Orochimaru Shadow',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0'],
  },
  {
    num: 20,
    title: 'Final Academy Boss',
    enemyKey: 'naruto',
    isBoss: true,
    enemyLineup: ['naruto-lvl-0', 'naruto-lvl-0', 'naruto-lvl-0'],
    stonesReward: 4,
  },
];

function buildChapter1Stages(isHero: boolean): DungeonStageDef[] {
  return [...CHAPTER_1_SPECS]
    .reverse()
    .map((spec) => {
      const baseExp = spec.num === 20 ? 400 : 10 + (spec.num - 1) * 20; // 1-1 = 10 EXP, +20/stage up to 1-19 = 370 EXP, 1-20 = 400 EXP
      const expReward = isHero ? baseExp * 2 : baseExp; // Hero: +100% EXP
      const silverReward = spec.num * 10; // 1-1 = 10 Silver, ..., 1-20 = 200 Silver (+10 each stage)
      const dungeonStep = spec.num - 1;
      const isBoss = Boolean(spec.isBoss);
      const code = isHero ? `H1-${spec.num}` : `1-${spec.num}`;
      const key = isHero ? `hero-1-${spec.num}` : `normal-1-${spec.num}`;
      const enemyCount = spec.enemyLineup ? spec.enemyLineup.length : getChapter1EnemyCount(spec.num);
      const enemyStats = getDungeonEnemyStats(dungeonStep, isBoss, code);
      const enemyPower = enemyStats.combat * enemyCount;
      const stamina = isHero ? 12 : isBoss ? 20 : 6;
      const cardDrops: CardDropSpec[] | undefined =
        spec.num === 1
          ? [
              { templateId: 'naruto-lvl-0', label: 'Naruto (Lv.0)', chance: 0.2 },
              { templateId: 'sakura', label: 'Sakura (Lv.0)', chance: 0.2 },
              { templateId: 'sasuke-uchiha-lvl-0', label: 'Sasuke (Lv.0)', chance: 0.2 },
            ]
          : spec.num === 6
            ? [{ templateId: 'sasuke-uchiha-lvl-0', label: 'Sasuke (Lv.0)', chance: 0.1 }]
            : undefined;
      const gearDrops: GearDropSpec[] | undefined =
        spec.num === 2
          ? [{ itemKey: 'kunai', label: 'Kunai (Lv.1)', chance: 0.1 }]
          : spec.num === 7
            ? [{ itemKey: 'leaf-headband', label: 'Leaf Headband (Lv.1)', chance: 0.2 }]
            : (!isHero && spec.num === 18) || (isHero && spec.num === 19)
              ? [{ itemKey: 'leaf-necklace', label: 'Leaf necklace (Lv.1)', chance: 0.45 }]
              : undefined;
      const fragmentDrops: FragmentDropSpec[] | undefined =
        spec.num === 4
          ? [{ ninjaId: 'iruka', label: '1x Iruka Fragment', amount: 1, chance: 0.5 }]
          : spec.num === 6
            ? [{ ninjaId: 'mizuki', label: '1x Mizuki Fragment', amount: 1, chance: 0.5 }]
            : undefined;
      const itemDrops: ItemDropSpec[] | undefined =
        spec.num === 8
          ? [{ itemKey: 'single-sharingan', label: 'Single Sharingan', amount: 1, chance: 0.3 }]
          : spec.num === 17
            ? [{ itemKey: 'jutsu-scroll', label: 'Jutsu Scrolls', amount: 1, chance: 0.3 }]
            : isHero && spec.num === 5
              ? [{ itemKey: 'chakra_stone_1', label: 'Chakra Stone 1 ×3', amount: 3, chance: 1.0 }]
              : isHero && spec.num === 10
                ? [{ itemKey: 'chakra_stone_2', label: 'Chakra Stone 2 ×3', amount: 3, chance: 0.9 }]
                : isHero && spec.num === 18
                  ? [{ itemKey: 'chakra_stone_3', label: 'Chakra Stone 3 ×3', amount: 3, chance: 0.85 }]
                  : undefined;

      const extras: string[] = [`${expReward} EXP`, `${silverReward} Silver`];
      if (spec.stonesReward) extras.push(`${spec.stonesReward} Break Stones`);
      if (cardDrops) {
        extras.push(
          cardDrops.map((cd) => `${Math.round(cd.chance * 100)}% ${cd.label}`).join(' / ')
        );
      }
      if (gearDrops) {
        extras.push(
          gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
        );
      }
      if (fragmentDrops) {
        extras.push(
          fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
        );
      }
      if (itemDrops) {
        extras.push(
          itemDrops.map((idrop) => `${Math.round(idrop.chance * 100)}% ${idrop.label}`).join(' / ')
        );
      }

      return {
        key,
        code,
        title: spec.title,
        enemyKey: spec.enemyKey,
        enemyLineup: spec.enemyLineup,
        isBoss,
        dungeonStep,
        enemyCount,
        stamina,
        expReward,
        enemyPower,
        silverReward,
        stonesReward: spec.stonesReward,
        cardDrops,
        gearDrops,
        fragmentDrops,
        itemDrops,
        dropLabel: extras.join(' · '),
      };
    });
}

const CHAPTER_1_STAGES: DungeonStageDef[] = buildChapter1Stages(false);
const HERO_STAGES: DungeonStageDef[] = buildChapter1Stages(true);

function buildStageDef(params: {
  key: string;
  code: string;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemyLineup?: string[];
  enemySlots?: Array<string | null>;
  isBoss?: boolean;
  dungeonStep: number;
  enemyCount?: number;
  stamina?: number;
  expReward: number;
  silverReward: number;
  stonesReward?: number;
  fragsReward?: number;
  cardDrops?: CardDropSpec[];
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
  itemDrops?: ItemDropSpec[];
  dropLabel: string;
}): DungeonStageDef {
  const isBoss = Boolean(params.isBoss);
  const resolvedLineup =
    params.enemyLineup ??
    (params.enemySlots ? params.enemySlots.filter((id): id is string => Boolean(id)) : undefined);
  const enemyCount = resolvedLineup ? resolvedLineup.length : (params.enemyCount ?? 6);
  const enemyStats = getDungeonEnemyStats(params.dungeonStep, isBoss, params.code);
  return {
    key: params.key,
    code: params.code,
    title: params.title,
    enemyKey: params.enemyKey,
    enemyLineup: resolvedLineup,
    enemySlots: params.enemySlots,
    isBoss,
    dungeonStep: params.dungeonStep,
    enemyCount,
    stamina: params.stamina ?? (isBoss ? 20 : 6),
    expReward: params.expReward,
    enemyPower: enemyStats.combat * enemyCount,
    silverReward: params.silverReward,
    stonesReward: params.stonesReward,
    fragsReward: params.fragsReward,
    cardDrops: params.cardDrops,
    gearDrops: params.gearDrops,
    fragmentDrops: params.fragmentDrops,
    itemDrops: params.itemDrops,
    dropLabel: params.dropLabel,
  };
}

const CHAPTER_2_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemyLineup?: string[];
  enemySlots?: Array<string | null>;
  enemyCount?: number;
  isBoss?: boolean;
  stonesReward?: number;
}> = [
  { num: 1, title: 'Tazuna Escort', enemyKey: 'kakashi', enemyLineup: ['kakashi'] },
  { num: 2, title: 'Demon Brothers Ambush', enemyKey: 'kakashi', enemyLineup: ['kakashi', 'naruto-ii'] },
  { num: 3, title: 'Hidden Mist Infiltration', enemyKey: 'kakashi', enemyLineup: ['kakashi', 'sasuke-ii'] },
  {
    num: 4,
    title: 'Water Clone Skirmish',
    enemyKey: 'kakashi',
    enemyLineup: ['kakashi', 'naruto-ii', 'naruto-ii'],
  },
  {
    num: 5,
    title: 'Silent Killing Mist',
    enemyKey: 'kakashi',
    enemyLineup: ['kakashi', 'sakura'],
    stonesReward: 3,
  },
  {
    num: 6,
    title: 'Sharingan vs Mist',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-ii', 'sasuke-ii', 'sakura'],
  },
  {
    num: 7,
    title: 'Water Prison Break',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-ii', 'naruto-ii', 'naruto-ii'],
  },
  {
    num: 8,
    title: 'Water Dragon Clash',
    enemyKey: 'kakashi',
    enemySlots: ['kakashi', 'naruto-ii', null, 'sakura', 'sasuke-ii', null],
    isBoss: true,
    stonesReward: 3,
  },
  {
    num: 9,
    title: "Bridge Builder's Resolve",
    enemyKey: 'zabuza',
    enemyLineup: ['zabuza', 'kakashi'],
  },
  {
    num: 10,
    title: 'Great Naruto Bridge',
    enemyKey: 'zabuza',
    enemyLineup: ['zabuza', 'haku'],
    stonesReward: 3,
  },
  {
    num: 11,
    title: "Masked Hunter's Senbon",
    enemyKey: 'kakashi',
    enemyLineup: ['kakashi', 'zabuza', 'haku'],
  },
  {
    num: 12,
    title: 'Demonic Ice Mirrors',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-ii', 'sasuke-ii', 'sakura-ii', 'haku'],
  },
  {
    num: 13,
    title: 'Nine-Tails Surge',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-ii', 'sasuke-ii'],
  },
  {
    num: 14,
    title: 'Lightning Blade Pierce',
    enemyKey: 'naruto',
    enemyLineup: ['naruto-ii', 'naruto-ii', 'naruto-ii', 'sasuke-ii', 'zabuza', 'haku'],
  },
  {
    num: 15,
    title: 'Demon of the Mist',
    enemyKey: 'zabuza',
    enemyLineup: ['naruto-ii', 'sasuke-ii', 'zabuza', 'haku', 'kakashi'],
    isBoss: true,
    stonesReward: 5,
  },
];

const CHAPTER_2_STAGES: DungeonStageDef[] = [...CHAPTER_2_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.num === 15 ? 750 : 420 + (spec.num - 1) * 20;
    const silverReward = 210 + (spec.num - 1) * 10;
    const dungeonStep = 19 + spec.num; // 2-1 = step 20 .. 2-15 = step 34
    const cardDrops: CardDropSpec[] | undefined =
      spec.num === 1
        ? [{ templateId: 'kakashi', label: 'Kakashi (Lv.0)', chance: 0.2 }]
        : undefined;
    const gearDrops: GearDropSpec[] | undefined =
      spec.num === 2
        ? [{ itemKey: 'chunin-armor', label: 'Chunin armor (Lv.1)', chance: 0.25 }]
        : spec.num === 4
          ? [{ itemKey: 'ninja-shoes', label: 'Ninja Shoes (Lv.1)', chance: 0.35 }]
          : spec.num === 7
            ? [{ itemKey: 'tactical-gloves', label: 'Tactical Gloves (Lv.1)', chance: 0.35 }]
            : spec.num === 11
              ? [{ itemKey: 'chunin-ring', label: 'Chunin Ring (Lv.1)', chance: 0.35 }]
              : undefined;
    const fragmentDrops: FragmentDropSpec[] | undefined =
      spec.num === 9
        ? [
            { ninjaId: 'haku', label: '1x Haku Fragment', amount: 1, chance: 0.5 },
            { ninjaId: 'zabuza', label: '1x Zabuza Fragment', amount: 1, chance: 0.5 },
          ]
        : undefined;
    const itemDrops: ItemDropSpec[] | undefined =
      spec.num === 10
        ? [{ itemKey: 'ice-mirror', label: 'Ice Mirror', amount: 1, chance: 0.15 }]
        : undefined;
    const extras: string[] = [`${expReward} EXP`, `${silverReward} Silver`];
    if (spec.stonesReward) extras.push(`${spec.stonesReward} Break Stones`);
    if (cardDrops) {
      extras.push(cardDrops.map((cd) => `${Math.round(cd.chance * 100)}% ${cd.label}`).join(' / '));
    }
    if (gearDrops) {
      extras.push(gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / '));
    }
    if (fragmentDrops) {
      extras.push(fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / '));
    }
    if (itemDrops) {
      extras.push(itemDrops.map((idrop) => `${Math.round(idrop.chance * 100)}% ${idrop.label}`).join(' / '));
    }

    return buildStageDef({
      key: `normal-2-${spec.num}`,
      code: `2-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemyLineup: spec.enemyLineup,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep,
      enemyCount: spec.enemyCount,
      expReward,
      silverReward,
      stonesReward: spec.stonesReward,
      cardDrops,
      gearDrops,
      fragmentDrops,
      itemDrops,
      dropLabel: extras.join(' · '),
    });
  });

const HERO_CHAPTER_2_STAGES: DungeonStageDef[] = [...CHAPTER_2_SPECS]
  .reverse()
  .map((spec) => {
    const normalExp = spec.num === 15 ? 750 : 420 + (spec.num - 1) * 20;
    const expReward = normalExp * 2;
    const silverReward = 210 + (spec.num - 1) * 10;
    const dungeonStep = 19 + spec.num;
    const cardDrops: CardDropSpec[] =
      spec.num === 1
        ? [{ templateId: 'kakashi', label: 'Kakashi (Lv.0)', chance: 0.2 }]
        : [];
    const extras: string[] = [`${expReward} EXP`, `${silverReward} Silver`];
    if (cardDrops.length > 0) {
      extras.push(cardDrops.map((cd) => `${Math.round(cd.chance * 100)}% ${cd.label}`).join(' / '));
    }

    return buildStageDef({
      key: `hero-2-${spec.num}`,
      code: `H2-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemyLineup: spec.enemyLineup,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep,
      enemyCount: spec.enemyCount,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      cardDrops,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_3_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemyLineup: string[];
  isBoss?: boolean;
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
  itemDrops?: ItemDropSpec[];
}> = [
  {
    num: 1,
    title: 'Written Exam Intel',
    enemyKey: 'orochimaru',
    enemyLineup: ['kabuto'],
    fragmentDrops: [{ ninjaId: 'kabuto', label: '1x Kabuto Fragment', amount: 1, chance: 0.5 }],
  },
  {
    num: 2,
    title: 'Fang Over Fang Trial',
    enemyKey: 'naruto',
    enemyLineup: ['kiba'],
    gearDrops: [{ itemKey: 'light-shuriken', label: 'Light Shuriken (Lv.1)', chance: 0.2 }],
    fragmentDrops: [
      { ninjaId: 'kiba', label: '1x Kiba Fragment', amount: 1, chance: 0.5 },
      { ninjaId: 'neji', label: '1x Neji Fragment', amount: 1, chance: 0.5 },
    ],
  },
  { num: 3, title: 'Konoha Genin Clash', enemyKey: 'naruto', enemyLineup: ['neji', 'kiba'] },
  { num: 4, title: 'Byakugan Rotation', enemyKey: 'naruto', enemyLineup: ['neji'] },
  { num: 5, title: 'Gale Fan Ambush', enemyKey: 'gaara', enemyLineup: ['temari'] },
  {
    num: 6,
    title: 'Forest of Death Skirmish',
    enemyKey: 'naruto',
    enemyLineup: ['hinata', 'kin'],
    fragmentDrops: [{ ninjaId: 'kin', label: '1x Kin Fragment', amount: 1, chance: 0.5 }],
  },
  {
    num: 7,
    title: 'Sound Ninja Assault',
    enemyKey: 'orochimaru',
    enemyLineup: ['dosu', 'zaku'],
    fragmentDrops: [
      { ninjaId: 'dosu', label: '1x Dosu Fragment', amount: 1, chance: 0.5 },
      { ninjaId: 'zaku', label: '1x Zaku Fragment', amount: 1, chance: 0.5 },
    ],
  },
  {
    num: 8,
    title: 'Hidden Sound Trio',
    enemyKey: 'orochimaru',
    enemyLineup: ['dosu', 'zaku', 'kin'],
    itemDrops: [{ itemKey: 'seal-of-orochimaru', label: 'Seal of Orochimaru', amount: 1, chance: 0.05 }],
  },
  {
    num: 9,
    title: 'Sand Siblings Advance',
    enemyKey: 'gaara',
    enemyLineup: ['gaara', 'temari'],
    fragmentDrops: [{ ninjaId: 'temari', label: '1x Temari Fragment', amount: 1, chance: 0.3 }],
  },
  {
    num: 10,
    title: 'Hidden Sand Vanguard',
    enemyKey: 'gaara',
    enemyLineup: ['gaara', 'temari', 'kankuro'],
    fragmentDrops: [{ ninjaId: 'kankuro', label: '1x Kankuro Fragment', amount: 1, chance: 0.3 }],
  },
  {
    num: 11,
    title: 'Lotus vs Wind',
    enemyKey: 'naruto',
    enemyLineup: ['rock-lee', 'temari'],
    fragmentDrops: [
      { ninjaId: 'rock-lee', label: '1x Rock Lee Fragment', amount: 1, chance: 0.3 },
      { ninjaId: 'temari', label: '1x Temari Fragment', amount: 1, chance: 0.3 },
    ],
  },
  {
    num: 12,
    title: 'Konoha Preliminaries',
    enemyKey: 'naruto',
    enemyLineup: ['rock-lee', 'hinata', 'neji'],
    fragmentDrops: [{ ninjaId: 'hinata', label: '2x Hinata Fragment', amount: 2, chance: 0.5 }],
  },
  {
    num: 13,
    title: 'Arena Finals: Prodigies',
    enemyKey: 'naruto',
    enemyLineup: ['sasuke-ii', 'naruto-ii', 'neji'],
    isBoss: true,
    fragmentDrops: [{ ninjaId: 'neji', label: '1x Neji Fragment', amount: 1, chance: 0.5 }],
  },
  {
    num: 14,
    title: 'Konoha Crush Outbreak',
    enemyKey: 'gaara',
    enemyLineup: ['sasuke-ii', 'sakura-ii', 'gaara'],
    isBoss: true,
    fragmentDrops: [{ ninjaId: 'gaara', label: '1x Gaara Fragment', amount: 1, chance: 0.5 }],
  },
  {
    num: 15,
    title: 'Shukaku Awakening',
    enemyKey: 'gaara',
    enemyLineup: ['gaara-ii', 'kankuro', 'temari'],
    isBoss: true,
    gearDrops: [
      {
        itemKey: 'shukaku-body',
        label: 'Shukaku Body (Lv.1)',
        chance: 0.02,
        isUnique: true,
        uniqueOwnerLabel: 'Gaara',
      },
    ],
    fragmentDrops: [{ ninjaId: 'gaara', label: '1x Gaara Fragment', amount: 1, chance: 0.5 }],
    itemDrops: [
      { itemKey: 'shukaku-essence', label: '5x Shukaku Essence', amount: 5, chance: 0.15 },
      { itemKey: 'sand', label: '5x Sand', amount: 5, chance: 0.15 },
    ],
  },
];

const CHAPTER_3_STAGES: DungeonStageDef[] = [...CHAPTER_3_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = 200;
    const silverReward = 1000;
    const extras: string[] = [`${expReward} EXP`, `${silverReward} Silver`];
    if (spec.gearDrops && spec.gearDrops.length > 0) {
      extras.push(
        spec.gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    if (spec.itemDrops && spec.itemDrops.length > 0) {
      extras.push(
        spec.itemDrops.map((idrop) => `${Math.round(idrop.chance * 100)}% ${idrop.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-3-${spec.num}`,
      code: `3-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemyLineup: spec.enemyLineup,
      isBoss: spec.isBoss,
      dungeonStep: 34 + spec.num,
      expReward,
      silverReward,
      gearDrops: spec.gearDrops,
      fragmentDrops: spec.fragmentDrops,
      itemDrops: spec.itemDrops,
      dropLabel: extras.join(' · '),
    });
  });

const HERO_CHAPTER_3_STAGES: DungeonStageDef[] = [...CHAPTER_3_SPECS]
  .reverse()
  .map((spec) => {
    const normalExp = 200;
    const expReward = normalExp * 2;
    const silverReward = 1000;
    const itemDrops: ItemDropSpec[] =
      spec.num === 12
        ? [{ itemKey: 'chakra_stone_4', label: 'Chakra Stone 4 ×3', amount: 3, chance: 0.8 }]
        : [];
    const extras: string[] = [`${expReward} EXP`, `${silverReward} Silver`];
    if (itemDrops.length > 0) {
      extras.push(
        itemDrops.map((idrop) => `${Math.round(idrop.chance * 100)}% ${idrop.label}`).join(' / ')
      );
    }

    return buildStageDef({
      key: `hero-3-${spec.num}`,
      code: `H3-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemyLineup: spec.enemyLineup,
      isBoss: spec.isBoss,
      dungeonStep: 34 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops,
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_4_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemySlots: [
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
  ];
  isBoss?: boolean;
  expReward: number;
  silverReward: number;
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
  itemDrops?: ItemDropSpec[];
}> = [
  {
    num: 1,
    title: 'Arena Perimeter Breach',
    enemyKey: 'orochimaru',
    enemySlots: [null, 'leaf-soldier', null, 'kabuto', null, 'kabuto'],
    expReward: 1000,
    silverReward: 1500,
    fragmentDrops: [{ ninjaId: 'kabuto', label: '1x Kabuto Fragment', amount: 1, chance: 0.15 }],
  },
  {
    num: 2,
    title: 'Copy Ninja Intercept',
    enemyKey: 'kakashi',
    enemySlots: ['leaf-soldier', null, 'kakashi-ii', 'kabuto', null, 'kabuto'],
    expReward: 1200,
    silverReward: 1700,
  },
  {
    num: 3,
    title: 'Toad Sage Arrives',
    enemyKey: 'naruto',
    enemySlots: [null, 'leaf-soldier', null, null, 'jiraiya', null],
    expReward: 1400,
    silverReward: 1900,
    gearDrops: [
      {
        itemKey: 'gamabunta',
        label: 'Gamabunta (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Naruto / Jiraiya',
      },
    ],
    fragmentDrops: [{ ninjaId: 'jiraiya', label: '1x Jiraiya Fragment', amount: 1, chance: 0.3 }],
  },
  {
    num: 4,
    title: 'Nine-Tails Vanguard',
    enemyKey: 'naruto',
    enemySlots: ['naruto-ii', 'naruto-iii', 'naruto-ii', null, 'jiraiya', null],
    expReward: 1600,
    silverReward: 2100,
  },
  {
    num: 5,
    title: 'Shadow Tactics Line',
    enemyKey: 'naruto',
    enemySlots: ['naruto-ii', null, 'shikamaru', null, 'sakura-ii', null],
    expReward: 1800,
    silverReward: 2300,
  },
  {
    num: 6,
    title: 'Sand Siblings Assault',
    enemyKey: 'gaara',
    enemySlots: ['kankuro', 'gaara', 'temari', null, null, null],
    expReward: 2000,
    silverReward: 2500,
    itemDrops: [{ itemKey: 'shukaku-essence', label: '5x Shukaku Essence', amount: 5, chance: 0.25 }],
  },
  {
    num: 7,
    title: 'Shukaku Rampage',
    enemyKey: 'gaara',
    enemySlots: ['rock-lee', 'gaara-ii', 'naruto-ii', null, null, null],
    isBoss: true,
    expReward: 3000,
    silverReward: 2700,
    itemDrops: [{ itemKey: 'sand', label: '5x Sand', amount: 5, chance: 0.25 }],
  },
  {
    num: 8,
    title: 'Crimson Clone Surge',
    enemyKey: 'naruto',
    enemySlots: ['naruto-iii', 'naruto-iii', 'naruto-iii', null, 'hinata', null],
    expReward: 2400,
    silverReward: 2900,
    fragmentDrops: [{ ninjaId: 'hinata', label: '5x Hinata Fragment', amount: 5, chance: 0.3 }],
  },
  {
    num: 9,
    title: 'Insect Swarm Ambush',
    enemyKey: 'naruto',
    enemySlots: ['leaf-soldier', 'neji', 'naruto-iii', null, 'shino', null],
    expReward: 2600,
    silverReward: 3100,
    fragmentDrops: [{ ninjaId: 'shino', label: '2x Shino Fragment', amount: 2, chance: 0.2 }],
  },
  {
    num: 10,
    title: 'Konoha Defense Line',
    enemyKey: 'naruto',
    enemySlots: ['naruto-ii', 'neji', 'naruto-ii', null, 'naruto-iii', null],
    isBoss: true,
    expReward: 4000,
    silverReward: 3300,
    fragmentDrops: [{ ninjaId: 'neji', label: '5x Neji Fragment', amount: 5, chance: 0.1 }],
  },
  {
    num: 11,
    title: 'Forest Pursuit Squad',
    enemyKey: 'gaara',
    enemySlots: ['neji', null, 'temari', 'shikamaru', null, 'shino'],
    expReward: 3000,
    silverReward: 3500,
    fragmentDrops: [{ ninjaId: 'shikamaru', label: '1x Shikamaru Fragment', amount: 1, chance: 0.1 }],
  },
  {
    num: 12,
    title: 'Shadow Snare Trap',
    enemyKey: 'gaara',
    enemySlots: ['shikamaru', 'temari', 'shikamaru', 'shikamaru', null, 'shino'],
    expReward: 3200,
    silverReward: 3700,
  },
  {
    num: 13,
    title: 'Curse Mark Clash',
    enemyKey: 'gaara',
    enemySlots: ['leaf-soldier', null, 'gaara-ii', null, 'sasuke-iii', null],
    expReward: 3400,
    silverReward: 3900,
  },
  {
    num: 14,
    title: 'Sand & Curse Mark',
    enemyKey: 'gaara',
    enemySlots: [null, 'gaara-ii', null, null, 'sasuke-iii', null],
    expReward: 3600,
    silverReward: 4100,
  },
  {
    num: 15,
    title: 'One-Tail Invasion',
    enemyKey: 'gaara',
    enemySlots: ['leaf-soldier', 'gaara-ii', 'leaf-soldier', null, 'sasuke-iii', null],
    isBoss: true,
    expReward: 5000,
    silverReward: 4300,
    fragmentDrops: [{ ninjaId: 'jiraiya', label: '2x Jiraiya Fragment', amount: 2, chance: 0.35 }],
  },
];

const CHAPTER_4_STAGES: DungeonStageDef[] = [...CHAPTER_4_SPECS]
  .reverse()
  .map((spec) => {
    const extras: string[] = [`${spec.expReward} EXP`, `${spec.silverReward} Silver`];
    if (spec.gearDrops && spec.gearDrops.length > 0) {
      extras.push(
        spec.gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    if (spec.itemDrops && spec.itemDrops.length > 0) {
      extras.push(
        spec.itemDrops.map((idrop) => `${Math.round(idrop.chance * 100)}% ${idrop.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-4-${spec.num}`,
      code: `4-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 49 + spec.num,
      expReward: spec.expReward,
      silverReward: spec.silverReward,
      gearDrops: spec.gearDrops,
      fragmentDrops: spec.fragmentDrops,
      itemDrops: spec.itemDrops,
      dropLabel: extras.join(' · '),
    });
  });

const HERO_CHAPTER_4_STAGES: DungeonStageDef[] = [...CHAPTER_4_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.expReward * 2;
    const silverReward = spec.silverReward;
    const gearDrops: GearDropSpec[] =
      spec.num === 1
        ? [{ itemKey: 'kunai-ii', label: 'Kunai II (Lv.1)', chance: 0.1 }]
        : spec.num === 2
          ? [{ itemKey: 'armor-ii', label: 'Armor II (Lv.1)', chance: 0.1 }]
          : spec.num === 3
            ? [{ itemKey: 'necklace-ii', label: 'Necklace II (Lv.1)', chance: 0.1 }]
            : spec.num === 4
              ? [{ itemKey: 'gloves-ii', label: 'Gloves II (Lv.1)', chance: 0.1 }]
              : spec.num === 5
                ? [{ itemKey: 'shoes-ii', label: 'Shoes II (Lv.1)', chance: 0.1 }]
                : spec.num === 6
                  ? [{ itemKey: 'headband-ii', label: 'Headband II (Lv.1)', chance: 0.1 }]
                  : spec.num === 7
                    ? [{ itemKey: 'ring-ii', label: 'Ring II (Lv.1)', chance: 0.1 }]
                    : spec.num === 8
                      ? [{ itemKey: 'shuriken-ii', label: 'Shuriken II (Lv.1)', chance: 0.1 }]
                      : [];
    const extras: string[] = [`${expReward} EXP`, `${silverReward} Silver`];
    if (gearDrops.length > 0) {
      extras.push(
        gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }

    return buildStageDef({
      key: `hero-4-${spec.num}`,
      code: `H4-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 49 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops,
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_5_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemySlots: [
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
  ];
  isBoss?: boolean;
  expReward: number;
  silverReward: number;
  fragmentDrops?: FragmentDropSpec[];
}> = [
  {
    num: 1,
    title: 'Hokage Roof Stand',
    enemyKey: 'orochimaru',
    enemySlots: [null, 'sarutobi', null, null, null, null],
    expReward: 3800,
    silverReward: 4500,
    fragmentDrops: [{ ninjaId: 'sarutobi', label: '1x Sarutobi Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 2,
    title: 'Four Violet Flames',
    enemyKey: 'orochimaru',
    enemySlots: [null, 'orochimaru', null, null, null, null],
    expReward: 4000,
    silverReward: 4700,
    fragmentDrops: [{ ninjaId: 'orochimaru', label: '1x Orochimaru Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 3,
    title: 'Impure World Summon',
    enemyKey: 'orochimaru',
    enemySlots: ['edo-hashirama', null, 'edo-tobirama', null, 'orochimaru', null],
    expReward: 4200,
    silverReward: 4900,
  },
  {
    num: 4,
    title: 'Reanimated Hokage',
    enemyKey: 'orochimaru',
    enemySlots: ['edo-hashirama', null, 'edo-tobirama', null, null, null],
    expReward: 4400,
    silverReward: 5100,
    fragmentDrops: [
      { ninjaId: 'edo-hashirama', label: '1x Edo Hashirama Fragment', amount: 1, chance: 0.2 },
      { ninjaId: 'edo-tobirama', label: '1x Edo Tobirama Fragment', amount: 1, chance: 0.2 },
    ],
  },
  {
    num: 5,
    title: 'Will of Fire Duel',
    enemyKey: 'orochimaru',
    enemySlots: ['edo-hashirama', null, 'edo-tobirama', null, 'sarutobi', null],
    expReward: 4600,
    silverReward: 5300,
  },
  {
    num: 6,
    title: 'Reaper Death Seal',
    enemyKey: 'orochimaru',
    enemySlots: ['sarutobi', null, 'orochimaru', null, null, null],
    isBoss: true,
    expReward: 6000,
    silverReward: 5500,
    fragmentDrops: [
      { ninjaId: 'orochimaru', label: '2x Orochimaru Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'sarutobi', label: '2x Sarutobi Fragment', amount: 2, chance: 0.3 },
    ],
  },
  {
    num: 7,
    title: 'Forest Chase: Gale',
    enemyKey: 'gaara',
    enemySlots: ['sasuke-ii', null, 'temari', null, null, null],
    expReward: 5000,
    silverReward: 5700,
  },
  {
    num: 8,
    title: 'Puppets vs Insects',
    enemyKey: 'gaara',
    enemySlots: ['shino', null, 'kankuro', null, null, null],
    expReward: 5200,
    silverReward: 5900,
  },
  {
    num: 9,
    title: 'Sand Siblings Stand',
    enemyKey: 'gaara',
    enemySlots: ['kankuro', 'gaara-ii', 'temari', null, 'sasuke-ii', null],
    expReward: 5400,
    silverReward: 6100,
  },
  {
    num: 10,
    title: 'Jinchuriki Clash',
    enemyKey: 'gaara',
    enemySlots: ['naruto-ii', null, 'gaara-ii', null, null, null],
    expReward: 5600,
    silverReward: 6300,
  },
  {
    num: 11,
    title: 'Destruction of Konoha',
    enemyKey: 'gaara',
    enemySlots: ['naruto-iii', 'gaara-ii', 'sasuke-iii', null, null, null],
    isBoss: true,
    expReward: 8000,
    silverReward: 6500,
    fragmentDrops: [
      { ninjaId: 'edo-hashirama', label: '2x Edo Hashirama Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'edo-tobirama', label: '2x Edo Tobirama Fragment', amount: 2, chance: 0.3 },
    ],
  },
];

const CHAPTER_5_STAGES: DungeonStageDef[] = [...CHAPTER_5_SPECS]
  .reverse()
  .map((spec) => {
    const extras: string[] = [`${spec.expReward} EXP`, `${spec.silverReward} Silver`];
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-5-${spec.num}`,
      code: `5-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 64 + spec.num,
      expReward: spec.expReward,
      silverReward: spec.silverReward,
      fragmentDrops: spec.fragmentDrops,
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_6_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemySlots: [
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
  ];
  isBoss?: boolean;
  expReward: number;
  silverReward: number;
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
}> = [
  {
    num: 1,
    title: 'Red Clouds in Konoha',
    enemyKey: 'itachi',
    enemySlots: ['kisame', null, 'itachi', null, null, null],
    expReward: 6000,
    silverReward: 6700,
    fragmentDrops: [
      { ninjaId: 'itachi', label: '1x Itachi Fragment', amount: 1, chance: 0.2 },
      { ninjaId: 'kisame', label: '1x Kisame Fragment', amount: 1, chance: 0.2 },
    ],
  },
  {
    num: 2,
    title: 'Inn Hallway Ambush',
    enemyKey: 'itachi',
    enemySlots: ['kisame', null, 'jiraiya', null, 'itachi', null],
    expReward: 6200,
    silverReward: 6900,
  },
  {
    num: 3,
    title: 'Brothers Reunited',
    enemyKey: 'itachi',
    enemySlots: ['naruto-ii', 'kisame', 'sasuke-ii', null, 'itachi', null],
    expReward: 6400,
    silverReward: 7100,
    fragmentDrops: [{ ninjaId: 'kisame', label: '1x Kisame Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 4,
    title: 'Toad Mouth Trap',
    enemyKey: 'itachi',
    enemySlots: ['kisame', null, 'jiraiya', null, 'sasuke-iii', null],
    expReward: 6600,
    silverReward: 7300,
  },
  {
    num: 5,
    title: 'Black Flames Escape',
    enemyKey: 'itachi',
    enemySlots: ['leaf-soldier', null, 'naruto-iii', null, 'itachi', null],
    expReward: 6800,
    silverReward: 7500,
    fragmentDrops: [
      { ninjaId: 'leaf-soldier', label: '1x Leaf Soldier Fragment', amount: 1, chance: 0.25 },
      { ninjaId: 'itachi', label: '1x Itachi Fragment', amount: 1, chance: 0.2 },
    ],
  },
  {
    num: 6,
    title: 'Dynamic Entry Clash',
    enemyKey: 'orochimaru',
    enemySlots: ['might-guy', null, 'kabuto', null, 'orochimaru', null],
    isBoss: true,
    expReward: 9500,
    silverReward: 7700,
    fragmentDrops: [
      { ninjaId: 'might-guy', label: '2x Might Guy Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'kisame', label: '2x Kisame Fragment', amount: 2, chance: 0.25 },
    ],
  },
  {
    num: 7,
    title: 'Tanzaku Quarters Wager',
    enemyKey: 'naruto',
    enemySlots: ['tsunade', null, 'sakura-ii', null, null, null],
    expReward: 7200,
    silverReward: 7900,
    fragmentDrops: [{ ninjaId: 'tsunade', label: '1x Tsunade Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 8,
    title: 'Rasengan Bet',
    enemyKey: 'naruto',
    enemySlots: ['naruto-ii', null, 'tsunade', null, 'sakura-ii', null],
    expReward: 7400,
    silverReward: 8100,
    gearDrops: [
      {
        itemKey: 'tsunade-coat',
        label: 'Tsunade Coat (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Tsunade',
      },
    ],
  },
  {
    num: 9,
    title: 'Forbidden Bargain',
    enemyKey: 'orochimaru',
    enemySlots: ['tsunade', null, 'kabuto', null, 'orochimaru', null],
    expReward: 7600,
    silverReward: 8300,
    gearDrops: [
      {
        itemKey: 'tsunade-necklace',
        label: 'Tsunade Necklace (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Tsunade',
      },
    ],
    fragmentDrops: [
      { ninjaId: 'tsunade', label: '1x Tsunade Fragment', amount: 1, chance: 0.2 },
      { ninjaId: 'might-guy', label: '1x Might Guy Fragment', amount: 1, chance: 0.2 },
    ],
  },
  {
    num: 10,
    title: 'Three-Way Deadlock',
    enemyKey: 'orochimaru',
    enemySlots: ['naruto-iii', null, 'tsunade', null, 'orochimaru', null],
    expReward: 7800,
    silverReward: 8500,
  },
  {
    num: 11,
    title: 'Search for Tsunade',
    enemyKey: 'orochimaru',
    enemySlots: ['naruto-iii', 'tsunade', 'kabuto', null, 'orochimaru', null],
    isBoss: true,
    expReward: 12000,
    silverReward: 8700,
    fragmentDrops: [
      { ninjaId: 'tsunade', label: '2x Tsunade Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'itachi', label: '2x Itachi Fragment', amount: 2, chance: 0.3 },
    ],
  },
];

const CHAPTER_6_STAGES: DungeonStageDef[] = [...CHAPTER_6_SPECS]
  .reverse()
  .map((spec) => {
    const extras: string[] = [`${spec.expReward} EXP`, `${spec.silverReward} Silver`];
    if (spec.gearDrops && spec.gearDrops.length > 0) {
      extras.push(
        spec.gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-6-${spec.num}`,
      code: `6-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 75 + spec.num,
      expReward: spec.expReward,
      silverReward: spec.silverReward,
      gearDrops: spec.gearDrops,
      fragmentDrops: spec.fragmentDrops,
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_7_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemySlots: [
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
  ];
  isBoss?: boolean;
  expReward: number;
  silverReward: number;
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
}> = [
  {
    num: 1,
    title: 'Hospital Rooftop Clash',
    enemyKey: 'naruto',
    enemySlots: ['naruto-iii', null, 'sasuke-iii', null, null, null],
    expReward: 8000,
    silverReward: 8900,
  },
  {
    num: 2,
    title: 'Night Departure Ambush',
    enemyKey: 'orochimaru',
    enemySlots: ['leaf-soldier', 'leaf-soldier', 'leaf-soldier', null, 'sakon', null],
    expReward: 8200,
    silverReward: 9100,
    fragmentDrops: [{ ninjaId: 'sakon', label: '1x Sakon Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 3,
    title: 'Earth Dome Prison',
    enemyKey: 'orochimaru',
    enemySlots: ['jirobo', null, 'naruto-ii', null, 'shikamaru', null],
    expReward: 8400,
    silverReward: 9300,
    fragmentDrops: [{ ninjaId: 'jirobo', label: '1x Jirobo Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 4,
    title: 'Rock Wall Showdown',
    enemyKey: 'orochimaru',
    enemySlots: ['jirobo', null, 'shikamaru', null, null, null],
    expReward: 8600,
    silverReward: 9500,
    fragmentDrops: [{ ninjaId: 'jirobo', label: '1x Jirobo Fragment', amount: 1, chance: 0.25 }],
  },
  {
    num: 5,
    title: 'Web of the Forest',
    enemyKey: 'orochimaru',
    enemySlots: ['neji', null, 'kidomaru', null, null, null],
    expReward: 8800,
    silverReward: 9700,
    fragmentDrops: [{ ninjaId: 'kidomaru', label: '1x Kidomaru Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 6,
    title: 'Spider Bow & Flute',
    enemyKey: 'orochimaru',
    enemySlots: ['kidomaru', null, 'tayuya', null, null, null],
    isBoss: true,
    expReward: 13500,
    silverReward: 9900,
    gearDrops: [
      {
        itemKey: 'sword-of-kusanagi',
        label: 'Sword of Kusanagi (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Orochimaru',
      },
    ],
    fragmentDrops: [
      { ninjaId: 'kidomaru', label: '2x Kidomaru Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'tayuya', label: '2x Tayuya Fragment', amount: 2, chance: 0.3 },
    ],
  },
  {
    num: 7,
    title: 'Cursed Forest Pursuit',
    enemyKey: 'orochimaru',
    enemySlots: ['naruto-ii', null, 'kidomaru', null, 'tayuya', null],
    expReward: 9200,
    silverReward: 10100,
  },
  {
    num: 8,
    title: 'Golden Arrow Snipe',
    enemyKey: 'orochimaru',
    enemySlots: ['naruto-ii', 'neji', 'naruto-ii', null, 'kidomaru', null],
    expReward: 9400,
    silverReward: 10300,
  },
  {
    num: 9,
    title: 'Twin Demon Assault',
    enemyKey: 'orochimaru',
    enemySlots: ['kiba', null, 'sakon', null, null, null],
    expReward: 9600,
    silverReward: 10500,
    fragmentDrops: [{ ninjaId: 'sakon', label: '1x Sakon Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 10,
    title: 'Demonic Flute Melody',
    enemyKey: 'orochimaru',
    enemySlots: ['kiba', null, 'shikamaru', null, 'tayuya', null],
    expReward: 9800,
    silverReward: 10700,
    fragmentDrops: [{ ninjaId: 'tayuya', label: '1x Tayuya Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 11,
    title: 'Sasuke Retrieval',
    enemyKey: 'orochimaru',
    enemySlots: ['jirobo', null, 'sakon', 'kidomaru', null, 'tayuya'],
    isBoss: true,
    expReward: 16000,
    silverReward: 10900,
    gearDrops: [
      {
        itemKey: 'orochimaru-ring',
        label: 'Orochimaru Ring (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Orochimaru',
      },
    ],
    fragmentDrops: [
      { ninjaId: 'sakon', label: '2x Sakon Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'jirobo', label: '2x Jirobo Fragment', amount: 2, chance: 0.3 },
    ],
  },
];

const CHAPTER_7_STAGES: DungeonStageDef[] = [...CHAPTER_7_SPECS]
  .reverse()
  .map((spec) => {
    const extras: string[] = [`${spec.expReward} EXP`, `${spec.silverReward} Silver`];
    if (spec.gearDrops && spec.gearDrops.length > 0) {
      extras.push(
        spec.gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-7-${spec.num}`,
      code: `7-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 86 + spec.num,
      expReward: spec.expReward,
      silverReward: spec.silverReward,
      gearDrops: spec.gearDrops,
      fragmentDrops: spec.fragmentDrops,
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_8_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemySlots: [
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
  ];
  isBoss?: boolean;
  expReward: number;
  silverReward: number;
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
}> = [
  {
    num: 1,
    title: 'Kaguya Vanguard',
    enemyKey: 'orochimaru',
    enemySlots: ['kimimaro', null, 'naruto-ii', null, null, null],
    expReward: 10000,
    silverReward: 11100,
    fragmentDrops: [{ ninjaId: 'kimimaro', label: '1x Kimimaro Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 2,
    title: 'Drunken Fist vs Bone',
    enemyKey: 'orochimaru',
    enemySlots: ['kimimaro', null, 'rock-lee', null, null, null],
    expReward: 10200,
    silverReward: 11300,
  },
  {
    num: 3,
    title: 'Sand Reinforcement',
    enemyKey: 'gaara',
    enemySlots: ['rock-lee', 'kimimaro', 'gaara', null, null, null],
    expReward: 10400,
    silverReward: 11500,
    fragmentDrops: [{ ninjaId: 'kimimaro', label: '1x Kimimaro Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 4,
    title: 'Desert Burial Clash',
    enemyKey: 'gaara',
    enemySlots: ['rock-lee', 'kimimaro', 'gaara-ii', null, null, null],
    expReward: 10600,
    silverReward: 11700,
    gearDrops: [
      {
        itemKey: 'slug',
        label: 'Slug (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Tsunade',
      },
    ],
  },
  {
    num: 5,
    title: 'Sand Allies Rescue',
    enemyKey: 'gaara',
    enemySlots: ['sakon', null, 'kankuro', 'tayuya', null, 'temari'],
    expReward: 10800,
    silverReward: 11900,
  },
  {
    num: 6,
    title: 'Leaf & Sand Frontline',
    enemyKey: 'gaara',
    enemySlots: ['rock-lee', 'gaara', 'neji', 'temari', 'shikamaru', 'kankuro'],
    expReward: 11000,
    silverReward: 12100,
  },
  {
    num: 7,
    title: 'Bracken Dance Stand',
    enemyKey: 'gaara',
    enemySlots: ['kimimaro', null, 'gaara-ii', null, null, null],
    expReward: 11200,
    silverReward: 12300,
    fragmentDrops: [{ ninjaId: 'kimimaro', label: '1x Kimimaro Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 8,
    title: 'Dance of the Seedling Fern',
    enemyKey: 'gaara',
    enemySlots: ['rock-lee', 'kimimaro', 'gaara-ii', null, null, null],
    isBoss: true,
    expReward: 17500,
    silverReward: 12500,
    fragmentDrops: [
      { ninjaId: 'kimimaro', label: '2x Kimimaro Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'gaara', label: '2x Gaara Fragment', amount: 2, chance: 0.25 },
    ],
  },
  {
    num: 9,
    title: 'Waterfall Confrontation',
    enemyKey: 'naruto',
    enemySlots: ['naruto-ii', 'naruto-ii', 'naruto-ii', null, 'sasuke-ii', null],
    expReward: 11600,
    silverReward: 12700,
  },
  {
    num: 10,
    title: 'Valley of the End',
    enemyKey: 'naruto',
    enemySlots: ['naruto-iii', null, 'sasuke-iii', null, null, null],
    isBoss: true,
    expReward: 20000,
    silverReward: 12900,
    fragmentDrops: [{ ninjaId: 'kimimaro', label: '2x Kimimaro Fragment', amount: 2, chance: 0.35 }],
  },
];

const CHAPTER_8_STAGES: DungeonStageDef[] = [...CHAPTER_8_SPECS]
  .reverse()
  .map((spec) => {
    const extras: string[] = [`${spec.expReward} EXP`, `${spec.silverReward} Silver`];
    if (spec.gearDrops && spec.gearDrops.length > 0) {
      extras.push(
        spec.gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-8-${spec.num}`,
      code: `8-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 97 + spec.num,
      expReward: spec.expReward,
      silverReward: spec.silverReward,
      gearDrops: spec.gearDrops,
      fragmentDrops: spec.fragmentDrops,
      dropLabel: extras.join(' · '),
    });
  });

const CHAPTER_9_SPECS: Array<{
  num: number;
  title: string;
  enemyKey: DungeonStageDef['enemyKey'];
  enemySlots: [
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
    string | null,
  ];
  isBoss?: boolean;
  expReward: number;
  silverReward: number;
  gearDrops?: GearDropSpec[];
  fragmentDrops?: FragmentDropSpec[];
}> = [
  {
    num: 1,
    title: 'Bell Test Reunion',
    enemyKey: 'kakashi',
    enemySlots: ['sakura-iii', null, 'kakashi-iii', null, null, null],
    expReward: 12000,
    silverReward: 13100,
  },
  {
    num: 2,
    title: 'Konoha Dispatch',
    enemyKey: 'kakashi',
    enemySlots: ['leaf-soldier', 'kakashi-iii', 'leaf-soldier', null, 'sakura-iii', null],
    expReward: 12200,
    silverReward: 13300,
    gearDrops: [
      {
        itemKey: 'kamui',
        label: 'Kamui (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Kakashi',
      },
    ],
  },
  {
    num: 3,
    title: 'Skies Above Sunagakure',
    enemyKey: 'itachi',
    enemySlots: ['bandit', null, 'bandit', null, 'deidara', null],
    expReward: 12400,
    silverReward: 13500,
    fragmentDrops: [{ ninjaId: 'deidara', label: '1x Deidara Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 4,
    title: 'Art of Explosion & Puppets',
    enemyKey: 'itachi',
    enemySlots: ['bandit', null, 'sasori', 'bandit', null, 'deidara'],
    expReward: 12600,
    silverReward: 13700,
    fragmentDrops: [{ ninjaId: 'sasori', label: '1x Sasori Fragment', amount: 1, chance: 0.2 }],
    gearDrops: [
      {
        itemKey: 'clay-body',
        label: 'Clay Body (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Deidara',
      },
    ],
  },
  {
    num: 5,
    title: 'Elder Chiyo Joins the Hunt',
    enemyKey: 'gaara',
    enemySlots: ['leaf-soldier', 'sakura-iii', 'leaf-soldier', null, 'chiyo', null],
    expReward: 12800,
    silverReward: 13900,
    fragmentDrops: [{ ninjaId: 'chiyo', label: '1x Chiyo Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 6,
    title: 'Akatsuki Decoy Intercept',
    enemyKey: 'itachi',
    enemySlots: ['kisame', null, 'itachi', 'bandit', null, 'deidara'],
    isBoss: true,
    expReward: 21500,
    silverReward: 14100,
    fragmentDrops: [
      { ninjaId: 'deidara', label: '2x Deidara Fragment', amount: 2, chance: 0.3 },
      { ninjaId: 'itachi', label: '2x Itachi Fragment', amount: 2, chance: 0.25 },
    ],
    gearDrops: [
      {
        itemKey: 'itachi-ring',
        label: 'Itachi Ring (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Itachi',
      },
    ],
  },
  {
    num: 7,
    title: 'Water Clone Ambush',
    enemyKey: 'itachi',
    enemySlots: ['kisame', 'bandit', 'kisame', null, 'bandit', null],
    expReward: 13200,
    silverReward: 14300,
    fragmentDrops: [{ ninjaId: 'kisame', label: '1x Kisame Fragment', amount: 1, chance: 0.2 }],
  },
  {
    num: 8,
    title: 'Crimson Sharingan Mirror',
    enemyKey: 'itachi',
    enemySlots: ['bandit', 'itachi', 'bandit', 'kakashi-iii', null, 'sakura-iii'],
    expReward: 13400,
    silverReward: 14500,
    gearDrops: [
      {
        itemKey: 'totsuka-blade',
        label: 'Totsuka Blade (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Itachi',
      },
    ],
  },
  {
    num: 9,
    title: 'Puppet Master Showdown',
    enemyKey: 'gaara',
    enemySlots: ['sakura-iii', 'sasori', 'chiyo', 'bandit', null, 'bandit'],
    expReward: 13600,
    silverReward: 14700,
    fragmentDrops: [
      { ninjaId: 'sasori', label: '1x Sasori Fragment', amount: 1, chance: 0.2 },
      { ninjaId: 'chiyo', label: '1x Chiyo Fragment', amount: 1, chance: 0.2 },
    ],
    gearDrops: [
      {
        itemKey: 'sacrifice',
        label: 'Sacrifice (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Chiyo',
      },
    ],
  },
  {
    num: 10,
    title: 'Pursuit of the Clay Bird',
    enemyKey: 'kakashi',
    enemySlots: ['kakashi-iii', 'bandit', 'deidara', 'sakura-iii', 'bandit', 'chiyo'],
    expReward: 13800,
    silverReward: 14900,
    fragmentDrops: [{ ninjaId: 'deidara', label: '1x Deidara Fragment', amount: 1, chance: 0.2 }],
    gearDrops: [
      {
        itemKey: 'clay-bird',
        label: 'Clay Bird (Lv.1)',
        chance: 0.08,
        isUnique: true,
        uniqueOwnerLabel: 'Deidara',
      },
    ],
  },
  {
    num: 11,
    title: 'Akatsuki Hideout Cavern',
    enemyKey: 'itachi',
    enemySlots: ['bandit', 'sasori', 'bandit', 'kisame', 'deidara', 'itachi'],
    isBoss: true,
    expReward: 25000,
    silverReward: 15100,
    fragmentDrops: [
      { ninjaId: 'sasori', label: '2x Sasori Fragment', amount: 2, chance: 0.35 },
      { ninjaId: 'deidara', label: '2x Deidara Fragment', amount: 2, chance: 0.35 },
      { ninjaId: 'chiyo', label: '2x Chiyo Fragment', amount: 2, chance: 0.3 },
    ],
  },
];

const CHAPTER_9_STAGES: DungeonStageDef[] = [...CHAPTER_9_SPECS]
  .reverse()
  .map((spec) => {
    const extras: string[] = [`${spec.expReward} EXP`, `${spec.silverReward} Silver`];
    if (spec.gearDrops && spec.gearDrops.length > 0) {
      extras.push(
        spec.gearDrops.map((gd) => `${Math.round(gd.chance * 100)}% ${gd.label}`).join(' / ')
      );
    }
    if (spec.fragmentDrops && spec.fragmentDrops.length > 0) {
      extras.push(
        spec.fragmentDrops.map((fd) => `${Math.round(fd.chance * 100)}% ${fd.label}`).join(' / ')
      );
    }
    return buildStageDef({
      key: `normal-9-${spec.num}`,
      code: `9-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 107 + spec.num,
      expReward: spec.expReward,
      silverReward: spec.silverReward,
      gearDrops: spec.gearDrops,
      fragmentDrops: spec.fragmentDrops,
      dropLabel: extras.join(' · '),
    });
  });

const HERO_CHAPTER_5_STAGES: DungeonStageDef[] = [...CHAPTER_5_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.expReward * 2;
    const silverReward = spec.silverReward;
    return buildStageDef({
      key: `hero-5-${spec.num}`,
      code: `H5-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 64 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: `${expReward} EXP · ${silverReward} Silver`,
    });
  });

const HERO_CHAPTER_6_STAGES: DungeonStageDef[] = [...CHAPTER_6_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.expReward * 2;
    const silverReward = spec.silverReward;
    return buildStageDef({
      key: `hero-6-${spec.num}`,
      code: `H6-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 75 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: `${expReward} EXP · ${silverReward} Silver`,
    });
  });

const HERO_CHAPTER_7_STAGES: DungeonStageDef[] = [...CHAPTER_7_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.expReward * 2;
    const silverReward = spec.silverReward;
    return buildStageDef({
      key: `hero-7-${spec.num}`,
      code: `H7-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 86 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: `${expReward} EXP · ${silverReward} Silver`,
    });
  });

const HERO_CHAPTER_8_STAGES: DungeonStageDef[] = [...CHAPTER_8_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.expReward * 2;
    const silverReward = spec.silverReward;
    return buildStageDef({
      key: `hero-8-${spec.num}`,
      code: `H8-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 97 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: `${expReward} EXP · ${silverReward} Silver`,
    });
  });

const HERO_CHAPTER_9_STAGES: DungeonStageDef[] = [...CHAPTER_9_SPECS]
  .reverse()
  .map((spec) => {
    const expReward = spec.expReward * 2;
    const silverReward = spec.silverReward;
    return buildStageDef({
      key: `hero-9-${spec.num}`,
      code: `H9-${spec.num}`,
      title: spec.title,
      enemyKey: spec.enemyKey,
      enemySlots: spec.enemySlots,
      isBoss: spec.isBoss,
      dungeonStep: 107 + spec.num,
      stamina: 12,
      expReward,
      silverReward,
      stonesReward: undefined,
      gearDrops: [],
      fragmentDrops: [],
      itemDrops: [],
      dropLabel: `${expReward} EXP · ${silverReward} Silver`,
    });
  });

const HERO_CHAPTERS: Record<number, { name: string; stages: DungeonStageDef[] }> = {
  1: { name: 'Hero Chapter 1', stages: withGlobalBloodlineStoneDrop(HERO_STAGES) },
  2: { name: 'Hero Chapter 2', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_2_STAGES) },
  3: { name: 'Hero Chapter 3', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_3_STAGES) },
  4: { name: 'Hero Chapter 4', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_4_STAGES) },
  5: { name: 'Hero Chapter 5', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_5_STAGES) },
  6: { name: 'Hero Chapter 6', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_6_STAGES) },
  7: { name: 'Hero Chapter 7', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_7_STAGES) },
  8: { name: 'Hero Chapter 8', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_8_STAGES) },
  9: { name: 'Hero Chapter 9', stages: withGlobalBloodlineStoneDrop(HERO_CHAPTER_9_STAGES) },
};

const NORMAL_CHAPTERS: Record<number, { title: string; stages: DungeonStageDef[] }> = {
  1: {
    title: 'Konoha Academy',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_1_STAGES),
  },
  2: {
    title: 'Land of Waves',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_2_STAGES),
  },
  3: {
    title: 'Chunin Exams',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_3_STAGES),
  },
  4: {
    title: 'Konoha Invasion',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_4_STAGES),
  },
  5: {
    title: 'Destruction of Konoha',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_5_STAGES),
  },
  6: {
    title: 'Search for Tsunade',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_6_STAGES),
  },
  7: {
    title: 'Sasuke Retrieval',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_7_STAGES),
  },
  8: {
    title: 'Valley of the End',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_8_STAGES),
  },
  9: {
    title: 'Kazekage Rescue Mission',
    stages: withGlobalBloodlineStoneDrop(CHAPTER_9_STAGES),
  },
};

const NORMAL_STAGES_ASC: DungeonStageDef[] = [
  ...[...CHAPTER_1_STAGES].reverse(),
  ...[...CHAPTER_2_STAGES].reverse(),
  ...[...NORMAL_CHAPTERS[3].stages].reverse(),
  ...[...NORMAL_CHAPTERS[4].stages].reverse(),
  ...[...NORMAL_CHAPTERS[5].stages].reverse(),
  ...[...NORMAL_CHAPTERS[6].stages].reverse(),
  ...[...NORMAL_CHAPTERS[7].stages].reverse(),
  ...[...NORMAL_CHAPTERS[8].stages].reverse(),
  ...[...NORMAL_CHAPTERS[9].stages].reverse(),
];
const HERO_STAGES_ASC: DungeonStageDef[] = [
  ...[...HERO_STAGES].reverse(),
  ...[...HERO_CHAPTER_2_STAGES].reverse(),
  ...[...HERO_CHAPTER_3_STAGES].reverse(),
  ...[...HERO_CHAPTER_4_STAGES].reverse(),
  ...[...HERO_CHAPTER_5_STAGES].reverse(),
  ...[...HERO_CHAPTER_6_STAGES].reverse(),
  ...[...HERO_CHAPTER_7_STAGES].reverse(),
  ...[...HERO_CHAPTER_8_STAGES].reverse(),
  ...[...HERO_CHAPTER_9_STAGES].reverse(),
];

export function isDungeonStageUnlocked(
  stageKey: string,
  starsMap?: Record<string, number>
): { unlocked: boolean; prevCode?: string } {
  const stars = starsMap ?? {};
  if (stageKey === 'hero-2-1') {
    const ch2Cleared = (stars['normal-2-15'] ?? 0) >= 1;
    const hero1Cleared = (stars['hero-1-20'] ?? 0) >= 1;
    const unlocked = ch2Cleared && hero1Cleared;
    const prevCode = !ch2Cleared && !hero1Cleared ? '2-15 e H1-20' : !ch2Cleared ? '2-15' : 'H1-20';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-3-1') {
    const ch3Cleared = (stars['normal-3-15'] ?? 0) >= 1;
    const hero2Cleared = (stars['hero-2-15'] ?? 0) >= 1;
    const unlocked = ch3Cleared && hero2Cleared;
    const prevCode = !ch3Cleared && !hero2Cleared ? '3-15 e H2-15' : !ch3Cleared ? '3-15' : 'H2-15';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-4-1') {
    const ch4Cleared = (stars['normal-4-15'] ?? 0) >= 1;
    const hero3Cleared = (stars['hero-3-15'] ?? 0) >= 1;
    const unlocked = ch4Cleared && hero3Cleared;
    const prevCode = !ch4Cleared && !hero3Cleared ? '4-15 e H3-15' : !ch4Cleared ? '4-15' : 'H3-15';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-5-1') {
    const ch5Cleared = (stars['normal-5-11'] ?? 0) >= 1;
    const hero4Cleared = (stars['hero-4-15'] ?? 0) >= 1;
    const unlocked = ch5Cleared && hero4Cleared;
    const prevCode = !ch5Cleared && !hero4Cleared ? '5-11 e H4-15' : !ch5Cleared ? '5-11' : 'H4-15';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-6-1') {
    const ch6Cleared = (stars['normal-6-11'] ?? 0) >= 1;
    const hero5Cleared = (stars['hero-5-11'] ?? 0) >= 1;
    const unlocked = ch6Cleared && hero5Cleared;
    const prevCode = !ch6Cleared && !hero5Cleared ? '6-11 e H5-11' : !ch6Cleared ? '6-11' : 'H5-11';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-7-1') {
    const ch7Cleared = (stars['normal-7-11'] ?? 0) >= 1;
    const hero6Cleared = (stars['hero-6-11'] ?? 0) >= 1;
    const unlocked = ch7Cleared && hero6Cleared;
    const prevCode = !ch7Cleared && !hero6Cleared ? '7-11 e H6-11' : !ch7Cleared ? '7-11' : 'H6-11';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-8-1') {
    const ch8Cleared = (stars['normal-8-10'] ?? 0) >= 1;
    const hero7Cleared = (stars['hero-7-11'] ?? 0) >= 1;
    const unlocked = ch8Cleared && hero7Cleared;
    const prevCode = !ch8Cleared && !hero7Cleared ? '8-10 e H7-11' : !ch8Cleared ? '8-10' : 'H7-11';
    return { unlocked, prevCode };
  }
  if (stageKey === 'hero-9-1') {
    const ch9Cleared = (stars['normal-9-11'] ?? 0) >= 1;
    const hero8Cleared = (stars['hero-8-10'] ?? 0) >= 1;
    const unlocked = ch9Cleared && hero8Cleared;
    const prevCode = !ch9Cleared && !hero8Cleared ? '9-11 e H8-10' : !ch9Cleared ? '9-11' : 'H8-10';
    return { unlocked, prevCode };
  }
  const lists = [NORMAL_STAGES_ASC, HERO_STAGES_ASC];
  for (const list of lists) {
    const idx = list.findIndex((s) => s.key === stageKey);
    if (idx !== -1) {
      if (idx === 0) return { unlocked: true };
      const prev = list[idx - 1];
      return {
        unlocked: (stars[prev.key] ?? 0) >= 1,
        prevCode: prev.code,
      };
    }
  }
  return { unlocked: true };
}

interface DungeonScreenProps {
  state: GameState;
  combatPower: number;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
  onStartBattle?: (stage: DungeonStageDef) => void;
}

export const DungeonScreen: React.FC<DungeonScreenProps> = ({
  state,
  combatPower,
  onAction,
  onStartBattle,
}) => {
  const [tab, setTab] = useState<'dungeon' | 'hero' | 'event'>('dungeon');
  const [chapter, setChapter] = useState(1);
  const [heroChapter, setHeroChapter] = useState(1);
  const [detailStage, setDetailStage] = useState<DungeonStageDef | null>(null);

  const starsMap = state.dungeonStars ?? {};
  const maxChapters = 9;
  const maxHeroChapters = 9;

  const stages: DungeonStageDef[] =
    tab === 'dungeon'
      ? (NORMAL_CHAPTERS[chapter]?.stages ?? NORMAL_CHAPTERS[1].stages)
      : tab === 'hero'
        ? (HERO_CHAPTERS[heroChapter]?.stages ?? HERO_CHAPTERS[1].stages)
        : [];

  const triggerAttack = (st: DungeonStageDef) => {
    if (onStartBattle) {
      onStartBattle(st);
      return;
    }
    onAction('dungeon-stage-battle', {
      mode: 'atk',
      count: 1,
      stageKey: st.key,
      code: st.code,
      title: st.title,
      staminaCost: st.stamina,
      expReward: st.expReward,
      enemyPower: st.enemyPower,
      silverReward: st.silverReward,
      stonesReward: st.stonesReward ?? 0,
      fragsReward: st.fragsReward ?? 0,
      cardDrops: st.cardDrops ?? [],
      gearDrops: st.gearDrops ?? [],
      fragmentDrops: st.fragmentDrops ?? [],
      itemDrops: st.itemDrops ?? [],
      isBoss: Boolean(st.isBoss),
    });
  };

  const triggerSweep = (st: DungeonStageDef, count = 1) => {
    onAction('dungeon-stage-battle', {
      mode: 'swp',
      count,
      stageKey: st.key,
      code: st.code,
      title: st.title,
      staminaCost: st.stamina * count,
      expReward: st.expReward * count,
      enemyPower: st.enemyPower,
      silverReward: st.silverReward * count,
      stonesReward: (st.stonesReward ?? 0) * count,
      fragsReward: (st.fragsReward ?? 0) * count,
      cardDrops: st.cardDrops ?? [],
      gearDrops: st.gearDrops ?? [],
      fragmentDrops: st.fragmentDrops ?? [],
      itemDrops: st.itemDrops ?? [],
      isBoss: Boolean(st.isBoss),
    });
  };

  return (
    <div className="relative flex-1 flex flex-col min-h-0 px-2 pt-1.5 pb-1 select-none">
      {/* Top 3 Folder Tabs: Dungeon | Hero | Event */}
      <div className="relative z-10 flex items-end justify-center gap-1 px-2">
        <button
          type="button"
          onClick={() => setTab('dungeon')}
          className={`flex-1 max-w-[126px] h-[27px] flex items-center justify-center rounded-t-[6px] border-t-[1.5px] border-x-[1.5px] transition-all ${
            tab === 'dungeon'
              ? 'bg-gradient-to-b from-[#2c2118] to-[#0e0805] border-[#d6b168] text-white z-20'
              : 'bg-gradient-to-b from-[#231910] to-[#120b06] border-[#8b6e3b] text-[#fde047] hover:brightness-115'
          }`}
          style={{ clipPath: 'polygon(6% 0, 94% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[12px] font-extrabold tracking-wide text-stroke-sm">Dungeon</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('hero')}
          className={`flex-1 max-w-[126px] h-[27px] flex items-center justify-center rounded-t-[6px] border-t-[1.5px] border-x-[1.5px] transition-all ${
            tab === 'hero'
              ? 'bg-gradient-to-b from-[#2c2118] to-[#0e0805] border-[#d6b168] text-white z-20'
              : 'bg-gradient-to-b from-[#231910] to-[#120b06] border-[#8b6e3b] text-[#fde047] hover:brightness-115'
          }`}
          style={{ clipPath: 'polygon(6% 0, 94% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[13px] font-extrabold tracking-wide text-stroke-sm">Hero</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('event')}
          className={`flex-1 max-w-[126px] h-[27px] flex items-center justify-center rounded-t-[6px] border-t-[1.5px] border-x-[1.5px] transition-all ${
            tab === 'event'
              ? 'bg-gradient-to-b from-[#2c2118] to-[#0e0805] border-[#d6b168] text-white z-20'
              : 'bg-gradient-to-b from-[#231910] to-[#120b06] border-[#8b6e3b] text-[#fde047] hover:brightness-115'
          }`}
          style={{ clipPath: 'polygon(6% 0, 94% 0, 100% 100%, 0 100%)' }}
        >
          <span className="text-[13px] font-extrabold tracking-wide text-stroke-sm">Event</span>
        </button>
      </div>

      {/* Ornate Chapter Banner flanked by Crimson Clouds */}
      <div className="relative z-10 -mt-[2px] flex items-center justify-center">
        <CrimsonCloudWing />
        <div className="flex-1 -mx-3 h-[34px] bg-gradient-to-b from-[#261a12] via-[#120a06] to-[#1f130c] border-y-[1.5px] border-[#d6b168] shadow-[0_3px_8px_rgba(0,0,0,0.8)] flex items-center justify-between px-4">
          <button
            type="button"
            disabled={tab === 'event'}
            onClick={() => {
              if (tab === 'dungeon') {
                setChapter((c) => (c <= 1 ? maxChapters : c - 1));
              } else if (tab === 'hero') {
                setHeroChapter((c) => (c <= 1 ? maxHeroChapters : c - 1));
              }
            }}
            aria-label="Previous Chapter"
            className="p-1 text-[#facc15] hover:text-amber-200 active:scale-90 transition-transform disabled:opacity-35"
          >
            <ChevronLeft className="w-5 h-5 fill-current stroke-[#422006]" />
          </button>

          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-[13px] font-bold text-[#e6c27a] tracking-wide">
              {tab === 'dungeon' ? 'Chapter' : tab === 'hero' ? 'Hero Chapter' : 'Daily Event'}
            </span>
            {tab !== 'event' && (
              <span className="font-condensed text-[24px] font-extrabold text-[#e8d5b5] leading-none tabular-nums text-stroke-dark">
                {tab === 'dungeon' ? chapter : heroChapter}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={tab === 'event'}
            onClick={() => {
              if (tab === 'dungeon') {
                setChapter((c) => (c >= maxChapters ? 1 : c + 1));
              } else if (tab === 'hero') {
                setHeroChapter((c) => (c >= maxHeroChapters ? 1 : c + 1));
              }
            }}
            aria-label="Next Chapter"
            className="p-1 text-[#facc15] hover:text-amber-200 active:scale-90 transition-transform disabled:opacity-35"
          >
            <ChevronRight className="w-5 h-5 fill-current stroke-[#422006]" />
          </button>
        </div>
        <CrimsonCloudWing flip />
      </div>

      {/* Scroll Stage Stack or Dedicated Daily Event Panel */}
      <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll py-1.5 px-1 space-y-2.5">
        {tab === 'event' ? (
          <GamabuntaEventPanel
            state={state}
            combatPower={combatPower}
            onStartGamabuntaBattle={() => onAction('gamabunta-event-start-battle')}
          />
        ) : stages.map((st) => {
          const stars = starsMap[st.key] ?? 0;
          const canSwp = stars >= 1;
          const { unlocked, prevCode } = isDungeonStageUnlocked(st.key, starsMap);

          return (
            <div key={st.key} className="relative pt-1.5 pb-1">
              {/* Top & Bottom Rolled Parchment Scroll Borders */}
              <div
                aria-hidden="true"
                className="absolute top-1 left-0 right-0 h-[7px] rounded-full bg-gradient-to-b from-[#f3e1bd] via-[#c7a063] to-[#634119] border border-[#2c1707] shadow z-10"
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0.5 left-0 right-0 h-[7px] rounded-full bg-gradient-to-b from-[#f3e1bd] via-[#c7a063] to-[#634119] border border-[#2c1707] shadow z-10"
              />

              {/* Scroll Body */}
              <div
                className="relative mx-1.5 px-2.5 py-2 flex items-center justify-between gap-2 shadow-[inset_0_0_16px_rgba(68,36,12,0.45),0_4px_10px_rgba(0,0,0,0.65)] border-x border-[#593514]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(226,204,170,0.88) 0%, rgba(201,171,128,0.82) 55%, rgba(182,148,104,0.88) 100%)',
                }}
              >
                {/* Left: Portrait + Overlapping Top Gold Stars */}
                <div className="relative shrink-0">
                  {stars > 0 && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-[1px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-[14px] h-[14px] ${
                            idx < stars
                              ? 'fill-[#fde047] text-[#92400e]'
                              : 'fill-stone-700/60 text-stone-900'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                  <div
                    className={`w-[46px] h-[46px] rounded-[3px] border-2 overflow-hidden shadow bg-[#1e293b] ${
                      st.isBoss ? 'border-[#dc2626] ring-1 ring-[#facc15]/80' : 'border-[#473018]'
                    }`}
                  >
                    {(() => {
                      const leadNinja = st.enemyLineup?.[0]
                        ? resolveDungeonEnemyNinja(st.enemyLineup[0], state.ninjas)
                        : undefined;
                      return leadNinja?.imageUrl ? (
                        <img
                          src={leadNinja.imageUrl}
                          alt={leadNinja.shortName ?? leadNinja.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <DungeonEnemyPortrait enemyKey={st.enemyKey} />
                      );
                    })()}
                  </div>
                </div>

                {/* Center: Stage Code Badge + Title + Instance Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`shrink-0 px-2 py-[1px] rounded-full border text-[12px] font-extrabold leading-tight tabular-nums shadow-sm ${
                        st.isBoss
                          ? 'bg-gradient-to-b from-[#b91c1c] to-[#450a0a] border-[#facc15] text-[#fde047]'
                          : 'bg-gradient-to-b from-[#40342e] to-[#1a1310] border-[#2c1e16] text-white'
                      }`}
                    >
                      {st.code}
                    </span>
                    {st.isBoss && (
                      <span className="shrink-0 px-1.5 py-[1px] rounded bg-[#7f1d1d] border border-[#facc15]/80 text-[9.5px] font-black tracking-wider text-[#fde047] shadow-sm">
                        BOSS
                      </span>
                    )}
                    <span className="text-[13.5px] font-extrabold text-white leading-tight truncate text-stroke-dark">
                      {st.title}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDetailStage(st)}
                      className="w-fit flex items-center gap-1 bg-gradient-to-b from-[#3f352e] to-[#1c1512] border border-[#6e5a47] rounded-[3px] pr-2 pl-0.5 py-[1px] hover:brightness-115 active:scale-95 transition-all shadow-sm"
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-slate-200 to-slate-500 border border-slate-800 flex items-center justify-center text-slate-900">
                        <ChevronDown className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span className="text-[10.5px] font-bold text-white leading-none">
                        Instance Details
                      </span>
                    </button>
                    {(st.isBoss || st.key.startsWith('hero-')) && (
                      <span className="text-[10px] font-extrabold text-[#fef08a] text-stroke-dark tabular-nums">
                        {st.stamina} Stamina
                      </span>
                    )}
                    {(() => {
                      const bsDrop = st.itemDrops?.find((d) => d.itemKey === 'bloodline-stone');
                      if (!bsDrop) return null;
                      return (
                        <span
                          title={`${Math.round(bsDrop.chance * 100)}% Bloodline Stone (×1)`}
                          className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-[#2b0812]/90 border border-[#e11d48]/80 text-[9.5px] font-extrabold text-[#fecdd3] tabular-nums shadow-sm"
                        >
                          <BloodlineStoneIcon className="w-3 h-3" />
                          <span>{Math.round(bsDrop.chance * 100)}%</span>
                        </span>
                      );
                    })()}
                  </div>
                </div>

                {/* Right: Shuriken-backed Swp & Atk Buttons */}
                <div className="flex items-center gap-1 shrink-0">
                  <ShurikenActionButton
                    label="Swp"
                    disabled={!unlocked || !canSwp || state.stamina < st.stamina}
                    onClick={() => triggerSweep(st, 1)}
                    title={
                      !unlocked
                        ? `Bloccato: supera prima ${prevCode}`
                        : canSwp
                          ? `Sweep ${st.code} (${st.stamina} Stamina · +${st.expReward} EXP)`
                          : 'Clear stage with Atk first to unlock Sweep'
                    }
                  />
                  <ShurikenActionButton
                    label="Atk"
                    disabled={!unlocked || state.stamina < st.stamina}
                    onClick={() => triggerAttack(st)}
                    title={
                      !unlocked
                        ? `Bloccato: supera prima ${prevCode}`
                        : `Attack ${st.code} (${st.stamina} Stamina · +${st.expReward} EXP)`
                    }
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Instance Details Modal */}
      {detailStage && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-extrabold text-[#fde69e]">
                  {detailStage.code} · {detailStage.title}
                </h2>
                {detailStage.isBoss && (
                  <span className="px-1.5 py-0.5 rounded bg-[#7f1d1d] border border-[#facc15]/80 text-[9.5px] font-black text-[#fde047]">
                    BOSS
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDetailStage(null)}
                aria-label="Close instance details"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-3 text-xs">
              <div className="flex items-center gap-3 bg-[#120905] border border-[#5e4423] rounded p-2.5">
                <div className="w-12 h-12 rounded border border-amber-400 overflow-hidden shrink-0">
                  {(() => {
                    const leadNinja = detailStage.enemyLineup?.[0]
                      ? resolveDungeonEnemyNinja(detailStage.enemyLineup[0], state.ninjas)
                      : undefined;
                    return leadNinja?.imageUrl ? (
                      <img
                        src={leadNinja.imageUrl}
                        alt={leadNinja.shortName ?? leadNinja.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <DungeonEnemyPortrait enemyKey={detailStage.enemyKey} />
                    );
                  })()}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5 tabular-nums">
                  <div className="text-white font-extrabold">
                    Enemy Combat: <span className="text-amber-300">{formatSilver(detailStage.enemyPower)}</span>
                  </div>
                  {detailStage.enemyLineup && detailStage.enemyLineup.length > 0 && (
                    <div className="text-[11px] font-bold text-[#fde047]">
                      Avversari:{' '}
                      {(() => {
                        const counts = new Map<string, number>();
                        for (const id of detailStage.enemyLineup) {
                          const n = resolveDungeonEnemyNinja(id, state.ninjas);
                          const label = n?.shortName ?? n?.name ?? id;
                          counts.set(label, (counts.get(label) ?? 0) + 1);
                        }
                        return Array.from(counts.entries())
                          .map(([label, qty]) => `${qty}× ${label}`)
                          .join(', ');
                      })()}
                    </div>
                  )}
                  <div className="text-amber-200/80">
                    Your Combat: <strong className="text-emerald-300">{formatSilver(combatPower)}</strong>
                  </div>
                  <div className="text-amber-200/80">
                    Stamina Cost: <strong className="text-sky-300">{detailStage.stamina}</strong> · EXP:{' '}
                    <strong className="text-lime-300">+{detailStage.expReward}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-extrabold text-[#f7cf6a]">
                    Enemy Unit Stats (×{detailStage.enemyCount})
                  </div>
                  <div className="flex items-center gap-1.5">
                    {detailStage.code.startsWith('H1-') && (
                      <span className="text-[10px] font-extrabold text-amber-300">
                        Hero: +200% Stats
                      </span>
                    )}
                    {detailStage.code.startsWith('H2-') && (
                      <span className="text-[10px] font-extrabold text-amber-300">
                        Hero: +10% Stats
                      </span>
                    )}
                    {detailStage.code.startsWith('H3-') && (
                      <span className="text-[10px] font-extrabold text-amber-300">
                        Hero: +15% Stats
                      </span>
                    )}
                    {detailStage.code.startsWith('H4-') && (
                      <span className="text-[10px] font-extrabold text-amber-300">
                        Hero: +15% Stats
                      </span>
                    )}
                    {(detailStage.code.startsWith('H5-') ||
                      detailStage.code.startsWith('H6-') ||
                      detailStage.code.startsWith('H7-') ||
                      detailStage.code.startsWith('H8-') ||
                      detailStage.code.startsWith('H9-')) && (
                      <span className="text-[10px] font-extrabold text-amber-300">
                        Hero: +10% Stats
                      </span>
                    )}
                    {detailStage.isBoss && (
                      <span className="text-[10px] font-extrabold text-red-300">
                        {detailStage.code === '2-8' || detailStage.code === 'H2-8'
                          ? 'Boss: +5% T/N.ATK · +5% T/N.DEF · +10 Crit Def'
                          : detailStage.code === '2-15' || detailStage.code === 'H2-15'
                            ? 'Boss: +50% T/N.ATK · +50% T/N.DEF · +15 Crit Def · +40 Hit'
                            : detailStage.code === '3-13' || detailStage.code === 'H3-13'
                              ? 'Boss: ×1.20 Stats'
                              : detailStage.code === '3-14' || detailStage.code === 'H3-14'
                                ? 'Boss: ×1.30 Stats'
                                : detailStage.code === '3-15' || detailStage.code === 'H3-15'
                                  ? 'Boss: ×1.50 Stats'
                                  : detailStage.code === '4-7' ||
                                      detailStage.code === '4-10' ||
                                      detailStage.code === 'H4-7' ||
                                      detailStage.code === 'H4-10'
                                    ? 'Boss: +20% HP/ATK · +10% DEF'
                                    : detailStage.code === '4-15' || detailStage.code === 'H4-15'
                                      ? 'Boss Finale · Skill Lv.15'
                                      : detailStage.code === '5-6' ||
                                          detailStage.code === '5-11' ||
                                          detailStage.code === 'H5-6' ||
                                          detailStage.code === 'H5-11' ||
                                          detailStage.code === '6-6' ||
                                          detailStage.code === '6-11' ||
                                          detailStage.code === 'H6-6' ||
                                          detailStage.code === 'H6-11' ||
                                          detailStage.code === '7-6' ||
                                          detailStage.code === '7-11' ||
                                          detailStage.code === 'H7-6' ||
                                          detailStage.code === 'H7-11' ||
                                          detailStage.code === '8-8' ||
                                          detailStage.code === '8-10' ||
                                          detailStage.code === 'H8-8' ||
                                          detailStage.code === 'H8-10'
                                        ? 'Boss: ×2 HP · +20 Crit Res/Def'
                                        : detailStage.code === '9-6' ||
                                            detailStage.code === '9-11' ||
                                            detailStage.code === 'H9-6' ||
                                            detailStage.code === 'H9-11'
                                          ? 'Boss: ×1.75 HP · +20 Crit Res/Def'
                                          : 'Boss: +100% ATK · +50% DEF'}
                      </span>
                    )}
                  </div>
                </div>
                {(() => {
                  const es = getDungeonEnemyStats(
                    detailStage.dungeonStep,
                    Boolean(detailStage.isBoss),
                    detailStage.code
                  );
                  return (
                    <div className="grid grid-cols-3 gap-x-2 gap-y-0.5 text-[10.5px] font-bold tabular-nums text-amber-100/90">
                      <span>HP: <strong className="text-emerald-300">{es.hp}</strong></span>
                      <span>T.ATK: <strong className="text-white">{es.tAtk}</strong></span>
                      <span>T.DEF: <strong className="text-white">{es.tDef}</strong></span>
                      <span>N.ATK: <strong className="text-white">{es.nAtk}</strong></span>
                      <span>N.DEF: <strong className="text-white">{es.nDef}</strong></span>
                      <span>G.ATK: <strong className="text-white">{es.gAtk}</strong></span>
                      <span>G.DEF: <strong className="text-white">{es.gDef}</strong></span>
                      <span>Hit: <strong className="text-white">{es.hit}</strong></span>
                      <span>Dodge: <strong className="text-white">{es.dodge}</strong></span>
                      <span>Chakra: <strong className="text-white">{es.chakra}</strong></span>
                      <span>Ch.Rec: <strong className="text-white">{es.chakraRecovery}</strong></span>
                      <span>Crit Rate/Res: <strong className="text-white">{es.critRate}/{es.critRes}</strong></span>
                      <span>Crit Sc./Def: <strong className="text-white">{es.critScaler}/{es.critDef}</strong></span>
                    </div>
                  );
                })()}
              </div>

              <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5">
                <div className="text-[11px] font-extrabold text-[#f7cf6a]">Stage Drops</div>
                <div className="text-[11.5px] font-bold text-amber-50">{detailStage.dropLabel}</div>
                {((detailStage.cardDrops && detailStage.cardDrops.length > 0) ||
                  (detailStage.gearDrops && detailStage.gearDrops.length > 0) ||
                  (detailStage.fragmentDrops && detailStage.fragmentDrops.length > 0) ||
                  (detailStage.itemDrops && detailStage.itemDrops.length > 0)) && (
                  <div className="pt-1 border-t border-[#3b2712] flex flex-wrap gap-1.5">
                    {detailStage.cardDrops?.map((cd) => (
                      <span
                        key={cd.templateId}
                        className="px-2 py-0.5 rounded bg-[#27180a] border border-[#b88635]/60 text-[10.5px] font-extrabold text-[#fde047]"
                      >
                        {Math.round(cd.chance * 100)}% {cd.label}
                      </span>
                    ))}
                    {detailStage.gearDrops?.map((gd) => {
                      const gearImg = GEAR_ITEM_IMAGE_MAP[gd.itemKey];
                      const isUniqueDrop = Boolean(
                        gd.isUnique ||
                          gd.itemKey === 'shukaku-body' ||
                          gd.itemKey === 'gamabunta' ||
                          gd.itemKey === 'might-guy-suit' ||
                          gd.itemKey === 'mighty-belt' ||
                          gd.itemKey === 'hand-bandages' ||
                          gd.itemKey === 'tsunade-coat' ||
                          gd.itemKey === 'tsunade-necklace' ||
                          gd.itemKey === 'orochimaru-ring' ||
                          gd.itemKey === 'sword-of-kusanagi' ||
                          gd.itemKey === 'slug' ||
                          gd.itemKey === 'kamui' ||
                          gd.itemKey === 'clay-body' ||
                          gd.itemKey === 'itachi-ring' ||
                          gd.itemKey === 'totsuka-blade' ||
                          gd.itemKey === 'sacrifice' ||
                          gd.itemKey === 'clay-bird'
                      );
                      return (
                        <span
                          key={gd.itemKey}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-extrabold ${
                            isUniqueDrop
                              ? 'bg-[#2a0a0a] border border-[#ef4444] text-[#fecaca]'
                              : 'bg-[#182230] border border-[#38bdf8]/60 text-[#bae6fd]'
                          }`}
                        >
                          {gearImg && (
                            <img
                              src={gearImg}
                              alt={gd.label}
                              className={`w-3.5 h-3.5 rounded-[2px] object-cover border ${
                                isUniqueDrop ? 'border-[#ef4444]' : 'border-[#38bdf8]/70'
                              }`}
                            />
                          )}
                          {isUniqueDrop && (
                            <span className="px-1 py-[1px] rounded-[2px] bg-[#ef4444] text-[8.5px] font-black tracking-wide text-white leading-none">
                              UNIQUE
                            </span>
                          )}
                          <span>
                            {Math.round(gd.chance * 100)}% {gd.label}
                            {isUniqueDrop && gd.uniqueOwnerLabel ? ` · Solo: ${gd.uniqueOwnerLabel}` : ''}
                          </span>
                        </span>
                      );
                    })}
                    {detailStage.fragmentDrops?.map((fd) => {
                      const fragNinja = resolveDungeonEnemyNinja(fd.ninjaId, state.ninjas);
                      return (
                        <span
                          key={fd.ninjaId}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#231530] border border-[#c084fc]/60 text-[10.5px] font-extrabold text-[#e9d5ff]"
                        >
                          {fragNinja?.imageUrl && (
                            <img
                              src={fragNinja.imageUrl}
                              alt={fragNinja.shortName ?? fragNinja.name}
                              className="w-3.5 h-3.5 rounded-[2px] object-cover border border-[#c084fc]/70"
                            />
                          )}
                          <span>
                            {Math.round(fd.chance * 100)}% {fd.label}
                          </span>
                        </span>
                      );
                    })}
                    {detailStage.itemDrops?.map((idrop) => {
                      const stoneDef = getChakraStoneById(idrop.itemKey);
                      const isIceMirror = idrop.itemKey === 'ice-mirror';
                      const isSingleSharingan = idrop.itemKey === 'single-sharingan';
                      const isShukakuEssence = idrop.itemKey === 'shukaku-essence';
                      const isSand = idrop.itemKey === 'sand';
                      const isSealOfOrochimaru = idrop.itemKey === 'seal-of-orochimaru';
                      const isBloodlineStone = idrop.itemKey === 'bloodline-stone';
                      return (
                        <span
                          key={idrop.itemKey}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#2b1a09] border text-[10.5px] font-extrabold text-[#fde68a]"
                          style={
                            stoneDef
                              ? { borderColor: stoneDef.colors.main, color: stoneDef.colors.light }
                              : isBloodlineStone
                                ? { borderColor: '#e11d48', color: '#fecdd3', backgroundColor: '#2b0812' }
                                : isIceMirror
                                  ? { borderColor: '#38bdf8', color: '#bae6fd', backgroundColor: '#0c1b2a' }
                                  : isSingleSharingan
                                    ? { borderColor: '#ef4444', color: '#fecaca', backgroundColor: '#2a0a0a' }
                                    : isShukakuEssence
                                      ? { borderColor: '#f59e0b', color: '#fde68a', backgroundColor: '#2b1708' }
                                      : isSand
                                        ? { borderColor: '#eab308', color: '#fef08a', backgroundColor: '#261c09' }
                                        : isSealOfOrochimaru
                                          ? { borderColor: '#a855f7', color: '#f3e8ff', backgroundColor: '#231036' }
                                          : { borderColor: 'rgba(245, 158, 11, 0.7)' }
                          }
                        >
                          {stoneDef ? (
                            <ChakraStoneIcon tier={stoneDef.tier} className="w-3.5 h-3.5" />
                          ) : isBloodlineStone ? (
                            <BloodlineStoneIcon className="w-3.5 h-3.5 rounded-[2px]" />
                          ) : isIceMirror ? (
                            <img
                              src="/assets/aistudio/image_dfde8081.png"
                              alt="Ice Mirror"
                              className="w-3.5 h-3.5 rounded-[2px] object-cover"
                            />
                          ) : isSingleSharingan ? (
                            <img
                              src="/assets/aistudio/image_ae37c13f.png"
                              alt="Single Sharingan"
                              className="w-3.5 h-3.5 rounded-[2px] object-cover"
                            />
                          ) : isShukakuEssence ? (
                            <ShukakuEssenceIcon className="w-3.5 h-3.5 rounded-[2px]" />
                          ) : isSand ? (
                            <SandIcon className="w-3.5 h-3.5 rounded-[2px]" />
                          ) : isSealOfOrochimaru ? (
                            <SealOfOrochimaruIcon className="w-3.5 h-3.5 rounded-[2px]" />
                          ) : null}
                          <span>
                            {Math.round(idrop.chance * 100)}% {idrop.label}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {(() => {
                const { unlocked: detailUnlocked } = isDungeonStageUnlocked(
                  detailStage.key,
                  starsMap
                );
                return (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!detailUnlocked || (starsMap[detailStage.key] ?? 0) < 1 || state.stamina < detailStage.stamina * 3}
                      onClick={() => {
                        triggerSweep(detailStage, 3);
                        setDetailStage(null);
                      }}
                      className="gold-action-btn rounded py-2 font-extrabold"
                    >
                      Sweep ×3
                    </button>
                    <button
                      type="button"
                      disabled={!detailUnlocked || state.stamina < detailStage.stamina}
                      onClick={() => {
                        triggerAttack(detailStage);
                        setDetailStage(null);
                      }}
                      className="crimson-action-btn rounded py-2 font-extrabold flex items-center justify-center gap-1"
                    >
                      <Swords className="w-3.5 h-3.5" /> Battle Now
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import {
  ActiveSkillEntry,
  BloodlineId,
  ChakraStoneId,
  DamageType,
  Ninja,
  OwnedActiveSkillState,
  OwnedPassiveSkillState,
  PassiveSkillEntry,
  PassiveSkillTrigger,
  PassiveSlotState,
  PassiveStatBonusKey,
  SkillIconKey,
} from '../types/game';
import { BLOODLINE_BY_ID, normalizeBloodlineSlots } from './bloodlineData';

export const MAX_UNIQUE_SKILL_LEVEL = 100;
export const MAX_ACTIVE_SKILL_LEVEL = 100;
export const MAX_PASSIVE_SKILL_LEVEL = 100;

export interface ChakraStoneDef {
  id: ChakraStoneId;
  tier: number;
  name: string;
  category: 'Progression';
  levelRangeLabel: string;
  description: string;
  colors: {
    light: string;
    main: string;
    dark: string;
    rim: string;
    glow: string;
  };
}

export const CHAKRA_STONES: ChakraStoneDef[] = [
  {
    id: 'chakra_stone_1',
    tier: 1,
    name: 'Chakra Stone 1',
    category: 'Progression',
    levelRangeLabel: 'Lv. 1–10',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.1 a Lv.11',
    colors: { light: '#bbf7d0', main: '#22c55e', dark: '#14532d', rim: '#86efac', glow: 'rgba(34,197,94,0.55)' },
  },
  {
    id: 'chakra_stone_2',
    tier: 2,
    name: 'Chakra Stone 2',
    category: 'Progression',
    levelRangeLabel: 'Lv. 11–20',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.11 a Lv.21',
    colors: { light: '#cffafe', main: '#06b6d4', dark: '#164e63', rim: '#67e8f9', glow: 'rgba(6,182,212,0.55)' },
  },
  {
    id: 'chakra_stone_3',
    tier: 3,
    name: 'Chakra Stone 3',
    category: 'Progression',
    levelRangeLabel: 'Lv. 21–30',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.21 a Lv.31',
    colors: { light: '#dbeafe', main: '#3b82f6', dark: '#1e3a8a', rim: '#93c5fd', glow: 'rgba(59,130,246,0.55)' },
  },
  {
    id: 'chakra_stone_4',
    tier: 4,
    name: 'Chakra Stone 4',
    category: 'Progression',
    levelRangeLabel: 'Lv. 31–40',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.31 a Lv.41',
    colors: { light: '#e0e7ff', main: '#6366f1', dark: '#312e81', rim: '#a5b4fc', glow: 'rgba(99,102,241,0.55)' },
  },
  {
    id: 'chakra_stone_5',
    tier: 5,
    name: 'Chakra Stone 5',
    category: 'Progression',
    levelRangeLabel: 'Lv. 41–50',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.41 a Lv.51',
    colors: { light: '#f3e8ff', main: '#a855f7', dark: '#581c87', rim: '#d8b4fe', glow: 'rgba(168,85,247,0.55)' },
  },
  {
    id: 'chakra_stone_6',
    tier: 6,
    name: 'Chakra Stone 6',
    category: 'Progression',
    levelRangeLabel: 'Lv. 51–60',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.51 a Lv.61',
    colors: { light: '#fce7f3', main: '#ec4899', dark: '#831843', rim: '#f9a8d4', glow: 'rgba(236,72,153,0.55)' },
  },
  {
    id: 'chakra_stone_7',
    tier: 7,
    name: 'Chakra Stone 7',
    category: 'Progression',
    levelRangeLabel: 'Lv. 61–70',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.61 a Lv.71',
    colors: { light: '#ffedd5', main: '#f97316', dark: '#7c2d12', rim: '#fdba74', glow: 'rgba(249,115,22,0.55)' },
  },
  {
    id: 'chakra_stone_8',
    tier: 8,
    name: 'Chakra Stone 8',
    category: 'Progression',
    levelRangeLabel: 'Lv. 71–80',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.71 a Lv.81',
    colors: { light: '#fee2e2', main: '#dc2626', dark: '#7f1d1d', rim: '#fca5a5', glow: 'rgba(220,38,38,0.6)' },
  },
  {
    id: 'chakra_stone_9',
    tier: 9,
    name: 'Chakra Stone 9',
    category: 'Progression',
    levelRangeLabel: 'Lv. 81–90',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.81 a Lv.91',
    colors: { light: '#fef9c3', main: '#eab308', dark: '#713f12', rim: '#fde047', glow: 'rgba(234,179,8,0.65)' },
  },
  {
    id: 'chakra_stone_10',
    tier: 10,
    name: 'Chakra Stone 10',
    category: 'Progression',
    levelRangeLabel: 'Lv. 91–99',
    description: 'Materiale Progression · Potenzia Unique Skill da Lv.91 a Lv.100',
    colors: { light: '#ffffff', main: '#e2e8f0', dark: '#0f172a', rim: '#fde047', glow: 'rgba(253,224,71,0.75)' },
  },
];

export function isChakraStoneId(id: string): id is ChakraStoneId {
  return CHAKRA_STONES.some((s) => s.id === id);
}

export function getChakraStoneById(id: string): ChakraStoneDef | undefined {
  return CHAKRA_STONES.find((s) => s.id === id);
}

export interface UniqueSkillUpgradeCost {
  stoneId: ChakraStoneId;
  stoneName: string;
  tier: number;
  amount: number;
  isMaxLevel: boolean;
}

export function getUniqueSkillUpgradeCost(currentLevel: number): UniqueSkillUpgradeCost {
  const safeLevel = Number.isFinite(currentLevel) ? Math.max(1, Math.floor(currentLevel)) : 1;
  if (safeLevel >= MAX_UNIQUE_SKILL_LEVEL) {
    return {
      stoneId: 'chakra_stone_10',
      stoneName: 'Chakra Stone 10',
      tier: 10,
      amount: 0,
      isMaxLevel: true,
    };
  }
  const tier = Math.floor((safeLevel - 1) / 10) + 1;
  const amount = ((safeLevel - 1) % 10) + 1;
  const stoneId = `chakra_stone_${tier}` as ChakraStoneId;
  return {
    stoneId,
    stoneName: `Chakra Stone ${tier}`,
    tier,
    amount,
    isMaxLevel: false,
  };
}

export const PASSIVE_SLOT_COSTS: [300, 1000] = [300, 1000];

export function getDefaultPassiveSlots(): PassiveSlotState[] {
  return [
    { unlocked: false, unlockCostGold: 300, skill: null },
    { unlocked: false, unlockCostGold: 1000, skill: null },
  ];
}

export function normalizePassiveSlots(
  slots?: PassiveSlotState[],
  ownedPassiveSkills?: Record<string, OwnedPassiveSkillState>
): PassiveSlotState[] {
  const defaults = getDefaultPassiveSlots();
  if (!Array.isArray(slots) || slots.length === 0) return defaults;
  const seenSkillIds = new Set<string>();
  return [0, 1].map((idx) => {
    const existing = slots[idx];
    const cost: 300 | 1000 = idx === 0 ? 300 : 1000;
    if (!existing) return { unlocked: false, unlockCostGold: cost, skill: null };
    const unlocked = Boolean(existing.unlocked);
    const catalogDef = existing.skill ? getPassiveSkillById(existing.skill.id) : undefined;
    if (!unlocked || !catalogDef || seenSkillIds.has(catalogDef.id)) {
      return { unlocked, unlockCostGold: cost, skill: null };
    }
    seenSkillIds.add(catalogDef.id);
    const sharedLevel = getOwnedPassiveSkillLevel(
      ownedPassiveSkills,
      catalogDef.id,
      existing.skill?.level ?? 1
    );
    return {
      unlocked,
      unlockCostGold: cost,
      skill: { ...catalogDef, level: sharedLevel },
    };
  });
}

export function getSkillDamagePct(basePct: number, level: number, perLevelPct = 1.1): number {
  const safeLv = Number.isFinite(level) ? level : 1;
  const lvl = Math.max(1, Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(safeLv)));
  return Number((basePct + (lvl - 1) * perLevelPct).toFixed(1));
}

export function getUniqueSkillDamagePct(basePct: number, level: number, perLevelPct = 1.1): number {
  const safeLv = Number.isFinite(level) ? level : 1;
  const lvl = Math.max(1, Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(safeLv)));
  return Number((basePct + (lvl - 1) * perLevelPct).toFixed(1));
}

export function getUniqueSkillIconKey(ninja: Ninja): SkillIconKey {
  if (ninja.id.includes('iruka') || ninja.id.includes('mizuki') || ninja.ultimateName === 'Fma Shuriken') {
    return 'fma-shuriken';
  }
  if (ninja.ultimateName === 'Lose Control') {
    return 'lose-control';
  }
  if (
    ninja.ultimateName === 'Flame Goemon' ||
    (ninja.templateId ?? ninja.id) === 'jiraiya'
  ) {
    return 'flame-goemon';
  }
  if (
    ninja.ultimateName === 'Snake Curse Seal' ||
    (ninja.templateId ?? ninja.id) === 'orochimaru'
  ) {
    return 'snake-curse-seal';
  }
  if (
    ninja.ultimateName === 'Edo Seal' ||
    (ninja.templateId ?? ninja.id) === 'edo-hashirama'
  ) {
    return 'edo-seal';
  }
  if (
    ninja.ultimateName === 'Shuriken Attack' ||
    (ninja.templateId ?? ninja.id) === 'leaf-soldier'
  ) {
    return 'shuriken-attack';
  }
  if (
    ninja.ultimateName === 'Reaper Seal' ||
    (ninja.templateId ?? ninja.id) === 'sarutobi'
  ) {
    return 'reaper-seal';
  }
  if (
    ninja.ultimateName === 'Ninjutsu Flame' ||
    (ninja.templateId ?? ninja.id) === 'itachi'
  ) {
    return 'ninjutsu-flame';
  }
  if (
    ninja.ultimateName === 'Shark Bullet' ||
    (ninja.templateId ?? ninja.id) === 'kisame'
  ) {
    return 'shark-bullet';
  }
  if (
    ninja.ultimateName === 'Strong Fist' ||
    (ninja.templateId ?? ninja.id) === 'might-guy'
  ) {
    return 'strong-fist';
  }
  if (
    ninja.ultimateName === 'Advanced Healing' ||
    (ninja.templateId ?? ninja.id) === 'tsunade'
  ) {
    return 'advanced-healing';
  }
  if (
    ninja.ultimateName === 'Bone Dance' ||
    (ninja.templateId ?? ninja.id) === 'kimimaro'
  ) {
    return 'bone-dance';
  }
  if (
    ninja.ultimateName === 'Fierce Pierce' ||
    (ninja.templateId ?? ninja.id) === 'sakon'
  ) {
    return 'fierce-pierce';
  }
  if (
    ninja.ultimateName === 'Rock Wall' ||
    (ninja.templateId ?? ninja.id) === 'jirobo'
  ) {
    return 'rock-wall';
  }
  if (
    ninja.ultimateName === 'Spider War Bow' ||
    (ninja.templateId ?? ninja.id) === 'kidomaru'
  ) {
    return 'spider-war-bow';
  }
  if (
    ninja.ultimateName === 'Demonic Flute' ||
    (ninja.templateId ?? ninja.id) === 'tayuya'
  ) {
    return 'demonic-flute';
  }
  if (
    ninja.ultimateName === 'C2' ||
    (ninja.templateId ?? ninja.id) === 'deidara'
  ) {
    return 'c2';
  }
  if (
    ninja.ultimateName === 'Red Puppet Strike' ||
    (ninja.templateId ?? ninja.id) === 'sasori'
  ) {
    return 'red-puppet-strike';
  }
  if (
    ninja.ultimateName === 'Poison Hands' ||
    (ninja.templateId ?? ninja.id) === 'chiyo'
  ) {
    return 'poison-hands';
  }
  if (
    ninja.id.includes('sasuke-uchiha') ||
    ninja.ultimateName.startsWith('Flame Shuriken')
  ) {
    return 'flame-shuriken';
  }
  if (ninja.id.includes('itachi')) return 'heart-hands';
  if (ninja.id.includes('deva')) return 'shinra-tensei';
  if (ninja.ultimateName === 'Demon Fox Chakra') {
    return 'demon-fox-chakra';
  }
  if (
    ninja.id.includes('naruto') ||
    ninja.ultimateName === 'Shadow Clone' ||
    ninja.ultimateName === 'Multi Shadow Clone'
  ) {
    return 'shadow-clone';
  }
  if (ninja.ultimateName === 'Chidori II') return 'chidori-2';
  if (ninja.ultimateName === 'Chidori') return 'kakashi-chidori';
  if (ninja.id.includes('kakashi') || ninja.ultimateName === 'Lighting cut') return 'chidori';
  if (ninja.id.includes('zabuza') || ninja.ultimateName === 'Great Waterfall') return 'great-waterfall';
  if (
    ninja.id.includes('haku') ||
    ninja.ultimateName === 'Mirror Ice' ||
    ninja.ultimateName === 'Death Mirror'
  ) {
    return 'mirror-ice';
  }
  if (ninja.id.includes('minato')) return 'rasengan';
  if (ninja.id.includes('sasuke') || ninja.id.includes('shadow')) return 'chidori';
  if (ninja.id.includes('jiraiya')) return 'fireball';
  if (ninja.ultimateName === 'Healing Principle') {
    return 'healing-principle';
  }
  if (
    ninja.id.includes('tsunade') ||
    ninja.id.includes('sakura') ||
    ninja.ultimateName === 'Healing Hands' ||
    ninja.ultimateName === 'Protective Healing'
  ) {
    return 'mystical-palm';
  }
  if (ninja.id.includes('neji') || ninja.ultimateName === 'Taijutsu punch') {
    return 'taijutsu-punch';
  }
  if (ninja.id.includes('kiba') || ninja.ultimateName === 'Taijutsu Line') {
    return 'taijutsu-line';
  }
  if (ninja.id.includes('temari') || ninja.ultimateName === 'Wind Cut') {
    return 'wind-cut';
  }
  if (ninja.id.includes('hinata') || ninja.ultimateName === 'Gentle Fist') {
    return 'gentle-fist';
  }
  if (ninja.id.includes('rock-lee') || ninja.ultimateName === 'Taijutsu power kick') {
    return 'taijutsu-power-kick';
  }
  if (ninja.id.includes('kankuro') || ninja.ultimateName === 'Puppet Strike') {
    return 'puppet-strike';
  }
  if (
    ninja.ultimateName === 'Great Cursed Sand' ||
    ((ninja.templateId ?? ninja.id) === 'gaara-iii' &&
      ninja.ultimateName !== 'Cursed Sand' &&
      ninja.ultimateName !== 'Sand Storm')
  ) {
    return 'great-cursed-sand';
  }
  if (
    ninja.ultimateName === 'Cursed Sand' ||
    ((ninja.templateId ?? ninja.id) === 'gaara-ii' && ninja.ultimateName !== 'Sand Storm')
  ) {
    return 'cursed-sand';
  }
  if (ninja.id.includes('gaara') || ninja.ultimateName === 'Sand Storm') {
    return 'sand-storm';
  }
  if (ninja.id.includes('dosu') || ninja.ultimateName === 'Sound Pierce') {
    return 'sound-pierce';
  }
  if (ninja.id.includes('zaku') || ninja.ultimateName === 'Sound Wave') {
    return 'sound-wave';
  }
  if (
    (ninja.templateId ?? ninja.id) === 'kin' ||
    (ninja.templateId ?? ninja.id).startsWith('kin-') ||
    ninja.ultimateName === 'Sound Attack'
  ) {
    return 'sound-attack';
  }
  if (ninja.id.includes('kabuto') || ninja.ultimateName === 'Chakra Kunai') {
    return 'chakra-kunai';
  }
  return 'tsukuyomi';
}

export function getUniqueSkillDamageType(ninja: Ninja): DamageType {
  if (ninja.ultimateName === 'Great Cursed Sand') return 'Ninjutsu';
  if (ninja.ultimateName === 'Lose Control') return 'Taijutsu';
  if (ninja.ultimateName === 'Flame Goemon') return 'Ninjutsu';
  if (ninja.ultimateName === 'Snake Curse Seal') return 'Ninjutsu';
  if (ninja.ultimateName === 'Edo Seal') return 'Ninjutsu';
  if (ninja.ultimateName === 'Chidori II') return 'Ninjutsu';
  if (ninja.ultimateName === 'Chidori') return 'Ninjutsu';
  if (ninja.ultimateName === 'Shuriken Attack') return 'Ninjutsu';
  if (ninja.ultimateName === 'Reaper Seal') return 'Ninjutsu';
  if (ninja.ultimateName === 'Ninjutsu Flame') return 'Ninjutsu';
  if (ninja.ultimateName === 'Shark Bullet') return 'Ninjutsu';
  if (ninja.ultimateName === 'Strong Fist') return 'Taijutsu';
  if (ninja.ultimateName === 'Advanced Healing') return 'Ninjutsu';
  if (ninja.ultimateName === 'Bone Dance') return 'Taijutsu';
  if (ninja.ultimateName === 'Fierce Pierce') return 'Taijutsu';
  if (ninja.ultimateName === 'Rock Wall') return 'Taijutsu';
  if (ninja.ultimateName === 'Spider War Bow') return 'Ninjutsu';
  if (ninja.ultimateName === 'Demonic Flute') return 'Ninjutsu';
  if (ninja.ultimateName === 'C2') return 'Ninjutsu';
  if (ninja.ultimateName === 'Red Puppet Strike') return 'Taijutsu';
  if (ninja.ultimateName === 'Poison Hands') return 'Ninjutsu';
  if (ninja.ultimateName === 'Healing Principle') return 'Taijutsu';
  if (ninja.uniqueDamageType) return ninja.uniqueDamageType;
  const id = (ninja.templateId ?? ninja.id).toLowerCase();
  if (id === 'itachi' || id.startsWith('itachi__')) return 'Ninjutsu';
  if (id === 'tsunade' || id.startsWith('tsunade__')) return 'Ninjutsu';
  if (id.includes('itachi')) return 'Genjutsu';
  if (
    id.includes('naruto') ||
    id.includes('sasuke') ||
    id.includes('sakura') ||
    id.includes('kakashi') ||
    id.includes('haku') ||
    id.includes('kiba') ||
    id.includes('temari') ||
    id.includes('gaara') ||
    id.includes('dosu') ||
    id.includes('zaku') ||
    id === 'kin' ||
    id.startsWith('kin-') ||
    id.includes('kabuto') ||
    id.includes('deva') ||
    id.includes('jiraiya') ||
    id.includes('orochimaru') ||
    id.includes('sarutobi') ||
    id.includes('kisame') ||
    id.includes('deidara') ||
    id.includes('chiyo')
  ) {
    return 'Ninjutsu';
  }
  return 'Taijutsu';
}

export function getCursedSandAbsorbFactor(level: number): number {
  const safeLv = Number.isFinite(level) ? level : 1;
  const lvl = Math.max(1, Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(safeLv)));
  return Number((0.25 + (lvl - 1) * 0.02).toFixed(2));
}

export interface UniqueSkillConfig {
  baseDmgPct: number;
  perLevelPct: number;
  damageType: DamageType;
  targeting: 'all' | 'single-random' | 'front-row' | 'opposite';
  healBase?: number;
  healPerLevel?: number;
  dodgeBase?: number;
  dodgePerLevel?: number;
}

export function getUniqueSkillConfig(ninja?: Ninja | null): UniqueSkillConfig {
  if (!ninja) {
    return { baseDmgPct: 110, perLevelPct: 1.1, damageType: 'Taijutsu', targeting: 'all' };
  }
  const id = (ninja.templateId ?? ninja.id).toLowerCase();
  if (
    id === 'iruka' ||
    id === 'mizuki' ||
    id.startsWith('iruka-') ||
    id.startsWith('mizuki-') ||
    ninja.ultimateName === 'Fma Shuriken'
  ) {
    return {
      baseDmgPct: 120,
      perLevelPct: 0.5,
      damageType: 'Taijutsu',
      targeting: 'single-random',
    };
  }
  if (ninja.ultimateName === 'Lose Control') {
    return {
      baseDmgPct: 350,
      perLevelPct: 2.0,
      damageType: 'Taijutsu',
      targeting: 'single-random',
      dodgeBase: 100,
      dodgePerLevel: 3,
    };
  }
  if (ninja.ultimateName === 'Flame Shuriken II: Sharingan') {
    return {
      baseDmgPct: 120,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
      dodgeBase: 15,
      dodgePerLevel: 1,
    };
  }
  if (id.includes('sasuke-uchiha') || ninja.ultimateName === 'Flame Shuriken') {
    return {
      baseDmgPct: 110,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  if (ninja.ultimateName === 'Demon Fox Chakra') {
    return {
      baseDmgPct: 150,
      perLevelPct: 3.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    id.includes('naruto') ||
    ninja.ultimateName === 'Shadow Clone' ||
    ninja.ultimateName === 'Multi Shadow Clone'
  ) {
    return {
      baseDmgPct: 110,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (ninja.ultimateName === 'Chidori II') {
    return {
      baseDmgPct: 150,
      perLevelPct: 3.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  if (ninja.ultimateName === 'Chidori') {
    return {
      baseDmgPct: 180,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (id === 'kakashi' || id.startsWith('kakashi-') || ninja.ultimateName === 'Lighting cut') {
    return {
      baseDmgPct: 150,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (id === 'zabuza' || id.startsWith('zabuza-') || ninja.ultimateName === 'Great Waterfall') {
    return {
      baseDmgPct: 110,
      perLevelPct: 2.0,
      damageType: 'Taijutsu',
      targeting: 'front-row',
    };
  }
  if (ninja.ultimateName === 'Death Mirror') {
    return {
      baseDmgPct: 130,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (id === 'haku' || id.startsWith('haku-') || ninja.ultimateName === 'Mirror Ice') {
    return {
      baseDmgPct: 120,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  if (ninja.ultimateName === 'Healing Principle') {
    return {
      baseDmgPct: 150,
      perLevelPct: 3.0,
      damageType: 'Taijutsu',
      targeting: 'front-row',
    };
  }
  if (ninja.ultimateName === 'Protective Healing') {
    return {
      baseDmgPct: 120,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
      healBase: 75,
      healPerLevel: 10,
    };
  }
  if (id === 'sakura' || id.startsWith('sakura-') || ninja.ultimateName === 'Healing Hands') {
    return {
      baseDmgPct: 110,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
      healBase: 50,
      healPerLevel: 5,
    };
  }
  if (id === 'neji' || id.startsWith('neji-') || ninja.ultimateName === 'Taijutsu punch') {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'all',
    };
  }
  if (id === 'kiba' || id.startsWith('kiba-') || ninja.ultimateName === 'Taijutsu Line') {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  if (id === 'temari' || id.startsWith('temari-') || ninja.ultimateName === 'Wind Cut') {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (id === 'hinata' || id.startsWith('hinata-') || ninja.ultimateName === 'Gentle Fist') {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'all',
    };
  }
  if (id === 'rock-lee' || id.startsWith('rock-lee-') || ninja.ultimateName === 'Taijutsu power kick') {
    return {
      baseDmgPct: 220,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'opposite',
    };
  }
  if (id === 'kankuro' || id.startsWith('kankuro-') || ninja.ultimateName === 'Puppet Strike') {
    return {
      baseDmgPct: 130,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'front-row',
    };
  }
  if (
    ninja.ultimateName === 'Great Cursed Sand' ||
    (id === 'gaara-iii' && ninja.ultimateName !== 'Cursed Sand' && ninja.ultimateName !== 'Sand Storm')
  ) {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Cursed Sand' ||
    (id === 'gaara-ii' && ninja.ultimateName !== 'Sand Storm')
  ) {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Sand Storm' ||
    id === 'gaara' ||
    (id.startsWith('gaara-') && id !== 'gaara-ii' && id !== 'gaara-iii')
  ) {
    return {
      baseDmgPct: 120,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (id === 'dosu' || id.startsWith('dosu-') || ninja.ultimateName === 'Sound Pierce') {
    return {
      baseDmgPct: 180,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (id === 'zaku' || id.startsWith('zaku-') || ninja.ultimateName === 'Sound Wave') {
    return {
      baseDmgPct: 180,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (id === 'kin' || id.startsWith('kin-') || ninja.ultimateName === 'Sound Attack') {
    return {
      baseDmgPct: 180,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (id === 'kabuto' || id.startsWith('kabuto-') || ninja.ultimateName === 'Chakra Kunai') {
    return {
      baseDmgPct: 140,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (
    ninja.ultimateName === 'Flame Goemon' ||
    id === 'jiraiya' ||
    id.startsWith('jiraiya__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Snake Curse Seal' ||
    id === 'orochimaru' ||
    id.startsWith('orochimaru__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 3.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Edo Seal' ||
    id === 'edo-hashirama' ||
    id.startsWith('edo-hashirama__')
  ) {
    return {
      baseDmgPct: 100,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Shuriken Attack' ||
    id === 'leaf-soldier' ||
    id.startsWith('leaf-soldier__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Reaper Seal' ||
    id === 'sarutobi' ||
    id.startsWith('sarutobi__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (
    ninja.ultimateName === 'Ninjutsu Flame' ||
    id === 'itachi' ||
    id.startsWith('itachi__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (
    ninja.ultimateName === 'Shark Bullet' ||
    id === 'kisame' ||
    id.startsWith('kisame__')
  ) {
    return {
      baseDmgPct: 120,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Strong Fist' ||
    id === 'might-guy' ||
    id.startsWith('might-guy__')
  ) {
    return {
      baseDmgPct: 180,
      perLevelPct: 5.0,
      damageType: 'Taijutsu',
      targeting: 'front-row',
    };
  }
  if (
    ninja.ultimateName === 'Advanced Healing' ||
    id === 'tsunade' ||
    id.startsWith('tsunade__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'all',
      healBase: 300,
      healPerLevel: 150,
    };
  }
  if (
    ninja.ultimateName === 'Bone Dance' ||
    id === 'kimimaro' ||
    id.startsWith('kimimaro__')
  ) {
    return {
      baseDmgPct: 120,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Fierce Pierce' ||
    id === 'sakon' ||
    id.startsWith('sakon__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'front-row',
    };
  }
  if (
    ninja.ultimateName === 'Rock Wall' ||
    id === 'jirobo' ||
    id.startsWith('jirobo__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'opposite',
    };
  }
  if (
    ninja.ultimateName === 'Spider War Bow' ||
    id === 'kidomaru' ||
    id.startsWith('kidomaru__')
  ) {
    return {
      baseDmgPct: 180,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'opposite',
    };
  }
  if (
    ninja.ultimateName === 'Demonic Flute' ||
    id === 'tayuya' ||
    id.startsWith('tayuya__')
  ) {
    return {
      baseDmgPct: 130,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  if (
    ninja.ultimateName === 'C2' ||
    id === 'deidara' ||
    id.startsWith('deidara__')
  ) {
    return {
      baseDmgPct: 150,
      perLevelPct: 2.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  if (
    ninja.ultimateName === 'Red Puppet Strike' ||
    id === 'sasori' ||
    id.startsWith('sasori__')
  ) {
    return {
      baseDmgPct: 135,
      perLevelPct: 1.0,
      damageType: 'Taijutsu',
      targeting: 'all',
    };
  }
  if (
    ninja.ultimateName === 'Poison Hands' ||
    id === 'chiyo' ||
    id.startsWith('chiyo__')
  ) {
    return {
      baseDmgPct: 150,
      perLevelPct: 1.0,
      damageType: 'Ninjutsu',
      targeting: 'front-row',
    };
  }
  return {
    baseDmgPct: 110,
    perLevelPct: 1.1,
    damageType: getUniqueSkillDamageType(ninja),
    targeting: 'all',
  };
}

export interface UniqueSkillOption {
  id: string;
  name: string;
  description: string;
  tagLabel: string;
  baseDmgPct: number;
  perLevelPct: number;
  damageType: DamageType;
  iconKey: SkillIconKey;
  targeting: 'all' | 'single-random' | 'front-row' | 'opposite';
  healBase?: number;
  healPerLevel?: number;
  dodgeBase?: number;
  dodgePerLevel?: number;
  requiredEvolutionStage: number;
}

export const NARUTO_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-naruto-1',
  name: 'Shadow Clone',
  description:
    'Deals 110% Ninjutsu damage to all enemies, then summons 1 Clone (50%), 2 Clones (37.5%), or 3 Clones (12.5%) for 3 turns (+15% base T.ATK per clone). +1% skill damage per level.',
  tagLabel: 'Standard',
  baseDmgPct: 110,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'shadow-clone',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const NARUTO_STAGE_2_UNIQUE: UniqueSkillOption = {
  id: 'unique-naruto-2',
  name: 'Multi Shadow Clone',
  description:
    'Deals 110% Ninjutsu damage to all enemies, summons 1–3 Clones on self for 3 turns (+15% base T.ATK/clone), and has a 20% chance per living ally (excluding self) to grant 1 Clone (+15% base T.ATK) for 3 turns. +1% skill damage per level.',
  tagLabel: 'Naruto II',
  baseDmgPct: 110,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'shadow-clone',
  targeting: 'all',
  requiredEvolutionStage: 2,
};

export const NARUTO_STAGE_3_UNIQUE: UniqueSkillOption = {
  id: 'unique-naruto-3',
  name: 'Demon Fox Chakra',
  description:
    "Deals Ninjutsu damage equal to 150% of N.ATK to all enemies and inflicts Burn on 1 random hit target for 5 turns (dealing 5% of the target's Max HP at the start of each of its turns). Grants himself 1 Taijutsu Shield for 3 turns and a Heal Buff for 5 turns, recovering 10% of his Max HP per turn (does not heal if defeated; reapplying Taijutsu Shield or Heal Buff does not stack and keeps the highest charges/heal and duration in its original FIFO position). Berserk Risk: Has a 45% chance upon casting to lose control and unleash the attack (and Burn) on his own living allies instead (excluding himself). +3% skill damage per level.",
  tagLabel: 'Naruto III',
  baseDmgPct: 150,
  perLevelPct: 3.0,
  damageType: 'Ninjutsu',
  iconKey: 'demon-fox-chakra',
  targeting: 'all',
  requiredEvolutionStage: 3,
};

export const SASUKE_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-sasuke-1',
  name: 'Flame Shuriken',
  description:
    'Deals 110% Ninjutsu damage to front-row enemies and inflicts Burn for 3 turns (25% N.ATK DoT per turn). +1% skill damage per level.',
  tagLabel: 'Standard',
  baseDmgPct: 110,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'flame-shuriken',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const SASUKE_STAGE_2_UNIQUE: UniqueSkillOption = {
  id: 'unique-sasuke-2',
  name: 'Flame Shuriken II: Sharingan',
  description:
    "Deals 120% Ninjutsu damage to front-row enemies, inflicts Burn for 3 turns (25% caster's N.ATK at turn start), and increases own Dodge by +15 (+1/level) for 2 turns. +1% skill damage per level.",
  tagLabel: 'Sasuke II',
  baseDmgPct: 120,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'flame-shuriken',
  targeting: 'front-row',
  requiredEvolutionStage: 2,
};

export const SASUKE_STAGE_3_UNIQUE: UniqueSkillOption = {
  id: 'unique-sasuke-3',
  name: 'Lose Control',
  description:
    "Deals 350% Taijutsu damage to 1 random living enemy and inflicts Burn on hit for 2 turns (50% of caster's final N.ATK per turn; resolves at turn start in pure FIFO order). Always grants +100 Dodge for 2 turns upon casting (does not stack, resets duration to 2 turns). +2% skill damage and +3 Dodge per level.",
  tagLabel: 'Sasuke III',
  baseDmgPct: 350,
  perLevelPct: 2.0,
  damageType: 'Taijutsu',
  iconKey: 'lose-control',
  targeting: 'single-random',
  dodgeBase: 100,
  dodgePerLevel: 3,
  requiredEvolutionStage: 3,
};

export const SAKURA_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-sakura-1',
  name: 'Healing Hands',
  description:
    'Deals 110% Ninjutsu damage to all enemies, then grants Heal Buff to all living allies for 2 turns (heals 50 HP/turn, +5 HP/level; resolves at turn start in pure FIFO chronological order with DoTs; reapplying does not stack and keeps the highest heal/turn and duration in its original FIFO position). +1% skill damage per level.',
  tagLabel: 'Standard',
  baseDmgPct: 110,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'mystical-palm',
  targeting: 'all',
  healBase: 50,
  healPerLevel: 5,
  requiredEvolutionStage: 1,
};

export const SAKURA_STAGE_2_UNIQUE: UniqueSkillOption = {
  id: 'unique-sakura-2',
  name: 'Protective Healing',
  description:
    'Deals 120% Ninjutsu damage to all enemies, then grants Heal Buff to all living allies for 2 turns (heals 75 HP/turn, +10 HP/level; resolves at turn start in pure FIFO chronological order with DoTs; reapplying does not stack and keeps the highest heal/turn and duration in its original FIFO position). +2% skill damage per level.',
  tagLabel: 'Sakura II',
  baseDmgPct: 120,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'mystical-palm',
  targeting: 'all',
  healBase: 75,
  healPerLevel: 10,
  requiredEvolutionStage: 2,
};

export const SAKURA_STAGE_3_UNIQUE: UniqueSkillOption = {
  id: 'healing-principle',
  name: 'Healing Principle',
  description:
    'Infligge 150% di danno Taijutsu ai nemici in Front Row (fallback su Back Row se vuota; +3% per livello). Al lancio (sempre, purché sopravviva a eventuali Reflect): rimuove Burn, Weakness, Poison e Shock da tutti gli alleati vivi (inclusa sé); si cura istantaneamente del 100% del proprio N.ATK effettivo (+2% per livello, solo HP); applica Heal Buff a tutti gli alleati vivi per 1 turno pari al 100% del proprio N.ATK effettivo (+2% per livello); ottiene 1 carica di Ninjutsu Shield per 2 turni.',
  tagLabel: 'Sakura III',
  baseDmgPct: 150,
  perLevelPct: 3.0,
  damageType: 'Taijutsu',
  iconKey: 'healing-principle',
  targeting: 'front-row',
  requiredEvolutionStage: 3,
};

export const HAKU_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-haku-1',
  name: 'Mirror Ice',
  description:
    'Deals Ninjutsu damage equal to 120% of N.ATK to the front row and grants himself a Taijutsu Shield for 2 turns. The shield blocks the damage of the next 1 Taijutsu attack that hits him (Normal Attack or Taijutsu Skill), reducing its damage to 0 (secondary effects still apply; if missed, the shield is not consumed; reapplying does not stack and keeps the highest charges and duration in its original FIFO position).',
  tagLabel: 'Standard',
  baseDmgPct: 120,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'mirror-ice',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const HAKU_STAGE_2_UNIQUE: UniqueSkillOption = {
  id: 'unique-haku-2',
  name: 'Death Mirror',
  description:
    'Deals Ninjutsu damage equal to 130% of N.ATK to all enemies and has a 25% chance to Stun each hit enemy in the front row for 1 turn. Also grants himself 3 Taijutsu Shields for 3 turns. Increases damage by 2% and Stun chance by 0.15% per level.',
  tagLabel: 'Haku II',
  baseDmgPct: 130,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'mirror-ice',
  targeting: 'all',
  requiredEvolutionStage: 2,
};

export const NEJI_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-neji-1',
  name: 'Taijutsu punch',
  description:
    'Deal 140% Taijutsu damage to all enemies and gain 1 Taijutsu Shield for 1 turn.',
  tagLabel: 'Standard',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'taijutsu-punch',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const KIBA_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-kiba-1',
  name: 'Taijutsu Line',
  description: 'Deal 140% Ninjutsu damage to Front Row enemies.',
  tagLabel: 'Standard',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'taijutsu-line',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const TEMARI_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-temari-1',
  name: 'Wind Cut',
  description: 'Deal 140% Ninjutsu damage to all enemies.',
  tagLabel: 'Standard',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'wind-cut',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const HINATA_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-hinata-1',
  name: 'Gentle Fist',
  description: 'Deal 140% Taijutsu damage to all enemies.',
  tagLabel: 'Standard',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'gentle-fist',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const ROCK_LEE_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-rock-lee-1',
  name: 'Taijutsu power kick',
  description: 'Deal 220% Taijutsu damage to a single enemy.',
  tagLabel: 'Standard',
  baseDmgPct: 220,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'taijutsu-power-kick',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const KANKURO_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-kankuro-1',
  name: 'Puppet Strike',
  description:
    'Deal 130% Taijutsu damage to Front Row enemies with a 20% chance to Stun for 2 turns.',
  tagLabel: 'Standard',
  baseDmgPct: 130,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'puppet-strike',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const GAARA_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-gaara-1',
  name: 'Sand Storm',
  description:
    'Deal 120% Ninjutsu damage to all enemies and gain 3 Taijutsu Shields for 2 turns.',
  tagLabel: 'Standard',
  baseDmgPct: 120,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'sand-storm',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const CURSED_SAND_UNIQUE: UniqueSkillOption = {
  id: 'unique-gaara-2',
  name: 'Cursed Sand',
  description:
    'Deal 140% Ninjutsu damage to all enemies. 20% chance to Stun for 2 turns. Gain 1 Taijutsu Shield for 4 turns and Absorb Armor equal to 25% Max HP (+2% per level).',
  tagLabel: 'Gaara II',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'cursed-sand',
  targeting: 'all',
  requiredEvolutionStage: 2,
};

export const GREAT_CURSED_SAND_UNIQUE: UniqueSkillOption = {
  id: 'great-cursed-sand',
  name: 'Great Cursed Sand',
  description:
    'Infligge 140% danno Ninjutsu a tutti i nemici vivi (20% Stun per 2 turni on-hit). Ottiene 1 Taijutsu Shield per 4 turni e Absorb Armor pari al 25% Max HP (+2% per livello). Tiro unico 80% per la squadra: applica 1 Ninjutsu Shield per 3 turni a tutti gli alleati vivi (incluso Gaara III).',
  tagLabel: 'Gaara III',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'great-cursed-sand',
  targeting: 'all',
  requiredEvolutionStage: 3,
};

export const DOSU_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-dosu-1',
  name: 'Sound Pierce',
  description:
    'Deal 180% Ninjutsu damage to a single enemy with a 15% chance to Stun for 2 turns.',
  tagLabel: 'Standard',
  baseDmgPct: 180,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'sound-pierce',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const ZAKU_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-zaku-1',
  name: 'Sound Wave',
  description:
    'Deal 180% Ninjutsu damage to a single enemy with a 15% chance to Stun for 2 turns.',
  tagLabel: 'Standard',
  baseDmgPct: 180,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'sound-wave',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const KIN_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-kin-1',
  name: 'Sound Attack',
  description:
    'Deal 180% Ninjutsu damage to a single enemy with a 15% chance to Stun for 2 turns.',
  tagLabel: 'Standard',
  baseDmgPct: 180,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'sound-attack',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const KABUTO_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-kabuto-1',
  name: 'Chakra Kunai',
  description: 'Deal 140% Ninjutsu damage to a single enemy.',
  tagLabel: 'Standard',
  baseDmgPct: 140,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'chakra-kunai',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const JIRAIYA_FLAME_GOEMON_UNIQUE: UniqueSkillOption = {
  id: 'flame-goemon',
  name: 'Flame Goemon',
  description:
    "Deals 130% Ninjutsu damage to all living enemies (+2% per level). Always grants 1 Ninjutsu Shield for 2 turns to all living Front Row allies (Back Row fallback if Front Row is empty). 20% chance to inflict Burn for 2 turns on all living enemies (50% of caster's effective N.ATK per turn).",
  tagLabel: 'Jiraiya',
  baseDmgPct: 130,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'flame-goemon',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const OROCHIMARU_SNAKE_CURSE_SEAL_UNIQUE: UniqueSkillOption = {
  id: 'snake-curse-seal',
  name: 'Snake Curse Seal',
  description:
    'Deals 130% Ninjutsu damage to all living enemies (+3% per level). On hit (100%), inflicts Seal for 2 turns, blocking the target from casting its Unique Skill while still allowing Active Skills and Normal Attacks (Wrath is preserved).',
  tagLabel: 'Orochimaru',
  baseDmgPct: 130,
  perLevelPct: 3.0,
  damageType: 'Ninjutsu',
  iconKey: 'snake-curse-seal',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const EDO_HASHIRAMA_EDO_SEAL_UNIQUE: UniqueSkillOption = {
  id: 'edo-seal',
  name: 'Edo Seal',
  description:
    'Deals 100% Ninjutsu damage to all living enemies (+2% per level). Always grants self 2 Taijutsu Shields and 1 Ninjutsu Shield, each lasting 1 own turn.',
  tagLabel: 'Edo Hashirama',
  baseDmgPct: 100,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'edo-seal',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const KAKASHI_STAGE_1_UNIQUE: UniqueSkillOption = {
  id: 'unique-kakashi-1',
  name: 'Lighting cut',
  description:
    'Deals 150% Ninjutsu damage to the opposite living enemy (nearest fallback), with a 30% chance on hit to inflict Stun for 1 turn. +2% skill damage per level.',
  tagLabel: 'Standard',
  baseDmgPct: 150,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'chidori',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const KAKASHI_STAGE_2_UNIQUE: UniqueSkillOption = {
  id: 'chidori',
  name: 'Chidori',
  description:
    'Deals 180% Ninjutsu damage to the opposite living enemy (nearest fallback), with a 40% chance on hit to inflict Stun for 1 target turn. +2% skill damage per level.',
  tagLabel: 'Kakashi II',
  baseDmgPct: 180,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'kakashi-chidori',
  targeting: 'opposite',
  requiredEvolutionStage: 2,
};

export const KAKASHI_STAGE_3_UNIQUE: UniqueSkillOption = {
  id: 'chidori-2',
  name: 'Chidori II',
  description:
    'Infligge 150% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +3% per livello). On-Hit (100%) sui bersagli sopravvissuti nella fila colpita: applica Stun per 1 turno. Al lancio, su tutti gli altri nemici vivi (controllo Hit vs Dodge indipendente): applica Shock per 2 turni pari al 50% del proprio N.ATK (+1% per livello, 15% Stun per 1 turno a ogni tick).',
  tagLabel: 'Kakashi III',
  baseDmgPct: 150,
  perLevelPct: 3.0,
  damageType: 'Ninjutsu',
  iconKey: 'chidori-2',
  targeting: 'front-row',
  requiredEvolutionStage: 3,
};

export const LEAF_SOLDIER_SHURIKEN_ATTACK_UNIQUE: UniqueSkillOption = {
  id: 'shuriken-attack',
  name: 'Shuriken Attack',
  description: 'Deals 130% Ninjutsu damage to all living enemies (+1% per level).',
  tagLabel: 'Leaf Soldier',
  baseDmgPct: 130,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'shuriken-attack',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const SARUTOBI_REAPER_SEAL_UNIQUE: UniqueSkillOption = {
  id: 'reaper-seal',
  name: 'Reaper Seal',
  description:
    'Deals 130% Ninjutsu damage to the opposite living enemy (nearest fallback; +1% per level). On hit (100%), inflicts Seal for 3 turns if the target survives. Always inflicts Seal on self for 2 turns upon casting.',
  tagLabel: 'Sarutobi',
  baseDmgPct: 130,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'reaper-seal',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const ITACHI_NINJUTSU_FLAME_UNIQUE: UniqueSkillOption = {
  id: 'ninjutsu-flame',
  name: 'Ninjutsu Flame',
  description:
    "Deals 130% Ninjutsu damage to the opposite living enemy (nearest fallback; +2% per level). On hit (100%), inflicts Stun for 1 turn and Burn for 2 turns (150% of caster's final N.ATK per turn; pure FIFO order) if the target survives. Always grants self 1 Ninjutsu Shield for 1 turn upon casting.",
  tagLabel: 'Itachi',
  baseDmgPct: 130,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'ninjutsu-flame',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const KISAME_SHARK_BULLET_UNIQUE: UniqueSkillOption = {
  id: 'shark-bullet',
  name: 'Shark Bullet',
  description:
    'Deals 120% Ninjutsu damage to all living enemies (+1% per level). 75% chance (independent of Miss) to inflict Weakness (-15% T.ATK, N.ATK, T.DEF) on all remaining living enemies for 1 turn.',
  tagLabel: 'Kisame',
  baseDmgPct: 120,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'shark-bullet',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const MIGHT_GUY_STRONG_FIST_UNIQUE: UniqueSkillOption = {
  id: 'strong-fist',
  name: 'Strong Fist',
  description:
    'Deals 180% Taijutsu damage to Front Row enemies (Back Row fallback if Front Row is empty). +5% skill damage per level.',
  tagLabel: 'Might Guy',
  baseDmgPct: 180,
  perLevelPct: 5.0,
  damageType: 'Taijutsu',
  iconKey: 'strong-fist',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const TSUNADE_ADVANCED_HEALING_UNIQUE: UniqueSkillOption = {
  id: 'advanced-healing',
  name: 'Advanced Healing',
  description:
    'Infligge 130% di danno Ninjutsu a tutti i nemici vivi (+2% per livello). Applica sempre Heal Buff a tutti gli alleati vivi per 2 turni (300 HP/turno, +150 HP/livello; ordine FIFO puro, cura solo HP) e rimuove Burn, Weakness, Poison e Shock dagli alleati vivi in Front Row (fallback Back Row).',
  tagLabel: 'Tsunade',
  baseDmgPct: 130,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'advanced-healing',
  targeting: 'all',
  healBase: 300,
  healPerLevel: 150,
  requiredEvolutionStage: 1,
};

export const KIMIMARO_BONE_DANCE_UNIQUE: UniqueSkillOption = {
  id: 'bone-dance',
  name: 'Bone Dance',
  description:
    'Infligge 120% di danno Taijutsu a tutti i nemici vivi (+1% per livello). Applica sempre su sé 1 carica di Reflect per 2 turni (riflette il 100% del danno del prossimo attacco Taijutsu subito) e Heal Buff per 2 turni (10% HP Max/turno, ordine FIFO puro, cura solo HP).',
  tagLabel: 'Kimimaro',
  baseDmgPct: 120,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'bone-dance',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const SAKON_FIERCE_PIERCE_UNIQUE: UniqueSkillOption = {
  id: 'fierce-pierce',
  name: 'Fierce Pierce',
  description:
    'Infligge 130% di danno Taijutsu ai nemici in Front Row (fallback su Back Row se vuota; +1% per livello). Applica sempre su sé 3 cariche di Taijutsu Shield per 2 turni.',
  tagLabel: 'Sakon',
  baseDmgPct: 130,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'fierce-pierce',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const JIROBO_ROCK_WALL_UNIQUE: UniqueSkillOption = {
  id: 'rock-wall',
  name: 'Rock Wall',
  description:
    'Infligge 130% di danno Taijutsu al nemico di fronte (con fallback standard; +1% per livello). Applica sempre su sé 2 cariche di Taijutsu Shield per 2 turni.',
  tagLabel: 'Jirobo',
  baseDmgPct: 130,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'rock-wall',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const KIDOMARU_SPIDER_WAR_BOW_UNIQUE: UniqueSkillOption = {
  id: 'spider-war-bow',
  name: 'Spider War Bow',
  description:
    'Infligge 180% di danno Ninjutsu al nemico di fronte (con fallback standard; +1% per livello).',
  tagLabel: 'Kidomaru',
  baseDmgPct: 180,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'spider-war-bow',
  targeting: 'opposite',
  requiredEvolutionStage: 1,
};

export const TAYUYA_DEMONIC_FLUTE_UNIQUE: UniqueSkillOption = {
  id: 'demonic-flute',
  name: 'Demonic Flute',
  description:
    'Infligge 130% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +1% per livello). Ogni nemico colpito che sopravvive ha il 20% di probabilità indipendente di subire Stun per 1 turno.',
  tagLabel: 'Tayuya',
  baseDmgPct: 130,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'demonic-flute',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const DEIDARA_C2_UNIQUE: UniqueSkillOption = {
  id: 'c2',
  name: 'C2',
  description:
    'Infligge 150% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +2% per livello). On-Hit sui bersagli sopravvissuti: applica Explosive Tags con 1–5 stack casuali (20% ciascuno) per 2 turni (5% HP Max × stack a inizio turno). Al lancio (100%): applica Burn a tutti i nemici vivi per 2 turni pari al 30% del proprio N.ATK (fisso).',
  tagLabel: 'Deidara',
  baseDmgPct: 150,
  perLevelPct: 2.0,
  damageType: 'Ninjutsu',
  iconKey: 'c2',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export const SASORI_RED_PUPPET_STRIKE_UNIQUE: UniqueSkillOption = {
  id: 'red-puppet-strike',
  name: 'Red Puppet Strike',
  description:
    'Infligge 135% di danno Taijutsu a tutti i nemici vivi (+1% per livello). On-Hit (100%) sui bersagli sopravvissuti: applica Wound per 3 turni (-50% cure HP ricevute, immune a Cleanse). Al lancio (100%, indipendente da MISS): applica Poison per 3 turni a 1 nemico vivo casuale pari al 60% del proprio N.ATK (+1% per livello).',
  tagLabel: 'Sasori',
  baseDmgPct: 135,
  perLevelPct: 1.0,
  damageType: 'Taijutsu',
  iconKey: 'red-puppet-strike',
  targeting: 'all',
  requiredEvolutionStage: 1,
};

export const CHIYO_POISON_HANDS_UNIQUE: UniqueSkillOption = {
  id: 'poison-hands',
  name: 'Poison Hands',
  description:
    'Infligge 150% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +1% per livello). On-Hit sui bersagli sopravvissuti: 80% di applicare Seal per 2 turni e 100% di applicare Poison per 2 turni pari al 60% del proprio N.ATK (+2% per livello). Al lancio (sempre): applica su sé 2 cariche di Taijutsu Shield per 2 turni.',
  tagLabel: 'Chiyo',
  baseDmgPct: 150,
  perLevelPct: 1.0,
  damageType: 'Ninjutsu',
  iconKey: 'poison-hands',
  targeting: 'front-row',
  requiredEvolutionStage: 1,
};

export function getUniqueSkillDescription(ninja: Ninja, levelOverride?: number): string {
  const key = (ninja.templateId ?? ninja.id).toLowerCase();
  if (
    ninja.ultimateName === 'Poison Hands' ||
    key === 'chiyo' ||
    key.startsWith('chiyo__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(150, lv, 1.0);
    const poisonPct = getUniqueSkillDamagePct(60, lv, 2.0);
    return `Infligge ${dmgPct}% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +1% per livello). On-Hit sui bersagli sopravvissuti: 80% di applicare Seal per 2 turni e 100% di applicare Poison per 2 turni pari al ${poisonPct}% del proprio N.ATK (+2% per livello). Al lancio (sempre): applica su sé 2 cariche di Taijutsu Shield per 2 turni.`;
  }
  if (
    ninja.ultimateName === 'Red Puppet Strike' ||
    key === 'sasori' ||
    key.startsWith('sasori__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(135, lv, 1.0);
    const poisonPct = getUniqueSkillDamagePct(60, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Taijutsu a tutti i nemici vivi (+1% per livello). On-Hit (100%) sui bersagli sopravvissuti: applica Wound per 3 turni (-50% cure HP ricevute, immune a Cleanse). Al lancio (100%, indipendente da MISS): applica Poison per 3 turni a 1 nemico vivo casuale pari al ${poisonPct}% del proprio N.ATK (+1% per livello).`;
  }
  if (
    ninja.ultimateName === 'C2' ||
    key === 'deidara' ||
    key.startsWith('deidara__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(150, lv, 2.0);
    return `Infligge ${dmgPct}% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +2% per livello). On-Hit sui bersagli sopravvissuti: applica Explosive Tags con 1–5 stack casuali (20% ciascuno) per 2 turni (5% HP Max × stack a inizio turno). Al lancio (100%): applica Burn a tutti i nemici vivi per 2 turni pari al 30% del proprio N.ATK (fisso).`;
  }
  if (
    ninja.ultimateName === 'Demonic Flute' ||
    key === 'tayuya' ||
    key.startsWith('tayuya__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +1% per livello). Ogni nemico colpito che sopravvive ha il 20% di probabilità indipendente di subire Stun per 1 turno.`;
  }
  if (
    ninja.ultimateName === 'Spider War Bow' ||
    key === 'kidomaru' ||
    key.startsWith('kidomaru__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(180, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Ninjutsu al nemico di fronte (con fallback standard; +1% per livello).`;
  }
  if (
    ninja.ultimateName === 'Rock Wall' ||
    key === 'jirobo' ||
    key.startsWith('jirobo__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Taijutsu al nemico di fronte (con fallback standard; +1% per livello). Applica sempre su sé 2 cariche di Taijutsu Shield per 2 turni.`;
  }
  if (
    ninja.ultimateName === 'Fierce Pierce' ||
    key === 'sakon' ||
    key.startsWith('sakon__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Taijutsu ai nemici in Front Row (fallback su Back Row se vuota; +1% per livello). Applica sempre su sé 3 cariche di Taijutsu Shield per 2 turni.`;
  }
  if (
    ninja.ultimateName === 'Bone Dance' ||
    key === 'kimimaro' ||
    key.startsWith('kimimaro__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(120, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Taijutsu a tutti i nemici vivi (+1% per livello). Applica sempre su sé 1 carica di Reflect per 2 turni (riflette il 100% del danno del prossimo attacco Taijutsu subito) e Heal Buff per 2 turni (10% HP Max/turno, ordine FIFO puro, cura solo HP).`;
  }
  if (
    ninja.ultimateName === 'Advanced Healing' ||
    key === 'tsunade' ||
    key.startsWith('tsunade__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 2.0);
    const healPerTurn = 300 + 150 * Math.max(0, lv - 1);
    return `Infligge ${dmgPct}% di danno Ninjutsu a tutti i nemici vivi (+2% per livello). Applica sempre Heal Buff a tutti gli alleati vivi per 2 turni (${healPerTurn} HP/turno, +150 HP/livello; ordine FIFO puro, cura solo HP) e rimuove Burn, Weakness, Poison e Shock dagli alleati vivi in Front Row (fallback Back Row).`;
  }
  if (
    ninja.ultimateName === 'Strong Fist' ||
    key === 'might-guy' ||
    key.startsWith('might-guy__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(180, lv, 5.0);
    return `Deals ${dmgPct}% Taijutsu damage to Front Row enemies (Back Row fallback if Front Row is empty). +5% skill damage per level.`;
  }
  if (
    ninja.ultimateName === 'Shark Bullet' ||
    key === 'kisame' ||
    key.startsWith('kisame__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(120, lv, 1.0);
    return `Deals ${dmgPct}% Ninjutsu damage to all living enemies (+1% per level). 75% chance (independent of Miss) to inflict Weakness (-15% T.ATK, N.ATK, T.DEF) on all remaining living enemies for 1 turn.`;
  }
  if (
    ninja.ultimateName === 'Ninjutsu Flame' ||
    key === 'itachi' ||
    key.startsWith('itachi__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 2.0);
    return `Deals ${dmgPct}% Ninjutsu damage to the opposite living enemy (nearest fallback; +2% per level). On hit (100%), inflicts Stun for 1 turn and Burn for 2 turns (150% of caster's final N.ATK per turn; pure FIFO order) if the target survives. Always grants self 1 Ninjutsu Shield for 1 turn upon casting.`;
  }
  if (
    ninja.ultimateName === 'Reaper Seal' ||
    key === 'sarutobi' ||
    key.startsWith('sarutobi__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 1.0);
    return `Deals ${dmgPct}% Ninjutsu damage to the opposite living enemy (nearest fallback; +1% per level). On hit (100%), inflicts Seal for 3 turns if the target survives. Always inflicts Seal on self for 2 turns upon casting.`;
  }
  if (
    ninja.ultimateName === 'Shuriken Attack' ||
    key === 'leaf-soldier' ||
    key.startsWith('leaf-soldier__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 1.0);
    return `Deals ${dmgPct}% Ninjutsu damage to all living enemies (+1% per level).`;
  }
  if (ninja.ultimateName === 'Chidori II') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(150, lv, 3.0);
    const shockPct = getUniqueSkillDamagePct(50, lv, 1.0);
    return `Infligge ${dmgPct}% di danno Ninjutsu ai nemici in Front Row (fallback su Back Row se vuota; +3% per livello). On-Hit (100%) sui bersagli sopravvissuti nella fila colpita: applica Stun per 1 turno. Al lancio, su tutti gli altri nemici vivi (controllo Hit vs Dodge indipendente): applica Shock per 2 turni pari al ${shockPct}% del proprio N.ATK (+1% per livello, 15% Stun per 1 turno a ogni tick).`;
  }
  if (ninja.ultimateName === 'Chidori') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(180, lv, 2.0);
    return `Deals ${dmgPct}% Ninjutsu damage to the opposite living enemy (nearest fallback), with a 40% chance on hit to inflict Stun for 1 turn. +2% skill damage per level.`;
  }
  if (
    ninja.ultimateName === 'Edo Seal' ||
    key === 'edo-hashirama' ||
    key.startsWith('edo-hashirama__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(100, lv, 2.0);
    return `Deals ${dmgPct}% Ninjutsu damage to all living enemies (+2% per level). Always grants self 2 Taijutsu Shields and 1 Ninjutsu Shield, each lasting 1 turn.`;
  }
  if (
    ninja.ultimateName === 'Snake Curse Seal' ||
    key === 'orochimaru' ||
    key.startsWith('orochimaru__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 3.0);
    return `Deals ${dmgPct}% Ninjutsu damage to all living enemies (+3% per level). On hit (100%), inflicts Seal for 2 turns, blocking the target from casting its Unique Skill while still allowing Active Skills and Normal Attacks (Wrath is preserved).`;
  }
  if (
    ninja.ultimateName === 'Flame Goemon' ||
    key === 'jiraiya' ||
    key.startsWith('jiraiya__')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 2.0);
    return `Deals ${dmgPct}% Ninjutsu damage to all living enemies (+2% per level). Always grants 1 Ninjutsu Shield for 2 turns to all living Front Row allies (Back Row fallback if Front Row is empty). 20% chance to inflict Burn for 2 turns on all living enemies (50% of caster's effective N.ATK per turn).`;
  }
  if (ninja.ultimateName === 'Lose Control') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(350, lv, 2.0);
    const dodgeBoost = 100 + Math.max(0, lv - 1) * 3;
    return `Deals ${dmgPct}% Taijutsu damage to 1 random living enemy and inflicts Burn on hit for 2 turns (50% of caster's final N.ATK per turn; pure FIFO order). Always grants +${dodgeBoost} Dodge for 2 turns upon casting (+2% dmg & +3 Dodge/level).`;
  }
  if (key === 'neji' || key.startsWith('neji-') || ninja.ultimateName === 'Taijutsu punch') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    return `Deal ${dmgPct}% Taijutsu damage to all enemies and gain 1 Taijutsu Shield for 1 turn.`;
  }
  if (key === 'kiba' || key.startsWith('kiba-') || ninja.ultimateName === 'Taijutsu Line') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to Front Row enemies.`;
  }
  if (key === 'temari' || key.startsWith('temari-') || ninja.ultimateName === 'Wind Cut') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to all enemies.`;
  }
  if (key === 'hinata' || key.startsWith('hinata-') || ninja.ultimateName === 'Gentle Fist') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    return `Deal ${dmgPct}% Taijutsu damage to all enemies.`;
  }
  if (key === 'rock-lee' || key.startsWith('rock-lee-') || ninja.ultimateName === 'Taijutsu power kick') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(220, lv, 1.0);
    return `Deal ${dmgPct}% Taijutsu damage to a single enemy.`;
  }
  if (key === 'kankuro' || key.startsWith('kankuro-') || ninja.ultimateName === 'Puppet Strike') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(130, lv, 1.0);
    return `Deal ${dmgPct}% Taijutsu damage to Front Row enemies with a 20% chance to Stun for 2 turns.`;
  }
  if (
    ninja.ultimateName === 'Great Cursed Sand' ||
    (key === 'gaara-iii' &&
      ninja.ultimateName !== 'Cursed Sand' &&
      ninja.ultimateName !== 'Sand Storm')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    const absorbPct = Math.round(getCursedSandAbsorbFactor(lv) * 100);
    return `Infligge ${dmgPct}% danno Ninjutsu a tutti i nemici vivi (20% Stun per 2 turni on-hit). Ottiene 1 Taijutsu Shield per 4 turni e Absorb Armor pari al ${absorbPct}% Max HP (+2% per livello). Tiro unico 80% per la squadra: applica 1 Ninjutsu Shield per 3 turni a tutti gli alleati vivi (incluso Gaara III).`;
  }
  if (
    ninja.ultimateName === 'Cursed Sand' ||
    (key === 'gaara-ii' && ninja.ultimateName !== 'Sand Storm')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    const absorbPct = Math.round(getCursedSandAbsorbFactor(lv) * 100);
    return `Deal ${dmgPct}% Ninjutsu damage to all enemies. 20% chance to Stun for 2 turns. Gain 1 Taijutsu Shield for 4 turns and Absorb Armor equal to ${absorbPct}% Max HP (+2% per level).`;
  }
  if (
    ninja.ultimateName === 'Sand Storm' ||
    key === 'gaara' ||
    (key.startsWith('gaara-') && key !== 'gaara-ii' && key !== 'gaara-iii')
  ) {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(120, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to all enemies and gain 3 Taijutsu Shields for 2 turns.`;
  }
  if (key === 'dosu' || key.startsWith('dosu-') || ninja.ultimateName === 'Sound Pierce') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(180, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to a single enemy with a 15% chance to Stun for 2 turns.`;
  }
  if (key === 'zaku' || key.startsWith('zaku-') || ninja.ultimateName === 'Sound Wave') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(180, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to a single enemy with a 15% chance to Stun for 2 turns.`;
  }
  if (key === 'kin' || key.startsWith('kin-') || ninja.ultimateName === 'Sound Attack') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(180, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to a single enemy with a 15% chance to Stun for 2 turns.`;
  }
  if (key === 'kabuto' || key.startsWith('kabuto-') || ninja.ultimateName === 'Chakra Kunai') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(140, lv, 1.0);
    return `Deal ${dmgPct}% Ninjutsu damage to a single enemy.`;
  }
  if (ninja.ultimateName === 'Demon Fox Chakra') return NARUTO_STAGE_3_UNIQUE.description;
  if (ninja.ultimateName === 'Flame Shuriken') return SASUKE_STAGE_1_UNIQUE.description;
  if (ninja.ultimateName === 'Flame Shuriken II: Sharingan') return SASUKE_STAGE_2_UNIQUE.description;
  if (ninja.ultimateName === 'Healing Principle') {
    const lv = Math.max(
      1,
      Math.min(MAX_UNIQUE_SKILL_LEVEL, Math.floor(levelOverride ?? getUniqueSkillLevel(ninja)))
    );
    const dmgPct = getUniqueSkillDamagePct(150, lv, 3.0);
    const healPct = getUniqueSkillDamagePct(100, lv, 2.0);
    return `Infligge ${dmgPct}% di danno Taijutsu ai nemici in Front Row (fallback su Back Row se vuota; +3% per livello). Al lancio (sempre, purché sopravviva a eventuali Reflect): rimuove Burn, Weakness, Poison e Shock da tutti gli alleati vivi (inclusa sé); si cura istantaneamente del ${healPct}% del proprio N.ATK effettivo (+2% per livello, solo HP); applica Heal Buff a tutti gli alleati vivi per 1 turno pari al ${healPct}% del proprio N.ATK effettivo (+2% per livello); ottiene 1 carica di Ninjutsu Shield per 2 turni.`;
  }
  if (ninja.ultimateName === 'Healing Hands') return SAKURA_STAGE_1_UNIQUE.description;
  if (ninja.ultimateName === 'Protective Healing') return SAKURA_STAGE_2_UNIQUE.description;
  if (ninja.ultimateName === 'Mirror Ice') return HAKU_STAGE_1_UNIQUE.description;
  if (ninja.ultimateName === 'Death Mirror') return HAKU_STAGE_2_UNIQUE.description;
  return ninja.ultimateDesc
    .replace(/\bglobal rounds\b/gi, 'turns')
    .replace(/\bglobal round\b/gi, 'turn')
    .replace(/\brounds\b/gi, 'turns')
    .replace(/\bround\b/gi, 'turn');
}

export function getNinjaUniqueSkillCatalog(ninja: Ninja): UniqueSkillOption[] {
  const key = (ninja.templateId ?? ninja.id).toLowerCase();
  if (key === 'naruto-lvl-0') {
    return [NARUTO_STAGE_1_UNIQUE, NARUTO_STAGE_2_UNIQUE, NARUTO_STAGE_3_UNIQUE];
  }
  if (key === 'sasuke-uchiha-lvl-0') {
    return [SASUKE_STAGE_1_UNIQUE, SASUKE_STAGE_2_UNIQUE, SASUKE_STAGE_3_UNIQUE];
  }
  if (key === 'sakura' || key === 'sakura-ii' || key === 'sakura-iii') {
    return [SAKURA_STAGE_1_UNIQUE, SAKURA_STAGE_2_UNIQUE, SAKURA_STAGE_3_UNIQUE];
  }
  if (key === 'haku') {
    return [HAKU_STAGE_1_UNIQUE, HAKU_STAGE_2_UNIQUE];
  }
  if (key === 'neji') {
    return [NEJI_STAGE_1_UNIQUE];
  }
  if (key === 'kiba') {
    return [KIBA_STAGE_1_UNIQUE];
  }
  if (key === 'temari') {
    return [TEMARI_STAGE_1_UNIQUE];
  }
  if (key === 'hinata') {
    return [HINATA_STAGE_1_UNIQUE];
  }
  if (key === 'rock-lee') {
    return [ROCK_LEE_STAGE_1_UNIQUE];
  }
  if (key === 'kankuro') {
    return [KANKURO_STAGE_1_UNIQUE];
  }
  if (key === 'gaara-iii' || key === 'gaara-ii' || key === 'gaara') {
    return [GAARA_STAGE_1_UNIQUE, CURSED_SAND_UNIQUE, GREAT_CURSED_SAND_UNIQUE];
  }
  if (key === 'dosu') {
    return [DOSU_STAGE_1_UNIQUE];
  }
  if (key === 'zaku') {
    return [ZAKU_STAGE_1_UNIQUE];
  }
  if (key === 'kin') {
    return [KIN_STAGE_1_UNIQUE];
  }
  if (key === 'kabuto' || key === 'shikamaru' || key === 'shino') {
    return [KABUTO_STAGE_1_UNIQUE];
  }
  if (key === 'jiraiya') {
    return [JIRAIYA_FLAME_GOEMON_UNIQUE];
  }
  if (key === 'orochimaru') {
    return [OROCHIMARU_SNAKE_CURSE_SEAL_UNIQUE];
  }
  if (key === 'edo-hashirama' || key === 'edo-tobirama') {
    return [EDO_HASHIRAMA_EDO_SEAL_UNIQUE];
  }
  if (key === 'kakashi' || key === 'kakashi-ii' || key === 'kakashi-iii') {
    return [KAKASHI_STAGE_1_UNIQUE, KAKASHI_STAGE_2_UNIQUE, KAKASHI_STAGE_3_UNIQUE];
  }
  if (key === 'leaf-soldier' || key === 'bandit') {
    return [LEAF_SOLDIER_SHURIKEN_ATTACK_UNIQUE];
  }
  if (key === 'sarutobi') {
    return [SARUTOBI_REAPER_SEAL_UNIQUE];
  }
  if (key === 'itachi') {
    return [ITACHI_NINJUTSU_FLAME_UNIQUE];
  }
  if (key === 'kisame') {
    return [KISAME_SHARK_BULLET_UNIQUE];
  }
  if (key === 'might-guy') {
    return [MIGHT_GUY_STRONG_FIST_UNIQUE];
  }
  if (key === 'tsunade') {
    return [TSUNADE_ADVANCED_HEALING_UNIQUE];
  }
  if (key === 'kimimaro') {
    return [KIMIMARO_BONE_DANCE_UNIQUE];
  }
  if (key === 'sakon') {
    return [SAKON_FIERCE_PIERCE_UNIQUE];
  }
  if (key === 'jirobo') {
    return [JIROBO_ROCK_WALL_UNIQUE];
  }
  if (key === 'kidomaru') {
    return [KIDOMARU_SPIDER_WAR_BOW_UNIQUE];
  }
  if (key === 'tayuya') {
    return [TAYUYA_DEMONIC_FLUTE_UNIQUE];
  }
  if (key === 'deidara') {
    return [DEIDARA_C2_UNIQUE];
  }
  if (key === 'sasori') {
    return [SASORI_RED_PUPPET_STRIKE_UNIQUE];
  }
  if (key === 'chiyo') {
    return [CHIYO_POISON_HANDS_UNIQUE];
  }
  const cfg = getUniqueSkillConfig(ninja);
  return [
    {
      id: `unique-${key}-1`,
      name: ninja.ultimateName,
      description: ninja.ultimateDesc,
      tagLabel: 'Standard',
      baseDmgPct: cfg.baseDmgPct,
      perLevelPct: cfg.perLevelPct,
      damageType: cfg.damageType,
      iconKey: getUniqueSkillIconKey(ninja),
      targeting: cfg.targeting,
      healBase: cfg.healBase,
      healPerLevel: cfg.healPerLevel,
      requiredEvolutionStage: 1,
    },
  ];
}

export function getUnlockedUniqueSkills(ninja: Ninja): UniqueSkillOption[] {
  const stage = ninja.evolutionStage ?? 1;
  return getNinjaUniqueSkillCatalog(ninja).filter((opt) => stage >= opt.requiredEvolutionStage);
}

export function getUniqueSkillIdForNinja(ninja: Ninja): string {
  const catalog = getNinjaUniqueSkillCatalog(ninja);
  const match = catalog.find((u) => u.name === ninja.ultimateName) ?? catalog[0];
  return match ? match.id : `unique-${(ninja.templateId ?? ninja.id).toLowerCase()}-1`;
}

export function getUniqueSkillLevel(ninja: Ninja, skillId?: string): number {
  const catalog = getNinjaUniqueSkillCatalog(ninja);
  const target =
    (skillId ? catalog.find((u) => u.id === skillId) : undefined) ??
    catalog.find((u) => u.name === ninja.ultimateName) ??
    catalog[0];
  if (!target) return Math.max(1, ninja.skillLevel ?? 1);
  const stored = ninja.uniqueSkillLevels?.[target.id];
  if (typeof stored === 'number') return Math.max(1, stored);
  // Only the base Stage-1 starter skill falls back to legacy ninja.skillLevel;
  // any newly unlocked skill (Stage >= 2) always starts strictly at Lv.1.
  if (target.requiredEvolutionStage <= 1) {
    return Math.max(1, ninja.skillLevel ?? 1);
  }
  return 1;
}

export const ACTIVE_FIRE_BALL: ActiveSkillEntry = {
  id: 'active-fire-ball',
  name: 'Fire Ball',
  description:
    'Infligge 130% danno Ninjutsu a tutti i nemici vivi e applica Burn (On-Hit) per 2 turni pari al 100% del proprio N.ATK.',
  level: 1,
  baseDmgPct: 130,
  baseMultiplier: 1.3,
  multiplierPerLevel: 0.01,
  chakraCost: 70,
  damageType: 'Ninjutsu',
  targetType: 'all-enemies',
  bloodlineRequirements: [{ bloodlineId: 'fire', count: 4 }],
  secondaryEffect: {
    type: 'burn',
    trigger: 'on-hit',
    durationTurns: 2,
    baseRatio: 1.0,
    ratioPerLevel: 0.02,
  },
  iconKey: 'active-fire-ball',
};

export const ACTIVE_CURSE_MARK: ActiveSkillEntry = {
  id: 'active-curse-mark',
  name: 'Curse Mark',
  description:
    'Infligge 130% danno Ninjutsu a tutti i nemici vivi. Al lancio esegue un tiro indipendente su ogni alleato vivo (incluso il caster): 70% Positive Curse Mark (+30% N.ATK permanente, stackabile moltiplicativamente) o 30% Negative Curse Mark (-30% N.ATK permanente, non stackabile). I due status si annullano reciprocamente.',
  level: 1,
  baseDmgPct: 130,
  baseMultiplier: 1.3,
  multiplierPerLevel: 0.02,
  chakraCost: 100,
  damageType: 'Ninjutsu',
  targetType: 'all-enemies',
  bloodlineRequirements: [
    { bloodlineId: 'curse', count: 4 },
    { bloodlineId: 'snake', count: 1 },
  ],
  secondaryEffect: {
    type: 'curse-mark-roll',
    trigger: 'on-cast',
    positiveChance: 0.7,
  },
  iconKey: 'active-curse-mark',
};

export const ACTIVE_C0_DRAGON: ActiveSkillEntry = {
  id: 'active-c0-dragon',
  name: 'C0 Dragon',
  description:
    'Infligge 600% danno Ninjutsu a tutti i nemici vivi (+0.5% per livello, costo 200 Chakra, richiede Explosive x5). Subito dopo il lancio, il ninja si sacrifica e muore istantaneamente ignorando Scudi, Absorb e Reflect.',
  level: 1,
  baseDmgPct: 600,
  baseMultiplier: 6.0,
  multiplierPerLevel: 0.005,
  chakraCost: 200,
  damageType: 'Ninjutsu',
  targetType: 'all-enemies',
  bloodlineRequirements: [{ bloodlineId: 'explosive', count: 5 }],
  secondaryEffect: {
    type: 'self-sacrifice',
    trigger: 'on-cast',
  },
  iconKey: 'active-c0-dragon',
};

export const ACTIVE_SKILL_CATALOG: ActiveSkillEntry[] = [
  ACTIVE_FIRE_BALL,
  ACTIVE_CURSE_MARK,
  ACTIVE_C0_DRAGON,
];

export const ACTIVE_SKILL_POOL: ActiveSkillEntry[] = ACTIVE_SKILL_CATALOG;

export const LEGACY_ACTIVE_SKILL_POOL: ActiveSkillEntry[] = [
  {
    id: 'act-rasengan',
    name: 'Rasengan',
    description: 'Infligge danno Taijutsu al bersaglio e riduce la difesa nemica per 2 turni.',
    level: 1,
    baseDmgPct: 115,
    baseMultiplier: 1.15,
    multiplierPerLevel: 0.011,
    chakraCost: 80,
    damageType: 'Taijutsu',
    targetType: 'opposite',
    bloodlineRequirements: [],
    iconKey: 'rasengan',
  },
  {
    id: 'act-chidori',
    name: 'Chidori',
    description: 'Colpisce un singolo nemico con danno Ninjutsu concentrato.',
    level: 1,
    baseDmgPct: 118,
    baseMultiplier: 1.18,
    multiplierPerLevel: 0.011,
    chakraCost: 80,
    damageType: 'Ninjutsu',
    targetType: 'opposite',
    bloodlineRequirements: [],
    iconKey: 'chidori',
  },
  {
    id: 'act-fireball',
    name: 'Great Fireball Jutsu',
    description: 'Scaglia una sfera di fuoco che infligge danno Ninjutsu alla prima fila nemica.',
    level: 1,
    baseDmgPct: 108,
    baseMultiplier: 1.08,
    multiplierPerLevel: 0.011,
    chakraCost: 60,
    damageType: 'Ninjutsu',
    targetType: 'front-row',
    bloodlineRequirements: [],
    iconKey: 'fireball',
  },
  {
    id: 'act-water-dragon',
    name: 'Water Dragon Jutsu',
    description: 'Evoca un drago d’acqua che infligge danno Ninjutsu alla formazione nemica.',
    level: 1,
    baseDmgPct: 112,
    baseMultiplier: 1.12,
    multiplierPerLevel: 0.011,
    chakraCost: 80,
    damageType: 'Ninjutsu',
    targetType: 'all-enemies',
    bloodlineRequirements: [],
    iconKey: 'water-dragon',
  },
  {
    id: 'act-shadow-clone',
    name: 'Multi Shadow Clone',
    description: 'Sferra attacchi Taijutsu coordinati con cloni per 2 turni.',
    level: 1,
    baseDmgPct: 105,
    baseMultiplier: 1.05,
    multiplierPerLevel: 0.011,
    chakraCost: 60,
    damageType: 'Taijutsu',
    targetType: 'all-enemies',
    bloodlineRequirements: [],
    iconKey: 'shadow-clone',
  },
  {
    id: 'act-tsukuyomi-echo',
    name: 'Crow Clone Illusion',
    description: 'Infligge danno Genjutsu ai nemici con corvi illusori per 1 turno.',
    level: 1,
    baseDmgPct: 110,
    baseMultiplier: 1.1,
    multiplierPerLevel: 0.011,
    chakraCost: 60,
    damageType: 'Genjutsu',
    targetType: 'all-enemies',
    bloodlineRequirements: [],
    iconKey: 'tsukuyomi',
  },
];

export function getActiveSkillById(skillId: string): ActiveSkillEntry | undefined {
  return (
    ACTIVE_SKILL_CATALOG.find((s) => s.id === skillId) ??
    LEGACY_ACTIVE_SKILL_POOL.find((s) => s.id === skillId)
  );
}

export function getActiveSkillDamageMultiplier(skill: ActiveSkillEntry, level: number): number {
  const safeLv = Math.max(1, Math.min(MAX_ACTIVE_SKILL_LEVEL, Math.floor(Number.isFinite(level) ? level : 1)));
  const baseMult = skill.baseMultiplier ?? skill.baseDmgPct / 100;
  const perLv = skill.multiplierPerLevel ?? 0.01;
  return Number((baseMult + (safeLv - 1) * perLv).toFixed(4));
}

export function getActiveSkillDamagePct(skill: ActiveSkillEntry, level: number): number {
  return Number((getActiveSkillDamageMultiplier(skill, level) * 100).toFixed(1));
}

export function getActiveSkillBurnRatio(skill: ActiveSkillEntry, level: number): number | null {
  if (!skill.secondaryEffect || skill.secondaryEffect.type !== 'burn') return null;
  const safeLv = Math.max(1, Math.min(MAX_ACTIVE_SKILL_LEVEL, Math.floor(Number.isFinite(level) ? level : 1)));
  return Number((skill.secondaryEffect.baseRatio + (safeLv - 1) * skill.secondaryEffect.ratioPerLevel).toFixed(4));
}

export function getActiveSkillDescription(skill: ActiveSkillEntry, level: number): string {
  const safeLv = Math.max(1, Math.min(MAX_ACTIVE_SKILL_LEVEL, Math.floor(Number.isFinite(level) ? level : 1)));
  const dmgPct = getActiveSkillDamagePct(skill, safeLv);
  const dmgStr = Number.isInteger(dmgPct) ? `${dmgPct}` : dmgPct.toFixed(1);
  if (skill.secondaryEffect?.type === 'burn') {
    const burnPct = Math.round((getActiveSkillBurnRatio(skill, safeLv) ?? skill.secondaryEffect.baseRatio) * 100);
    const targetPhrase =
      skill.targetType === 'front-row'
        ? 'ai nemici in Front Row'
        : skill.targetType === 'opposite'
          ? 'al nemico di fronte'
          : skill.targetType === 'single-random'
            ? 'a 1 nemico vivo casuale'
            : 'a tutti i nemici vivi';
    const duration = skill.secondaryEffect.durationTurns;
    const turnWord = duration === 1 ? 'turno' : 'turni';
    return `Infligge ${dmgStr}% danno ${skill.damageType} ${targetPhrase} e applica Burn (On-Hit) per ${duration} ${turnWord} pari al ${burnPct}% del proprio N.ATK.`;
  }
  if (skill.secondaryEffect?.type === 'curse-mark-roll') {
    const posPct = Math.round(skill.secondaryEffect.positiveChance * 100);
    const negPct = Math.max(0, 100 - posPct);
    const targetPhrase =
      skill.targetType === 'front-row'
        ? 'ai nemici in Front Row'
        : skill.targetType === 'opposite'
          ? 'al nemico di fronte'
          : skill.targetType === 'single-random'
            ? 'a 1 nemico vivo casuale'
            : 'a tutti i nemici vivi';
    return `Infligge ${dmgStr}% danno ${skill.damageType} ${targetPhrase}. Al lancio, su ogni alleato vivo (incluso il caster), tira indipendentemente: ${posPct}% Positive Curse Mark (+30% N.ATK permanente, stackabile moltiplicativamente) oppure ${negPct}% Negative Curse Mark (-30% N.ATK permanente, non stackabile). Positive e Negative si annullano a vicenda.`;
  }
  if (skill.secondaryEffect?.type === 'self-sacrifice') {
    const targetPhrase =
      skill.targetType === 'front-row'
        ? 'ai nemici in Front Row'
        : skill.targetType === 'opposite'
          ? 'al nemico di fronte'
          : skill.targetType === 'single-random'
            ? 'a 1 nemico vivo casuale'
            : 'a tutti i nemici vivi';
    const reqText = formatActiveSkillBloodlineRequirements(skill);
    return `Infligge ${dmgStr}% danno ${skill.damageType} ${targetPhrase} (+0.5%/lv · costo ${skill.chakraCost} Chakra · richiede ${reqText}). Subito dopo il lancio, il ninja si sacrifica e muore istantaneamente ignorando Scudi, Absorb e Reflect.`;
  }
  return skill.description
    .replace(/\brounds\b/gi, 'turni')
    .replace(/\bround\b/gi, 'turno');
}

export interface ActiveSkillBloodlineProgressItem {
  bloodlineId: BloodlineId;
  name: string;
  required: number;
  current: number;
  met: boolean;
}

export function getActiveSkillBloodlineProgress(
  card: Pick<Ninja, 'bloodlineSlots'>,
  skill: Pick<ActiveSkillEntry, 'bloodlineRequirements'>
): ActiveSkillBloodlineProgressItem[] {
  const reqs = skill.bloodlineRequirements ?? [];
  if (reqs.length === 0) return [];
  const slots = normalizeBloodlineSlots(card.bloodlineSlots).slice(0, 7);
  const counts: Partial<Record<BloodlineId, number>> = {};
  for (const bl of slots) {
    if (bl) {
      counts[bl] = (counts[bl] ?? 0) + 1;
    }
  }
  return reqs.map((req) => {
    const current = counts[req.bloodlineId] ?? 0;
    return {
      bloodlineId: req.bloodlineId,
      name: BLOODLINE_BY_ID[req.bloodlineId]?.name ?? req.bloodlineId,
      required: req.count,
      current,
      met: current >= req.count,
    };
  });
}

export function meetsActiveSkillBloodlineRequirements(
  card: Pick<Ninja, 'bloodlineSlots'>,
  skill: Pick<ActiveSkillEntry, 'bloodlineRequirements'>
): boolean {
  const progress = getActiveSkillBloodlineProgress(card, skill);
  return progress.every((item) => item.met);
}

export function formatActiveSkillBloodlineRequirements(
  skill: Pick<ActiveSkillEntry, 'bloodlineRequirements'>,
  separator = ', '
): string {
  const reqs = skill.bloodlineRequirements ?? [];
  if (reqs.length === 0) return 'Nessuno';
  return reqs
    .map((req) => `${BLOODLINE_BY_ID[req.bloodlineId]?.name ?? req.bloodlineId} x${req.count}`)
    .join(separator);
}

export function getActiveSkillUpgradeCost(currentLevel: number): UniqueSkillUpgradeCost {
  return getUniqueSkillUpgradeCost(currentLevel);
}

export function getOwnedActiveSkillLevel(
  ownedActiveSkills: Record<string, OwnedActiveSkillState> | undefined,
  skillId: string,
  fallbackLevel = 1
): number {
  const raw = ownedActiveSkills?.[skillId]?.level ?? fallbackLevel;
  const safe = Number.isFinite(raw) ? Math.floor(raw) : 1;
  return Math.max(1, Math.min(MAX_ACTIVE_SKILL_LEVEL, safe));
}

export function normalizeOwnedActiveSkills(
  ownedActiveSkills?: Record<string, OwnedActiveSkillState>,
  ensureFireBall = false,
  ensureCurseMark = false,
  ensureC0Dragon = false
): Record<string, OwnedActiveSkillState> {
  const normalized: Record<string, OwnedActiveSkillState> = {};
  if (ownedActiveSkills && typeof ownedActiveSkills === 'object') {
    for (const [id, entry] of Object.entries(ownedActiveSkills)) {
      if (!entry || typeof entry !== 'object') continue;
      if (!getActiveSkillById(id)) continue;
      const lv = Math.max(
        1,
        Math.min(MAX_ACTIVE_SKILL_LEVEL, Math.floor(Number(entry.level) || 1))
      );
      normalized[id] = { level: lv };
    }
  }
  if (ensureFireBall && !normalized[ACTIVE_FIRE_BALL.id]) {
    normalized[ACTIVE_FIRE_BALL.id] = { level: 1 };
  }
  if (ensureCurseMark && !normalized[ACTIVE_CURSE_MARK.id]) {
    normalized[ACTIVE_CURSE_MARK.id] = { level: 1 };
  }
  if (ensureC0Dragon && !normalized[ACTIVE_C0_DRAGON.id]) {
    normalized[ACTIVE_C0_DRAGON.id] = { level: 1 };
  }
  return normalized;
}

// =============================================================================
// PASSIVE SKILLS CATALOG (Account-Shared Level Lv.1-100, Chakra Stone Upgrades)
// =============================================================================

export const PASSIVE_EARTH_WALL: PassiveSkillEntry = {
  id: 'passive-earth-wall',
  name: 'Earth Wall',
  description:
    'Quando la tua squadra viene attaccata per prima, ha il 50% di probabilità di applicare 1 Taijutsu Shield per 1 turno a tutti gli alleati vivi.',
  level: 1,
  bloodlineRequirements: [{ bloodlineId: 'earth', count: 4 }],
  trigger: 'start-of-battle-defending',
  procChance: 0.5,
  statBonuses: {
    hp: { base: 500, perLevel: 25 },
    tDef: { base: 500, perLevel: 50 },
  },
  effects: [
    {
      type: 'taijutsu-shield',
      target: 'all-allies',
      charges: 1,
      durationTurns: 1,
    },
  ],
  iconKey: 'passive-earth-wall',
};

export const PASSIVE_SHADOW_CLONE_ALLIES: PassiveSkillEntry = {
  id: 'passive-shadow-clone-allies',
  name: 'Shadow Clone Allies',
  description:
    'Quando la tua squadra attacca per prima, ha il 50% di probabilità di evocare da 1 a 5 Cloni (20% ciascuno) su sé stesso per 3 turni personali (+15% Base T.ATK evoluto per clone).',
  level: 1,
  bloodlineRequirements: [
    { bloodlineId: 'wind', count: 4 },
    { bloodlineId: 'earth', count: 1 },
  ],
  trigger: 'start-of-battle-attacking',
  procChance: 0.5,
  statBonuses: {
    tDef: { base: 500, perLevel: 25 },
    hp: { base: 500, perLevel: 50 },
  },
  effects: [
    {
      type: 'shadow-clone-roll',
      target: 'self',
      minClones: 1,
      maxClones: 5,
      durationTurns: 3,
    },
  ],
  iconKey: 'passive-shadow-clone-allies',
};

export const PASSIVE_MEDICAL_CLEANSE: PassiveSkillEntry = {
  id: 'passive-medical-cleanse',
  name: 'Medical Cleanse',
  description:
    'Alla fine del 1° turno completo di battaglia, ha il 30% di probabilità di rimuovere Burn, Weakness, Poison e Shock e curare istantaneamente il 5% degli HP massimi a tutti gli alleati vivi (incluso il possessore).',
  level: 1,
  bloodlineRequirements: [{ bloodlineId: 'healing', count: 5 }],
  trigger: 'end-of-round-1',
  procChance: 0.3,
  statBonuses: {
    nAtk: { base: 500, perLevel: 25 },
    tAtk: { base: 300, perLevel: 30 },
  },
  effects: [
    {
      type: 'cleanse',
      target: 'all-allies',
      statusIds: ['burn', 'weakness', 'poison', 'shock'],
    },
    {
      type: 'heal',
      target: 'all-allies',
      maxHpPct: 0.05,
    },
  ],
  iconKey: 'passive-medical-cleanse',
};

export const PASSIVE_SKILL_CATALOG: PassiveSkillEntry[] = [
  PASSIVE_EARTH_WALL,
  PASSIVE_SHADOW_CLONE_ALLIES,
  PASSIVE_MEDICAL_CLEANSE,
];

export function getPassiveSkillById(skillId: string): PassiveSkillEntry | undefined {
  return PASSIVE_SKILL_CATALOG.find((s) => s.id === skillId);
}

export function getPassiveSkillUpgradeCost(currentLevel: number): UniqueSkillUpgradeCost {
  return getUniqueSkillUpgradeCost(currentLevel);
}

export function getOwnedPassiveSkillLevel(
  ownedPassiveSkills: Record<string, OwnedPassiveSkillState> | undefined,
  skillId: string,
  fallbackLevel = 1
): number {
  const raw = ownedPassiveSkills?.[skillId]?.level ?? fallbackLevel;
  const safe = Number.isFinite(raw) ? Math.floor(raw) : 1;
  return Math.max(1, Math.min(MAX_PASSIVE_SKILL_LEVEL, safe));
}

export function normalizeOwnedPassiveSkills(
  ownedPassiveSkills?: Record<string, OwnedPassiveSkillState>,
  ensureEarthWall = false,
  ensureShadowCloneAllies = false,
  ensureMedicalCleanse = false
): Record<string, OwnedPassiveSkillState> {
  const normalized: Record<string, OwnedPassiveSkillState> = {};
  if (ownedPassiveSkills && typeof ownedPassiveSkills === 'object') {
    for (const [id, entry] of Object.entries(ownedPassiveSkills)) {
      if (!entry || typeof entry !== 'object') continue;
      if (!getPassiveSkillById(id)) continue;
      const lv = Math.max(
        1,
        Math.min(MAX_PASSIVE_SKILL_LEVEL, Math.floor(Number(entry.level) || 1))
      );
      normalized[id] = { level: lv };
    }
  }
  if (ensureEarthWall && !normalized[PASSIVE_EARTH_WALL.id]) {
    normalized[PASSIVE_EARTH_WALL.id] = { level: 1 };
  }
  if (ensureShadowCloneAllies && !normalized[PASSIVE_SHADOW_CLONE_ALLIES.id]) {
    normalized[PASSIVE_SHADOW_CLONE_ALLIES.id] = { level: 1 };
  }
  if (ensureMedicalCleanse && !normalized[PASSIVE_MEDICAL_CLEANSE.id]) {
    normalized[PASSIVE_MEDICAL_CLEANSE.id] = { level: 1 };
  }
  return normalized;
}

export const PASSIVE_STAT_LABEL_MAP: Record<PassiveStatBonusKey, string> = {
  hp: 'HP',
  tAtk: 'T.ATK',
  nAtk: 'N.ATK',
  gAtk: 'G.ATK',
  tDef: 'T.DEF',
  nDef: 'N.DEF',
  gDef: 'G.DEF',
  hit: 'Hit',
  dodge: 'Dodge',
  critRate: 'Crit Rate',
  critRes: 'Crit Res',
  critScaler: 'Crit Scaler',
  critDef: 'Crit Def',
  chakra: 'Chakra Max',
  initialChakra: 'Init. Chakra',
  chakraRecovery: 'Chakra Rec',
};

const PASSIVE_STAT_ORDER: PassiveStatBonusKey[] = [
  'hp',
  'tAtk',
  'nAtk',
  'gAtk',
  'tDef',
  'nDef',
  'gDef',
  'hit',
  'dodge',
  'critRate',
  'critRes',
  'critScaler',
  'critDef',
  'chakra',
  'initialChakra',
  'chakraRecovery',
];

export function computePassiveSkillStatBonusesAtLevel(
  skill: Pick<PassiveSkillEntry, 'statBonuses'>,
  level: number
): Partial<Record<PassiveStatBonusKey, number>> {
  const safeLv = Math.max(1, Math.min(MAX_PASSIVE_SKILL_LEVEL, Math.floor(Number.isFinite(level) ? level : 1)));
  const out: Partial<Record<PassiveStatBonusKey, number>> = {};
  for (const key of PASSIVE_STAT_ORDER) {
    const scaling = skill.statBonuses?.[key];
    if (!scaling) continue;
    out[key] = Math.round(scaling.base + scaling.perLevel * (safeLv - 1));
  }
  return out;
}

export interface PassiveStatBonusRow {
  key: PassiveStatBonusKey;
  label: string;
  value: number;
  perLevel: number;
}

export function getPassiveSkillStatBonusRows(
  skill: Pick<PassiveSkillEntry, 'statBonuses'>,
  level: number
): PassiveStatBonusRow[] {
  const values = computePassiveSkillStatBonusesAtLevel(skill, level);
  const rows: PassiveStatBonusRow[] = [];
  for (const key of PASSIVE_STAT_ORDER) {
    const scaling = skill.statBonuses?.[key];
    const value = values[key];
    if (!scaling || value == null) continue;
    rows.push({
      key,
      label: PASSIVE_STAT_LABEL_MAP[key],
      value,
      perLevel: scaling.perLevel,
    });
  }
  return rows;
}

export function getPassiveTriggerLabel(trigger: PassiveSkillTrigger): string {
  switch (trigger) {
    case 'start-of-battle-attacking':
      return 'Inizio Battaglia (Attacco)';
    case 'start-of-battle-defending':
      return 'Inizio Battaglia (Difesa)';
    case 'end-of-round-1':
      return 'Fine 1° Round';
  }
}

export function getPassiveSkillDescription(skill: PassiveSkillEntry, level: number): string {
  const safeLv = Math.max(1, Math.min(MAX_PASSIVE_SKILL_LEVEL, Math.floor(Number.isFinite(level) ? level : 1)));
  const chancePct = Math.round(skill.procChance * 100);
  if (skill.id === PASSIVE_EARTH_WALL.id) {
    const stats = computePassiveSkillStatBonusesAtLevel(skill, safeLv);
    const hpBonus = (stats.hp ?? 0).toLocaleString('it-IT');
    const tDefBonus = (stats.tDef ?? 0).toLocaleString('it-IT');
    return `Bonus permanenti: +${hpBonus} HP, +${tDefBonus} T.DEF. All'inizio della battaglia, se la tua squadra viene attaccata per prima, ha il ${chancePct}% di probabilità di applicare 1 Taijutsu Shield per 1 turno a tutti gli alleati vivi.`;
  }
  if (skill.id === PASSIVE_SHADOW_CLONE_ALLIES.id) {
    const stats = computePassiveSkillStatBonusesAtLevel(skill, safeLv);
    const tDefBonus = (stats.tDef ?? 0).toLocaleString('it-IT');
    const hpBonus = (stats.hp ?? 0).toLocaleString('it-IT');
    return `Bonus permanenti: +${tDefBonus} T.DEF, +${hpBonus} HP. All'inizio della battaglia, se la tua squadra attacca per prima, ha il ${chancePct}% di probabilità di evocare da 1 a 5 Cloni (20% ciascuno) su sé stesso per 3 turni personali (+15% Base T.ATK evoluto per clone).`;
  }
  if (skill.id === PASSIVE_MEDICAL_CLEANSE.id) {
    const stats = computePassiveSkillStatBonusesAtLevel(skill, safeLv);
    const nAtkBonus = (stats.nAtk ?? 0).toLocaleString('it-IT');
    const tAtkBonus = (stats.tAtk ?? 0).toLocaleString('it-IT');
    return `Bonus permanenti: +${nAtkBonus} N.ATK, +${tAtkBonus} T.ATK. Al termine del 1° turno completo di battaglia, ha il ${chancePct}% di probabilità di rimuovere Burn, Weakness, Poison e Shock (Cleanse selettivo) e curare istantaneamente il 5% degli HP massimi a tutti gli alleati vivi (incluso il possessore).`;
  }
  return skill.description
    .replace(/\brounds\b/gi, 'turni')
    .replace(/\bround\b/gi, 'turno');
}

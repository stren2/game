export type NinjaGrade = 'SSS' | 'SS' | 'S' | 'A';
export type NinjaRole = 'Vanguard' | 'Assaulter' | 'Support' | 'Balanced';
export type FrameStyle = 'crimson-gold' | 'gold' | 'purple' | 'violet-dark' | 'green';
export type EmblemType = 'eye' | 'shuriken';

export type ScreenRoute =
  | 'home'
  | 'ninja'
  | 'equipment'
  | 'skills'
  | 'bloodline'
  | 'cursed-seal'
  | 'upgrade'
  | 'scroll'
  | 'ninja-soul'
  | 'breakthrough'
  | 'formation'
  | 'train'
  | 'reward'
  | 'clan'
  | 'summon-beast'
  | 'dungeon'
  | 'shop'
  | 'arena'
  | 'package'
  | 'event'
  | 'mail';

export type ModalType = null | 'profile' | 'mail' | 'settings' | 'stamina' | 'tsunade-event';

export type SkillIconKey =
  | 'heart-hands'
  | 'shinra-tensei'
  | 'tsukuyomi'
  | 'rasengan'
  | 'chidori'
  | 'fireball'
  | 'water-dragon'
  | 'shadow-clone'
  | 'sharingan'
  | 'sage-chakra'
  | 'body-flicker'
  | 'will-fire'
  | 'mystical-palm'
  | 'fma-shuriken'
  | 'flame-shuriken'
  | 'great-waterfall'
  | 'mirror-ice'
  | 'demon-fox-chakra'
  | 'taijutsu-punch'
  | 'taijutsu-line'
  | 'wind-cut'
  | 'gentle-fist'
  | 'taijutsu-power-kick'
  | 'puppet-strike'
  | 'sand-storm'
  | 'sound-pierce'
  | 'sound-wave'
  | 'sound-attack'
  | 'chakra-kunai'
  | 'cursed-sand'
  | 'great-cursed-sand'
  | 'lose-control'
  | 'flame-goemon'
  | 'snake-curse-seal'
  | 'edo-seal'
  | 'kakashi-chidori'
  | 'chidori-2'
  | 'shuriken-attack'
  | 'reaper-seal'
  | 'ninjutsu-flame'
  | 'shark-bullet'
  | 'strong-fist'
  | 'advanced-healing'
  | 'bone-dance'
  | 'fierce-pierce'
  | 'rock-wall'
  | 'spider-war-bow'
  | 'demonic-flute'
  | 'c2'
  | 'red-puppet-strike'
  | 'poison-hands'
  | 'healing-principle'
  | 'active-fire-ball'
  | 'active-curse-mark'
  | 'active-c0-dragon'
  | 'passive-earth-wall'
  | 'passive-shadow-clone-allies'
  | 'passive-medical-cleanse';

export type BattleStatusId =
  | 'shadow-clone'
  | 'shield-buff'
  | 'def-down'
  | 'genjutsu'
  | 'burn'
  | 'heal-buff'
  | 'sharingan-dodge'
  | 'stun'
  | 'weakness'
  | 'ice-shield'
  | 'ninjutsu-shield'
  | 'seal'
  | 'taijutsu-reflect'
  | 'positive-curse-mark'
  | 'negative-curse-mark'
  | 'amaterasu-flame'
  | 'explosive-tags'
  | 'wound'
  | 'poison'
  | 'shock'
  | 'kamui';

export type DamageType = 'Taijutsu' | 'Ninjutsu' | 'Genjutsu';

export type BloodlineId =
  | 'earth'
  | 'fire'
  | 'wind'
  | 'byakugan'
  | 'lightning-release'
  | 'sand'
  | 'ice'
  | 'sharingan'
  | 'wood'
  | 'water'
  | 'curse'
  | 'snake'
  | 'nine-tails'
  | 'healing'
  | 'sage'
  | 'explosive'
  | 'puppet';

export type ActiveSkillTargetType = 'all-enemies' | 'front-row' | 'opposite' | 'single-random';

export interface ActiveSkillBloodlineRequirement {
  bloodlineId: BloodlineId;
  count: number;
}

export type ActiveSkillSecondaryEffect =
  | {
      type: 'burn';
      trigger: 'on-hit';
      durationTurns: number;
      baseRatio: number;
      ratioPerLevel: number;
    }
  | {
      type: 'curse-mark-roll';
      trigger: 'on-cast';
      positiveChance: number;
    }
  | {
      type: 'self-sacrifice';
      trigger: 'on-cast';
    };

export interface ActiveSkillEntry {
  id: string;
  name: string;
  description: string;
  level: number;
  baseDmgPct: number;
  baseMultiplier?: number;
  multiplierPerLevel?: number;
  chakraCost: number;
  damageType: DamageType;
  targetType?: ActiveSkillTargetType;
  bloodlineRequirements?: ActiveSkillBloodlineRequirement[];
  secondaryEffect?: ActiveSkillSecondaryEffect;
  iconKey: SkillIconKey;
}

export interface OwnedActiveSkillState {
  level: number;
}

export type PassiveSkillTrigger =
  | 'start-of-battle-attacking'
  | 'start-of-battle-defending'
  | 'end-of-round-1';

export type PassiveStatBonusKey =
  | 'hp'
  | 'tAtk'
  | 'nAtk'
  | 'gAtk'
  | 'tDef'
  | 'nDef'
  | 'gDef'
  | 'hit'
  | 'dodge'
  | 'critRate'
  | 'critRes'
  | 'critScaler'
  | 'critDef'
  | 'chakra'
  | 'initialChakra'
  | 'chakraRecovery';

export interface PassiveStatScaling {
  base: number;
  perLevel: number;
}

export type PassiveStatBonuses = Partial<Record<PassiveStatBonusKey, PassiveStatScaling>>;

export type PassiveEffectTarget =
  | 'self'
  | 'all-allies'
  | 'front-allies'
  | 'all-enemies'
  | 'front-enemies'
  | 'opposite-enemy'
  | 'single-random-enemy';

export type PassiveSkillEffect =
  | {
      type: 'taijutsu-shield';
      target: PassiveEffectTarget;
      charges: number;
      durationTurns: number;
    }
  | {
      type: 'ninjutsu-shield';
      target: PassiveEffectTarget;
      charges: number;
      durationTurns: number;
    }
  | {
      type: 'taijutsu-reflect';
      target: PassiveEffectTarget;
      charges: number;
      durationTurns: number;
    }
  | {
      type: 'absorb';
      target: PassiveEffectTarget;
      baseValue: number;
      perLevel?: number;
      statRatio?: { stat: 'hp' | 'tAtk' | 'nAtk' | 'tDef' | 'nDef'; baseRatio: number; perLevelRatio?: number };
    }
  | {
      type: 'heal';
      target: PassiveEffectTarget;
      baseValue?: number;
      perLevel?: number;
      maxHpPct?: number;
    }
  | {
      type: 'heal-buff';
      target: PassiveEffectTarget;
      durationTurns: number;
      baseValue: number;
      perLevel?: number;
    }
  | {
      type: 'burn';
      target: PassiveEffectTarget;
      durationTurns: number;
      baseRatio: number;
      ratioPerLevel?: number;
    }
  | {
      type: 'stun';
      target: PassiveEffectTarget;
      durationTurns: number;
    }
  | {
      type: 'seal';
      target: PassiveEffectTarget;
      durationTurns: number;
    }
  | {
      type: 'weakness';
      target: PassiveEffectTarget;
      durationTurns: number;
    }
  | {
      type: 'curse-mark-roll';
      target: PassiveEffectTarget;
      positiveChance: number;
    }
  | {
      type: 'damage';
      target: PassiveEffectTarget;
      damageType: DamageType;
      baseMultiplier: number;
      multiplierPerLevel?: number;
    }
  | {
      type: 'stat-buff';
      target: PassiveEffectTarget;
      statusId: 'shadow-clone' | 'sharingan-dodge';
      durationTurns: number;
      stacks?: number;
    }
  | {
      type: 'shadow-clone-roll';
      target: PassiveEffectTarget;
      minClones: number;
      maxClones: number;
      durationTurns: number;
    }
  | {
      type: 'cleanse';
      target: PassiveEffectTarget;
      statusIds: ('burn' | 'weakness' | 'poison' | 'shock')[];
    }
  | {
      type: 'resource';
      target: PassiveEffectTarget;
      resource: 'wrath' | 'chakra';
      amount: number;
    };

export interface PassiveSkillEntry {
  id: string;
  name: string;
  description: string;
  level: number;
  bloodlineRequirements?: ActiveSkillBloodlineRequirement[];
  trigger: PassiveSkillTrigger;
  procChance: number; // 0..1 (e.g. 0.5 = 50%)
  statBonuses: PassiveStatBonuses;
  effects: PassiveSkillEffect[];
  iconKey: SkillIconKey;
}

export interface OwnedPassiveSkillState {
  level: number;
}

export interface PassiveSlotState {
  unlocked: boolean;
  unlockCostGold: 300 | 1000;
  skill: PassiveSkillEntry | null;
}

export type EquipmentSlotKey =
  | 'headband'
  | 'armor'
  | 'gauntlet'
  | 'kunai'
  | 'necklace'
  | 'ring'
  | 'shuriken'
  | 'boots';

export type EquipmentSpecialEffectTrigger =
  | 'after-unique-skill'
  | 'after-active-skill'
  | 'after-damage-taken';

export type EquipmentEffectTarget =
  | 'self'
  | 'attacker'
  | 'all-allies'
  | 'front-allies'
  | 'lowest-hp-pct-ally'
  | 'all-enemies'
  | 'front-enemies'
  | 'opposite-enemy'
  | 'normal-attack-enemy'
  | 'single-random-enemy';

export type EquipmentEffectAction =
  | {
      type: 'damage';
      target: EquipmentEffectTarget;
      damageType: DamageType;
      multiplier?: number;
      flatDamage?: number;
      ignoreDefense?: boolean;
    }
  | {
      type: 'taijutsu-shield';
      target: EquipmentEffectTarget;
      charges: number;
      durationTurns: number;
    }
  | {
      type: 'ninjutsu-shield';
      target: EquipmentEffectTarget;
      charges: number;
      durationTurns: number;
      /** Optional independent activation chance in percentage (0..100) for multi-roll effects. */
      chance?: number;
    }
  | {
      type: 'taijutsu-reflect';
      target: EquipmentEffectTarget;
      charges: number;
      durationTurns: number;
    }
  | {
      type: 'absorb';
      target: EquipmentEffectTarget;
      flatValue?: number;
      maxHpPct?: number;
      statRatio?: { stat: 'hp' | 'tAtk' | 'nAtk' | 'tDef' | 'nDef'; ratio: number };
    }
  | {
      type: 'heal';
      target: EquipmentEffectTarget;
      flatValue?: number;
      maxHpPct?: number;
      nAtkRatio?: number;
    }
  | {
      type: 'heal-buff';
      target: EquipmentEffectTarget;
      durationTurns: number;
      flatValue?: number;
      maxHpPct?: number;
    }
  | {
      type: 'cleanse';
      target: EquipmentEffectTarget;
      mode: 'selective' | 'all';
      statusIds?: BattleStatusId[];
    }
  | {
      type: 'shadow-clone';
      target: EquipmentEffectTarget;
      clones?: number;
      minClones?: number;
      maxClones?: number;
      durationTurns: number;
    }
  | {
      type: 'dodge-buff';
      target: EquipmentEffectTarget;
      dodgeBonus: number;
      durationTurns: number;
    }
  | {
      type: 'burn';
      target: EquipmentEffectTarget;
      durationTurns: number;
      nAtkRatio?: number;
      flatDamage?: number;
    }
  | {
      type: 'amaterasu-flame';
      target: EquipmentEffectTarget;
      nAtkRatio: number;
      flatDamage?: number;
      checkHit?: boolean;
    }
  | {
      type: 'shock';
      target: EquipmentEffectTarget;
      durationTurns: number;
      nAtkRatio: number;
      flatDamage?: number;
      checkHit?: boolean;
    }
  | {
      type: 'stun';
      target: EquipmentEffectTarget;
      durationTurns: number;
    }
  | {
      type: 'seal';
      target: EquipmentEffectTarget;
      durationTurns: number;
      checkHit?: boolean;
    }
  | {
      type: 'weakness';
      target: EquipmentEffectTarget;
      durationTurns: number;
      /** Optional independent activation chance in percentage (0..100) for multi-roll effects. */
      chance?: number;
      /** When true, applies without skipDecrementThisTurn even if target is the currently acting unit. */
      noSkipDecrement?: boolean;
    }
  | {
      type: 'curse-mark';
      target: EquipmentEffectTarget;
      kind: 'positive' | 'negative' | 'roll';
      positiveChance?: number;
    }
  | {
      type: 'resource';
      target: EquipmentEffectTarget;
      resource: 'wrath' | 'chakra';
      amount: number;
    }
  | {
      type: 'kamui';
      target: EquipmentEffectTarget;
    }
  | {
      type: 'revive-ally-sacrifice';
      target: EquipmentEffectTarget;
      reviveHpPct: number;
    };

export interface EquipmentSpecialEffect {
  id: string;
  name: string;
  trigger: EquipmentSpecialEffectTrigger;
  /** Fixed activation chance in percentage (0..100, e.g. 20, 35, 50). Does not scale with gear level. */
  chance: number;
  /** Optional custom chance badge label for multi-roll effects (e.g. '30% / 25%'). */
  chanceLabel?: string;
  /** When true on 'after-damage-taken', triggers ONLY on direct damage from Unique or Active Skills (not Normal Attacks). */
  onlySkillDamage?: boolean;
  /** Optional cap on how many times this special effect can activate per battle (e.g. 1). */
  maxTriggersPerBattle?: number;
  /** Optional HP threshold condition: triggers only if holder HP is strictly below maxHp * holderHpBelowPct (e.g. 0.20 = < 20% HP). */
  holderHpBelowPct?: number;
  /** Optional condition: triggers only if at least 1 dead ally (HP <= 0, excluding holder) exists in the same team. */
  requiresDeadAlly?: boolean;
  /** Description shown in UI (status durations always use "turno"/"turni"). */
  description: string;
  /** Ordered fixed combat actions executed when the effect triggers. */
  effects: EquipmentEffectAction[];
}

export interface GearPiece {
  id: string;
  slotKey?: EquipmentSlotKey;
  slot: string;
  name: string;
  imageUrl?: string;
  level: number;
  maxLevel?: number;
  equipped?: boolean;
  equippedTo?: string | null;
  locked?: boolean;
  rarity?: 'Common' | 'Rare' | 'Epic' | 'Legend';
  isUniqueEquipment?: boolean;
  uniqueOwnerKey?: string;
  uniqueOwnerKeys?: string[];
  uniqueOwnerLabel?: string;
  exclusiveToCharacter?: string;
  /** Equipment Refine level: 0 | 1 | 2 | 3 (default 0) */
  refineLevel?: number;
  polishLevel?: number;
  embedLevel?: number;
  awakeLevel?: number;
  bonusStat: 'atk' | 'def' | 'hp' | 'spd';
  bonusValue: number;
  chakraBonus?: number;
  chakraMax?: number;
  chakraPerLevel?: number;
  chakraMaxPerLevel?: number;
  initialChakraBonus?: number;
  initialChakra?: number;
  initialChakraPerLevel?: number;
  chakraRecoveryBonus?: number;
  chakraRec?: number;
  chakraRecPerLevel?: number;
  chakraRecoveryPerLevel?: number;
  dodgeBonus?: number;
  tAtkBonus?: number;
  nAtkBonus?: number;
  gAtkBonus?: number;
  gAtk?: number;
  hitBonus?: number;
  tDefBonus?: number;
  nDefBonus?: number;
  gDefBonus?: number;
  gDef?: number;
  critRateBonus?: number;
  critRate?: number;
  critResBonus?: number;
  critRes?: number;
  critScalerBonus?: number;
  critDefBonus?: number;
  critDef?: number;
  hpBonus?: number;
  hpPerLevel?: number;
  tAtkPerLevel?: number;
  nAtkPerLevel?: number;
  gAtkPerLevel?: number;
  tDefPerLevel?: number;
  nDefPerLevel?: number;
  gDefPerLevel?: number;
  hitPerLevel?: number;
  critRatePerLevel?: number;
  critResPerLevel?: number;
  critScalerPerLevel?: number;
  critDefPerLevel?: number;
  dodgePerLevel?: number;
  baseEnhanceSilver?: number;
  enhanceSilverPct?: number;
  specialEffect?: EquipmentSpecialEffect;
}

export interface NinjaGrowth {
  nin: number;
  tai: number;
  gen: number;
  vit: number;
  int: number;
}

export interface Ninja {
  id: string;
  templateId?: string;
  name: string;
  shortName?: string;
  title: string;
  imageUrl?: string;
  artKey:
    | 'itachi-crimson'
    | 'orochimaru-sasuke'
    | 'itachi-sasuke-duo'
    | 'sasuke-taka'
    | 'shadow-blade'
    | 'tsunade-sannin'
    | 'minato-flash'
    | 'jiraiya-sage'
    | 'deva-path'
    | 'choji-akimichi'
    | 'naruto-genin'
    | 'sasuke-genin'
    | 'sakura-genin'
    | 'iruka-chunin'
    | 'mizuki-chunin'
    | 'kakashi-jonin'
    | 'zabuza-mist'
    | 'haku-mist'
    | 'neji-genin'
    | 'kiba-genin'
    | 'temari-genin'
    | 'hinata-genin'
    | 'rock-lee-genin'
    | 'kankuro-genin'
    | 'gaara-genin'
    | 'dosu-genin'
    | 'zaku-genin'
    | 'kin-genin'
    | 'kabuto-genin'
    | 'gaara-ii'
    | 'gaara-iii'
    | 'jiraiya'
    | 'shikamaru'
    | 'shino'
    | 'orochimaru'
    | 'edo-hashirama'
    | 'edo-tobirama'
    | 'kakashi-ii'
    | 'kakashi-iii'
    | 'leaf-soldier'
    | 'bandit'
    | 'sarutobi'
    | 'itachi'
    | 'kisame'
    | 'might-guy'
    | 'tsunade'
    | 'kimimaro'
    | 'sakon'
    | 'jirobo'
    | 'kidomaru'
    | 'tayuya'
    | 'deidara'
    | 'sasori'
    | 'chiyo'
    | 'sakura-iii';
  grade: NinjaGrade;
  role: NinjaRole;
  frameStyle: FrameStyle;
  emblem: EmblemType;
  owned: boolean;
  locked?: boolean;
  evolutionStage?: number;
  level: number;
  xp?: number;
  stars: number; // 1 to 6
  breakthrough: number; // 0 to 10
  limitStage: number; // 1 to 5
  fragments: number;
  fragmentsNeeded: number;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseSpd: number;
  trainAtk: number;
  trainDef: number;
  trainHp: number;
  trainSpd: number;
  growth?: NinjaGrowth;
  skillLevel?: number;
  uniqueSkillLevels?: Record<string, number>;
  activeSkill?: ActiveSkillEntry | null;
  activeSkillLevels?: Record<string, number>;
  passiveSlots?: PassiveSlotState[];
  passiveSkillLevels?: Record<string, number>;
  cursedSealLevel?: number;
  bloodlineLevel?: number;
  bloodlineSlots?: (BloodlineId | null)[];
  pillsUsed?: number;
  costumeActive?: boolean;
  uniqueDamageType?: DamageType;
  ultimateName: string;
  ultimateDesc: string;
  bonds: { name: string; partnerIds: string[]; bonusLabel: string; bonusPct: number }[];
  gear: GearPiece[];
}

export interface SecretScroll {
  id: string;
  name: string;
  rarity: 'Mythic' | 'Legendary' | 'Epic';
  element: 'Fire' | 'Lightning' | 'Shadow' | 'Wind' | 'Seal';
  level: number;
  atkBonusPct: number;
  defBonusPct: number;
  hpBonusPct: number;
  equippedTo: string | null; // ninjaId
  description: string;
}

export interface NinjaSoul {
  id: string;
  name: string;
  rarity: 'Crimson' | 'Gold' | 'Purple' | 'Blue';
  stat: 'ATK' | 'DEF' | 'HP' | 'CHAKRA' | 'SPD';
  level: number;
  powerValue: number;
  equippedTo: string | null; // ninjaId
}

export interface SummonBeast {
  id: string;
  name: string;
  title: string;
  artKey: 'kurama' | 'gamabunta' | 'manda' | 'katsuyu' | 'enma';
  unlocked: boolean;
  level: number;
  stars: number;
  powerBonus: number;
  skillName: string;
  skillDesc: string;
  feedCost: number;
}

export interface RewardItem {
  id: string;
  category: 'daily' | 'milestone' | 'feast';
  title: string;
  subtitle: string;
  rewardText: string;
  gold?: number;
  silver?: number;
  stamina?: number;
  breakthroughStones?: number;
  trainingPills?: number;
  tsunadeFragments?: number;
  claimed: boolean;
  requirementMet: boolean;
}

export interface ClanTech {
  id: string;
  name: string;
  statLabel: string;
  level: number;
  maxLevel: number;
  bonusPerLevelPct: number;
  costContribution: number;
}

export interface ClanState {
  name: string;
  level: number;
  rank: number;
  membersCount: number;
  maxMembers: number;
  contribution: number;
  clanExp: number;
  clanExpMax: number;
  donatedToday: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossAttemptsLeft: number;
  techs: ClanTech[];
  roster: { name: string; role: string; level: number; combat: string }[];
}

export type MailReward =
  | {
      kind: 'cursed-seal';
      typeId: CursedSealTypeId;
      tier: CursedSealTier;
      level: number;
      exp?: number;
    }
  | {
      kind: 'silver';
      amount: number;
    }
  | {
      kind: 'gold';
      amount: number;
    }
  | {
      kind: 'bloodline-stones';
      amount: number;
    }
  | {
      kind: 'forge-stone';
      stoneKey: ForgeStoneKey;
      amount: number;
    };

export interface MailItem {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  claimed: boolean;
  rewards: MailReward[];
  // Optional legacy fields for backward compatibility with older saves
  sender?: string;
  date?: string;
  rewardText?: string;
  gold?: number;
  silver?: number;
  stamina?: number;
}

export interface TrainRoll {
  atk: number;
  def: number;
  hp: number;
  spd: number;
  mode: 'Normal' | 'Elite' | 'Sage';
}

export type ChakraStoneId =
  | 'chakra_stone_1'
  | 'chakra_stone_2'
  | 'chakra_stone_3'
  | 'chakra_stone_4'
  | 'chakra_stone_5'
  | 'chakra_stone_6'
  | 'chakra_stone_7'
  | 'chakra_stone_8'
  | 'chakra_stone_9'
  | 'chakra_stone_10';

export type MineTierId = 'copper' | 'silver' | 'gold' | 'diamond';

export type ForgeStoneKey =
  | 'forge_stone_1'
  | 'forge_stone_2'
  | 'forge_stone_3'
  | 'forge_stone_4'
  | 'forge_stone_5';

export interface ActiveMineOccupation {
  mineId: MineTierId;
  capturedAt: number;
  endsAt: number;
  totalOres: number;
}

export interface MineBattleLogEntry {
  id: string;
  timestamp: number;
  mineId: MineTierId;
  result: 'victory' | 'defeat' | 'collected' | 'abandoned';
  oresEarned?: number;
  message: string;
}

export interface MineState {
  activeOccupation: ActiveMineOccupation | null;
  dailyCapturesUsed: number;
  lastResetDate: string;
  battleHistory: MineBattleLogEntry[];
}

export interface RamenSushiState {
  claimedSlotKeys: string[];
}

export interface GamabuntaEventState {
  dateKey: string;
  attemptsUsed: number;
}

export interface FragmentSummonRule {
  ninjaId: string;
  fragmentsNeeded: number;
  evolutionStage: 1 | 2 | 3 | 4 | 5;
  uniqueSkillId?: string;
  summonLevel?: number;
}

export type ExpBookId =
  | 'exp_book_1'
  | 'exp_book_2'
  | 'exp_book_3'
  | 'exp_book_4'
  | 'exp_book_5'
  | 'exp_book_6';

export type ExpBookInventory = Record<ExpBookId, number>;

export interface GameState {
  playerName: string;
  level: number;
  xp: number;
  xpMax: number;
  stamina: number;
  maxStamina: number;
  lastStaminaRegenAt?: number | null;
  gold: number;
  silver: number;
  vip: number;
  soundEnabled: boolean;
  activeFormIndex: number; // 0, 1, 2
  formations: string[][]; // 3 presets, each up to 6 ninjaIds
  ninjas: Ninja[];
  equipment: GearPiece[];
  scrolls: SecretScroll[];
  ownedActiveSkills?: Record<string, OwnedActiveSkillState>;
  ownedPassiveSkills?: Record<string, OwnedPassiveSkillState>;
  cursedSeals: CursedSealInstance[];
  cursedSealHuntStage: CursedSealHuntStage;
  souls: NinjaSoul[];
  beasts: SummonBeast[];
  activeBeastId: string;
  rewards: RewardItem[];
  clan: ClanState;
  mails: MailItem[];
  mailbox: MailItem[];
  chapter7SealMailSent?: boolean;
  chapter1ForgeMailSent?: boolean;
  bonusTestResourcesMailSent?: boolean;
  expBooks: ExpBookInventory;
  inventory: {
    expScrolls: number;
    breakthroughStones: number;
    trainingPills: number;
    scrollEssence: number;
    soulDust: number;
    summonFood: number;
    ramenBowls: number;
    jutsuScrolls: number;
    iceMirrors: number;
    singleSharingans: number;
    shukakuEssences: number;
    sands: number;
    sealOfOrochimaru: number;
    chakra_stone_1: number;
    chakra_stone_2: number;
    chakra_stone_3: number;
    chakra_stone_4: number;
    chakra_stone_5: number;
    chakra_stone_6: number;
    chakra_stone_7: number;
    chakra_stone_8: number;
    chakra_stone_9: number;
    chakra_stone_10: number;
    forge_stone_1: number;
    forge_stone_2: number;
    forge_stone_3: number;
    forge_stone_4: number;
    forge_stone_5: number;
    bloodlineStones: number;
  };
  ores: number;
  mineState: MineState;
  ramenSushiState?: RamenSushiState;
  gamabuntaEventState: GamabuntaEventState;
  spendGoldProgress: number;
  arenaRank: number;
  dungeonStage: number;
  dungeonStars?: Record<string, number>;
  bonusStamina200Granted?: boolean;
  bonusCurrency10k5mGranted?: boolean;
  bonusSilver50mGranted?: boolean;
  bonusOres10mGranted?: boolean;
  bonusStamina500kGranted?: boolean;
  bonusGold50mGranted?: boolean;
  haku2MaterialPackGranted?: boolean;
  sasuke3Lv45Granted?: boolean;
  jiraiyaLv40Granted?: boolean;
  shikamaruLv30Granted?: boolean;
  shinoLv30Granted?: boolean;
  orochimaruLv40Granted?: boolean;
  edoHashiramaLv40Granted?: boolean;
  edoTobiramaLv40Granted?: boolean;
  kakashi2Lv30Granted?: boolean;
  kakashi3Lv40Granted?: boolean;
  leafSoldierLv30Granted?: boolean;
  banditLv30Granted?: boolean;
  sarutobiLv40Granted?: boolean;
  itachiLv40Granted?: boolean;
  kisameLv40Granted?: boolean;
  mightGuyLv40Granted?: boolean;
  tsunadeLv40Granted?: boolean;
  kimimaroLv40Granted?: boolean;
  sakonLv40Granted?: boolean;
  jiroboLv40Granted?: boolean;
  kidomaruLv40Granted?: boolean;
  tayuyaLv40Granted?: boolean;
  gaara3Lv40Granted?: boolean;
  deidaraLv40Granted?: boolean;
  sasoriLv40Granted?: boolean;
  chiyoLv40Granted?: boolean;
  sakura3Lv40Granted?: boolean;
  shukakuBodyGranted?: boolean;
  gamabuntaGranted?: boolean;
  gamabuntaSecondCopyGranted?: boolean;
  mightGuySuitTestGranted?: boolean;
  mightyBeltTestGranted?: boolean;
  handBandagesTestGranted?: boolean;
  tsunadeCoatTestGranted?: boolean;
  tsunadeNecklaceTestGranted?: boolean;
  kunai2TestGranted?: boolean;
  armor2TestGranted?: boolean;
  necklace2TestGranted?: boolean;
  gloves2TestGranted?: boolean;
  shoes2TestGranted?: boolean;
  headband2TestGranted?: boolean;
  ring2TestGranted?: boolean;
  shuriken2TestGranted?: boolean;
  orochimaruRingTestGranted?: boolean;
  swordOfKusanagiTestGranted?: boolean;
  itachiRingTestGranted?: boolean;
  totsukaBladeTestGranted?: boolean;
  slugTestGranted?: boolean;
  clayBirdTestGranted?: boolean;
  clayBodyTestGranted?: boolean;
  kamuiTestGranted?: boolean;
  sacrificeTestGranted?: boolean;
  sakuraGlovesTestGranted?: boolean;
  puppetTailTestGranted?: boolean;
  samehadaTestGranted?: boolean;
  chidoriGauntletTestGranted?: boolean;
  fireBallActiveSkillGranted?: boolean;
  curseMarkActiveSkillGranted?: boolean;
  c0DragonActiveSkillGranted?: boolean;
  earthWallPassiveSkillGranted?: boolean;
  shadowCloneAlliesPassiveSkillGranted?: boolean;
  medicalCleansePassiveSkillGranted?: boolean;
}

export type CursedSealTypeId = 'wrath' | 'fire' | 'water' | 'stone' | 'wind' | 'devil';

export type CursedSealTier = 1 | 2 | 3;

export type CursedSealHuntStage = 0 | 1 | 2 | 3 | 4;

export interface CursedSealInstance {
  id: string;
  typeId: CursedSealTypeId;
  tier: CursedSealTier;
  level: number;
  exp: number;
  equippedBy: string | null;
  slotIndex: number | null;
}


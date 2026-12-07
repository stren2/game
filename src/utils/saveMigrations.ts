import { createDefaultRamenSushiState, normalizeRamenSushiState } from '../data/ramenSushiData';
import {
  createDefaultGamabuntaEventState,
  normalizeGamabuntaEventState,
} from '../data/gamabuntaEventData';
import { DEFAULT_EXP_BOOKS_INVENTORY, normalizeExpBooksInventory } from '../data/expBooksData';
import {
  CHAPTER_1_FORGE_MAIL_ID,
  CHAPTER_7_REWARD_MAIL_ID,
  createChapter1ForgeRewardMail,
  createChapter7RewardMail,
  isNormalStageCleared,
  normalizeMailbox,
  UNLOCK_STAGE_KEYS,
} from './unlocks';
import {
  createArmor2Gear,
  createChidoriGauntletGear,
  createClayBirdGear,
  createClayBodyGear,
  createGamabuntaGear,
  createGloves2Gear,
  createHandBandagesGear,
  createHeadband2Gear,
  createItachiRingGear,
  createKamuiGear,
  createKunai2Gear,
  createMightGuySuitGear,
  createMightyBeltGear,
  createNecklace2Gear,
  createOrochimaruRingGear,
  createPuppetTailGear,
  createRing2Gear,
  createSacrificeGear,
  createSakuraGlovesGear,
  createSamehadaGear,
  createShoes2Gear,
  createShukakuBodyGear,
  createShuriken2Gear,
  createSlugGear,
  createSwordOfKusanagiGear,
  createTotsukaBladeGear,
  createTsunadeCoatGear,
  createTsunadeNecklaceGear,
  findGearCatalogTemplate,
  INITIAL_EQUIPMENT,
} from '../data/equipmentCatalog';
import {
  createDroppedNinjaCard,
  FRAGMENT_SUMMON_RULES,
  INITIAL_GAME_STATE,
  STORAGE_KEY,
} from '../data/initialData';
import { normalizeCursedSealHuntStage, normalizeCursedSeals } from '../data/cursedSealData';
import {
  ACTIVE_C0_DRAGON,
  ACTIVE_CURSE_MARK,
  ACTIVE_FIRE_BALL,
  CHAKRA_STONES,
  CHIYO_POISON_HANDS_UNIQUE,
  CURSED_SAND_UNIQUE,
  DEIDARA_C2_UNIQUE,
  getActiveSkillById,
  getUnlockedUniqueSkills,
  GREAT_CURSED_SAND_UNIQUE,
  KAKASHI_STAGE_2_UNIQUE,
  KAKASHI_STAGE_3_UNIQUE,
  MAX_ACTIVE_SKILL_LEVEL,
  MIGHT_GUY_STRONG_FIST_UNIQUE,
  NARUTO_STAGE_3_UNIQUE,
  normalizeOwnedActiveSkills,
  normalizeOwnedPassiveSkills,
  normalizePassiveSlots,
  PASSIVE_EARTH_WALL,
  PASSIVE_MEDICAL_CLEANSE,
  PASSIVE_SHADOW_CLONE_ALLIES,
  SAKURA_STAGE_2_UNIQUE,
  SAKURA_STAGE_3_UNIQUE,
  SASORI_RED_PUPPET_STRIKE_UNIQUE,
  SASUKE_STAGE_1_UNIQUE,
  SASUKE_STAGE_2_UNIQUE,
  SASUKE_STAGE_3_UNIQUE,
  TSUNADE_ADVANCED_HEALING_UNIQUE,
} from '../data/skillsData';
import { normalizeBloodlineSlots } from '../data/bloodlineData';
import { createDefaultMineState, FORGE_STONE_KEYS, normalizeMineState } from '../data/mineData';
import { TRAIN_EVOLUTIONS } from '../data/trainData';
import {
  GameState,
  GearPiece,
  MailItem,
  Ninja,
  NinjaSoul,
} from '../types/game';
import {
  getCardIdentityKey,
  getNinjaMaxLevel,
  MAX_GEAR_LEVEL,
  normalizeGearRefineLevel,
} from './combatPower';

export const MAX_NATURAL_STAMINA = 150;
export const STAMINA_REGEN_INTERVAL_MS = 6 * 60 * 1000; // 360.000 ms (+1 Stamina ogni 6 minuti)
export const STAMINA_REGEN_POLL_MS = 5000;

export function syncStaminaRegenTimestamp(
  nextStamina: number,
  currentLastRegenAt: number | null | undefined,
  now = Date.now()
): number | null {
  if (nextStamina >= MAX_NATURAL_STAMINA) return null;
  if (typeof currentLastRegenAt === 'number' && Number.isFinite(currentLastRegenAt)) {
    return currentLastRegenAt;
  }
  return now;
}

export function applyStaminaRegen(
  stamina: number,
  lastStaminaRegenAt: number | null | undefined,
  now = Date.now()
): { stamina: number; lastStaminaRegenAt: number | null } {
  if (stamina >= MAX_NATURAL_STAMINA) {
    return { stamina, lastStaminaRegenAt: null };
  }
  if (typeof lastStaminaRegenAt !== 'number' || !Number.isFinite(lastStaminaRegenAt)) {
    return { stamina, lastStaminaRegenAt: now };
  }
  const elapsed = now - lastStaminaRegenAt;
  if (elapsed < 0) {
    return { stamina, lastStaminaRegenAt: now };
  }
  if (elapsed < STAMINA_REGEN_INTERVAL_MS) {
    return { stamina, lastStaminaRegenAt };
  }
  const gained = Math.floor(elapsed / STAMINA_REGEN_INTERVAL_MS);
  const nextStamina = Math.min(MAX_NATURAL_STAMINA, stamina + gained);
  const nextLastRegenAt =
    nextStamina >= MAX_NATURAL_STAMINA
      ? null
      : lastStaminaRegenAt + gained * STAMINA_REGEN_INTERVAL_MS;
  return { stamina: nextStamina, lastStaminaRegenAt: nextLastRegenAt };
}

function buildHaku2MaterialPackCards(): Ninja[] {
  const cards: Ninja[] = [];
  const naruto3Recipe = TRAIN_EVOLUTIONS.find((r) => r.id === 'train-naruto-3');
  const narutoBase = createDroppedNinjaCard('naruto-lvl-0');
  if (narutoBase && naruto3Recipe) {
    cards.push({
      ...narutoBase,
      evolutionStage: 3,
      name: naruto3Recipe.evolvedName,
      shortName: naruto3Recipe.evolvedShortName,
      title: naruto3Recipe.evolvedTitle,
      imageUrl: naruto3Recipe.evolvedImageUrl,
      grade: naruto3Recipe.evolvedGrade,
      frameStyle: naruto3Recipe.evolvedFrameStyle,
      ultimateName: NARUTO_STAGE_3_UNIQUE.name,
      ultimateDesc: NARUTO_STAGE_3_UNIQUE.description,
      uniqueDamageType: NARUTO_STAGE_3_UNIQUE.damageType,
      skillLevel: 1,
      uniqueSkillLevels: { [NARUTO_STAGE_3_UNIQUE.id]: 1 },
    });
  }
  const kakashiCard = createDroppedNinjaCard('kakashi');
  if (kakashiCard) {
    cards.push({ ...kakashiCard, skillLevel: 1 });
  }
  const zabuzaCard = createDroppedNinjaCard('zabuza');
  if (zabuzaCard) {
    cards.push({ ...zabuzaCard, skillLevel: 1 });
  }
  return cards;
}

function buildSasuke3Lv45Card(): Ninja[] {
  const sasuke3Recipe = TRAIN_EVOLUTIONS.find((r) => r.id === 'train-sasuke-3');
  const sasukeBase = createDroppedNinjaCard('sasuke-uchiha-lvl-0');
  if (!sasukeBase || !sasuke3Recipe) return [];
  return [
    {
      ...sasukeBase,
      level: 45,
      xp: 0,
      evolutionStage: 3,
      name: sasuke3Recipe.evolvedName,
      shortName: sasuke3Recipe.evolvedShortName,
      title: sasuke3Recipe.evolvedTitle,
      imageUrl: sasuke3Recipe.evolvedImageUrl,
      grade: sasuke3Recipe.evolvedGrade,
      frameStyle: sasuke3Recipe.evolvedFrameStyle,
      ultimateName: SASUKE_STAGE_3_UNIQUE.name,
      ultimateDesc: SASUKE_STAGE_3_UNIQUE.description,
      uniqueDamageType: SASUKE_STAGE_3_UNIQUE.damageType,
      skillLevel: 1,
      uniqueSkillLevels: {
        [SASUKE_STAGE_1_UNIQUE.id]: 1,
        [SASUKE_STAGE_2_UNIQUE.id]: 1,
        [SASUKE_STAGE_3_UNIQUE.id]: 1,
      },
    },
  ];
}

function buildJiraiyaLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'jiraiya');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'flame-goemon': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildShikamaruLv30Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'shikamaru');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 2,
      level: 30,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'unique-kabuto-1': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildShinoLv30Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'shino');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 2,
      level: 30,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'unique-kabuto-1': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildOrochimaruLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'orochimaru');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'snake-curse-seal': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildEdoHashiramaLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'edo-hashirama');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'edo-seal': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildEdoTobiramaLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'edo-tobirama');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'edo-seal': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildKakashi2Lv30Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'kakashi-ii');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 2,
      level: 30,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { chidori: 1, 'unique-kakashi-1': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildKakashi3Lv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'kakashi-iii');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      templateId: 'kakashi',
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: {
        [KAKASHI_STAGE_3_UNIQUE.id]: 1,
        [KAKASHI_STAGE_2_UNIQUE.id]: 1,
        'unique-kakashi-1': 1,
      },
      bloodlineSlots: normalizeBloodlineSlots(tpl.bloodlineSlots),
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildSakura3Lv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'sakura-iii');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      templateId: 'sakura',
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: {
        [SAKURA_STAGE_3_UNIQUE.id]: 1,
        [SAKURA_STAGE_2_UNIQUE.id]: 1,
        'unique-sakura-1': 1,
      },
      bloodlineSlots: normalizeBloodlineSlots(tpl.bloodlineSlots),
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildLeafSoldierLv30Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'leaf-soldier');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 2,
      level: 30,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'shuriken-attack': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildBanditLv30Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'bandit');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 2,
      level: 30,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'shuriken-attack': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildSarutobiLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'sarutobi');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'reaper-seal': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildItachiLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'itachi');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'ninjutsu-flame': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildKisameLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'kisame');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'shark-bullet': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildMightGuyLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'might-guy');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'strong-fist': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildTsunadeLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'tsunade');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'advanced-healing': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildKimimaroLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'kimimaro');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'bone-dance': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildSakonLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'sakon');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'fierce-pierce': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildJiroboLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'jirobo');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'rock-wall': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildKidomaruLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'kidomaru');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'spider-war-bow': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildTayuyaLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'tayuya');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'demonic-flute': 1 },
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildGaara3Lv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'gaara-iii');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      templateId: 'gaara',
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: {
        [GREAT_CURSED_SAND_UNIQUE.id]: 1,
        [CURSED_SAND_UNIQUE.id]: 1,
        'unique-gaara-1': 1,
      },
      bloodlineSlots: normalizeBloodlineSlots(tpl.bloodlineSlots),
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildDeidaraLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'deidara');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { c2: 1 },
      activeSkill: null,
      bloodlineSlots: normalizeBloodlineSlots(tpl.bloodlineSlots),
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildSasoriLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'sasori');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'red-puppet-strike': 1 },
      ultimateDesc: SASORI_RED_PUPPET_STRIKE_UNIQUE.description,
      activeSkill: null,
      bloodlineSlots: normalizeBloodlineSlots(tpl.bloodlineSlots),
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

function buildChiyoLv40Card(): Ninja[] {
  const tpl = INITIAL_GAME_STATE.ninjas.find((n) => n.id === 'chiyo');
  if (!tpl) return [];
  return [
    {
      ...tpl,
      evolutionStage: 3,
      level: 40,
      xp: 0,
      skillLevel: 1,
      uniqueSkillLevels: { 'poison-hands': 1 },
      ultimateDesc: CHIYO_POISON_HANDS_UNIQUE.description,
      activeSkill: null,
      bloodlineSlots: normalizeBloodlineSlots(tpl.bloodlineSlots),
      gear: tpl.gear.map((g) => ({ ...g })),
    },
  ];
}

export function buildFreshInitialState(): GameState {
  return {
    ...INITIAL_GAME_STATE,
    ninjas: [
      ...INITIAL_GAME_STATE.ninjas,
      ...buildHaku2MaterialPackCards(),
      ...buildSasuke3Lv45Card(),
    ].map((n) => ({
      ...n,
      ultimateDesc:
        n.ultimateName === 'Red Puppet Strike'
          ? SASORI_RED_PUPPET_STRIKE_UNIQUE.description
          : n.ultimateName === 'Poison Hands'
            ? CHIYO_POISON_HANDS_UNIQUE.description
            : n.ultimateDesc,
      bloodlineSlots: normalizeBloodlineSlots(n.bloodlineSlots),
    })),
    inventory: {
      ...INITIAL_GAME_STATE.inventory,
      iceMirrors: (INITIAL_GAME_STATE.inventory.iceMirrors ?? 0) + 10,
    },
    haku2MaterialPackGranted: true,
    sasuke3Lv45Granted: true,
    jiraiyaLv40Granted: true,
    shikamaruLv30Granted: true,
    shinoLv30Granted: true,
    orochimaruLv40Granted: true,
    edoHashiramaLv40Granted: true,
    edoTobiramaLv40Granted: true,
    kakashi2Lv30Granted: true,
    kakashi3Lv40Granted: true,
    leafSoldierLv30Granted: true,
    banditLv30Granted: true,
    sarutobiLv40Granted: true,
    itachiLv40Granted: true,
    kisameLv40Granted: true,
    mightGuyLv40Granted: true,
    tsunadeLv40Granted: true,
    kimimaroLv40Granted: true,
    sakonLv40Granted: true,
    jiroboLv40Granted: true,
    kidomaruLv40Granted: true,
    tayuyaLv40Granted: true,
    gaara3Lv40Granted: true,
    deidaraLv40Granted: true,
    sasoriLv40Granted: true,
    chiyoLv40Granted: true,
    sakura3Lv40Granted: true,
    shukakuBodyGranted: true,
    gamabuntaGranted: true,
    gamabuntaSecondCopyGranted: true,
    mightGuySuitTestGranted: true,
    mightyBeltTestGranted: true,
    handBandagesTestGranted: true,
    tsunadeCoatTestGranted: true,
    tsunadeNecklaceTestGranted: true,
    orochimaruRingTestGranted: true,
    swordOfKusanagiTestGranted: true,
    itachiRingTestGranted: true,
    totsukaBladeTestGranted: true,
    slugTestGranted: true,
    clayBirdTestGranted: true,
    clayBodyTestGranted: true,
    kamuiTestGranted: true,
    sacrificeTestGranted: true,
    sakuraGlovesTestGranted: true,
    puppetTailTestGranted: true,
    samehadaTestGranted: true,
    chidoriGauntletTestGranted: true,
    ring2TestGranted: true,
    shuriken2TestGranted: true,
    bonusSilver50mGranted: true,
    bonusOres10mGranted: true,
    bonusStamina500kGranted: true,
    bonusGold50mGranted: true,
    ownedActiveSkills: {
      [ACTIVE_FIRE_BALL.id]: { level: 1 },
      [ACTIVE_CURSE_MARK.id]: { level: 1 },
      [ACTIVE_C0_DRAGON.id]: { level: 1 },
    },
    ownedPassiveSkills: {
      [PASSIVE_EARTH_WALL.id]: { level: 1 },
      [PASSIVE_SHADOW_CLONE_ALLIES.id]: { level: 1 },
      [PASSIVE_MEDICAL_CLEANSE.id]: { level: 1 },
    },
    fireBallActiveSkillGranted: true,
    curseMarkActiveSkillGranted: true,
    c0DragonActiveSkillGranted: true,
    earthWallPassiveSkillGranted: true,
    shadowCloneAlliesPassiveSkillGranted: true,
    medicalCleansePassiveSkillGranted: true,
    ores: 10_000_000,
    mineState: createDefaultMineState(),
    ramenSushiState: createDefaultRamenSushiState(),
    gamabuntaEventState: createDefaultGamabuntaEventState(),
    cursedSeals: [],
    cursedSealHuntStage: 0,
    mailbox: [createDevBonusResourcesMail()],
    chapter7SealMailSent: false,
    chapter1ForgeMailSent: false,
    bonusTestResourcesMailSent: true,
    expBooks: { ...DEFAULT_EXP_BOOKS_INVENTORY },
  };
}

export const DEV_BONUS_RESOURCES_MAIL_ID = 'mail-dev-bonus-500m-silver-50k-bloodline';

export function createDevBonusResourcesMail(createdAt = Date.now()): MailItem {
  return {
    id: DEV_BONUS_RESOURCES_MAIL_ID,
    title: 'Risorse di Test (Developer)',
    body: 'Ecco il pacchetto risorse una tantum per testare Mailbox, Bloodline, Refine e Cursed Seal.',
    createdAt,
    read: false,
    claimed: false,
    rewards: [
      { kind: 'silver', amount: 500_000_000 },
      { kind: 'bloodline-stones', amount: 50_000 },
    ],
  };
}

export function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildFreshInitialState();
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !Array.isArray(parsed.ninjas) || !Array.isArray(parsed.formations)) {
      return buildFreshInitialState();
    }
    const migrateGearPiece = (g: GearPiece, tpl?: GearPiece): GearPiece => {
      const legacy = g as GearPiece & {
        tenacityBonus?: number;
        critBonus?: number;
        criticalMultiplierBonus?: number;
        criticalReductionBonus?: number;
      };
      const {
        tenacityBonus,
        critBonus,
        criticalMultiplierBonus,
        criticalReductionBonus,
        ...rest
      } = legacy;
      const catalogTpl = findGearCatalogTemplate(rest) ?? (tpl ? findGearCatalogTemplate(tpl) : undefined);
      if (catalogTpl) {
        return {
          ...catalogTpl,
          id: rest.id,
          level: rest.level,
          maxLevel: Math.max(rest.maxLevel ?? catalogTpl.maxLevel ?? MAX_GEAR_LEVEL, MAX_GEAR_LEVEL),
          equipped: rest.equipped,
          equippedTo: rest.equippedTo ?? null,
          locked: rest.locked,
          refineLevel: normalizeGearRefineLevel(rest.refineLevel),
          polishLevel: rest.polishLevel ?? 0,
          embedLevel: rest.embedLevel ?? 0,
          awakeLevel: rest.awakeLevel ?? 0,
          specialEffect: catalogTpl.specialEffect,
        };
      }
      return {
        ...tpl,
        ...rest,
        maxLevel: Math.max(rest.maxLevel ?? tpl?.maxLevel ?? 30, MAX_GEAR_LEVEL),
        refineLevel: normalizeGearRefineLevel(rest.refineLevel),
        chakraBonus: rest.chakraBonus ?? tpl?.chakraBonus ?? tenacityBonus,
        chakraRecoveryBonus: rest.chakraRecoveryBonus ?? tpl?.chakraRecoveryBonus,
        initialChakraBonus: rest.initialChakraBonus ?? tpl?.initialChakraBonus,
        critRateBonus: rest.critRateBonus ?? tpl?.critRateBonus ?? criticalMultiplierBonus ?? critBonus,
        critResBonus: rest.critResBonus ?? tpl?.critResBonus ?? criticalReductionBonus,
        critScalerBonus: rest.critScalerBonus ?? tpl?.critScalerBonus,
        critDefBonus: rest.critDefBonus ?? tpl?.critDefBonus,
      };
    };

    const migratedOwnedActiveSkills = normalizeOwnedActiveSkills(
      parsed.ownedActiveSkills,
      !parsed.fireBallActiveSkillGranted,
      !parsed.curseMarkActiveSkillGranted,
      !parsed.c0DragonActiveSkillGranted
    );

    const migratedOwnedPassiveSkills = normalizeOwnedPassiveSkills(
      parsed.ownedPassiveSkills,
      !parsed.earthWallPassiveSkillGranted,
      !parsed.shadowCloneAlliesPassiveSkillGranted,
      !parsed.medicalCleansePassiveSkillGranted
    );

    const migrateActiveSkill = (skill?: typeof INITIAL_GAME_STATE.ninjas[number]['activeSkill']) => {
      if (!skill) return null;
      const tpl = getActiveSkillById(skill.id);
      const sharedLv = migratedOwnedActiveSkills[skill.id]?.level;
      const resolvedLv = Math.max(
        1,
        Math.min(MAX_ACTIVE_SKILL_LEVEL, Math.floor(sharedLv ?? skill.level ?? 1))
      );
      return tpl
        ? {
            ...tpl,
            level: resolvedLv,
          }
        : { ...skill, level: resolvedLv };
    };

    const normalizeSkillLevelMap = (map?: Record<string, number>) =>
      map
        ? Object.fromEntries(
            Object.entries(map).map(([k, v]) => [k, Math.max(1, Number(v) || 1)])
          )
        : undefined;

    // Backfill newly added ninjas & strip removed legacy entries seamlessly for existing local saves
    const removedIds = new Set(['sakura-haruno-lvl-0']);
    const savedNinjas = parsed.ninjas.filter((n) => !removedIds.has(n.id));
    const existingIds = new Set(savedNinjas.map((n) => n.id));
    const mergedNinjas = [
      ...savedNinjas.map((n) => {
        const normalizedTemplateId = n.templateId ?? (n.id === 'gaara-ii' ? 'gaara' : undefined);
        const identityKey = normalizedTemplateId ?? n.id;
        const template = INITIAL_GAME_STATE.ninjas.find((t) => t.id === identityKey);
        const nStage = n.evolutionStage ?? 1;
        const evoRecipe =
          nStage >= 2
            ? TRAIN_EVOLUTIONS.find(
                (r) =>
                  r.sourceTemplateId === identityKey &&
                  (r.targetStage ?? 2) === nStage
              )
            : undefined;
        const cardMaxLevel = getNinjaMaxLevel(n);
        const unlockedForSaved = template
          ? getUnlockedUniqueSkills({ ...template, evolutionStage: n.evolutionStage ?? template.evolutionStage })
          : [];
        const matchedSavedUnique = unlockedForSaved.find((u) => u.name === n.ultimateName);
        const autoUpgradeSakura2 =
          template?.id === 'sakura' &&
          (n.evolutionStage ?? 1) === 2 &&
          !n.uniqueSkillLevels?.['unique-sakura-2'];
        const normalizedUniqueLevels = normalizeSkillLevelMap(n.uniqueSkillLevels);
        const resolvedUniqueLevels = autoUpgradeSakura2
          ? { ...(normalizedUniqueLevels ?? {}), 'unique-sakura-2': 1 }
          : normalizedUniqueLevels;
        const fragmentRule = template && !normalizedTemplateId ? FRAGMENT_SUMMON_RULES[template.id] : undefined;
        return template
          ? {
              ...template,
              ...n,
              ...(normalizedTemplateId ? { templateId: normalizedTemplateId } : {}),
              fragments: Math.max(0, Number(n.fragments ?? 0) || 0),
              fragmentsNeeded: fragmentRule
                ? fragmentRule.fragmentsNeeded
                : (n.fragmentsNeeded ?? template.fragmentsNeeded),
              name: evoRecipe ? evoRecipe.evolvedName : template.name,
              shortName: evoRecipe ? evoRecipe.evolvedShortName : template.shortName,
              title: evoRecipe ? evoRecipe.evolvedTitle : template.title,
              imageUrl: evoRecipe ? evoRecipe.evolvedImageUrl : template.imageUrl,
              grade: evoRecipe ? evoRecipe.evolvedGrade : template.grade,
              frameStyle: evoRecipe
                ? evoRecipe.evolvedFrameStyle
                : nStage === 1 && (n.id.includes('__drop_') || n.id.includes('__frag_'))
                  ? 'green'
                  : template.frameStyle,
              ultimateName: autoUpgradeSakura2
                ? SAKURA_STAGE_2_UNIQUE.name
                : matchedSavedUnique
                  ? matchedSavedUnique.name
                  : template.ultimateName,
              ultimateDesc: autoUpgradeSakura2
                ? SAKURA_STAGE_2_UNIQUE.description
                : matchedSavedUnique
                  ? matchedSavedUnique.description
                  : template.ultimateDesc,
              uniqueDamageType: autoUpgradeSakura2
                ? SAKURA_STAGE_2_UNIQUE.damageType
                : matchedSavedUnique
                  ? matchedSavedUnique.damageType
                  : template.uniqueDamageType,
              level: Math.min(cardMaxLevel, Math.max(0, n.level)),
              xp: n.level >= cardMaxLevel ? 0 : Math.max(0, n.xp ?? 0),
              skillLevel: autoUpgradeSakura2
                ? 1
                : Math.max(1, n.skillLevel ?? template.skillLevel ?? 1),
              uniqueSkillLevels: resolvedUniqueLevels,
              activeSkillLevels: normalizeSkillLevelMap(n.activeSkillLevels),
              passiveSkillLevels: undefined,
              gear: (n.gear?.some((g) => g.slotKey) ? n.gear : template.gear).map((g) => {
                const matchTpl = template.gear.find((tg) => tg.slotKey === g.slotKey);
                return migrateGearPiece(g, matchTpl);
              }),
              growth: n.growth ?? template.growth,
              bloodlineSlots: normalizeBloodlineSlots(n.bloodlineSlots),
              passiveSlots: normalizePassiveSlots(n.passiveSlots, migratedOwnedPassiveSkills),
              activeSkill: migrateActiveSkill(n.activeSkill),
            }
          : {
              ...n,
              ultimateDesc:
                n.ultimateName === 'Advanced Healing'
                  ? TSUNADE_ADVANCED_HEALING_UNIQUE.description
                  : n.ultimateName === 'Strong Fist'
                    ? MIGHT_GUY_STRONG_FIST_UNIQUE.description
                    : n.ultimateName === 'C2'
                      ? DEIDARA_C2_UNIQUE.description
                      : n.ultimateName === 'Chidori II'
                        ? KAKASHI_STAGE_3_UNIQUE.description
                        : n.ultimateName === 'Red Puppet Strike'
                          ? SASORI_RED_PUPPET_STRIKE_UNIQUE.description
                          : n.ultimateName === 'Poison Hands'
                            ? CHIYO_POISON_HANDS_UNIQUE.description
                            : n.ultimateDesc,
              skillLevel: Math.max(1, n.skillLevel ?? 1),
              uniqueSkillLevels: normalizeSkillLevelMap(n.uniqueSkillLevels),
              activeSkillLevels: normalizeSkillLevelMap(n.activeSkillLevels),
              passiveSkillLevels: undefined,
              bloodlineSlots: normalizeBloodlineSlots(n.bloodlineSlots),
              gear: n.gear?.map((g) => migrateGearPiece(g)),
              passiveSlots: normalizePassiveSlots(n.passiveSlots, migratedOwnedPassiveSkills),
              activeSkill: migrateActiveSkill(n.activeSkill),
            };
      }),
      ...INITIAL_GAME_STATE.ninjas.filter(
        (t) =>
          !existingIds.has(t.id) &&
          t.id !== 'jiraiya' &&
          t.id !== 'shikamaru' &&
          t.id !== 'shino' &&
          t.id !== 'orochimaru' &&
          t.id !== 'edo-hashirama' &&
          t.id !== 'edo-tobirama' &&
          t.id !== 'kakashi-ii' &&
          t.id !== 'kakashi-iii' &&
          t.id !== 'leaf-soldier' &&
          t.id !== 'bandit' &&
          t.id !== 'sarutobi' &&
          t.id !== 'itachi' &&
          t.id !== 'kisame' &&
          t.id !== 'might-guy' &&
          t.id !== 'tsunade' &&
          t.id !== 'kimimaro' &&
          t.id !== 'sakon' &&
          t.id !== 'jirobo' &&
          t.id !== 'kidomaru' &&
          t.id !== 'tayuya' &&
          t.id !== 'gaara-iii' &&
          t.id !== 'deidara' &&
          t.id !== 'sasori' &&
          t.id !== 'chiyo' &&
          t.id !== 'sakura-iii'
      ),
    ];
    const ninjaById = new Map(mergedNinjas.map((n) => [n.id, n]));
    const migratedFormations = parsed.formations.map((f) => {
      const hasNewSakura = f.includes('sakura');
      const seenCardKeys = new Set<string>();
      return f.map((rawId) => {
        const id = rawId === 'sakura-haruno-lvl-0' ? (hasNewSakura ? '' : 'sakura') : rawId;
        if (!id) return '';
        const ninja = ninjaById.get(id);
        if (!ninja) return '';
        const cardKey = getCardIdentityKey(ninja);
        if (seenCardKeys.has(cardKey)) return '';
        seenCardKeys.add(cardKey);
        return id;
      });
    });
    const migratedSouls = (parsed.souls ?? INITIAL_GAME_STATE.souls).map((s) => ({
      ...s,
      stat: ((s.stat as string) === 'CRIT' ? 'CHAKRA' : s.stat) as NinjaSoul['stat'],
    }));

    let migratedEquipment: GearPiece[];
    if (Array.isArray(parsed.equipment) && parsed.equipment.length > 0) {
      const hasKunai = parsed.equipment.some((g) => g.id === 'eq-kunai-1');
      const normalized = parsed.equipment.map((g) => {
        const tpl = INITIAL_EQUIPMENT.find((t) => t.id === g.id);
        const migrated = migrateGearPiece(g, tpl);
        return { ...migrated, equippedTo: migrated.equippedTo ?? null, equipped: Boolean(migrated.equippedTo) };
      });
      migratedEquipment = hasKunai ? normalized : [INITIAL_EQUIPMENT[0], ...normalized];
    } else {
      const legacyModified: GearPiece[] = [];
      for (const n of mergedNinjas) {
        for (const g of n.gear ?? []) {
          if (
            g.equipped ||
            g.level > 1 ||
            (g.refineLevel ?? 0) > 0 ||
            (g.polishLevel ?? 0) > 0 ||
            (g.embedLevel ?? 0) > 0 ||
            (g.awakeLevel ?? 0) > 0
          ) {
            legacyModified.push({
              ...g,
              equippedTo: g.equipped ? n.id : null,
              equipped: Boolean(g.equipped),
            });
          }
        }
      }
      const existingEqIds = new Set(legacyModified.map((g) => g.id));
      migratedEquipment = [
        ...legacyModified,
        ...INITIAL_EQUIPMENT.filter((t) => !existingEqIds.has(t.id)),
      ];
    }

    if (
      !parsed.shukakuBodyGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-shukaku-body-1')
    ) {
      migratedEquipment = [...migratedEquipment, createShukakuBodyGear('eq-shukaku-body-1')];
    }
    if (
      !parsed.gamabuntaGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-gamabunta-1')
    ) {
      migratedEquipment = [...migratedEquipment, createGamabuntaGear('eq-gamabunta-1')];
    }
    if (
      !parsed.gamabuntaSecondCopyGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-gamabunta-2')
    ) {
      migratedEquipment = [...migratedEquipment, createGamabuntaGear('eq-gamabunta-2')];
    }
    if (
      !parsed.mightGuySuitTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-might-guy-suit-1')
    ) {
      migratedEquipment = [...migratedEquipment, createMightGuySuitGear('eq-might-guy-suit-1')];
    }
    if (
      !parsed.mightyBeltTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-mighty-belt-1')
    ) {
      migratedEquipment = [...migratedEquipment, createMightyBeltGear('eq-mighty-belt-1')];
    }
    if (
      !parsed.handBandagesTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-hand-bandages-1')
    ) {
      migratedEquipment = [...migratedEquipment, createHandBandagesGear('eq-hand-bandages-1')];
    }
    if (
      !parsed.tsunadeCoatTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-tsunade-coat-1')
    ) {
      migratedEquipment = [...migratedEquipment, createTsunadeCoatGear('eq-tsunade-coat-1')];
    }
    if (
      !parsed.tsunadeNecklaceTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-tsunade-necklace-1')
    ) {
      migratedEquipment = [...migratedEquipment, createTsunadeNecklaceGear('eq-tsunade-necklace-1')];
    }
    if (
      !parsed.kunai2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-kunai-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createKunai2Gear('eq-kunai-ii-1')];
    }
    if (
      !parsed.armor2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-armor-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createArmor2Gear('eq-armor-ii-1')];
    }
    if (
      !parsed.necklace2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-necklace-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createNecklace2Gear('eq-necklace-ii-1')];
    }
    if (
      !parsed.gloves2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-gloves-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createGloves2Gear('eq-gloves-ii-1')];
    }
    if (
      !parsed.shoes2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-shoes-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createShoes2Gear('eq-shoes-ii-1')];
    }
    if (
      !parsed.headband2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-headband-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createHeadband2Gear('eq-headband-ii-1')];
    }
    if (
      !parsed.ring2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-ring-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createRing2Gear('eq-ring-ii-1')];
    }
    if (
      !parsed.shuriken2TestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-shuriken-ii-1')
    ) {
      migratedEquipment = [...migratedEquipment, createShuriken2Gear('eq-shuriken-ii-1')];
    }
    if (
      !parsed.orochimaruRingTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-orochimaru-ring-1')
    ) {
      migratedEquipment = [...migratedEquipment, createOrochimaruRingGear('eq-orochimaru-ring-1')];
    }
    if (
      !parsed.swordOfKusanagiTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-sword-of-kusanagi-1')
    ) {
      migratedEquipment = [
        ...migratedEquipment,
        createSwordOfKusanagiGear('eq-sword-of-kusanagi-1'),
      ];
    }
    if (
      !parsed.itachiRingTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-itachi-ring-1')
    ) {
      migratedEquipment = [...migratedEquipment, createItachiRingGear('eq-itachi-ring-1')];
    }
    if (
      !parsed.totsukaBladeTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-totsuka-blade-1')
    ) {
      migratedEquipment = [...migratedEquipment, createTotsukaBladeGear('eq-totsuka-blade-1')];
    }
    if (
      !parsed.slugTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-slug-1')
    ) {
      migratedEquipment = [...migratedEquipment, createSlugGear('eq-slug-1')];
    }
    if (
      !parsed.clayBirdTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-clay-bird-1')
    ) {
      migratedEquipment = [...migratedEquipment, createClayBirdGear('eq-clay-bird-1')];
    }
    if (
      !parsed.clayBodyTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-clay-body-1')
    ) {
      migratedEquipment = [...migratedEquipment, createClayBodyGear('eq-clay-body-1')];
    }
    if (
      !parsed.kamuiTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-kamui-1')
    ) {
      migratedEquipment = [...migratedEquipment, createKamuiGear('eq-kamui-1')];
    }
    if (
      !parsed.sacrificeTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-sacrifice-1')
    ) {
      migratedEquipment = [...migratedEquipment, createSacrificeGear('eq-sacrifice-1')];
    }
    if (
      !parsed.sakuraGlovesTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-sakura-gloves-1')
    ) {
      migratedEquipment = [...migratedEquipment, createSakuraGlovesGear('eq-sakura-gloves-1')];
    }
    if (
      !parsed.puppetTailTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-puppet-tail-1')
    ) {
      migratedEquipment = [...migratedEquipment, createPuppetTailGear('eq-puppet-tail-1')];
    }
    if (
      !parsed.samehadaTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-samehada-1')
    ) {
      migratedEquipment = [...migratedEquipment, createSamehadaGear('eq-samehada-1')];
    }
    if (
      !parsed.chidoriGauntletTestGranted &&
      !migratedEquipment.some((g) => g.id === 'eq-chidori-gauntlet-1')
    ) {
      migratedEquipment = [
        ...migratedEquipment,
        createChidoriGauntletGear('eq-chidori-gauntlet-1'),
      ];
    }

    const bonusStamina = parsed.bonusStamina200Granted ? 0 : 200;
    const bonusStamina500k = parsed.bonusStamina500kGranted ? 0 : 500_000;
    const bonusGold = parsed.bonusCurrency10k5mGranted ? 0 : 10000;
    const bonusGold50m = parsed.bonusGold50mGranted ? 0 : 50_000_000;
    const bonusSilver = parsed.bonusCurrency10k5mGranted ? 0 : 5000000;
    const bonusSilver50m = parsed.bonusSilver50mGranted ? 0 : 50000000;
    const bonusOres10m = parsed.bonusOres10mGranted ? 0 : 10_000_000;
    const haku2PackCards = parsed.haku2MaterialPackGranted ? [] : buildHaku2MaterialPackCards();
    const sasuke3Lv45Cards = parsed.sasuke3Lv45Granted ? [] : buildSasuke3Lv45Card();
    const jiraiyaLv40Cards =
      parsed.jiraiyaLv40Granted || existingIds.has('jiraiya') ? [] : buildJiraiyaLv40Card();
    const shikamaruLv30Cards =
      parsed.shikamaruLv30Granted || existingIds.has('shikamaru') ? [] : buildShikamaruLv30Card();
    const shinoLv30Cards =
      parsed.shinoLv30Granted || existingIds.has('shino') ? [] : buildShinoLv30Card();
    const orochimaruLv40Cards =
      parsed.orochimaruLv40Granted || existingIds.has('orochimaru')
        ? []
        : buildOrochimaruLv40Card();
    const edoHashiramaLv40Cards =
      parsed.edoHashiramaLv40Granted || existingIds.has('edo-hashirama')
        ? []
        : buildEdoHashiramaLv40Card();
    const edoTobiramaLv40Cards =
      parsed.edoTobiramaLv40Granted || existingIds.has('edo-tobirama')
        ? []
        : buildEdoTobiramaLv40Card();
    const kakashi2Lv30Cards =
      parsed.kakashi2Lv30Granted || existingIds.has('kakashi-ii')
        ? []
        : buildKakashi2Lv30Card();
    const kakashi3Lv40Cards =
      parsed.kakashi3Lv40Granted || existingIds.has('kakashi-iii')
        ? []
        : buildKakashi3Lv40Card();
    const leafSoldierLv30Cards =
      parsed.leafSoldierLv30Granted || existingIds.has('leaf-soldier')
        ? []
        : buildLeafSoldierLv30Card();
    const banditLv30Cards =
      parsed.banditLv30Granted || existingIds.has('bandit')
        ? []
        : buildBanditLv30Card();
    const sarutobiLv40Cards =
      parsed.sarutobiLv40Granted || existingIds.has('sarutobi')
        ? []
        : buildSarutobiLv40Card();
    const itachiLv40Cards =
      parsed.itachiLv40Granted || existingIds.has('itachi')
        ? []
        : buildItachiLv40Card();
    const kisameLv40Cards =
      parsed.kisameLv40Granted || existingIds.has('kisame')
        ? []
        : buildKisameLv40Card();
    const mightGuyLv40Cards =
      parsed.mightGuyLv40Granted || existingIds.has('might-guy')
        ? []
        : buildMightGuyLv40Card();
    const tsunadeLv40Cards =
      parsed.tsunadeLv40Granted || existingIds.has('tsunade')
        ? []
        : buildTsunadeLv40Card();
    const kimimaroLv40Cards =
      parsed.kimimaroLv40Granted || existingIds.has('kimimaro')
        ? []
        : buildKimimaroLv40Card();
    const sakonLv40Cards =
      parsed.sakonLv40Granted || existingIds.has('sakon')
        ? []
        : buildSakonLv40Card();
    const jiroboLv40Cards =
      parsed.jiroboLv40Granted || existingIds.has('jirobo')
        ? []
        : buildJiroboLv40Card();
    const kidomaruLv40Cards =
      parsed.kidomaruLv40Granted || existingIds.has('kidomaru')
        ? []
        : buildKidomaruLv40Card();
    const tayuyaLv40Cards =
      parsed.tayuyaLv40Granted || existingIds.has('tayuya')
        ? []
        : buildTayuyaLv40Card();
    const gaara3Lv40Cards =
      parsed.gaara3Lv40Granted || existingIds.has('gaara-iii')
        ? []
        : buildGaara3Lv40Card();
    const deidaraLv40Cards =
      parsed.deidaraLv40Granted || existingIds.has('deidara')
        ? []
        : buildDeidaraLv40Card();
    const sasoriLv40Cards =
      parsed.sasoriLv40Granted || existingIds.has('sasori')
        ? []
        : buildSasoriLv40Card();
    const chiyoLv40Cards =
      parsed.chiyoLv40Granted || existingIds.has('chiyo')
        ? []
        : buildChiyoLv40Card();
    const sakura3Lv40Cards =
      parsed.sakura3Lv40Granted || existingIds.has('sakura-iii')
        ? []
        : buildSakura3Lv40Card();
    const missingFragmentHolders: Ninja[] = Object.values(FRAGMENT_SUMMON_RULES)
      .filter((rule) => {
        if (existingIds.has(rule.ninjaId)) return false;
        if (rule.ninjaId === 'jiraiya' && !parsed.jiraiyaLv40Granted) return false;
        if (rule.ninjaId === 'shikamaru' && !parsed.shikamaruLv30Granted) return false;
        if (rule.ninjaId === 'shino' && !parsed.shinoLv30Granted) return false;
        if (rule.ninjaId === 'orochimaru' && !parsed.orochimaruLv40Granted) return false;
        if (rule.ninjaId === 'sarutobi' && !parsed.sarutobiLv40Granted) return false;
        if (rule.ninjaId === 'edo-hashirama' && !parsed.edoHashiramaLv40Granted) return false;
        if (rule.ninjaId === 'edo-tobirama' && !parsed.edoTobiramaLv40Granted) return false;
        if (rule.ninjaId === 'itachi' && !parsed.itachiLv40Granted) return false;
        if (rule.ninjaId === 'kisame' && !parsed.kisameLv40Granted) return false;
        if (rule.ninjaId === 'might-guy' && !parsed.mightGuyLv40Granted) return false;
        if (rule.ninjaId === 'tsunade' && !parsed.tsunadeLv40Granted) return false;
        if (rule.ninjaId === 'leaf-soldier' && !parsed.leafSoldierLv30Granted) return false;
        if (rule.ninjaId === 'jirobo' && !parsed.jiroboLv40Granted) return false;
        if (rule.ninjaId === 'kidomaru' && !parsed.kidomaruLv40Granted) return false;
        if (rule.ninjaId === 'sakon' && !parsed.sakonLv40Granted) return false;
        if (rule.ninjaId === 'tayuya' && !parsed.tayuyaLv40Granted) return false;
        if (rule.ninjaId === 'kimimaro' && !parsed.kimimaroLv40Granted) return false;
        if (rule.ninjaId === 'deidara' && !parsed.deidaraLv40Granted) return false;
        if (rule.ninjaId === 'sasori' && !parsed.sasoriLv40Granted) return false;
        if (rule.ninjaId === 'chiyo' && !parsed.chiyoLv40Granted) return false;
        return true;
      })
      .flatMap((rule) => {
        const tpl = INITIAL_GAME_STATE.ninjas.find((t) => t.id === rule.ninjaId);
        if (!tpl) return [];
        return [
          {
            ...tpl,
            owned: false,
            level: 0,
            xp: 0,
            fragments: 0,
            fragmentsNeeded: rule.fragmentsNeeded,
            gear: tpl.gear.map((g) => ({ ...g })),
          },
        ];
      });
    const bonusIceMirrors = parsed.haku2MaterialPackGranted ? 0 : 10;
    const rawPlayerName = typeof parsed.playerName === 'string' ? parsed.playerName.trim() : '';
    const migratedPlayerName =
      !rawPlayerName || rawPlayerName.toLowerCase() === 'stren' ? 'Developer' : parsed.playerName;
    const migratedClan = parsed.clan
      ? {
          ...parsed.clan,
          roster: Array.isArray(parsed.clan.roster)
            ? parsed.clan.roster.map((m) =>
                m.name.trim().toLowerCase() === 'stren' ? { ...m, name: 'Developer' } : m
              )
            : INITIAL_GAME_STATE.clan.roster,
        }
      : INITIAL_GAME_STATE.clan;

    const migratedDungeonStars = parsed.dungeonStars ?? INITIAL_GAME_STATE.dungeonStars ?? {};
    const baseMailbox = normalizeMailbox(parsed.mailbox);
    const alreadyHadCh7Mail =
      Boolean(parsed.chapter7SealMailSent) ||
      baseMailbox.some((m) => m.id === CHAPTER_7_REWARD_MAIL_ID);
    const shouldGrantCh7MailOnLoad =
      isNormalStageCleared(migratedDungeonStars, UNLOCK_STAGE_KEYS.cursedSeal) &&
      !alreadyHadCh7Mail;
    const migratedMailbox = shouldGrantCh7MailOnLoad
      ? [createChapter7RewardMail(), ...baseMailbox]
      : baseMailbox;
    const migratedChapter7SealMailSent = alreadyHadCh7Mail || shouldGrantCh7MailOnLoad;

    const alreadyHadCh1ForgeMail =
      Boolean(parsed.chapter1ForgeMailSent) ||
      migratedMailbox.some((m) => m.id === CHAPTER_1_FORGE_MAIL_ID);
    const shouldGrantCh1ForgeMailOnLoad =
      isNormalStageCleared(migratedDungeonStars, 'normal-1-20') &&
      !alreadyHadCh1ForgeMail;
    const mailboxWithCh1 = shouldGrantCh1ForgeMailOnLoad
      ? [createChapter1ForgeRewardMail(), ...migratedMailbox]
      : migratedMailbox;
    const migratedChapter1ForgeMailSent = alreadyHadCh1ForgeMail || shouldGrantCh1ForgeMailOnLoad;

    const alreadyHadDevBonusMail =
      Boolean(parsed.bonusTestResourcesMailSent) ||
      mailboxWithCh1.some((m) => m.id === DEV_BONUS_RESOURCES_MAIL_ID);
    const finalMigratedMailbox = alreadyHadDevBonusMail
      ? mailboxWithCh1
      : [createDevBonusResourcesMail(), ...mailboxWithCh1];

    const rawLoadedStamina =
      (parsed.stamina ?? INITIAL_GAME_STATE.stamina) + bonusStamina + bonusStamina500k;
    const rawLastStaminaRegenAt =
      typeof parsed.lastStaminaRegenAt === 'number' && Number.isFinite(parsed.lastStaminaRegenAt)
        ? parsed.lastStaminaRegenAt
        : null;
    const regeneratedStamina = applyStaminaRegen(
      rawLoadedStamina,
      rawLastStaminaRegenAt,
      Date.now()
    );

    return {
      ...INITIAL_GAME_STATE,
      ...parsed,
      playerName: migratedPlayerName,
      clan: migratedClan,
      mailbox: finalMigratedMailbox,
      chapter7SealMailSent: migratedChapter7SealMailSent,
      chapter1ForgeMailSent: migratedChapter1ForgeMailSent,
      bonusTestResourcesMailSent: true,
      stamina: regeneratedStamina.stamina,
      maxStamina: MAX_NATURAL_STAMINA,
      lastStaminaRegenAt: regeneratedStamina.lastStaminaRegenAt,
      gold: (parsed.gold ?? INITIAL_GAME_STATE.gold) + bonusGold + bonusGold50m,
      silver: (parsed.silver ?? INITIAL_GAME_STATE.silver) + bonusSilver + bonusSilver50m,
      bonusStamina200Granted: true,
      bonusCurrency10k5mGranted: true,
      bonusSilver50mGranted: true,
      bonusOres10mGranted: true,
      bonusStamina500kGranted: true,
      bonusGold50mGranted: true,
      haku2MaterialPackGranted: true,
      sasuke3Lv45Granted: true,
      jiraiyaLv40Granted: true,
      shikamaruLv30Granted: true,
      shinoLv30Granted: true,
      orochimaruLv40Granted: true,
      edoHashiramaLv40Granted: true,
      edoTobiramaLv40Granted: true,
      kakashi2Lv30Granted: true,
      kakashi3Lv40Granted: true,
      leafSoldierLv30Granted: true,
      banditLv30Granted: true,
      sarutobiLv40Granted: true,
      itachiLv40Granted: true,
      kisameLv40Granted: true,
      mightGuyLv40Granted: true,
      tsunadeLv40Granted: true,
      kimimaroLv40Granted: true,
      sakonLv40Granted: true,
      jiroboLv40Granted: true,
      kidomaruLv40Granted: true,
      tayuyaLv40Granted: true,
      gaara3Lv40Granted: true,
      deidaraLv40Granted: true,
      sasoriLv40Granted: true,
      chiyoLv40Granted: true,
      sakura3Lv40Granted: true,
      shukakuBodyGranted: true,
      gamabuntaGranted: true,
      gamabuntaSecondCopyGranted: true,
      mightGuySuitTestGranted: true,
      mightyBeltTestGranted: true,
      handBandagesTestGranted: true,
      tsunadeCoatTestGranted: true,
      tsunadeNecklaceTestGranted: true,
      kunai2TestGranted: true,
      armor2TestGranted: true,
      necklace2TestGranted: true,
      gloves2TestGranted: true,
      shoes2TestGranted: true,
      headband2TestGranted: true,
      ring2TestGranted: true,
      shuriken2TestGranted: true,
      orochimaruRingTestGranted: true,
      swordOfKusanagiTestGranted: true,
      itachiRingTestGranted: true,
      totsukaBladeTestGranted: true,
      slugTestGranted: true,
      clayBirdTestGranted: true,
      clayBodyTestGranted: true,
      kamuiTestGranted: true,
      sacrificeTestGranted: true,
      sakuraGlovesTestGranted: true,
      puppetTailTestGranted: true,
      samehadaTestGranted: true,
      chidoriGauntletTestGranted: true,
      fireBallActiveSkillGranted: true,
      curseMarkActiveSkillGranted: true,
      c0DragonActiveSkillGranted: true,
      earthWallPassiveSkillGranted: true,
      shadowCloneAlliesPassiveSkillGranted: true,
      medicalCleansePassiveSkillGranted: true,
      ownedActiveSkills: migratedOwnedActiveSkills,
      ownedPassiveSkills: migratedOwnedPassiveSkills,
      formations: migratedFormations,
      ninjas: [
        ...mergedNinjas,
        ...haku2PackCards,
        ...sasuke3Lv45Cards,
        ...jiraiyaLv40Cards,
        ...shikamaruLv30Cards,
        ...shinoLv30Cards,
        ...orochimaruLv40Cards,
        ...edoHashiramaLv40Cards,
        ...edoTobiramaLv40Cards,
        ...kakashi2Lv30Cards,
        ...kakashi3Lv40Cards,
        ...leafSoldierLv30Cards,
        ...banditLv30Cards,
        ...sarutobiLv40Cards,
        ...itachiLv40Cards,
        ...kisameLv40Cards,
        ...mightGuyLv40Cards,
        ...tsunadeLv40Cards,
        ...kimimaroLv40Cards,
        ...sakonLv40Cards,
        ...jiroboLv40Cards,
        ...kidomaruLv40Cards,
        ...tayuyaLv40Cards,
        ...gaara3Lv40Cards,
        ...deidaraLv40Cards,
        ...sasoriLv40Cards,
        ...chiyoLv40Cards,
        ...sakura3Lv40Cards,
        ...missingFragmentHolders,
      ].map((n) => ({
        ...n,
        bloodlineSlots: normalizeBloodlineSlots(n.bloodlineSlots),
        passiveSlots: normalizePassiveSlots(n.passiveSlots, migratedOwnedPassiveSkills),
      })),
      equipment: migratedEquipment,
      souls: migratedSouls,
      cursedSeals: normalizeCursedSeals(
        parsed.cursedSeals,
        new Set(
          [
            ...mergedNinjas,
            ...haku2PackCards,
            ...sasuke3Lv45Cards,
            ...jiraiyaLv40Cards,
            ...shikamaruLv30Cards,
            ...shinoLv30Cards,
            ...orochimaruLv40Cards,
            ...edoHashiramaLv40Cards,
            ...edoTobiramaLv40Cards,
            ...kakashi2Lv30Cards,
            ...kakashi3Lv40Cards,
            ...leafSoldierLv30Cards,
            ...banditLv30Cards,
            ...sarutobiLv40Cards,
            ...itachiLv40Cards,
            ...kisameLv40Cards,
            ...mightGuyLv40Cards,
            ...tsunadeLv40Cards,
            ...kimimaroLv40Cards,
            ...sakonLv40Cards,
            ...jiroboLv40Cards,
            ...kidomaruLv40Cards,
            ...tayuyaLv40Cards,
            ...gaara3Lv40Cards,
            ...deidaraLv40Cards,
            ...sasoriLv40Cards,
            ...chiyoLv40Cards,
            ...sakura3Lv40Cards,
            ...missingFragmentHolders,
          ].map((n) => n.id)
        )
      ),
      cursedSealHuntStage: normalizeCursedSealHuntStage(parsed.cursedSealHuntStage),
      ores: Math.max(0, Math.floor(Number(parsed.ores ?? 0) || 0)) + bonusOres10m,
      mineState: normalizeMineState(parsed.mineState),
      ramenSushiState: normalizeRamenSushiState(parsed.ramenSushiState),
      gamabuntaEventState: normalizeGamabuntaEventState(parsed.gamabuntaEventState),
      expBooks: normalizeExpBooksInventory(parsed.expBooks),
      inventory: {
        ...INITIAL_GAME_STATE.inventory,
        ...(parsed.inventory ?? {}),
        iceMirrors: Math.max(0, Number(parsed.inventory?.iceMirrors ?? 0) || 0) + bonusIceMirrors,
        singleSharingans: Math.max(0, Number(parsed.inventory?.singleSharingans ?? 0) || 0),
        shukakuEssences: Math.max(0, Number(parsed.inventory?.shukakuEssences ?? 0) || 0),
        sands: Math.max(0, Number(parsed.inventory?.sands ?? 0) || 0),
        sealOfOrochimaru: Math.max(0, Number(parsed.inventory?.sealOfOrochimaru ?? 0) || 0),
        ...Object.fromEntries(
          CHAKRA_STONES.map((stone) => [
            stone.id,
            Math.max(0, Number(parsed.inventory?.[stone.id] ?? 0) || 0),
          ])
        ),
        ...Object.fromEntries(
          FORGE_STONE_KEYS.map((stoneKey) => [
            stoneKey,
            Math.max(0, Number(parsed.inventory?.[stoneKey] ?? 0) || 0),
          ])
        ),
        bloodlineStones:
          typeof parsed.inventory?.bloodlineStones === 'number'
            ? Math.max(0, Math.floor(parsed.inventory.bloodlineStones))
            : typeof (parsed as unknown as { bloodlineStones?: unknown }).bloodlineStones === 'number'
              ? Math.max(
                  0,
                  Math.floor((parsed as unknown as { bloodlineStones: number }).bloodlineStones)
                )
              : 0,
      },
    };
  } catch {
    return buildFreshInitialState();
  }
}

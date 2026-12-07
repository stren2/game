import { ForgeStoneKey, MailItem, MailReward } from '../types/game';
import { isCursedSealTier, isCursedSealTypeId, CURSED_SEAL_MAX_LEVEL } from '../data/cursedSealData';

export const UNLOCK_STAGE_KEYS = {
  mine: 'normal-2-15',
  fightTheHero: 'normal-3-15',
  bloodline: 'normal-3-15',
  activeSkills: 'normal-4-15',
  passiveSkills: 'normal-5-11',
  fightTheHeroBoss2: 'normal-6-6',
  fightTheHeroBoss3: 'normal-7-11',
  fightTheHeroBoss4: 'normal-7-11',
  fightTheHeroBoss5: 'normal-8-10',
  cursedSeal: 'normal-7-11',
  refine: 'normal-8-10',
} as const;

export const UNLOCK_LABELS = {
  mine: 'Completa 2-15',
  fightTheHero: 'Completa 3-15',
  bloodline: 'Completa 3-15',
  activeSkills: 'Completa 4-15',
  passiveSkills: 'Completa 5-11',
  fightTheHeroBoss2: 'Completa 6-6',
  fightTheHeroBoss3: 'Completa 7-11',
  fightTheHeroBoss4: 'Completa 7-11',
  fightTheHeroBoss5: 'Completa 8-10',
  cursedSeal: 'Completa 7-11',
  refine: 'Completa 8-10',
} as const;

export interface FeatureUnlocks {
  mine: boolean;
  fightTheHero: boolean;
  bloodline: boolean;
  activeSkills: boolean;
  passiveSkills: boolean;
  fightTheHeroBoss2: boolean;
  fightTheHeroBoss3: boolean;
  fightTheHeroBoss4: boolean;
  fightTheHeroBoss5: boolean;
  cursedSeal: boolean;
  refine: boolean;
}

export function isNormalStageCleared(
  dungeonStars: Record<string, number> | undefined,
  stageKey: string
): boolean {
  if (!dungeonStars) return false;
  return (dungeonStars[stageKey] ?? 0) >= 1;
}

/**
 * Deterministic progressive feature unlocks computed directly from cleared Normal Dungeon stages.
 * Does NOT erase or reset already-saved player progression when locked.
 */
export function getFeatureUnlocks(
  dungeonStars?: Record<string, number>
): FeatureUnlocks {
  const mine = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.mine);
  const ch3Cleared = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.bloodline);
  const activeSkills = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.activeSkills);
  const passiveSkills = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.passiveSkills);
  const fightTheHeroBoss2 = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.fightTheHeroBoss2);
  const ch7Cleared = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.cursedSeal);
  const refine = isNormalStageCleared(dungeonStars, UNLOCK_STAGE_KEYS.refine);

  return {
    mine,
    fightTheHero: ch3Cleared,
    bloodline: ch3Cleared,
    activeSkills,
    passiveSkills,
    fightTheHeroBoss2,
    fightTheHeroBoss3: ch7Cleared,
    fightTheHeroBoss4: ch7Cleared,
    fightTheHeroBoss5: refine,
    cursedSeal: ch7Cleared,
    refine,
  };
}

export function getFightTheHeroStageUnlockInfo(
  stageId: string,
  dungeonStars?: Record<string, number>
): { unlocked: boolean; requirementLabel: string } {
  const unlocks = getFeatureUnlocks(dungeonStars);
  if (!unlocks.fightTheHero) {
    return { unlocked: false, requirementLabel: UNLOCK_LABELS.fightTheHero };
  }
  if (stageId === 'best-konoha-smile') {
    return {
      unlocked: unlocks.fightTheHeroBoss2,
      requirementLabel: UNLOCK_LABELS.fightTheHeroBoss2,
    };
  }
  if (stageId === 'not-a-hero-a-traitor') {
    return {
      unlocked: unlocks.fightTheHeroBoss3,
      requirementLabel: UNLOCK_LABELS.fightTheHeroBoss3,
    };
  }
  if (stageId === 'konoha-healer') {
    return {
      unlocked: unlocks.fightTheHeroBoss4,
      requirementLabel: UNLOCK_LABELS.fightTheHeroBoss4,
    };
  }
  if (stageId === 'sacrifice') {
    return {
      unlocked: unlocks.fightTheHeroBoss5,
      requirementLabel: UNLOCK_LABELS.fightTheHeroBoss5,
    };
  }
  return { unlocked: true, requirementLabel: '' };
}

export const CHAPTER_7_REWARD_MAIL_ID = 'mail-ch7-cursed-seal-wrath-t3-lv7';

export function createChapter7RewardMail(createdAt = Date.now()): MailItem {
  return {
    id: CHAPTER_7_REWARD_MAIL_ID,
    title: 'Ricompensa Capitolo 7 — Sblocco Cursed Seal!',
    body:
      'Complimenti per aver completato il Capitolo 7 (7-11 Normal)! Hai sbloccato il sistema Cursed Seal in Ninja e il 3° Boss di Fight The Hero. Riscatta qui sotto il tuo Cursed Seal of Wrath Tier 3 (Rosso) Lv.7 per potenziare subito la tua squadra!',
    createdAt,
    read: false,
    claimed: false,
    rewards: [
      {
        kind: 'cursed-seal',
        typeId: 'wrath',
        tier: 3,
        level: 7,
        exp: 0,
      },
    ],
  };
}

export const CHAPTER_1_FORGE_MAIL_ID = 'mail-chapter-1-clear-forge-stones';

export function createChapter1ForgeRewardMail(createdAt = Date.now()): MailItem {
  return {
    id: CHAPTER_1_FORGE_MAIL_ID,
    title: 'Capitolo 1 Completato!',
    body:
      'Complimenti per aver superato lo stage 1-20 Normal e sconfitto il Boss del Capitolo 1! Riscatta qui sotto 700× Forge Stone 1, 700× Forge Stone 2 e 700× Forge Stone 3 per potenziare i tuoi equipaggiamenti in Ninja → Enhance.',
    createdAt,
    read: false,
    claimed: false,
    rewards: [
      { kind: 'forge-stone', stoneKey: 'forge_stone_1', amount: 700 },
      { kind: 'forge-stone', stoneKey: 'forge_stone_2', amount: 700 },
      { kind: 'forge-stone', stoneKey: 'forge_stone_3', amount: 700 },
    ],
  };
}

const VALID_FORGE_STONE_KEYS = new Set<ForgeStoneKey>([
  'forge_stone_1',
  'forge_stone_2',
  'forge_stone_3',
  'forge_stone_4',
  'forge_stone_5',
]);

function isForgeStoneKey(raw: unknown): raw is ForgeStoneKey {
  return typeof raw === 'string' && VALID_FORGE_STONE_KEYS.has(raw as ForgeStoneKey);
}

function normalizeMailReward(raw: unknown): MailReward | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.kind === 'cursed-seal') {
    if (!isCursedSealTypeId(obj.typeId) || !isCursedSealTier(obj.tier)) return null;
    const level = Math.max(
      1,
      Math.min(CURSED_SEAL_MAX_LEVEL, Math.floor(Number(obj.level ?? 1) || 1))
    );
    const exp =
      level >= CURSED_SEAL_MAX_LEVEL ? 0 : Math.max(0, Math.floor(Number(obj.exp ?? 0) || 0));
    return {
      kind: 'cursed-seal',
      typeId: obj.typeId,
      tier: obj.tier,
      level,
      exp,
    };
  }
  if (obj.kind === 'silver' || obj.kind === 'gold' || obj.kind === 'bloodline-stones') {
    const amount = Math.max(0, Math.floor(Number(obj.amount ?? 0) || 0));
    if (amount <= 0) return null;
    return { kind: obj.kind, amount };
  }
  if (obj.kind === 'forge-stone' || obj.type === 'forge-stone') {
    if (!isForgeStoneKey(obj.stoneKey)) return null;
    const amount = Math.max(0, Math.floor(Number(obj.amount ?? 0) || 0));
    if (amount <= 0) return null;
    return { kind: 'forge-stone', stoneKey: obj.stoneKey, amount };
  }
  return null;
}

export function normalizeMailbox(raw: unknown): MailItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: MailItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<MailItem>;
    const id = typeof obj.id === 'string' && obj.id.trim().length > 0 ? obj.id : `mail-${i}`;
    if (seen.has(id)) continue;
    seen.add(id);

    const rewards: MailReward[] = Array.isArray(obj.rewards)
      ? obj.rewards.map(normalizeMailReward).filter((r): r is MailReward => Boolean(r))
      : [];

    result.push({
      id,
      title: typeof obj.title === 'string' ? obj.title : 'Messaggio',
      body: typeof obj.body === 'string' ? obj.body : '',
      createdAt:
        typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt)
          ? obj.createdAt
          : Date.now(),
      read: Boolean(obj.read),
      claimed: Boolean(obj.claimed),
      rewards,
    });
  }
  return result.sort((a, b) => b.createdAt - a.createdAt);
}

export function countUnclaimedOrUnreadMailbox(mailbox?: MailItem[]): number {
  if (!Array.isArray(mailbox)) return 0;
  return mailbox.filter((m) => (m.rewards.length > 0 ? !m.claimed : !m.read)).length;
}

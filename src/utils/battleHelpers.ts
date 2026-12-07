import { resolveDungeonEnemyNinja } from '../data/trainData';
import {
  getActiveSkillById,
  getOwnedActiveSkillLevel,
  getPassiveSkillById,
  getUniqueSkillConfig,
  getUniqueSkillDamageType,
  getUniqueSkillIdForNinja,
  normalizePassiveSlots,
} from '../data/skillsData';
import {
  ActiveSkillEntry,
  BattleStatusId,
  DamageType,
  EquipmentSpecialEffectTrigger,
  GameState,
  GearPiece,
  Ninja,
  PassiveSkillEntry,
  PassiveSkillTrigger,
  SkillIconKey,
} from '../types/game';
import {
  EQUIPMENT_TRIGGER_SLOT_ORDER,
  getCardBaseStats,
  getCardCombatStats,
  getDungeonEnemyStats,
  getOrderedEquippedGearForCard,
} from './combatPower';
import type { DungeonStageDef } from '../components/screens/DungeonScreen';

export const INITIAL_WRATH = 40;
export const MAX_WRATH = 100;
export const WRATH_PER_TURN = 40;

export type StatusIconType = BattleStatusId;

export interface BattleStatusEffect {
  id: string;
  iconType: StatusIconType;
  label: string;
  stacks: number;
  turnsLeft: number;
  isPermanent?: boolean;
  skipDecrementThisTurn?: boolean;
  isDot?: boolean;
  dotDamage?: number;
  isHot?: boolean;
  hotHeal?: number;
  dodgeBonus?: number;
}

export interface SnapshotStatusEffect {
  id: string;
  iconType: StatusIconType;
  label: string;
  stacks: number;
  turnsLeft: number;
  isPermanent?: boolean;
  dotDamage?: number;
  hotHeal?: number;
  dodgeBonus?: number;
}

export interface BattleUnit {
  slot: number; // 0..5 (0,1,2 = Prima Fila, 3,4,5 = Seconda Fila)
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  wrath: number;
  startingWrath: number;
  chakra: number;
  maxChakra: number;
  chakraRecovery: number;
  baseTAtk: number;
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
  combat: number;
  isEnemy: boolean;
  enemyKey?: DungeonStageDef['enemyKey'];
  ninja?: Ninja;
  activeSkill?: ActiveSkillEntry | null;
  passiveSkills: (PassiveSkillEntry | null)[];
  equippedGear: GearPiece[];
  uniqueDamageType: DamageType;
  cloneCount: number;
  cloneTurnsLeft: number;
  absorbArmor: number;
  absorbMax: number;
  statusEffects: BattleStatusEffect[];
}

export interface AbsorbSnapshot {
  armor: number;
  max: number;
}

export interface BattleLogEntry {
  id: string;
  round: number;
  text: string;
  tone: 'attack' | 'skill' | 'absorb' | 'dot' | 'heal' | 'stun';
}

export interface HitResult {
  targetSide: 'player' | 'enemy';
  targetSlot: number;
  damage: number;
  absorbedDamage?: number;
  heal?: number;
  isHeal?: boolean;
  missed: boolean;
  isCrit: boolean;
  shieldBlocked?: boolean;
  shieldBlockType?: 'taijutsu' | 'ninjutsu';
  reflected?: boolean;
  reflectedDamage?: number;
  isReflectDamage?: boolean;
  kamuiNegated?: boolean;
  sealed?: boolean;
  stunned?: boolean;
  wounded?: boolean;
  explosiveTagsApplied?: number;
  dotKind?: 'burn' | 'amaterasu-flame' | 'explosive-tags' | 'poison' | 'shock';
  dotStacks?: number;
  targetHpAfter: number;
  targetAbsorbAfter?: number;
  targetAbsorbMaxAfter?: number;
  killed: boolean;
}

export interface AttackEvent {
  kind: 'attack';
  round: number;
  attackerSide: 'player' | 'enemy';
  attackerSlot: number;
  attackerWrathAfterCast: number;
  attackerWrathAfterTurn: number;
  attackerChakraAfterCast: number;
  attackerChakraAfterTurn: number;
  actionType: 'unique' | 'active' | 'normal' | 'stun';
  isSkill: boolean;
  skillName?: string;
  damageType: DamageType;
  summonedClones?: number;
  allyClonesGranted?: number;
  weaknessInflicted?: boolean;
  iceShieldApplied?: boolean;
  iceShieldCharges?: number;
  ninjutsuShieldApplied?: boolean;
  ninjutsuShieldCharges?: number;
  teamNinjutsuShieldOutcome?: { triggered: boolean; count: number };
  reflectApplied?: boolean;
  reflectCharges?: number;
  teamBurnInflicted?: boolean;
  absorbAdded?: number;
  stunnedTargets?: number;
  sealedTargets?: number;
  woundedTargets?: number;
  poisonedTargets?: { side: 'player' | 'enemy'; slot: number; dotDamage: number; durationTurns: number }[];
  shockedTargets?: { side: 'player' | 'enemy'; slot: number; dotDamage: number; durationTurns: number }[];
  explosiveTagsTargets?: number;
  selfSealed?: boolean;
  uniqueBlockedBySeal?: boolean;
  berserkTriggered?: boolean;
  healBuffPerTurn?: number;
  healBuffDurationTurns?: number;
  healBuffTargets?: { side: 'player' | 'enemy'; slot: number; healPerTurn: number }[];
  selfHeal?: {
    side: 'player' | 'enemy';
    slot: number;
    healAmount: number;
    hpAfter: number;
    reducedByWound?: boolean;
  };
  ninjutsuShieldSelfPopup?: { side: 'player' | 'enemy'; slot: number; charges: number };
  cleansedTargets?: { side: 'player' | 'enemy'; slot: number; removed: string[] }[];
  curseMarkOutcomes?: {
    side: 'player' | 'enemy';
    slot: number;
    kind: 'positive' | 'negative';
    stacks: number;
    cancelledOpposite: boolean;
  }[];
  casterSacrificed?: boolean;
  attackerClonesAfter: number;
  attackerCloneTurnsAfter: number;
  playersStatusesAfter: SnapshotStatusEffect[][];
  enemiesStatusesAfter: SnapshotStatusEffect[][];
  playersAbsorbsAfter: AbsorbSnapshot[];
  enemiesAbsorbsAfter: AbsorbSnapshot[];
  hits: HitResult[];
  logEntries: BattleLogEntry[];
}

export interface DotTickEvent {
  kind: 'dot';
  round: number;
  playersStatusesAfter: SnapshotStatusEffect[][];
  enemiesStatusesAfter: SnapshotStatusEffect[][];
  playersAbsorbsAfter: AbsorbSnapshot[];
  enemiesAbsorbsAfter: AbsorbSnapshot[];
  hits: HitResult[];
  logEntries: BattleLogEntry[];
}

export interface PassiveTriggerEvent {
  kind: 'passive';
  round: number;
  trigger: PassiveSkillTrigger;
  casterSide: 'player' | 'enemy';
  casterSlot: number;
  casterName: string;
  skillId: string;
  skillName: string;
  skillIconKey: SkillIconKey;
  summaryText: string;
  affectedTargets: { side: 'player' | 'enemy'; slot: number }[];
  cleansedTargets?: { side: 'player' | 'enemy'; slot: number; removed: string[] }[];
  hits: HitResult[];
  playersStatusesAfter: SnapshotStatusEffect[][];
  enemiesStatusesAfter: SnapshotStatusEffect[][];
  playersAbsorbsAfter: AbsorbSnapshot[];
  enemiesAbsorbsAfter: AbsorbSnapshot[];
  playersWrathsAfter: number[];
  enemiesWrathsAfter: number[];
  playersChakrasAfter: number[];
  enemiesChakrasAfter: number[];
  playersClonesAfter: number[];
  playersCloneTurnsAfter: number[];
  logEntries: BattleLogEntry[];
}

export interface EndOfTurnSnapshot {
  playersStatusesAfter: SnapshotStatusEffect[][];
  enemiesStatusesAfter: SnapshotStatusEffect[][];
  playersAbsorbsAfter: AbsorbSnapshot[];
  enemiesAbsorbsAfter: AbsorbSnapshot[];
  playersWrathsAfter: number[];
  enemiesWrathsAfter: number[];
  playersChakrasAfter: number[];
  enemiesChakrasAfter: number[];
  playersClonesAfter: number[];
  playersCloneTurnsAfter: number[];
}

export interface EquipmentTriggerEvent {
  kind: 'equipment';
  round: number;
  trigger: EquipmentSpecialEffectTrigger;
  holderSide: 'player' | 'enemy';
  holderSlot: number;
  holderName: string;
  gearId: string;
  gearName: string;
  effectId: string;
  effectName: string;
  summaryText: string;
  affectedTargets: { side: 'player' | 'enemy'; slot: number }[];
  cleansedTargets?: { side: 'player' | 'enemy'; slot: number; removed: string[] }[];
  curseMarkOutcomes?: {
    side: 'player' | 'enemy';
    slot: number;
    kind: 'positive' | 'negative';
    stacks: number;
    cancelledOpposite: boolean;
  }[];
  amaterasuTargets?: { side: 'player' | 'enemy'; slot: number; dotDamage: number }[];
  shockedTargets?: { side: 'player' | 'enemy'; slot: number; dotDamage: number; durationTurns: number }[];
  sealedTargets?: { side: 'player' | 'enemy'; slot: number; durationTurns: number }[];
  dodgeBuffTargets?: { side: 'player' | 'enemy'; slot: number; dodgeBonus: number; durationTurns: number }[];
  ninjutsuShieldTargets?: { side: 'player' | 'enemy'; slot: number; charges: number }[];
  weaknessTargets?: { side: 'player' | 'enemy'; slot: number; durationTurns: number }[];
  revivedTargets?: {
    side: 'player' | 'enemy';
    slot: number;
    hpRestored: number;
    name: string;
    startingWrath: number;
  }[];
  holderSacrificed?: boolean;
  playersHpAfter?: number[];
  enemiesHpAfter?: number[];
  hits: HitResult[];
  playersStatusesAfter: SnapshotStatusEffect[][];
  enemiesStatusesAfter: SnapshotStatusEffect[][];
  playersAbsorbsAfter: AbsorbSnapshot[];
  enemiesAbsorbsAfter: AbsorbSnapshot[];
  playersWrathsAfter: number[];
  enemiesWrathsAfter: number[];
  playersChakrasAfter: number[];
  enemiesChakrasAfter: number[];
  playersClonesAfter: number[];
  playersCloneTurnsAfter: number[];
  logEntries: BattleLogEntry[];
  endOfTurnSnapshot?: EndOfTurnSnapshot;
}

export type BattleEvent = AttackEvent | DotTickEvent | PassiveTriggerEvent | EquipmentTriggerEvent;

export interface SimulationResult {
  initialPlayers: (BattleUnit | null)[];
  initialEnemies: (BattleUnit | null)[];
  playerTotalCombat: number;
  enemyTotalCombat: number;
  firstSide: 'player' | 'enemy';
  events: BattleEvent[];
  finalPlayersHp: number[];
  finalEnemiesHp: number[];
  finalPlayersWrath: number[];
  finalEnemiesWrath: number[];
  finalPlayersChakra: number[];
  finalEnemiesChakra: number[];
  finalPlayersClones: number[];
  finalPlayersCloneTurns: number[];
  finalPlayersStatuses: SnapshotStatusEffect[][];
  finalEnemiesStatuses: SnapshotStatusEffect[][];
  finalPlayersAbsorbs: AbsorbSnapshot[];
  finalEnemiesAbsorbs: AbsorbSnapshot[];
  allLogs: BattleLogEntry[];
  won: boolean;
  starsEarned: number;
  finalRound: number;
}

export function rollShadowClones(): number {
  // Normalized weights 80 / 60 / 20 (total 160):
  // 1 Clone = 50%, 2 Clones = 37.5%, 3 Clones = 12.5%
  const r = Math.random();
  if (r < 0.5) return 1;
  if (r < 0.875) return 2;
  return 3;
}

export function getEffectStacks(unit: BattleUnit, id: string): number {
  return (
    unit.statusEffects.find((e) => e.id === id && (Boolean(e.isPermanent) || e.turnsLeft > 0))
      ?.stacks ?? 0
  );
}

export function hasStatusEffect(unit: BattleUnit, id: string): boolean {
  return unit.statusEffects.some((e) => e.id === id && (Boolean(e.isPermanent) || e.turnsLeft > 0));
}

export function applyCurseMarkStatus(
  unit: BattleUnit,
  kind: 'positive' | 'negative'
): { kind: 'positive' | 'negative'; stacks: number; cancelledOpposite: boolean } | null {
  if (unit.hp <= 0) return null;
  if (kind === 'positive') {
    const hadNegative = unit.statusEffects.some((e) => e.id === 'negative-curse-mark');
    if (hadNegative) {
      unit.statusEffects = unit.statusEffects.filter((e) => e.id !== 'negative-curse-mark');
      unit.statusEffects.push({
        id: 'positive-curse-mark',
        iconType: 'positive-curse-mark',
        label: 'Positive Curse Mark (+30% N.ATK · Permanente)',
        stacks: 1,
        turnsLeft: 1,
        isPermanent: true,
      });
      return { kind: 'positive', stacks: 1, cancelledOpposite: true };
    }
    const existingPos = unit.statusEffects.find((e) => e.id === 'positive-curse-mark');
    if (existingPos) {
      existingPos.stacks += 1;
      existingPos.turnsLeft = 1;
      existingPos.isPermanent = true;
      const bonusPct = Math.round((Math.pow(1.3, existingPos.stacks) - 1) * 100);
      existingPos.label = `Positive Curse Mark (+${bonusPct}% N.ATK · x${existingPos.stacks} · Permanente)`;
      return { kind: 'positive', stacks: existingPos.stacks, cancelledOpposite: false };
    }
    unit.statusEffects.push({
      id: 'positive-curse-mark',
      iconType: 'positive-curse-mark',
      label: 'Positive Curse Mark (+30% N.ATK · Permanente)',
      stacks: 1,
      turnsLeft: 1,
      isPermanent: true,
    });
    return { kind: 'positive', stacks: 1, cancelledOpposite: false };
  }

  const hadPositive = unit.statusEffects.some((e) => e.id === 'positive-curse-mark');
  if (hadPositive) {
    unit.statusEffects = unit.statusEffects.filter((e) => e.id !== 'positive-curse-mark');
    unit.statusEffects.push({
      id: 'negative-curse-mark',
      iconType: 'negative-curse-mark',
      label: 'Negative Curse Mark (-30% N.ATK · Permanente)',
      stacks: 1,
      turnsLeft: 1,
      isPermanent: true,
    });
    return { kind: 'negative', stacks: 1, cancelledOpposite: true };
  }
  const existingNeg = unit.statusEffects.find((e) => e.id === 'negative-curse-mark');
  if (existingNeg) {
    existingNeg.stacks = 1;
    existingNeg.turnsLeft = 1;
    existingNeg.isPermanent = true;
    existingNeg.label = 'Negative Curse Mark (-30% N.ATK · Permanente)';
    return { kind: 'negative', stacks: 1, cancelledOpposite: false };
  }
  unit.statusEffects.push({
    id: 'negative-curse-mark',
    iconType: 'negative-curse-mark',
    label: 'Negative Curse Mark (-30% N.ATK · Permanente)',
    stacks: 1,
    turnsLeft: 1,
    isPermanent: true,
  });
  return { kind: 'negative', stacks: 1, cancelledOpposite: false };
}

/**
 * Reusable permanent DoT status: Amaterasu Flame ('amaterasu-flame').
 * - Separate from normal Burn (coexists in FIFO bar and resolves independently in Phase 1).
 * - Non-stacking: reapplication preserves original FIFO slot and updates damage with Math.max(old, new).
 * - Permanent until target dies (HP <= 0) or battle ends; never decrements on Phase 1 or Phase 3.
 * - Immune to selective Cleanse (Burn/Weakness).
 */
export function applyAmaterasuFlameStatus(unit: BattleUnit, dotDamage: number): number {
  if (unit.hp <= 0 || dotDamage <= 0) return 0;
  const resolvedDmg = Math.max(1, Math.round(dotDamage));
  const existing = unit.statusEffects.find((e) => e.id === 'amaterasu-flame');
  if (existing) {
    existing.stacks = 1;
    existing.isPermanent = true;
    existing.isDot = true;
    existing.dotDamage = Math.max(existing.dotDamage ?? 0, resolvedDmg);
    existing.label = `Amaterasu Flame (Permanente · ${existing.dotDamage} DoT/turno)`;
    return existing.dotDamage;
  }
  unit.statusEffects.push({
    id: 'amaterasu-flame',
    iconType: 'amaterasu-flame',
    label: `Amaterasu Flame (Permanente · ${resolvedDmg} DoT/turno)`,
    stacks: 1,
    turnsLeft: 999,
    isPermanent: true,
    skipDecrementThisTurn: false,
    isDot: true,
    dotDamage: resolvedDmg,
  });
  return resolvedDmg;
}

/**
 * Reusable permanent death-negation status: Kamui ('kamui').
 * - Permanent until consumed by negating a lethal hit (never decrements in Phase 1 or Phase 3).
 * - Immune to selective Cleanse.
 * - Non-stacking: reapplication preserves original FIFO position as a single active charge.
 */
export function applyKamuiStatus(unit: BattleUnit): boolean {
  if (unit.hp <= 0) return false;
  const existing = unit.statusEffects.find((e) => e.id === 'kamui');
  if (existing) {
    existing.stacks = 1;
    existing.isPermanent = true;
    existing.skipDecrementThisTurn = false;
    existing.label = 'Kamui (Nega il prossimo colpo letale)';
    return true;
  }
  unit.statusEffects.push({
    id: 'kamui',
    iconType: 'kamui',
    label: 'Kamui (Nega il prossimo colpo letale)',
    stacks: 1,
    turnsLeft: 999,
    isPermanent: true,
    skipDecrementThisTurn: false,
  });
  return true;
}

/**
 * Reusable stackable DoT status: Explosive Tags ('explosive-tags').
 * - Separate from Burn and Amaterasu Flame (coexists in pure FIFO queue in Phase 1).
 * - Tick damage: Math.round(target.maxHp * 0.05 * stacks) (5% Max HP × stacks per personal turn).
 * - Reapplication preserves original FIFO position and updates with Math.max(stacks) & Math.max(turns).
 * - Immune to selective Cleanse (Burn / Weakness).
 */
export function applyExplosiveTagsStatus(
  unit: BattleUnit,
  stacks: number,
  durationTurns: number
): { stacks: number; rolledStacks: number; dotDamage: number; turnsLeft: number } | null {
  if (unit.hp <= 0 || stacks <= 0 || durationTurns <= 0) return null;
  const incomingStacks = Math.max(1, Math.floor(stacks));
  const incomingTurns = Math.max(1, Math.floor(durationTurns));
  const existing = unit.statusEffects.find((e) => e.id === 'explosive-tags');
  if (existing) {
    existing.stacks = Math.max(existing.stacks, incomingStacks);
    existing.turnsLeft = Math.max(existing.turnsLeft, incomingTurns);
    existing.isDot = true;
    existing.dotDamage = Math.round(unit.maxHp * 0.05 * existing.stacks);
    existing.label = `Explosive Tags (${existing.stacks * 5}% HP Max · ${existing.dotDamage} DoT/turno)`;
    return {
      stacks: existing.stacks,
      rolledStacks: incomingStacks,
      dotDamage: existing.dotDamage,
      turnsLeft: existing.turnsLeft,
    };
  }
  const tickDamage = Math.round(unit.maxHp * 0.05 * incomingStacks);
  unit.statusEffects.push({
    id: 'explosive-tags',
    iconType: 'explosive-tags',
    label: `Explosive Tags (${incomingStacks * 5}% HP Max · ${tickDamage} DoT/turno)`,
    stacks: incomingStacks,
    turnsLeft: incomingTurns,
    skipDecrementThisTurn: false,
    isDot: true,
    dotDamage: tickDamage,
  });
  return {
    stacks: incomingStacks,
    rolledStacks: incomingStacks,
    dotDamage: tickDamage,
    turnsLeft: incomingTurns,
  };
}

/**
 * Reusable Phase 3 debuff: Wound ('wound').
 * - While active on a unit, reduces ALL HP healing effects received by 50% (Math.round(healAmount * 0.50)),
 *   covering both Heal Buff HoTs and instant heals (Medical Cleanse, Slug, etc.). Does NOT affect Absorb Armor.
 * - Non-stacking; reapplication preserves original FIFO position and updates duration with Math.max.
 * - Decrements -1 in Phase 3 (end of personal turn, even when Stunned) and is IMMUNE to selective Cleanse.
 */
export function applyWoundStatus(
  unit: BattleUnit,
  durationTurns: number,
  isSelfCast = false
): boolean {
  if (unit.hp <= 0 || durationTurns <= 0) return false;
  const incomingTurns = Math.max(1, Math.floor(durationTurns));
  const existing = unit.statusEffects.find((e) => e.id === 'wound');
  if (existing) {
    existing.stacks = 1;
    existing.turnsLeft = Math.max(existing.turnsLeft, incomingTurns);
    existing.label = 'Wound (-50% Cure HP)';
    if (isSelfCast) existing.skipDecrementThisTurn = true;
    return true;
  }
  unit.statusEffects.push({
    id: 'wound',
    iconType: 'wound',
    label: 'Wound (-50% Cure HP)',
    stacks: 1,
    turnsLeft: incomingTurns,
    skipDecrementThisTurn: Boolean(isSelfCast),
  });
  return true;
}

/**
 * Reusable Phase 1 DoT debuff: Poison ('poison').
 * - Separate from Burn, Amaterasu Flame, and Explosive Tags (coexists in pure FIFO queue in Phase 1).
 * - Reapplication preserves original FIFO position with Math.max(duration) and Math.max(dotDamage).
 * - Removable by selective Cleanse (Burn, Weakness, Poison).
 */
export function applyPoisonStatus(
  unit: BattleUnit,
  dotDamage: number,
  durationTurns: number
): number {
  if (unit.hp <= 0 || dotDamage <= 0 || durationTurns <= 0) return 0;
  const resolvedDmg = Math.max(1, Math.round(dotDamage));
  const incomingTurns = Math.max(1, Math.floor(durationTurns));
  const existing = unit.statusEffects.find((e) => e.id === 'poison');
  if (existing) {
    existing.stacks = 1;
    existing.turnsLeft = Math.max(existing.turnsLeft, incomingTurns);
    existing.isDot = true;
    existing.dotDamage = Math.max(existing.dotDamage ?? 0, resolvedDmg);
    existing.label = `Poison (${existing.dotDamage} DoT/turno)`;
    return existing.dotDamage;
  }
  unit.statusEffects.push({
    id: 'poison',
    iconType: 'poison',
    label: `Poison (${resolvedDmg} DoT/turno)`,
    stacks: 1,
    turnsLeft: incomingTurns,
    skipDecrementThisTurn: false,
    isDot: true,
    dotDamage: resolvedDmg,
  });
  return resolvedDmg;
}

/**
 * Reusable Phase 1 DoT debuff: Shock ('shock').
 * - Separate from Burn, Amaterasu Flame, Explosive Tags, and Poison (coexists in pure FIFO queue in Phase 1).
 * - Non-stacking; reapplication preserves original FIFO position with Math.max(duration) and Math.max(dotDamage).
 * - At each Phase 1 tick, if the unit survives (even if absorbed by Absorb), rolls 15% chance to Stun for 1 personal turn.
 * - Removable by selective Cleanse (Burn, Weakness, Poison, Shock).
 */
export function applyShockStatus(
  unit: BattleUnit,
  dotDamage: number,
  durationTurns: number
): number {
  if (unit.hp <= 0 || dotDamage <= 0 || durationTurns <= 0) return 0;
  const resolvedDmg = Math.max(1, Math.round(dotDamage));
  const incomingTurns = Math.max(1, Math.floor(durationTurns));
  const existing = unit.statusEffects.find((e) => e.id === 'shock');
  if (existing) {
    existing.stacks = 1;
    existing.turnsLeft = Math.max(existing.turnsLeft, incomingTurns);
    existing.isDot = true;
    existing.dotDamage = Math.max(existing.dotDamage ?? 0, resolvedDmg);
    existing.label = `Shock (${existing.dotDamage} DoT/turno · 15% Stun)`;
    return existing.dotDamage;
  }
  unit.statusEffects.push({
    id: 'shock',
    iconType: 'shock',
    label: `Shock (${resolvedDmg} DoT/turno · 15% Stun)`,
    stacks: 1,
    turnsLeft: incomingTurns,
    skipDecrementThisTurn: false,
    isDot: true,
    dotDamage: resolvedDmg,
  });
  return resolvedDmg;
}

export function applyWoundHealModifier(
  unit: BattleUnit,
  rawHeal: number
): { healAmount: number; reducedByWound: boolean } {
  if (rawHeal <= 0) return { healAmount: 0, reducedByWound: false };
  if (hasStatusEffect(unit, 'wound')) {
    return { healAmount: Math.round(rawHeal * 0.5), reducedByWound: true };
  }
  return { healAmount: rawHeal, reducedByWound: false };
}

export function applyStatusEffect(
  unit: BattleUnit,
  opts: {
    id: string;
    iconType: StatusIconType;
    label: string;
    turns: number;
    stacksToSet?: number;
    maxStacks?: number;
    isSelfCast?: boolean;
    isDot?: boolean;
    dotDamage?: number;
    isHot?: boolean;
    hotHeal?: number;
    dodgeBonus?: number;
  }
) {
  if (unit.hp <= 0) return;
  const maxStacks = opts.maxStacks ?? (opts.id === 'shadow-clone' ? 5 : 3);
  // Mutate existing effect in-place so its original position in the FIFO queue is strictly preserved
  const existing = unit.statusEffects.find((e) => e.id === opts.id);
  if (existing) {
    if (opts.id === 'shadow-clone') {
      // Shadow Clones: up to 5 clones; reapplication keeps FIFO position and Math.max(clones) & Math.max(duration)
      const incomingStacks =
        opts.stacksToSet != null
          ? Math.max(1, Math.min(5, opts.stacksToSet))
          : Math.min(5, existing.stacks + 1);
      existing.stacks = Math.min(5, Math.max(existing.stacks, incomingStacks));
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = `Shadow Clone (+${existing.stacks * 15}% Base T.ATK · x${existing.stacks})`;
      if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
      return;
    }
    if (opts.isDot || opts.isHot) {
      // DoT / HoT reapplication keeps original FIFO position; Burn, Poison & Heal Buff keep max(duration) & max(value)
      existing.stacks = 1;
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      if (opts.isDot) {
        existing.isDot = true;
        existing.dotDamage = Math.max(existing.dotDamage ?? 0, opts.dotDamage ?? 0);
        existing.label =
          opts.id === 'poison'
            ? `Poison (${existing.dotDamage} DoT/turno)`
            : opts.id === 'shock'
              ? `Shock (${existing.dotDamage} DoT/turno · 15% Stun)`
              : `Burn (${existing.dotDamage} DoT/turno)`;
      }
      if (opts.isHot) {
        existing.isHot = true;
        existing.hotHeal = Math.max(existing.hotHeal ?? 0, opts.hotHeal ?? 0);
        existing.label = `Heal Buff (+${existing.hotHeal} HP/turno)`;
      }
      return;
    }
    if (opts.id === 'ice-shield') {
      // Taijutsu Shield: does not stack into separate instances; keeps max(charges), max(duration), and original FIFO position
      const nextCharges = opts.stacksToSet ?? 1;
      existing.stacks = Math.max(existing.stacks, nextCharges);
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = `Taijutsu Shield (Blocks next ${existing.stacks} Taijutsu ${existing.stacks === 1 ? 'hit' : 'hits'})`;
      existing.skipDecrementThisTurn = false;
      return;
    }
    if (opts.id === 'ninjutsu-shield') {
      // Ninjutsu Shield: specular to Taijutsu Shield — keeps max(charges), max(duration), and original FIFO position
      const nextCharges = opts.stacksToSet ?? 1;
      existing.stacks = Math.max(existing.stacks, nextCharges);
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = `Ninjutsu Shield (Blocks next ${existing.stacks} Ninjutsu ${existing.stacks === 1 ? 'hit' : 'hits'})`;
      existing.skipDecrementThisTurn = false;
      return;
    }
    if (opts.id === 'taijutsu-reflect') {
      // Reflect: coexists with shields, keeps max(charges), max(duration), and original FIFO position
      const nextCharges = opts.stacksToSet ?? 1;
      existing.stacks = Math.max(existing.stacks, nextCharges);
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = `Reflect (Riflette ${existing.stacks === 1 ? 'il prossimo attacco Taijutsu' : `i prossimi ${existing.stacks} attacchi Taijutsu`})`;
      existing.skipDecrementThisTurn = false;
      return;
    }
    if (opts.id === 'seal') {
      // Seal: non-stacking personal-turn debuff; keeps original FIFO position and Math.max(oldDuration, newDuration)
      existing.stacks = 1;
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = opts.label;
      if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
      return;
    }
    if (opts.id === 'weakness') {
      // Weakness: non-stacking personal-turn debuff; keeps original FIFO position and Math.max(oldDuration, newDuration)
      existing.stacks = 1;
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = opts.label;
      if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
      return;
    }
    if (opts.id === 'stun') {
      // Non-stacking status: keeps FIFO position and Math.max(oldDuration, newDuration) so longer Stuns are never shortened
      existing.stacks = 1;
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = opts.label;
      if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
      return;
    }
    if (opts.id === 'wound') {
      // Wound: non-stacking personal-turn debuff; keeps FIFO position and Math.max(oldDuration, newDuration)
      existing.stacks = 1;
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.label = opts.label;
      if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
      return;
    }
    if (opts.id === 'sharingan-dodge') {
      // Dodge Buff: non-stacking personal-turn buff; keeps original FIFO position, Math.max(bonus), and Math.max(duration)
      const prevDodge = existing.dodgeBonus ?? 0;
      const nextDodge = opts.dodgeBonus ?? 0;
      const bestDodge = Math.max(prevDodge, nextDodge);
      existing.stacks = 1;
      existing.turnsLeft = Math.max(existing.turnsLeft, opts.turns);
      existing.dodgeBonus = bestDodge;
      existing.label = `Dodge Buff (+${bestDodge} Dodge · ${existing.turnsLeft} ${existing.turnsLeft === 1 ? 'turno' : 'turni'})`;
      if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
      return;
    }
    existing.stacks =
      opts.stacksToSet != null
        ? Math.max(1, Math.min(maxStacks, opts.stacksToSet))
        : Math.min(maxStacks, existing.stacks + 1);
    existing.turnsLeft =
      opts.stacksToSet != null ? opts.turns : Math.max(existing.turnsLeft, opts.turns);
    if (opts.stacksToSet != null) {
      existing.label = opts.label;
    }
    if (opts.dodgeBonus != null) {
      const prevDodge = existing.dodgeBonus ?? 0;
      const bestDodge = Math.max(prevDodge, opts.dodgeBonus);
      existing.dodgeBonus = bestDodge;
      existing.label = opts.dodgeBonus >= prevDodge ? opts.label : existing.label;
    }
    if (opts.isSelfCast) existing.skipDecrementThisTurn = true;
    return;
  }
  const isPhase1Status = Boolean(
    opts.isDot ||
      opts.isHot ||
      opts.id === 'ice-shield' ||
      opts.id === 'ninjutsu-shield' ||
      opts.id === 'taijutsu-reflect'
  );
  unit.statusEffects.push({
    id: opts.id,
    iconType: opts.iconType,
    label: opts.label,
    stacks:
      opts.isDot || opts.isHot
        ? 1
        : opts.stacksToSet != null
          ? Math.max(1, Math.min(maxStacks, opts.stacksToSet))
          : 1,
    turnsLeft: opts.turns,
    skipDecrementThisTurn: isPhase1Status ? false : Boolean(opts.isSelfCast),
    isDot: opts.isDot,
    dotDamage: opts.dotDamage,
    isHot: opts.isHot,
    hotHeal: opts.hotHeal,
    dodgeBonus: opts.dodgeBonus,
  });
}

export const CLEANSE_STATUS_LABELS: Record<string, string> = {
  burn: 'Burn',
  weakness: 'Weakness',
  poison: 'Poison',
  shock: 'Shock',
  wound: 'Wound',
  stun: 'Stun',
  seal: 'Seal',
  'def-down': 'DEF Down',
  genjutsu: 'Genjutsu',
  'negative-curse-mark': 'Negative Curse Mark',
  'amaterasu-flame': 'Amaterasu Flame',
  'explosive-tags': 'Explosive Tags',
};

export const ALL_NEGATIVE_CLEANSE_IDS: BattleStatusId[] = [
  'burn',
  'weakness',
  'poison',
  'shock',
  'stun',
  'seal',
  'def-down',
  'genjutsu',
  'negative-curse-mark',
];

export function cleanseUnitStatuses(
  unit: BattleUnit,
  statusIdsToRemove: readonly string[]
): string[] {
  if (unit.hp <= 0 || statusIdsToRemove.length === 0) return [];
  const removeSet = new Set(statusIdsToRemove);
  const removedLabels: string[] = [];
  unit.statusEffects = unit.statusEffects.filter((eff) => {
    if (removeSet.has(eff.id)) {
      removedLabels.push(CLEANSE_STATUS_LABELS[eff.id] ?? eff.id);
      return false;
    }
    return true;
  });
  return removedLabels;
}

export function snapshotAbsorbs(units: (BattleUnit | null)[]): AbsorbSnapshot[] {
  return units.map((u) =>
    u && u.hp > 0 && u.absorbArmor > 0
      ? { armor: u.absorbArmor, max: Math.max(u.absorbMax, u.absorbArmor) }
      : { armor: 0, max: 0 }
  );
}

export function applyAbsorbArmor(unit: BattleUnit, maxHpMultiplier: number): number {
  if (unit.hp <= 0 || maxHpMultiplier <= 0) return 0;
  const addedArmor = Math.max(0, Math.round(unit.maxHp * maxHpMultiplier));
  if (addedArmor <= 0) return 0;
  unit.absorbArmor = (unit.absorbArmor || 0) + addedArmor;
  unit.absorbMax = Math.max(unit.absorbMax || 0, unit.absorbArmor);
  return addedArmor;
}

export function applyDamageWithAbsorb(
  unit: BattleUnit,
  rawDamage: number
): { absorbedDamage: number; hpDamage: number; kamuiNegated?: boolean } {
  if (rawDamage <= 0) return { absorbedDamage: 0, hpDamage: 0 };
  const totalDefensePool = (unit.absorbArmor || 0) + unit.hp;
  const kamuiIdx = unit.statusEffects.findIndex((e) => e.id === 'kamui');
  if (kamuiIdx !== -1 && rawDamage >= totalDefensePool && unit.hp > 0) {
    // Kamui activates on lethal hit: consumes itself and completely negates all damage (preserves both Absorb and HP).
    unit.statusEffects.splice(kamuiIdx, 1);
    return { absorbedDamage: 0, hpDamage: 0, kamuiNegated: true };
  }
  const absorbedDamage = Math.min(unit.absorbArmor || 0, rawDamage);
  unit.absorbArmor = Math.max(0, (unit.absorbArmor || 0) - absorbedDamage);
  if (unit.absorbArmor <= 0) {
    unit.absorbArmor = 0;
    unit.absorbMax = 0;
  }
  const hpDamage = rawDamage - absorbedDamage;
  unit.hp = Math.max(0, unit.hp - hpDamage);
  if (unit.hp <= 0) {
    unit.statusEffects = [];
    unit.absorbArmor = 0;
    unit.absorbMax = 0;
  }
  return { absorbedDamage, hpDamage };
}

export function snapshotStatuses(units: (BattleUnit | null)[]): SnapshotStatusEffect[][] {
  return units.map((u) =>
    u && u.hp > 0
      ? u.statusEffects.map((e) => ({
          id: e.id,
          iconType: e.iconType,
          label: e.label,
          stacks: e.stacks,
          turnsLeft: e.turnsLeft,
          isPermanent: e.isPermanent,
          dotDamage: e.dotDamage,
          hotHeal: e.hotHeal,
          dodgeBonus: e.dodgeBonus,
        }))
      : []
  );
}

/**
 * Standard Step 1 Hit vs Dodge check (10% .. 98%), reusable across attacks and special effects.
 */
export function rollHitCheck(attacker: BattleUnit, defender: BattleUnit): boolean {
  const genjutsuStacks = getEffectStacks(attacker, 'genjutsu');
  const hitFinal = Math.max(1, attacker.hit * Math.max(0.4, 1 - genjutsuStacks * 0.15));
  const sharinganDodgeBonus = defender.statusEffects
    .filter((e) => e.id === 'sharingan-dodge')
    .reduce((sum, e) => sum + (e.dodgeBonus ?? 0), 0);
  const dodgeFinal = defender.dodge + sharinganDodgeBonus;
  const kHit = 90 + 0.2 * (hitFinal + dodgeFinal);
  const pHit = Math.min(0.98, Math.max(0.1, 0.75 * ((hitFinal + kHit) / (dodgeFinal + kHit))));
  return Math.random() < pHit;
}

/**
 * 4-Step Attack Resolution Sequence:
 * 1. Hit vs Dodge (0.10 .. 0.98)
 * 2. Crit Rate vs Crit Res (0.05 .. 0.85)
 * 3. Effective Attack (Crit Scaler vs Crit Def)
 * 4. Final Damage = max(1, Atk_eff - Def_tipo)
 */
export function resolveAttackStep(
  attacker: BattleUnit,
  defender: BattleUnit,
  atkTipoRaw: number,
  damageType: DamageType
): {
  damage: number;
  missed: boolean;
  isCrit: boolean;
  shieldBlocked?: boolean;
  shieldBlockType?: 'taijutsu' | 'ninjutsu';
  reflected?: boolean;
  reflectedDamage?: number;
} {
  // Step 1: Hit vs Dodge (modified by active Genjutsu debuff)
  if (!rollHitCheck(attacker, defender)) {
    return { damage: 0, missed: true, isCrit: false };
  }

  // Priority: Reflect > Taijutsu Shield > Absorb > HP
  // Reflect triggers ONLY on Taijutsu hits (never on MISS!, Ninjutsu, Genjutsu, or DoT).
  // When active, Taijutsu Shield & Absorb remain completely untouched while full calculated damage is reflected back to the attacker.
  const activeReflect =
    damageType === 'Taijutsu'
      ? defender.statusEffects.find((e) => e.id === 'taijutsu-reflect' && e.turnsLeft > 0 && e.stacks > 0)
      : undefined;

  if (!activeReflect) {
    // Taijutsu Shield: blocks the damage of the next N Taijutsu attacks that hit (secondary effects still apply, Absorb stays intact)
    const activeIceShield =
      damageType === 'Taijutsu'
        ? defender.statusEffects.find((e) => e.id === 'ice-shield' && e.turnsLeft > 0 && e.stacks > 0)
        : undefined;
    if (activeIceShield) {
      activeIceShield.stacks -= 1;
      if (activeIceShield.stacks <= 0) {
        defender.statusEffects = defender.statusEffects.filter((e) => e.id !== 'ice-shield');
      } else {
        activeIceShield.label = `Taijutsu Shield (Blocks next ${activeIceShield.stacks} Taijutsu ${activeIceShield.stacks === 1 ? 'hit' : 'hits'})`;
      }
      return { damage: 0, missed: false, isCrit: false, shieldBlocked: true, shieldBlockType: 'taijutsu' };
    }

    // Ninjutsu Shield: blocks the damage of the next N Ninjutsu attacks that hit (secondary effects still apply, Absorb stays intact)
    const activeNinjutsuShield =
      damageType === 'Ninjutsu'
        ? defender.statusEffects.find((e) => e.id === 'ninjutsu-shield' && e.turnsLeft > 0 && e.stacks > 0)
        : undefined;
    if (activeNinjutsuShield) {
      activeNinjutsuShield.stacks -= 1;
      if (activeNinjutsuShield.stacks <= 0) {
        defender.statusEffects = defender.statusEffects.filter((e) => e.id !== 'ninjutsu-shield');
      } else {
        activeNinjutsuShield.label = `Ninjutsu Shield (Blocks next ${activeNinjutsuShield.stacks} Ninjutsu ${activeNinjutsuShield.stacks === 1 ? 'hit' : 'hits'})`;
      }
      return { damage: 0, missed: false, isCrit: false, shieldBlocked: true, shieldBlockType: 'ninjutsu' };
    }
  }

  // Step 2: Crit Rate vs Crit Res
  const critRateFinal = attacker.critRate;
  const critResFinal = defender.critRes;
  const kCrit = 90 + 0.2 * (critRateFinal + critResFinal);
  const pCrit = Math.min(0.85, Math.max(0.05, 0.2 * ((critRateFinal + kCrit) / (critResFinal + kCrit))));
  const isCrit = Math.random() < pCrit;

  // Step 3: Effective Attack (Crit Scaler vs Crit Def)
  const effectiveAtkRaw = atkTipoRaw;
  let atkEff = effectiveAtkRaw;
  if (isCrit) {
    const bonusCriticoNetto = Math.max(0, attacker.critScaler - defender.critDef);
    atkEff = effectiveAtkRaw * 1.25 + bonusCriticoNetto;
  }

  // Step 4: Final Damage against matching Defense (modified by Shield Buff / Def Down, then final Weakness *0.85 on T.DEF)
  const baseDefTipo =
    damageType === 'Taijutsu'
      ? defender.tDef
      : damageType === 'Ninjutsu'
        ? defender.nDef
        : defender.gDef;
  const shieldStacks = getEffectStacks(defender, 'shield-buff');
  const defDownStacks = getEffectStacks(defender, 'def-down');
  const defMult = Math.max(0.2, 1 + shieldStacks * 0.15 - defDownStacks * 0.2);
  const defAfterBuff = baseDefTipo * defMult;
  const weaknessDefMult =
    damageType === 'Taijutsu' && hasStatusEffect(defender, 'weakness') ? 0.85 : 1;
  const defTipo = Math.round(defAfterBuff * weaknessDefMult);
  const damage = Math.max(1, Math.round(atkEff - defTipo));

  if (activeReflect) {
    activeReflect.stacks -= 1;
    if (activeReflect.stacks <= 0) {
      defender.statusEffects = defender.statusEffects.filter((e) => e.id !== 'taijutsu-reflect');
    } else {
      activeReflect.label = `Reflect (Reflects next ${activeReflect.stacks} Taijutsu ${activeReflect.stacks === 1 ? 'hit' : 'hits'})`;
    }
    return { damage: 0, missed: false, isCrit, reflected: true, reflectedDamage: damage };
  }

  return { damage, missed: false, isCrit };
}

export function getUnitFinalTAtk(unit: BattleUnit): number {
  const cloneBonus = Math.round(unit.baseTAtk * 0.15 * unit.cloneCount);
  const tAtkAfterBuff = unit.tAtk + cloneBonus;
  return hasStatusEffect(unit, 'weakness') ? tAtkAfterBuff * 0.85 : tAtkAfterBuff;
}

export function getUnitFinalNAtk(unit: BattleUnit): number {
  const posStacks = getEffectStacks(unit, 'positive-curse-mark');
  const hasNeg = hasStatusEffect(unit, 'negative-curse-mark');
  const curseMult = posStacks > 0 ? Math.pow(1.3, posStacks) : hasNeg ? 0.7 : 1;
  const weaknessMult = hasStatusEffect(unit, 'weakness') ? 0.85 : 1;
  return Math.max(1, Math.round(unit.nAtk * curseMult * weaknessMult));
}

export function getAttackStatByType(attacker: BattleUnit, damageType: DamageType): number {
  if (damageType === 'Taijutsu') return getUnitFinalTAtk(attacker);
  if (damageType === 'Ninjutsu') return getUnitFinalNAtk(attacker);
  return attacker.gAtk;
}

export function buildEnemyUnits(stage: DungeonStageDef, state: GameState): (BattleUnit | null)[] {
  const slots: (BattleUnit | null)[] = [null, null, null, null, null, null];
  const stats = stage.customEnemyStats
    ? stage.customEnemyStats
    : getDungeonEnemyStats(stage.dungeonStep, Boolean(stage.isBoss), stage.code);

  const isChapter3 = stage.key.startsWith('normal-3-') || stage.key.startsWith('hero-3-');
  const isChapter4 = stage.key.startsWith('normal-4-') || stage.key.startsWith('hero-4-');
  const isChapter5 = stage.key.startsWith('normal-5-') || stage.key.startsWith('hero-5-');
  const isChapter6 = stage.key.startsWith('normal-6-') || stage.key.startsWith('hero-6-');
  const isChapter7 = stage.key.startsWith('normal-7-') || stage.key.startsWith('hero-7-');
  const isChapter8 = stage.key.startsWith('normal-8-') || stage.key.startsWith('hero-8-');
  const isChapter9 = stage.key.startsWith('normal-9-') || stage.key.startsWith('hero-9-');
  const enemyUniqueSkillLevel: number | null =
    stage.customEnemySkillLevel != null
      ? stage.customEnemySkillLevel
      : isChapter9
        ? 35
        : isChapter8
          ? 40
          : isChapter7
            ? 35
            : isChapter6
              ? 30
              : isChapter5
                ? 25
                : isChapter4
                  ? stage.code === '4-15' || stage.code === 'H4-15'
                    ? 15
                    : 25
                  : isChapter3
                    ? 20
                    : null;

  const resolvedStartingWrath =
    stage.customEnemyStartingWrath != null
      ? Math.max(0, Math.min(MAX_WRATH, Math.floor(stage.customEnemyStartingWrath)))
      : INITIAL_WRATH;

  const resolveEnemyPassiveList = (
    list?: Array<{ skillId: string; level: number }>
  ): (PassiveSkillEntry | null)[] => {
    const out: (PassiveSkillEntry | null)[] = [null, null];
    if (list && list.length > 0) {
      list.slice(0, 2).forEach((entry, pIdx) => {
        const def = getPassiveSkillById(entry.skillId);
        if (def) {
          out[pIdx] = {
            ...def,
            level: Math.max(1, Math.floor(entry.level || 1)),
          };
        }
      });
    }
    return out;
  };

  const sortEnemyGear = (list?: GearPiece[]): GearPiece[] =>
    list && list.length > 0
      ? [...list].sort((a, b) => {
          const aIdx = a.slotKey
            ? EQUIPMENT_TRIGGER_SLOT_ORDER.indexOf(a.slotKey)
            : EQUIPMENT_TRIGGER_SLOT_ORDER.length;
          const bIdx = b.slotKey
            ? EQUIPMENT_TRIGGER_SLOT_ORDER.indexOf(b.slotKey)
            : EQUIPMENT_TRIGGER_SLOT_ORDER.length;
          return (
            (aIdx === -1 ? EQUIPMENT_TRIGGER_SLOT_ORDER.length : aIdx) -
            (bIdx === -1 ? EQUIPMENT_TRIGGER_SLOT_ORDER.length : bIdx)
          );
        })
      : [];

  const enemyPassiveSkills = resolveEnemyPassiveList(stage.customEnemyPassiveSkills);
  const enemyEquippedGear = sortEnemyGear(stage.customEnemyGear);

  const slotEntries: Array<{ targetSlot: number; ninjaId: string; idx: number }> = [];
  if (stage.enemySlots && stage.enemySlots.some(Boolean)) {
    stage.enemySlots.slice(0, 6).forEach((ninjaId, slotIdx) => {
      if (ninjaId) {
        slotEntries.push({ targetSlot: slotIdx, ninjaId, idx: slotEntries.length });
      }
    });
  } else if (stage.enemyLineup && stage.enemyLineup.length > 0) {
    const lineup = stage.enemyLineup.slice(0, 6);
    const slotOrder = lineup.length === 1 ? [1] : lineup.map((_, idx) => idx);
    lineup.forEach((ninjaId, idx) => {
      slotEntries.push({ targetSlot: slotOrder[idx], ninjaId, idx });
    });
  }

  if (slotEntries.length > 0) {
    slotEntries.forEach(({ targetSlot, ninjaId, idx }) => {
      const slotOverride = stage.customEnemySlotOverrides?.[targetSlot];
      const slotSkillLevel =
        slotOverride?.skillLevel != null ? slotOverride.skillLevel : enemyUniqueSkillLevel;
      const slotStartingWrath =
        slotOverride?.startingWrath != null
          ? Math.max(0, Math.min(MAX_WRATH, Math.floor(slotOverride.startingWrath)))
          : resolvedStartingWrath;
      const slotPassives =
        slotOverride?.passiveSkills !== undefined
          ? resolveEnemyPassiveList(slotOverride.passiveSkills)
          : [...enemyPassiveSkills];
      const slotGear =
        slotOverride?.equippedGear !== undefined
          ? sortEnemyGear(slotOverride.equippedGear)
          : [...enemyEquippedGear];

      const unitId = `enemy-${stage.key}-${idx}-${ninjaId}`;
      const baseTpl =
        stage.customEnemyNinjas?.[ninjaId] ?? resolveDungeonEnemyNinja(ninjaId, state.ninjas);
      const tpl =
        baseTpl && slotSkillLevel !== null
          ? (() => {
              const uid = getUniqueSkillIdForNinja(baseTpl);
              return {
                ...baseTpl,
                skillLevel: slotSkillLevel,
                uniqueSkillLevels: {
                  ...(baseTpl.uniqueSkillLevels ?? {}),
                  [uid]: slotSkillLevel,
                },
              };
            })()
          : baseTpl;
      const uniqueDamageType = tpl ? getUniqueSkillConfig(tpl).damageType : 'Taijutsu';
      slots[targetSlot] = {
        slot: targetSlot,
        id: unitId,
        name: tpl?.shortName ?? tpl?.name ?? `Enemy ${idx + 1}`,
        level: stage.dungeonStep + 1,
        hp: stats.hp,
        maxHp: stats.hp,
        wrath: slotStartingWrath,
        startingWrath: slotStartingWrath,
        chakra: Math.min(stats.chakra, stats.initialChakra),
        maxChakra: stats.chakra,
        chakraRecovery: stats.chakraRecovery,
        baseTAtk: stats.tAtk,
        tAtk: stats.tAtk,
        nAtk: stats.nAtk,
        gAtk: stats.gAtk,
        tDef: stats.tDef,
        nDef: stats.nDef,
        gDef: stats.gDef,
        hit: stats.hit,
        dodge: stats.dodge,
        critRate: stats.critRate,
        critRes: stats.critRes,
        critScaler: stats.critScaler,
        critDef: stats.critDef,
        combat: stats.combat,
        isEnemy: true,
        enemyKey: stage.enemyKey,
        ninja: tpl,
        activeSkill: null,
        passiveSkills: slotPassives,
        equippedGear: slotGear,
        uniqueDamageType,
        cloneCount: 0,
        cloneTurnsLeft: 0,
        absorbArmor: 0,
        absorbMax: 0,
        statusEffects: [],
      };
    });
    return slots;
  }

  const count = Math.max(1, Math.min(6, stage.enemyCount || 2));
  const secondaryPool: DungeonStageDef['enemyKey'][] = [
    'iruka',
    'kakashi',
    'zabuza',
    'gaara',
    'orochimaru',
    'itachi',
  ];

  for (let i = 0; i < count; i++) {
    const isBoss = i === 0;
    const key = isBoss ? stage.enemyKey : secondaryPool[(stage.dungeonStep + i) % secondaryPool.length];
    const uniqueDamageType: DamageType =
      key === 'itachi'
        ? 'Genjutsu'
        : key === 'iruka' || key === 'mizuki' || key === 'zabuza'
          ? 'Taijutsu'
          : 'Ninjutsu';

    slots[i] = {
      slot: i,
      id: `enemy-${stage.key}-${i}`,
      name: isBoss ? stage.title : `Shinobi ${i + 1}`,
      level: stage.dungeonStep + 1,
      hp: stats.hp,
      maxHp: stats.hp,
      wrath: resolvedStartingWrath,
      startingWrath: resolvedStartingWrath,
      chakra: Math.min(stats.chakra, stats.initialChakra),
      maxChakra: stats.chakra,
      chakraRecovery: stats.chakraRecovery,
      baseTAtk: stats.tAtk,
      tAtk: stats.tAtk,
      nAtk: stats.nAtk,
      gAtk: stats.gAtk,
      tDef: stats.tDef,
      nDef: stats.nDef,
      gDef: stats.gDef,
      hit: stats.hit,
      dodge: stats.dodge,
      critRate: stats.critRate,
      critRes: stats.critRes,
      critScaler: stats.critScaler,
      critDef: stats.critDef,
      combat: stats.combat,
      isEnemy: true,
      enemyKey: key,
      activeSkill: null,
      passiveSkills: [...enemyPassiveSkills],
      equippedGear: [...enemyEquippedGear],
      uniqueDamageType,
      cloneCount: 0,
      cloneTurnsLeft: 0,
      absorbArmor: 0,
      absorbMax: 0,
      statusEffects: [],
    };
  }

  return slots;
}

export function buildPlayerUnits(state: GameState): (BattleUnit | null)[] {
  const formIds = (state.formations[state.activeFormIndex] ?? []).slice(0, 6);
  const units: (BattleUnit | null)[] = [null, null, null, null, null, null];

  for (let i = 0; i < 6; i++) {
    const nid = formIds[i];
    if (!nid) continue;
    const ninja = state.ninjas.find((n) => n.id === nid && n.owned);
    if (!ninja) continue;
    const stats = getCardCombatStats(
      ninja,
      state.equipment,
      state.ownedPassiveSkills,
      state.cursedSeals
    );
    const maxHp = stats.hp;
    const { baseTAtk } = getCardBaseStats(ninja.level, ninja.evolutionStage ?? 1);
    const equippedActive = ninja.activeSkill
      ? (() => {
          const def = getActiveSkillById(ninja.activeSkill.id) ?? ninja.activeSkill;
          const sharedLv = getOwnedActiveSkillLevel(
            state.ownedActiveSkills,
            def.id,
            ninja.activeSkill.level
          );
          return { ...def, level: sharedLv };
        })()
      : null;
    const equippedPassives: (PassiveSkillEntry | null)[] = normalizePassiveSlots(
      ninja.passiveSlots,
      state.ownedPassiveSkills
    ).map((slotState) => (slotState.unlocked && slotState.skill ? { ...slotState.skill } : null));
    units[i] = {
      slot: i,
      id: ninja.id,
      name: ninja.shortName ?? ninja.name,
      level: ninja.level,
      hp: maxHp,
      maxHp,
      wrath: Math.min(100, stats.startingWrath ?? INITIAL_WRATH),
      startingWrath: Math.min(100, stats.startingWrath ?? INITIAL_WRATH),
      chakra: Math.min(stats.chakra, stats.initialChakra),
      maxChakra: stats.chakra,
      chakraRecovery: stats.chakraRecovery,
      baseTAtk,
      tAtk: stats.tAtk,
      nAtk: stats.nAtk,
      gAtk: stats.gAtk,
      tDef: stats.tDef,
      nDef: stats.nDef,
      gDef: stats.gDef,
      hit: stats.hit,
      dodge: stats.dodge,
      critRate: stats.critRate,
      critRes: stats.critRes,
      critScaler: stats.critScaler,
      critDef: stats.critDef,
      combat: stats.combat,
      isEnemy: false,
      ninja,
      activeSkill: equippedActive,
      passiveSkills: equippedPassives,
      equippedGear: getOrderedEquippedGearForCard(ninja.id, state.equipment),
      uniqueDamageType: getUniqueSkillDamageType(ninja),
      cloneCount: 0,
      cloneTurnsLeft: 0,
      absorbArmor: 0,
      absorbMax: 0,
      statusEffects: [],
    };
  }

  return units;
}

export function pickOpponentTargetSlot(attackerSlot: number, defenders: (BattleUnit | null)[]): number | null {
  const col = attackerSlot % 3;
  // 1st priority: opponent's front row (prima fila) in the same column
  if (defenders[col] && defenders[col]!.hp > 0) return col;
  // 2nd priority: opponent's back row (seconda fila) in the same column
  if (defenders[col + 3] && defenders[col + 3]!.hp > 0) return col + 3;
  // 3rd priority: first alive unit across front row (0..2) then back row (3..5)
  for (let s = 0; s < 6; s++) {
    if (defenders[s] && defenders[s]!.hp > 0) return s;
  }
  return null;
}

export function pickOppositeTargetSlot(attackerSlot: number, defenders: (BattleUnit | null)[]): number | null {
  // 1st priority: exact opposite slot (same row & column across the field)
  if (defenders[attackerSlot] && defenders[attackerSlot]!.hp > 0) return attackerSlot;

  const col = attackerSlot % 3;
  const rowBase = attackerSlot < 3 ? 0 : 3;
  const otherRowBase = attackerSlot < 3 ? 3 : 0;

  // 2nd priority: nearest living enemy in the same row
  const sameRowCols = [0, 1, 2]
    .filter((c) => c !== col)
    .sort((a, b) => Math.abs(a - col) - Math.abs(b - col));
  for (const c of sameRowCols) {
    const idx = rowBase + c;
    if (defenders[idx] && defenders[idx]!.hp > 0) return idx;
  }

  // 3rd priority: living enemy in the same column of the other row
  if (defenders[otherRowBase + col] && defenders[otherRowBase + col]!.hp > 0) {
    return otherRowBase + col;
  }

  // Fallback: nearest living enemy in the other row
  for (const c of sameRowCols) {
    const idx = otherRowBase + c;
    if (defenders[idx] && defenders[idx]!.hp > 0) return idx;
  }

  return null;
}

export function pickNormalAttackTargetSlot(attackerSlot: number, defenders: (BattleUnit | null)[]): number | null {
  // 1. Exact same position across the field: same row (Front<->Front, Back<->Back) & same column (L<->L, C<->C, R<->R)
  if (defenders[attackerSlot] && defenders[attackerSlot]!.hp > 0) return attackerSlot;

  const col = attackerSlot % 3;
  const rowBase = attackerSlot < 3 ? 0 : 3;
  const otherRowBase = attackerSlot < 3 ? 3 : 0;

  // 2. Fallback 1: nearest living enemy in the same row (tie-break: left to right)
  const sameRowCols = [0, 1, 2]
    .filter((c) => c !== col)
    .sort((a, b) => Math.abs(a - col) - Math.abs(b - col) || a - b);
  for (const c of sameRowCols) {
    const idx = rowBase + c;
    if (defenders[idx] && defenders[idx]!.hp > 0) return idx;
  }

  // 3. Fallback 2: living enemy in the same column of the other row, then first living enemy in the other row (left to right)
  if (defenders[otherRowBase + col] && defenders[otherRowBase + col]!.hp > 0) {
    return otherRowBase + col;
  }
  for (let c = 0; c < 3; c++) {
    const idx = otherRowBase + c;
    if (defenders[idx] && defenders[idx]!.hp > 0) return idx;
  }

  return null;
}

export function pickActiveSkillTargetSlots(
  skill: ActiveSkillEntry,
  attackerSlot: number,
  defenders: (BattleUnit | null)[]
): number[] {
  if (skill.targetType === 'all-enemies') {
    return [0, 1, 2, 3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
  }
  if (skill.targetType === 'front-row') {
    const frontAlive = [0, 1, 2].filter((s) => defenders[s] && defenders[s]!.hp > 0);
    if (frontAlive.length > 0) return frontAlive;
    return [3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
  }
  if (skill.targetType === 'opposite') {
    const single = pickOppositeTargetSlot(attackerSlot, defenders);
    return single !== null ? [single] : [];
  }
  if (skill.targetType === 'single-random') {
    const living = [0, 1, 2, 3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
    if (living.length === 0) return [];
    return [living[Math.floor(Math.random() * living.length)]];
  }
  if (skill.id === 'act-rasengan' || skill.id === 'act-chidori') {
    const single = pickOpponentTargetSlot(attackerSlot, defenders);
    return single !== null ? [single] : [];
  }
  if (skill.id === 'act-fireball') {
    const frontAlive = [0, 1, 2].filter((s) => defenders[s] && defenders[s]!.hp > 0);
    if (frontAlive.length > 0) return frontAlive;
    return [3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
  }
  return [0, 1, 2, 3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
}

import {
  getActiveSkillBurnRatio,
  getActiveSkillDamageMultiplier,
  getCursedSandAbsorbFactor,
  getSkillDamagePct,
  getUniqueSkillConfig,
  getUniqueSkillDamagePct,
  getUniqueSkillLevel,
} from '../data/skillsData';
import {
  DamageType,
  EquipmentEffectTarget,
  EquipmentSpecialEffect,
  EquipmentSpecialEffectTrigger,
  GameState,
  PassiveEffectTarget,
  PassiveSkillTrigger,
} from '../types/game';
import { EQUIPMENT_TRIGGER_SLOT_ORDER, getEquipmentTriggerLabel } from './combatPower';
import type { DungeonStageDef } from '../components/screens/DungeonScreen';
import {
  INITIAL_WRATH,
  MAX_WRATH,
  WRATH_PER_TURN,
  BattleStatusEffect,
  BattleUnit,
  BattleLogEntry,
  HitResult,
  AttackEvent,
  BattleEvent,
  SimulationResult,
  rollShadowClones,
  hasStatusEffect,
  applyCurseMarkStatus,
  applyAmaterasuFlameStatus,
  applyKamuiStatus,
  applyExplosiveTagsStatus,
  applyWoundStatus,
  applyPoisonStatus,
  applyShockStatus,
  applyWoundHealModifier,
  applyStatusEffect,
  ALL_NEGATIVE_CLEANSE_IDS,
  cleanseUnitStatuses,
  snapshotAbsorbs,
  applyAbsorbArmor,
  applyDamageWithAbsorb,
  snapshotStatuses,
  rollHitCheck,
  resolveAttackStep,
  getUnitFinalNAtk,
  getAttackStatByType,
  buildEnemyUnits,
  buildPlayerUnits,
  pickOpponentTargetSlot,
  pickOppositeTargetSlot,
  pickNormalAttackTargetSlot,
  pickActiveSkillTargetSlots,
} from './battleHelpers';

export * from './battleHelpers';

export function simulateBattle(state: GameState, stage: DungeonStageDef): SimulationResult {
  const initialPlayers = buildPlayerUnits(state);
  const initialEnemies = buildEnemyUnits(stage, state);

  const playerUnits: (BattleUnit | null)[] = initialPlayers.map((u) =>
    u
      ? {
          ...u,
          equippedGear: [...u.equippedGear],
          absorbArmor: 0,
          absorbMax: 0,
          statusEffects: [] as BattleStatusEffect[],
        }
      : null
  );
  const enemyUnits: (BattleUnit | null)[] = initialEnemies.map((u) =>
    u
      ? {
          ...u,
          equippedGear: [...u.equippedGear],
          absorbArmor: 0,
          absorbMax: 0,
          statusEffects: [] as BattleStatusEffect[],
        }
      : null
  );

  const playerTotalCombat = playerUnits.reduce((sum, u) => sum + (u?.combat ?? 0), 0);
  const enemyTotalCombat = enemyUnits.reduce((sum, u) => sum + (u?.combat ?? 0), 0);
  const firstSide: 'player' | 'enemy' = playerTotalCombat >= enemyTotalCombat ? 'player' : 'enemy';

  const events: BattleEvent[] = [];
  const allLogs: BattleLogEntry[] = [];
  let logSeq = 0;
  let finalRound = 1;

  const getUnitLabel = (side: 'player' | 'enemy', slotIdx: number): string => {
    const unit = side === 'player' ? initialPlayers[slotIdx] : initialEnemies[slotIdx];
    const prefix = side === 'player' ? '' : '[Nemico] ';
    return `${prefix}${unit?.name ?? `#${slotIdx + 1}`}`;
  };

  const formatHitSummary = (h: HitResult): string => {
    const targetName = getUnitLabel(h.targetSide, h.targetSlot);
    if (h.isHeal) return `${targetName} +${h.heal ?? h.damage} HP`;
    if (h.missed) return `${targetName}: MISS`;
    const sealTag = h.sealed ? ' [SEAL]' : '';
    const woundTag = h.wounded ? ' [WOUND]' : '';
    const explosiveTag = h.explosiveTagsApplied
      ? ` [Explosive Tags x${h.explosiveTagsApplied}]`
      : '';
    const extraTags = `${sealTag}${woundTag}${explosiveTag}`;
    if (h.reflected) {
      return `${targetName}: REFLECT! (0)`;
    }
    if (h.kamuiNegated) {
      return `${targetName}: KAMUI! NEGATED (0)`;
    }
    if (h.shieldBlocked) {
      return `${targetName}: ${h.shieldBlockType === 'ninjutsu' ? 'Ninjutsu Shield' : 'Taijutsu Shield'} (0)${extraTags}`;
    }
    const ko = h.killed ? ' (K.O.!)' : '';
    const crit = h.isCrit ? 'CRIT ' : '';
    if ((h.absorbedDamage ?? 0) > 0 && h.damage > 0) {
      return `${targetName}: ABSORB -${h.absorbedDamage} & ${crit}-${h.damage} HP${extraTags}${ko}`;
    }
    if ((h.absorbedDamage ?? 0) > 0) {
      return `${targetName}: ABSORB -${h.absorbedDamage}${extraTags}${ko}`;
    }
    return `${targetName}: ${crit}-${h.damage} HP${extraTags}${ko}`;
  };

  const triggeredPassives = new Set<string>();
  const equipmentTriggerCounts = new Map<string, number>();

  const resolvePassiveTargets = (
    targetType: PassiveEffectTarget,
    casterSide: 'player' | 'enemy',
    casterSlot: number,
    allies: (BattleUnit | null)[],
    enemies: (BattleUnit | null)[]
  ): { side: 'player' | 'enemy'; unit: BattleUnit }[] => {
    const enemySide: 'player' | 'enemy' = casterSide === 'player' ? 'enemy' : 'player';
    if (targetType === 'self') {
      const selfUnit = allies[casterSlot];
      return selfUnit && selfUnit.hp > 0 ? [{ side: casterSide, unit: selfUnit }] : [];
    }
    if (targetType === 'all-allies') {
      return [0, 1, 2, 3, 4, 5]
        .map((s) => allies[s])
        .filter((u): u is BattleUnit => Boolean(u && u.hp > 0))
        .map((unit) => ({ side: casterSide, unit }));
    }
    if (targetType === 'front-allies') {
      const front = [0, 1, 2]
        .map((s) => allies[s])
        .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
      const picked =
        front.length > 0
          ? front
          : [3, 4, 5].map((s) => allies[s]).filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
      return picked.map((unit) => ({ side: casterSide, unit }));
    }
    if (targetType === 'all-enemies') {
      return [0, 1, 2, 3, 4, 5]
        .map((s) => enemies[s])
        .filter((u): u is BattleUnit => Boolean(u && u.hp > 0))
        .map((unit) => ({ side: enemySide, unit }));
    }
    if (targetType === 'front-enemies') {
      const front = [0, 1, 2]
        .map((s) => enemies[s])
        .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
      const picked =
        front.length > 0
          ? front
          : [3, 4, 5].map((s) => enemies[s]).filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
      return picked.map((unit) => ({ side: enemySide, unit }));
    }
    if (targetType === 'opposite-enemy') {
      const oppSlot = pickOppositeTargetSlot(casterSlot, enemies);
      if (oppSlot === null || !enemies[oppSlot] || enemies[oppSlot]!.hp <= 0) return [];
      return [{ side: enemySide, unit: enemies[oppSlot]! }];
    }
    if (targetType === 'single-random-enemy') {
      const living = [0, 1, 2, 3, 4, 5]
        .map((s) => enemies[s])
        .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
      if (living.length === 0) return [];
      const chosen = living[Math.floor(Math.random() * living.length)];
      return [{ side: enemySide, unit: chosen }];
    }
    return [];
  };

  /**
   * Executes one of the 3 dedicated Passive Skill trigger windows:
   * - 'start-of-battle-attacking' (Start of Round 1, Squad A only)
   * - 'start-of-battle-defending' (Start of Round 1, Squad B only)
   * - 'end-of-round-1'            (End of Round 1, Squad A then Squad B)
   * Each passive can trigger at most once per battle. Blocked if holder is Dead, Stunned, or Sealed.
   * Returns true if battle ended immediately due to K.O.
   */
  const runPassiveTriggerPhase = (trigger: PassiveSkillTrigger, round: number): boolean => {
    const secondSideLocal: 'player' | 'enemy' = firstSide === 'player' ? 'enemy' : 'player';
    const sideOrder: ('player' | 'enemy')[] =
      trigger === 'start-of-battle-attacking'
        ? [firstSide]
        : trigger === 'start-of-battle-defending'
          ? [secondSideLocal]
          : [firstSide, secondSideLocal];

    for (const side of sideOrder) {
      const allies = side === 'player' ? playerUnits : enemyUnits;
      const enemies = side === 'player' ? enemyUnits : playerUnits;

      for (let slot = 0; slot < 6; slot++) {
        const caster = allies[slot];
        if (!caster || caster.hp <= 0) continue;
        // Stun or Seal blocks passive triggers (flat stat bonuses remain always active)
        if (hasStatusEffect(caster, 'stun') || hasStatusEffect(caster, 'seal')) continue;
        const passives = caster.passiveSkills ?? [];
        for (let pIdx = 0; pIdx < passives.length; pIdx++) {
          const passive = passives[pIdx];
          if (!passive || passive.trigger !== trigger) continue;
          const triggerKey = `${side}-${slot}-${pIdx}`;
          if (triggeredPassives.has(triggerKey)) continue;
          triggeredPassives.add(triggerKey);

          // Roll proc chance
          if (Math.random() >= passive.procChance) continue;

          const lv = Math.max(1, Math.floor(passive.level || 1));
          const hits: HitResult[] = [];
          const affectedMap = new Map<string, { side: 'player' | 'enemy'; slot: number }>();
          const cleansedTargetsList: { side: 'player' | 'enemy'; slot: number; removed: string[] }[] = [];
          const cleansedLogDetails: string[] = [];
          const summaryParts: string[] = [];
          const markAffected = (tSide: 'player' | 'enemy', tSlot: number) => {
            affectedMap.set(`${tSide}-${tSlot}`, { side: tSide, slot: tSlot });
          };

          for (const eff of passive.effects) {
            if (caster.hp <= 0) break;
            const targets = resolvePassiveTargets(eff.target, side, slot, allies, enemies);
            if (targets.length === 0) continue;

            const turnWord = (n: number) => (n === 1 ? 'turno' : 'turni');

            switch (eff.type) {
              case 'taijutsu-shield': {
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'ice-shield',
                    iconType: 'ice-shield',
                    label: `Taijutsu Shield (Blocks next ${eff.charges} Taijutsu ${eff.charges === 1 ? 'hit' : 'hits'})`,
                    turns: eff.durationTurns,
                    stacksToSet: eff.charges,
                    maxStacks: 99,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `+${eff.charges} Taijutsu Shield (${eff.durationTurns} ${turnWord(eff.durationTurns)}) a ${targets.length} ${
                    targets.length === 1 ? 'alleato' : 'alleati'
                  }`
                );
                break;
              }
              case 'ninjutsu-shield': {
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'ninjutsu-shield',
                    iconType: 'ninjutsu-shield',
                    label: `Ninjutsu Shield (Blocks next ${eff.charges} Ninjutsu ${eff.charges === 1 ? 'hit' : 'hits'})`,
                    turns: eff.durationTurns,
                    stacksToSet: eff.charges,
                    maxStacks: 99,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `+${eff.charges} Ninjutsu Shield (${eff.durationTurns} ${turnWord(eff.durationTurns)}) a ${targets.length} ${
                    targets.length === 1 ? 'alleato' : 'alleati'
                  }`
                );
                break;
              }
              case 'taijutsu-reflect': {
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'taijutsu-reflect',
                    iconType: 'taijutsu-reflect',
                    label: `Reflect (Riflette ${eff.charges === 1 ? 'il prossimo attacco Taijutsu' : `i prossimi ${eff.charges} attacchi Taijutsu`})`,
                    turns: eff.durationTurns,
                    stacksToSet: eff.charges,
                    maxStacks: 99,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `+${eff.charges} Reflect (${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                );
                break;
              }
              case 'absorb': {
                let sampleAdded = 0;
                for (const t of targets) {
                  const flatVal = Math.round(eff.baseValue + (eff.perLevel ?? 0) * (lv - 1));
                  let ratioVal = 0;
                  if (eff.statRatio) {
                    const ratio =
                      eff.statRatio.baseRatio + (eff.statRatio.perLevelRatio ?? 0) * (lv - 1);
                    const baseStat =
                      eff.statRatio.stat === 'hp'
                        ? t.unit.maxHp
                        : eff.statRatio.stat === 'tAtk'
                          ? caster.tAtk
                          : eff.statRatio.stat === 'nAtk'
                            ? caster.nAtk
                            : eff.statRatio.stat === 'tDef'
                              ? caster.tDef
                              : caster.nDef;
                    ratioVal = Math.round(baseStat * ratio);
                  }
                  const added = Math.max(0, flatVal + ratioVal);
                  if (added > 0) {
                    t.unit.absorbArmor = (t.unit.absorbArmor || 0) + added;
                    t.unit.absorbMax = Math.max(t.unit.absorbMax || 0, t.unit.absorbArmor);
                    sampleAdded = added;
                    markAffected(t.side, t.unit.slot);
                  }
                }
                if (sampleAdded > 0) {
                  summaryParts.push(`+Absorb ${sampleAdded}`);
                }
                break;
              }
              case 'heal': {
                let sampleFlat = 0;
                for (const t of targets) {
                  const flatHeal =
                    eff.baseValue != null ? eff.baseValue + (eff.perLevel ?? 0) * (lv - 1) : 0;
                  const pctHeal = eff.maxHpPct != null ? t.unit.maxHp * eff.maxHpPct : 0;
                  const baseHeal = Math.max(1, Math.round(flatHeal + pctHeal));
                  const { healAmount } = applyWoundHealModifier(t.unit, baseHeal);
                  sampleFlat = healAmount;
                  t.unit.hp = Math.min(t.unit.maxHp, t.unit.hp + healAmount);
                  hits.push({
                    targetSide: t.side,
                    targetSlot: t.unit.slot,
                    damage: 0,
                    heal: healAmount,
                    isHeal: true,
                    missed: false,
                    isCrit: false,
                    targetHpAfter: t.unit.hp,
                    targetAbsorbAfter: t.unit.absorbArmor,
                    targetAbsorbMaxAfter: t.unit.absorbMax,
                    killed: false,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                if (eff.maxHpPct != null) {
                  summaryParts.push(
                    `Cura ${Math.round(eff.maxHpPct * 100)}% HP Max a ${targets.length} ${
                      targets.length === 1 ? 'alleato' : 'alleati'
                    }`
                  );
                } else {
                  summaryParts.push(`+${sampleFlat} HP`);
                }
                break;
              }
              case 'heal-buff': {
                const hotVal = Math.max(1, Math.round(eff.baseValue + (eff.perLevel ?? 0) * (lv - 1)));
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'heal-buff',
                    iconType: 'heal-buff',
                    label: `Heal Buff (+${hotVal} HP/turno)`,
                    turns: eff.durationTurns,
                    isHot: true,
                    hotHeal: hotVal,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `+Heal Buff ${hotVal}/turno (${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                );
                break;
              }
              case 'burn': {
                const ratio = eff.baseRatio + (eff.ratioPerLevel ?? 0) * (lv - 1);
                const burnDmg = Math.max(1, Math.round(caster.nAtk * ratio));
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'burn',
                    iconType: 'burn',
                    label: `Burn (${burnDmg} DoT/turno)`,
                    turns: eff.durationTurns,
                    isDot: true,
                    dotDamage: burnDmg,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `Burn ${burnDmg}/turno (${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                );
                break;
              }
              case 'stun': {
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: `Stun (${eff.durationTurns} ${turnWord(eff.durationTurns)})`,
                    turns: eff.durationTurns,
                    stacksToSet: 1,
                    maxStacks: 1,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `Stun (${eff.durationTurns} ${turnWord(eff.durationTurns)}) su ${targets.length}`
                );
                break;
              }
              case 'seal': {
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'seal',
                    iconType: 'seal',
                    label: `Seal (Blocca Unique Skill · ${eff.durationTurns} ${turnWord(eff.durationTurns)})`,
                    turns: eff.durationTurns,
                    stacksToSet: 1,
                    maxStacks: 1,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `Seal (${eff.durationTurns} ${turnWord(eff.durationTurns)}) su ${targets.length}`
                );
                break;
              }
              case 'weakness': {
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'weakness',
                    iconType: 'weakness',
                    label: `Weakness (-15% ATK · ${eff.durationTurns} ${turnWord(eff.durationTurns)})`,
                    turns: eff.durationTurns,
                    stacksToSet: 1,
                    maxStacks: 1,
                  });
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `Weakness (${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                );
                break;
              }
              case 'curse-mark-roll': {
                let posCount = 0;
                let negCount = 0;
                for (const t of targets) {
                  const rolledKind: 'positive' | 'negative' =
                    Math.random() < eff.positiveChance ? 'positive' : 'negative';
                  const res = applyCurseMarkStatus(t.unit, rolledKind);
                  if (res) {
                    if (res.kind === 'positive') posCount += 1;
                    else negCount += 1;
                    markAffected(t.side, t.unit.slot);
                  }
                }
                if (posCount > 0 || negCount > 0) {
                  summaryParts.push(
                    [
                      posCount > 0 ? `+Curse ×${posCount}` : '',
                      negCount > 0 ? `-Curse ×${negCount}` : '',
                    ]
                      .filter(Boolean)
                      .join(' / ')
                  );
                }
                break;
              }
              case 'damage': {
                const mult = eff.baseMultiplier + (eff.multiplierPerLevel ?? 0) * (lv - 1);
                const rawBaseAtk =
                  eff.damageType === 'Taijutsu'
                    ? caster.tAtk
                    : eff.damageType === 'Ninjutsu'
                      ? caster.nAtk
                      : caster.gAtk;
                const atkTipoRaw = Math.max(1, Math.round(rawBaseAtk * mult));
                for (const t of targets) {
                  if (caster.hp <= 0 || t.unit.hp <= 0) continue;
                  const step = resolveAttackStep(caster, t.unit, atkTipoRaw, eff.damageType);
                  markAffected(t.side, t.unit.slot);
                  if (step.missed) {
                    hits.push({
                      targetSide: t.side,
                      targetSlot: t.unit.slot,
                      damage: 0,
                      missed: true,
                      isCrit: false,
                      targetHpAfter: t.unit.hp,
                      targetAbsorbAfter: t.unit.absorbArmor,
                      targetAbsorbMaxAfter: t.unit.absorbMax,
                      killed: false,
                    });
                    continue;
                  }
                  if (step.reflected) {
                    hits.push({
                      targetSide: t.side,
                      targetSlot: t.unit.slot,
                      damage: 0,
                      missed: false,
                      isCrit: false,
                      reflected: true,
                      reflectedDamage: step.reflectedDamage ?? 0,
                      targetHpAfter: t.unit.hp,
                      targetAbsorbAfter: t.unit.absorbArmor,
                      targetAbsorbMaxAfter: t.unit.absorbMax,
                      killed: false,
                    });
                    const reflDmg = step.reflectedDamage ?? 0;
                    if (reflDmg > 0 && caster.hp > 0) {
                      const reflRes = applyDamageWithAbsorb(caster, reflDmg);
                      hits.push({
                        targetSide: side,
                        targetSlot: caster.slot,
                        damage: reflRes.hpDamage,
                        absorbedDamage: reflRes.absorbedDamage,
                        missed: false,
                        isCrit: false,
                        isReflectDamage: true,
                        kamuiNegated: reflRes.kamuiNegated,
                        targetHpAfter: caster.hp,
                        targetAbsorbAfter: caster.absorbArmor,
                        targetAbsorbMaxAfter: caster.absorbMax,
                        killed: caster.hp <= 0,
                      });
                    }
                    continue;
                  }
                  if (step.shieldBlocked) {
                    hits.push({
                      targetSide: t.side,
                      targetSlot: t.unit.slot,
                      damage: 0,
                      missed: false,
                      isCrit: false,
                      shieldBlocked: true,
                      shieldBlockType: step.shieldBlockType,
                      targetHpAfter: t.unit.hp,
                      targetAbsorbAfter: t.unit.absorbArmor,
                      targetAbsorbMaxAfter: t.unit.absorbMax,
                      killed: false,
                    });
                    continue;
                  }
                  const dmgRes = applyDamageWithAbsorb(t.unit, step.damage);
                  hits.push({
                    targetSide: t.side,
                    targetSlot: t.unit.slot,
                    damage: dmgRes.hpDamage,
                    absorbedDamage: dmgRes.absorbedDamage,
                    missed: false,
                    isCrit: step.isCrit,
                    kamuiNegated: dmgRes.kamuiNegated,
                    targetHpAfter: t.unit.hp,
                    targetAbsorbAfter: t.unit.absorbArmor,
                    targetAbsorbMaxAfter: t.unit.absorbMax,
                    killed: t.unit.hp <= 0,
                  });
                }
                summaryParts.push(`${eff.damageType} ${Math.round(mult * 100)}%`);
                break;
              }
              case 'stat-buff': {
                const stacks = eff.stacks ?? 1;
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: eff.statusId,
                    iconType: eff.statusId,
                    label:
                      eff.statusId === 'shadow-clone'
                        ? `Shadow Clone (+${stacks * 15}% Base T.ATK · x${stacks})`
                        : `Sharingan Dodge (+250 Dodge · ${eff.durationTurns} ${turnWord(eff.durationTurns)})`,
                    turns: eff.durationTurns,
                    stacksToSet: stacks,
                    maxStacks: eff.statusId === 'shadow-clone' ? 5 : 3,
                    isSelfCast: false,
                    dodgeBonus: eff.statusId === 'sharingan-dodge' ? 250 : undefined,
                  });
                  if (eff.statusId === 'shadow-clone') {
                    const updatedClone = t.unit.statusEffects.find((e) => e.id === 'shadow-clone');
                    if (updatedClone) {
                      t.unit.cloneCount = updatedClone.stacks;
                      t.unit.cloneTurnsLeft = updatedClone.turnsLeft;
                    }
                  }
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  eff.statusId === 'shadow-clone'
                    ? `+${stacks} ${stacks === 1 ? 'Clone' : 'Cloni'} (${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                    : `+Dodge (${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                );
                break;
              }
              case 'shadow-clone-roll': {
                const minC = Math.max(1, Math.min(5, Math.floor(eff.minClones)));
                const maxC = Math.max(minC, Math.min(5, Math.floor(eff.maxClones)));
                const rolledClones = minC + Math.floor(Math.random() * (maxC - minC + 1));
                for (const t of targets) {
                  applyStatusEffect(t.unit, {
                    id: 'shadow-clone',
                    iconType: 'shadow-clone',
                    label: `Shadow Clone (+${rolledClones * 15}% Base T.ATK · x${rolledClones})`,
                    turns: eff.durationTurns,
                    stacksToSet: rolledClones,
                    maxStacks: 5,
                    isSelfCast: false,
                  });
                  const updatedClone = t.unit.statusEffects.find((e) => e.id === 'shadow-clone');
                  if (updatedClone) {
                    t.unit.cloneCount = updatedClone.stacks;
                    t.unit.cloneTurnsLeft = updatedClone.turnsLeft;
                  }
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `+${rolledClones} ${rolledClones === 1 ? 'Clone' : 'Cloni'} (+${rolledClones * 15}% Base T.ATK · ${eff.durationTurns} ${turnWord(eff.durationTurns)})`
                );
                break;
              }
              case 'cleanse': {
                let removedTargetsCount = 0;
                for (const t of targets) {
                  const removed = cleanseUnitStatuses(t.unit, eff.statusIds);
                  markAffected(t.side, t.unit.slot);
                  if (removed.length > 0) {
                    removedTargetsCount += 1;
                    cleansedTargetsList.push({ side: t.side, slot: t.unit.slot, removed });
                    const allyLabel = getUnitLabel(t.side, t.unit.slot);
                    const verb = removed.length === 1 ? 'rimosso' : 'rimossi';
                    cleansedLogDetails.push(`${allyLabel} (${verb} ${removed.join(', ')})`);
                  }
                }
                summaryParts.push(
                  removedTargetsCount > 0
                    ? `CLEANSE! (${removedTargetsCount} ${removedTargetsCount === 1 ? 'alleato' : 'alleati'})`
                    : 'Cleanse (nessun Burn/Weakness/Poison)'
                );
                break;
              }
              case 'resource': {
                for (const t of targets) {
                  if (eff.resource === 'wrath') {
                    t.unit.wrath = Math.max(0, Math.min(MAX_WRATH, t.unit.wrath + eff.amount));
                  } else {
                    t.unit.chakra = Math.max(0, Math.min(t.unit.maxChakra, t.unit.chakra + eff.amount));
                  }
                  markAffected(t.side, t.unit.slot);
                }
                summaryParts.push(
                  `${eff.amount >= 0 ? '+' : ''}${eff.amount} ${eff.resource === 'wrath' ? 'Wrath' : 'Chakra'}`
                );
                break;
              }
            }
          }

          const summaryText = summaryParts.length > 0 ? summaryParts.join(' · ') : passive.name;
          const hitText = hits.length > 0 ? ` [${hits.map(formatHitSummary).join(' | ')}]` : '';
          const eventLogs: BattleLogEntry[] = [
            {
              id: `log-${++logSeq}`,
              round,
              tone: 'skill',
              text: `[PASSIVE] ${getUnitLabel(side, slot)} attiva ${passive.name} → ${summaryText}${hitText}`,
            },
          ];
          if (cleansedLogDetails.length > 0) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              tone: 'heal',
              text: `CLEANSE (${passive.name}): ${cleansedLogDetails.join(' | ')}`,
            });
          }
          allLogs.push(...eventLogs);

          events.push({
            kind: 'passive',
            round,
            trigger,
            casterSide: side,
            casterSlot: slot,
            casterName: caster.name,
            skillId: passive.id,
            skillName: passive.name,
            skillIconKey: passive.iconKey,
            summaryText,
            affectedTargets: Array.from(affectedMap.values()),
            cleansedTargets: cleansedTargetsList.length > 0 ? cleansedTargetsList : undefined,
            hits,
            playersStatusesAfter: snapshotStatuses(playerUnits),
            enemiesStatusesAfter: snapshotStatuses(enemyUnits),
            playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
            enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
            playersWrathsAfter: playerUnits.map((u) => u?.wrath ?? 0),
            enemiesWrathsAfter: enemyUnits.map((u) => u?.wrath ?? 0),
            playersChakrasAfter: playerUnits.map((u) => u?.chakra ?? 0),
            enemiesChakrasAfter: enemyUnits.map((u) => u?.chakra ?? 0),
            playersClonesAfter: playerUnits.map((u) => u?.cloneCount ?? 0),
            playersCloneTurnsAfter: playerUnits.map((u) => u?.cloneTurnsLeft ?? 0),
            logEntries: eventLogs,
          });

          // Immediate victory/defeat check after each passive activation
          const playerAliveNow = playerUnits.some((u) => u && u.hp > 0);
          const enemyAliveNow = enemyUnits.some((u) => u && u.hp > 0);
          if (!playerAliveNow || !enemyAliveNow) return true;
        }
      }
    }

    return false;
  };

  const resolveEquipmentTargets = (
    targetType: EquipmentEffectTarget,
    holderSide: 'player' | 'enemy',
    holderSlot: number,
    allies: (BattleUnit | null)[],
    enemies: (BattleUnit | null)[],
    sourceAttacker: { side: 'player' | 'enemy'; slot: number } | null
  ): { side: 'player' | 'enemy'; unit: BattleUnit }[] => {
    if (targetType === 'attacker') {
      if (!sourceAttacker) return [];
      const srcUnits = sourceAttacker.side === 'player' ? playerUnits : enemyUnits;
      const srcUnit = srcUnits[sourceAttacker.slot];
      return srcUnit && srcUnit.hp > 0 ? [{ side: sourceAttacker.side, unit: srcUnit }] : [];
    }
    if (targetType === 'lowest-hp-pct-ally') {
      let bestUnit: BattleUnit | null = null;
      let bestPct = Infinity;
      for (let s = 0; s < 6; s++) {
        const u = allies[s];
        if (!u || u.hp <= 0) continue;
        const pct = u.maxHp > 0 ? u.hp / u.maxHp : 1;
        if (pct < bestPct) {
          bestPct = pct;
          bestUnit = u;
        }
      }
      return bestUnit ? [{ side: holderSide, unit: bestUnit }] : [];
    }
    if (targetType === 'normal-attack-enemy') {
      const enemySide: 'player' | 'enemy' = holderSide === 'player' ? 'enemy' : 'player';
      const targetSlot = pickNormalAttackTargetSlot(holderSlot, enemies);
      if (targetSlot === null || !enemies[targetSlot] || enemies[targetSlot]!.hp <= 0) return [];
      return [{ side: enemySide, unit: enemies[targetSlot]! }];
    }
    return resolvePassiveTargets(targetType, holderSide, holderSlot, allies, enemies);
  };

  /**
   * Centralized, extensible Equipment Special Effect resolver.
   * - Never scales with gear level (fixed values only).
   * - Never triggers 'after-damage-taken' on any target (100% anti-loop guarantee).
   * - Personal-turn statuses respect skipDecrementThisTurn whenever applied to the currently acting unit
   *   before Phase 3, and use standard FIFO + Math.max semantics.
   */
  const resolveEquipmentSpecialEffect = (params: {
    effect: EquipmentSpecialEffect;
    holder: BattleUnit;
    holderSide: 'player' | 'enemy';
    holderSlot: number;
    allies: (BattleUnit | null)[];
    enemies: (BattleUnit | null)[];
    actingSide: 'player' | 'enemy';
    actingSlot: number;
    sourceAttacker: { side: 'player' | 'enemy'; slot: number } | null;
  }) => {
    const {
      effect,
      holder,
      holderSide,
      holderSlot,
      allies,
      enemies,
      actingSide,
      actingSlot,
      sourceAttacker,
    } = params;
    const hits: HitResult[] = [];
    const affectedMap = new Map<string, { side: 'player' | 'enemy'; slot: number }>();
    const cleansedTargetsList: { side: 'player' | 'enemy'; slot: number; removed: string[] }[] = [];
    const cleansedLogDetails: string[] = [];
    const curseMarkOutcomes: {
      side: 'player' | 'enemy';
      slot: number;
      kind: 'positive' | 'negative';
      stacks: number;
      cancelledOpposite: boolean;
    }[] = [];
    const amaterasuTargets: { side: 'player' | 'enemy'; slot: number; dotDamage: number }[] = [];
    const shockedTargets: {
      side: 'player' | 'enemy';
      slot: number;
      dotDamage: number;
      durationTurns: number;
    }[] = [];
    const sealedTargets: { side: 'player' | 'enemy'; slot: number; durationTurns: number }[] = [];
    const dodgeBuffTargets: {
      side: 'player' | 'enemy';
      slot: number;
      dodgeBonus: number;
      durationTurns: number;
    }[] = [];
    const ninjutsuShieldTargets: { side: 'player' | 'enemy'; slot: number; charges: number }[] = [];
    const weaknessTargets: { side: 'player' | 'enemy'; slot: number; durationTurns: number }[] = [];
    const revivedTargets: {
      side: 'player' | 'enemy';
      slot: number;
      hpRestored: number;
      name: string;
      startingWrath: number;
    }[] = [];
    let holderSacrificed = false;
    let appliedActionCount = 0;
    const summaryParts: string[] = [];
    const turnWord = (n: number) => (n === 1 ? 'turno' : 'turni');
    const markAffected = (tSide: 'player' | 'enemy', tSlot: number) => {
      affectedMap.set(`${tSide}-${tSlot}`, { side: tSide, slot: tSlot });
    };

    for (const action of effect.effects) {
      if (holder.hp <= 0) break;
      const targets = resolveEquipmentTargets(
        action.target,
        holderSide,
        holderSlot,
        allies,
        enemies,
        sourceAttacker
      );
      if (targets.length === 0) continue;

      if ('chance' in action && action.chance != null) {
        const actionChance = Math.max(0, Math.min(100, action.chance));
        if (actionChance <= 0 || Math.random() * 100 >= actionChance) {
          continue;
        }
      }
      appliedActionCount += 1;

      switch (action.type) {
        case 'damage': {
          const statAtk =
            action.multiplier != null
              ? getAttackStatByType(holder, action.damageType) * action.multiplier
              : 0;
          const rawAtk = Math.max(1, Math.round(statAtk + (action.flatDamage ?? 0)));
          for (const t of targets) {
            if (holder.hp <= 0 || t.unit.hp <= 0) continue;
            markAffected(t.side, t.unit.slot);
            if (action.ignoreDefense) {
              const dmgRes = applyDamageWithAbsorb(t.unit, rawAtk);
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: dmgRes.hpDamage,
                absorbedDamage: dmgRes.absorbedDamage,
                missed: false,
                isCrit: false,
                kamuiNegated: dmgRes.kamuiNegated,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: t.unit.hp <= 0,
              });
              continue;
            }
            const step = resolveAttackStep(holder, t.unit, rawAtk, action.damageType);
            if (step.missed) {
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: 0,
                missed: true,
                isCrit: false,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: false,
              });
              continue;
            }
            if (step.reflected) {
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: 0,
                missed: false,
                isCrit: false,
                reflected: true,
                reflectedDamage: step.reflectedDamage ?? 0,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: false,
              });
              const reflDmg = step.reflectedDamage ?? 0;
              if (reflDmg > 0 && holder.hp > 0) {
                const reflRes = applyDamageWithAbsorb(holder, reflDmg);
                hits.push({
                  targetSide: holderSide,
                  targetSlot: holder.slot,
                  damage: reflRes.hpDamage,
                  absorbedDamage: reflRes.absorbedDamage,
                  missed: false,
                  isCrit: step.isCrit,
                  isReflectDamage: true,
                  kamuiNegated: reflRes.kamuiNegated,
                  targetHpAfter: holder.hp,
                  targetAbsorbAfter: holder.absorbArmor,
                  targetAbsorbMaxAfter: holder.absorbMax,
                  killed: holder.hp <= 0,
                });
              }
              continue;
            }
            if (step.shieldBlocked) {
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: 0,
                missed: false,
                isCrit: false,
                shieldBlocked: true,
                shieldBlockType: step.shieldBlockType,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: false,
              });
              continue;
            }
            const dmgRes = applyDamageWithAbsorb(t.unit, step.damage);
            hits.push({
              targetSide: t.side,
              targetSlot: t.unit.slot,
              damage: dmgRes.hpDamage,
              absorbedDamage: dmgRes.absorbedDamage,
              missed: false,
              isCrit: step.isCrit,
              kamuiNegated: dmgRes.kamuiNegated,
              targetHpAfter: t.unit.hp,
              targetAbsorbAfter: t.unit.absorbArmor,
              targetAbsorbMaxAfter: t.unit.absorbMax,
              killed: t.unit.hp <= 0,
            });
          }
          summaryParts.push(
            action.multiplier != null
              ? `${Math.round(action.multiplier * 100)}% ${action.damageType}`
              : `${rawAtk} ${action.damageType}`
          );
          break;
        }
        case 'taijutsu-shield': {
          for (const t of targets) {
            applyStatusEffect(t.unit, {
              id: 'ice-shield',
              iconType: 'ice-shield',
              label: `Taijutsu Shield (Blocks next ${action.charges} Taijutsu ${action.charges === 1 ? 'hit' : 'hits'})`,
              turns: action.durationTurns,
              stacksToSet: action.charges,
              maxStacks: 99,
            });
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `+${action.charges} Taijutsu Shield (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'ninjutsu-shield': {
          for (const t of targets) {
            applyStatusEffect(t.unit, {
              id: 'ninjutsu-shield',
              iconType: 'ninjutsu-shield',
              label: `Ninjutsu Shield (Blocks next ${action.charges} Ninjutsu ${action.charges === 1 ? 'hit' : 'hits'})`,
              turns: action.durationTurns,
              stacksToSet: action.charges,
              maxStacks: 99,
            });
            ninjutsuShieldTargets.push({
              side: t.side,
              slot: t.unit.slot,
              charges: action.charges,
            });
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `+${action.charges} Ninjutsu Shield (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'taijutsu-reflect': {
          for (const t of targets) {
            applyStatusEffect(t.unit, {
              id: 'taijutsu-reflect',
              iconType: 'taijutsu-reflect',
              label: `Reflect (Riflette ${action.charges === 1 ? 'il prossimo attacco Taijutsu' : `i prossimi ${action.charges} attacchi Taijutsu`})`,
              turns: action.durationTurns,
              stacksToSet: action.charges,
              maxStacks: 99,
            });
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `+${action.charges} Reflect (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'absorb': {
          let sampleAdded = 0;
          for (const t of targets) {
            const flatVal = action.flatValue ?? 0;
            const hpPctVal = action.maxHpPct != null ? t.unit.maxHp * action.maxHpPct : 0;
            let ratioVal = 0;
            if (action.statRatio) {
              const baseStat =
                action.statRatio.stat === 'hp'
                  ? t.unit.maxHp
                  : action.statRatio.stat === 'tAtk'
                    ? holder.tAtk
                    : action.statRatio.stat === 'nAtk'
                      ? holder.nAtk
                      : action.statRatio.stat === 'tDef'
                        ? holder.tDef
                        : holder.nDef;
              ratioVal = baseStat * action.statRatio.ratio;
            }
            const added = Math.max(0, Math.round(flatVal + hpPctVal + ratioVal));
            if (added > 0) {
              t.unit.absorbArmor = (t.unit.absorbArmor || 0) + added;
              t.unit.absorbMax = Math.max(t.unit.absorbMax || 0, t.unit.absorbArmor);
              sampleAdded = added;
              markAffected(t.side, t.unit.slot);
            }
          }
          if (sampleAdded > 0) {
            summaryParts.push(`+Absorb ${sampleAdded}`);
          }
          break;
        }
        case 'heal': {
          let sampleHeal = 0;
          let sampleReducedByWound = false;
          const healedTargetLabels: string[] = [];
          for (const t of targets) {
            if (t.unit.hp <= 0) continue;
            const flatVal = action.flatValue ?? 0;
            const pctVal = action.maxHpPct != null ? t.unit.maxHp * action.maxHpPct : 0;
            const nAtkVal =
              action.nAtkRatio != null ? getUnitFinalNAtk(holder) * action.nAtkRatio : 0;
            const baseHeal = Math.max(1, Math.round(flatVal + pctVal + nAtkVal));
            const { healAmount, reducedByWound } = applyWoundHealModifier(t.unit, baseHeal);
            sampleHeal = healAmount;
            if (reducedByWound) sampleReducedByWound = true;
            t.unit.hp = Math.min(t.unit.maxHp, t.unit.hp + healAmount);
            healedTargetLabels.push(getUnitLabel(t.side, t.unit.slot));
            hits.push({
              targetSide: t.side,
              targetSlot: t.unit.slot,
              damage: 0,
              heal: healAmount,
              isHeal: true,
              missed: false,
              isCrit: false,
              targetHpAfter: t.unit.hp,
              targetAbsorbAfter: t.unit.absorbArmor,
              targetAbsorbMaxAfter: t.unit.absorbMax,
              killed: false,
            });
            markAffected(t.side, t.unit.slot);
          }
          const woundNote = sampleReducedByWound ? ' (-50% Wound)' : '';
          if (action.nAtkRatio != null && action.flatValue == null && action.maxHpPct == null) {
            const targetNote = healedTargetLabels.length > 0 ? ` su ${healedTargetLabels.join(', ')}` : '';
            summaryParts.push(
              `Cura ${Math.round(action.nAtkRatio * 100)}% N.ATK${targetNote}${sampleHeal > 0 ? ` (+${sampleHeal} HP${woundNote})` : ''}`
            );
          } else if (action.maxHpPct != null && action.flatValue == null) {
            summaryParts.push(
              `Cura ${Math.round(action.maxHpPct * 100)}% HP Max${sampleHeal > 0 ? ` (+${sampleHeal} HP${woundNote})` : ''}`
            );
          } else if (sampleHeal > 0) {
            summaryParts.push(`+${sampleHeal} HP${woundNote}`);
          }
          break;
        }
        case 'heal-buff': {
          let sampleHot = 0;
          for (const t of targets) {
            const flatVal = action.flatValue ?? 0;
            const pctVal = action.maxHpPct != null ? t.unit.maxHp * action.maxHpPct : 0;
            const hotVal = Math.max(1, Math.round(flatVal + pctVal));
            sampleHot = hotVal;
            applyStatusEffect(t.unit, {
              id: 'heal-buff',
              iconType: 'heal-buff',
              label: `Heal Buff (+${hotVal} HP/turno)`,
              turns: action.durationTurns,
              isHot: true,
              hotHeal: hotVal,
            });
            markAffected(t.side, t.unit.slot);
          }
          if (sampleHot > 0) {
            summaryParts.push(
              `+Heal Buff ${sampleHot}/turno (${action.durationTurns} ${turnWord(action.durationTurns)})`
            );
          }
          break;
        }
        case 'cleanse': {
          const idsToRemove =
            action.mode === 'all' ? ALL_NEGATIVE_CLEANSE_IDS : (action.statusIds ?? []);
          let removedTargetsCount = 0;
          for (const t of targets) {
            const removed = cleanseUnitStatuses(t.unit, idsToRemove);
            markAffected(t.side, t.unit.slot);
            if (removed.length > 0) {
              removedTargetsCount += 1;
              cleansedTargetsList.push({ side: t.side, slot: t.unit.slot, removed });
              const targetLabel = getUnitLabel(t.side, t.unit.slot);
              const verb = removed.length === 1 ? 'rimosso' : 'rimossi';
              cleansedLogDetails.push(`${targetLabel} (${verb} ${removed.join(', ')})`);
            }
          }
          summaryParts.push(
            removedTargetsCount > 0 ? `CLEANSE! (${removedTargetsCount})` : 'Cleanse (nessun debuff)'
          );
          break;
        }
        case 'shadow-clone': {
          const rolledClones =
            action.clones != null
              ? Math.max(1, Math.min(5, Math.floor(action.clones)))
              : (() => {
                  const minC = Math.max(1, Math.min(5, Math.floor(action.minClones ?? 1)));
                  const maxC = Math.max(minC, Math.min(5, Math.floor(action.maxClones ?? minC)));
                  return minC + Math.floor(Math.random() * (maxC - minC + 1));
                })();
          for (const t of targets) {
            const isTargetActingUnit = t.side === actingSide && t.unit.slot === actingSlot;
            applyStatusEffect(t.unit, {
              id: 'shadow-clone',
              iconType: 'shadow-clone',
              label: `Shadow Clone (+${rolledClones * 15}% Base T.ATK · x${rolledClones})`,
              turns: action.durationTurns,
              stacksToSet: rolledClones,
              maxStacks: 5,
              isSelfCast: isTargetActingUnit,
            });
            const updatedClone = t.unit.statusEffects.find((e) => e.id === 'shadow-clone');
            if (updatedClone) {
              t.unit.cloneCount = updatedClone.stacks;
              t.unit.cloneTurnsLeft = updatedClone.turnsLeft;
            }
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `+${rolledClones} ${rolledClones === 1 ? 'Clone' : 'Cloni'} (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'dodge-buff': {
          for (const t of targets) {
            if (t.unit.hp <= 0) continue;
            const isTargetActingUnit = t.side === actingSide && t.unit.slot === actingSlot;
            applyStatusEffect(t.unit, {
              id: 'sharingan-dodge',
              iconType: 'sharingan-dodge',
              label: `Dodge Buff (+${action.dodgeBonus} Dodge · ${action.durationTurns} ${turnWord(action.durationTurns)})`,
              turns: action.durationTurns,
              stacksToSet: 1,
              maxStacks: 1,
              dodgeBonus: action.dodgeBonus,
              isSelfCast: isTargetActingUnit,
            });
            dodgeBuffTargets.push({
              side: t.side,
              slot: t.unit.slot,
              dodgeBonus: action.dodgeBonus,
              durationTurns: action.durationTurns,
            });
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `DODGE +${action.dodgeBonus} (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'burn': {
          const ratioPart =
            action.nAtkRatio != null ? getUnitFinalNAtk(holder) * action.nAtkRatio : 0;
          const burnDmg = Math.max(1, Math.round(ratioPart + (action.flatDamage ?? 0)));
          for (const t of targets) {
            applyStatusEffect(t.unit, {
              id: 'burn',
              iconType: 'burn',
              label: `Burn (${burnDmg} DoT/turno)`,
              turns: action.durationTurns,
              isDot: true,
              dotDamage: burnDmg,
            });
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `Burn ${burnDmg}/turno (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'amaterasu-flame': {
          const snapshotDmg = Math.max(
            1,
            Math.round(getUnitFinalNAtk(holder) * action.nAtkRatio + (action.flatDamage ?? 0))
          );
          let appliedCount = 0;
          const appliedLabels: string[] = [];
          for (const t of targets) {
            if (t.unit.hp <= 0) continue;
            markAffected(t.side, t.unit.slot);
            if (action.checkHit !== false && !rollHitCheck(holder, t.unit)) {
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: 0,
                missed: true,
                isCrit: false,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: false,
              });
              continue;
            }
            const finalDot = applyAmaterasuFlameStatus(t.unit, snapshotDmg);
            if (finalDot > 0) {
              appliedCount += 1;
              amaterasuTargets.push({
                side: t.side,
                slot: t.unit.slot,
                dotDamage: finalDot,
              });
              appliedLabels.push(getUnitLabel(t.side, t.unit.slot));
            }
          }
          if (appliedCount > 0) {
            summaryParts.push(
              `Amaterasu Flame (${snapshotDmg}/turno permanente ×${appliedCount}: ${appliedLabels.join(', ')})`
            );
          } else {
            summaryParts.push('Amaterasu Flame (MISS!)');
          }
          break;
        }
        case 'shock': {
          const snapshotDmg = Math.max(
            1,
            Math.round(getUnitFinalNAtk(holder) * action.nAtkRatio + (action.flatDamage ?? 0))
          );
          let appliedCount = 0;
          const appliedLabels: string[] = [];
          for (const t of targets) {
            if (t.unit.hp <= 0) continue;
            markAffected(t.side, t.unit.slot);
            if (action.checkHit !== false && !rollHitCheck(holder, t.unit)) {
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: 0,
                missed: true,
                isCrit: false,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: false,
              });
              continue;
            }
            const finalDot = applyShockStatus(t.unit, snapshotDmg, action.durationTurns);
            if (finalDot > 0) {
              appliedCount += 1;
              appliedActionCount += 1;
              shockedTargets.push({
                side: t.side,
                slot: t.unit.slot,
                dotDamage: finalDot,
                durationTurns: action.durationTurns,
              });
              appliedLabels.push(getUnitLabel(t.side, t.unit.slot));
            }
          }
          if (appliedCount > 0) {
            summaryParts.push(
              `Shock (${snapshotDmg}/turno · ${action.durationTurns} ${turnWord(action.durationTurns)} → ${appliedLabels.join(', ')})`
            );
          } else {
            summaryParts.push('Shock (MISS!)');
          }
          break;
        }
        case 'stun': {
          for (const t of targets) {
            const isTargetActingUnit = t.side === actingSide && t.unit.slot === actingSlot;
            applyStatusEffect(t.unit, {
              id: 'stun',
              iconType: 'stun',
              label: `Stun (${action.durationTurns} ${turnWord(action.durationTurns)})`,
              turns: action.durationTurns,
              stacksToSet: 1,
              maxStacks: 1,
              isSelfCast: isTargetActingUnit,
            });
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `Stun (${action.durationTurns} ${turnWord(action.durationTurns)})`
          );
          break;
        }
        case 'seal': {
          let appliedCount = 0;
          const appliedLabels: string[] = [];
          for (const t of targets) {
            if (t.unit.hp <= 0) continue;
            markAffected(t.side, t.unit.slot);
            if (action.checkHit && !rollHitCheck(holder, t.unit)) {
              hits.push({
                targetSide: t.side,
                targetSlot: t.unit.slot,
                damage: 0,
                missed: true,
                isCrit: false,
                targetHpAfter: t.unit.hp,
                targetAbsorbAfter: t.unit.absorbArmor,
                targetAbsorbMaxAfter: t.unit.absorbMax,
                killed: false,
              });
              continue;
            }
            const isTargetActingUnit = t.side === actingSide && t.unit.slot === actingSlot;
            applyStatusEffect(t.unit, {
              id: 'seal',
              iconType: 'seal',
              label: `Seal (Blocca Unique Skill · ${action.durationTurns} ${turnWord(action.durationTurns)})`,
              turns: action.durationTurns,
              stacksToSet: 1,
              maxStacks: 1,
              isSelfCast: isTargetActingUnit,
            });
            appliedCount += 1;
            sealedTargets.push({
              side: t.side,
              slot: t.unit.slot,
              durationTurns: action.durationTurns,
            });
            appliedLabels.push(getUnitLabel(t.side, t.unit.slot));
          }
          if (appliedCount > 0) {
            summaryParts.push(
              `Seal (${action.durationTurns} ${turnWord(action.durationTurns)} → ${appliedLabels.join(', ')})`
            );
          } else if (action.checkHit) {
            summaryParts.push('Seal (MISS!)');
          }
          break;
        }
        case 'weakness': {
          const appliedLabels: string[] = [];
          for (const t of targets) {
            const isTargetActingUnit = t.side === actingSide && t.unit.slot === actingSlot;
            applyStatusEffect(t.unit, {
              id: 'weakness',
              iconType: 'weakness',
              label: `Weakness (-15% T.ATK/N.ATK/T.DEF · ${action.durationTurns} ${turnWord(action.durationTurns)})`,
              turns: action.durationTurns,
              stacksToSet: 1,
              maxStacks: 1,
              isSelfCast: action.noSkipDecrement ? false : isTargetActingUnit,
            });
            weaknessTargets.push({
              side: t.side,
              slot: t.unit.slot,
              durationTurns: action.durationTurns,
            });
            appliedLabels.push(getUnitLabel(t.side, t.unit.slot));
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `Weakness (${action.durationTurns} ${turnWord(action.durationTurns)} → ${appliedLabels.join(', ')})`
          );
          break;
        }
        case 'curse-mark': {
          let posCount = 0;
          let negCount = 0;
          for (const t of targets) {
            const rolledKind: 'positive' | 'negative' =
              action.kind === 'roll'
                ? Math.random() < (action.positiveChance ?? 0.5)
                  ? 'positive'
                  : 'negative'
                : action.kind;
            const res = applyCurseMarkStatus(t.unit, rolledKind);
            if (res) {
              if (res.kind === 'positive') posCount += 1;
              else negCount += 1;
              curseMarkOutcomes.push({
                side: t.side,
                slot: t.unit.slot,
                kind: res.kind,
                stacks: res.stacks,
                cancelledOpposite: res.cancelledOpposite,
              });
              markAffected(t.side, t.unit.slot);
            }
          }
          if (posCount > 0 || negCount > 0) {
            summaryParts.push(
              [posCount > 0 ? `+Curse ×${posCount}` : '', negCount > 0 ? `-Curse ×${negCount}` : '']
                .filter(Boolean)
                .join(' / ')
            );
          }
          break;
        }
        case 'resource': {
          for (const t of targets) {
            if (action.resource === 'wrath') {
              t.unit.wrath = Math.max(0, Math.min(MAX_WRATH, t.unit.wrath + action.amount));
            } else {
              t.unit.chakra = Math.max(
                0,
                Math.min(t.unit.maxChakra, t.unit.chakra + action.amount)
              );
            }
            markAffected(t.side, t.unit.slot);
          }
          summaryParts.push(
            `${action.amount >= 0 ? '+' : ''}${action.amount} ${action.resource === 'wrath' ? 'Wrath' : 'Chakra'}`
          );
          break;
        }
        case 'kamui': {
          let appliedCount = 0;
          for (const t of targets) {
            if (applyKamuiStatus(t.unit)) {
              appliedCount += 1;
              markAffected(t.side, t.unit.slot);
            }
          }
          if (appliedCount > 0) {
            summaryParts.push('Kamui (Nega il prossimo colpo letale)');
          }
          break;
        }
        case 'revive-ally-sacrifice': {
          // 1. Uniform random selection among dead allies (HP <= 0, excluding holder) in the same team
          const deadAllies = allies.filter(
            (u, idx): u is BattleUnit => idx !== holderSlot && Boolean(u && u.hp <= 0)
          );
          if (deadAllies.length === 0) break;
          const chosenAlly = deadAllies[Math.floor(Math.random() * deadAllies.length)];

          // 2. Resurrect chosen ally in its original slot with 20% Max HP (unaffected by Wound),
          //    clean status & Absorb state, reset Wrath to initial battle value & Chakra to 0.
          //    Previously consumed one-time Passives / maxTriggersPerBattle equipment remain consumed.
          const revivedHp = Math.max(1, Math.round(chosenAlly.maxHp * action.reviveHpPct));
          chosenAlly.hp = revivedHp;
          chosenAlly.statusEffects = [];
          chosenAlly.cloneCount = 0;
          chosenAlly.cloneTurnsLeft = 0;
          chosenAlly.absorbArmor = 0;
          chosenAlly.absorbMax = 0;
          const revivedWrath = chosenAlly.isEnemy ? INITIAL_WRATH : chosenAlly.startingWrath;
          chosenAlly.wrath = revivedWrath;
          chosenAlly.chakra = 0;

          revivedTargets.push({
            side: holderSide,
            slot: chosenAlly.slot,
            hpRestored: revivedHp,
            name: chosenAlly.name,
            startingWrath: revivedWrath,
          });
          markAffected(holderSide, chosenAlly.slot);

          // 3. Absolute self-sacrifice of holder (Chiyo): ignores Absorb, Shields, and Kamui; clears all statuses.
          holder.hp = 0;
          holder.absorbArmor = 0;
          holder.absorbMax = 0;
          holder.statusEffects = [];
          holder.cloneCount = 0;
          holder.cloneTurnsLeft = 0;
          holderSacrificed = true;
          markAffected(holderSide, holderSlot);

          summaryParts.push(
            `Resuscita ${chosenAlly.name} (+${revivedHp} HP, ${Math.round(action.reviveHpPct * 100)}%) e si sacrifica!`
          );
          break;
        }
      }
      if (holderSacrificed) break;
    }

    return {
      hits,
      affectedTargets: Array.from(affectedMap.values()),
      cleansedTargets: cleansedTargetsList,
      cleansedLogDetails,
      curseMarkOutcomes,
      amaterasuTargets,
      shockedTargets,
      sealedTargets,
      dodgeBuffTargets,
      ninjutsuShieldTargets,
      weaknessTargets,
      revivedTargets,
      holderSacrificed,
      appliedActionCount,
      summaryText: summaryParts.length > 0 ? summaryParts.join(' · ') : effect.name,
    };
  };

  /**
   * Checks and resolves all equipped gear special effects on a single unit for a given trigger.
   * - Iterates equippedGear in fixed EQUIPMENT_TRIGGER_SLOT_ORDER (Left col top→bottom, Right col top→bottom).
   * - Independent % roll on EVERY equipped piece with matching trigger.
   * - Active across all battle rounds; immediate K.O./victory-defeat check after EVERY individual proc.
   * - Does NOT require holder to be free of Stun/Seal (so 'after-damage-taken' works while Stunned/Sealed).
   */
  const runEquipmentTriggerPhase = (
    trigger: EquipmentSpecialEffectTrigger,
    holderSide: 'player' | 'enemy',
    holderSlot: number,
    round: number,
    actingSide: 'player' | 'enemy',
    actingSlot: number,
    sourceAttacker: { side: 'player' | 'enemy'; slot: number } | null,
    ignoreAttackerTeamWipe = false,
    isSkillDamage = false
  ): { battleEnded: boolean; triggeredCount: number } => {
    const allies = holderSide === 'player' ? playerUnits : enemyUnits;
    const enemies = holderSide === 'player' ? enemyUnits : playerUnits;
    const holder = allies[holderSlot];
    if (!holder || holder.hp <= 0 || holder.equippedGear.length === 0) {
      return { battleEnded: false, triggeredCount: 0 };
    }

    let triggeredCount = 0;

    for (const gear of holder.equippedGear) {
      if (holder.hp <= 0) break;
      const spec = gear.specialEffect;
      if (!spec || spec.trigger !== trigger) continue;
      if (trigger === 'after-damage-taken' && spec.onlySkillDamage && !isSkillDamage) {
        continue;
      }

      const triggerKey = `${holderSide}-${holderSlot}-${gear.id}-${spec.id}`;
      const usedCount = equipmentTriggerCounts.get(triggerKey) ?? 0;
      if (spec.maxTriggersPerBattle != null && usedCount >= spec.maxTriggersPerBattle) {
        continue;
      }

      // Pre-trigger conditions evaluated BEFORE chance roll and BEFORE consuming maxTriggersPerBattle:
      if (
        spec.holderHpBelowPct != null &&
        !(holder.hp > 0 && holder.hp < holder.maxHp * spec.holderHpBelowPct)
      ) {
        continue;
      }
      if (spec.requiresDeadAlly) {
        const hasDeadAlly = allies.some(
          (u, idx) => idx !== holderSlot && Boolean(u && u.hp <= 0)
        );
        if (!hasDeadAlly) {
          continue;
        }
      }
      const needsLivingEnemy =
        spec.effects.length > 0 &&
        spec.effects.every(
          (a) =>
            a.target === 'all-enemies' ||
            a.target === 'front-enemies' ||
            a.target === 'opposite-enemy' ||
            a.target === 'normal-attack-enemy' ||
            a.target === 'single-random-enemy'
        );
      if (needsLivingEnemy && !enemies.some((u) => u && u.hp > 0)) {
        continue;
      }

      const chancePct = Math.max(0, Math.min(100, spec.chance));
      if (chancePct <= 0 || Math.random() * 100 >= chancePct) continue;

      const hasIndependentActionRolls = spec.effects.some(
        (a) => 'chance' in a && a.chance != null
      );

      const resolved = resolveEquipmentSpecialEffect({
        effect: spec,
        holder,
        holderSide,
        holderSlot,
        allies,
        enemies,
        actingSide,
        actingSlot,
        sourceAttacker,
      });

      if (hasIndependentActionRolls && resolved.appliedActionCount === 0) {
        continue;
      }

      equipmentTriggerCounts.set(triggerKey, usedCount + 1);

      const hitText =
        resolved.hits.length > 0 ? ` [${resolved.hits.map(formatHitSummary).join(' | ')}]` : '';
      const eventLogs: BattleLogEntry[] = [
        {
          id: `log-${++logSeq}`,
          round,
          tone: 'skill',
          text: `[EQUIP · ${getEquipmentTriggerLabel(trigger, spec.onlySkillDamage)}] ${getUnitLabel(holderSide, holderSlot)} attiva ${gear.name} (${spec.name}) → ${resolved.summaryText}${hitText}`,
        },
      ];
      if (resolved.revivedTargets.length > 0) {
        for (const rev of resolved.revivedTargets) {
          eventLogs.push({
            id: `log-${++logSeq}`,
            round,
            tone: 'heal',
            text: `REVIVED! ${getUnitLabel(rev.side, rev.slot)} torna in vita (+${rev.hpRestored} HP · stato pulito · Wrath ${rev.startingWrath} · Chakra 0)`,
          });
        }
      }
      if (resolved.holderSacrificed) {
        eventLogs.push({
          id: `log-${++logSeq}`,
          round,
          tone: 'skill',
          text: `${spec.name.toUpperCase()}! ${getUnitLabel(holderSide, holderSlot)} si sacrifica (K.O. assoluto — ignora Scudi, Absorb e Kamui)`,
        });
      }
      if (resolved.cleansedLogDetails.length > 0) {
        eventLogs.push({
          id: `log-${++logSeq}`,
          round,
          tone: 'heal',
          text: `CLEANSE (${gear.name}): ${resolved.cleansedLogDetails.join(' | ')}`,
        });
      }
      allLogs.push(...eventLogs);

      events.push({
        kind: 'equipment',
        round,
        trigger,
        holderSide,
        holderSlot,
        holderName: holder.name,
        gearId: gear.id,
        gearName: gear.name,
        effectId: spec.id,
        effectName: spec.name,
        summaryText: resolved.summaryText,
        affectedTargets: resolved.affectedTargets,
        cleansedTargets:
          resolved.cleansedTargets.length > 0 ? resolved.cleansedTargets : undefined,
        curseMarkOutcomes:
          resolved.curseMarkOutcomes.length > 0 ? resolved.curseMarkOutcomes : undefined,
        amaterasuTargets:
          resolved.amaterasuTargets.length > 0 ? resolved.amaterasuTargets : undefined,
        shockedTargets:
          resolved.shockedTargets.length > 0 ? resolved.shockedTargets : undefined,
        sealedTargets:
          resolved.sealedTargets.length > 0 ? resolved.sealedTargets : undefined,
        dodgeBuffTargets:
          resolved.dodgeBuffTargets.length > 0 ? resolved.dodgeBuffTargets : undefined,
        ninjutsuShieldTargets:
          resolved.ninjutsuShieldTargets.length > 0 ? resolved.ninjutsuShieldTargets : undefined,
        weaknessTargets:
          resolved.weaknessTargets.length > 0 ? resolved.weaknessTargets : undefined,
        revivedTargets:
          resolved.revivedTargets.length > 0 ? resolved.revivedTargets : undefined,
        holderSacrificed: resolved.holderSacrificed || undefined,
        playersHpAfter: playerUnits.map((u) => u?.hp ?? 0),
        enemiesHpAfter: enemyUnits.map((u) => u?.hp ?? 0),
        hits: resolved.hits,
        playersStatusesAfter: snapshotStatuses(playerUnits),
        enemiesStatusesAfter: snapshotStatuses(enemyUnits),
        playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
        enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
        playersWrathsAfter: playerUnits.map((u) => u?.wrath ?? 0),
        enemiesWrathsAfter: enemyUnits.map((u) => u?.wrath ?? 0),
        playersChakrasAfter: playerUnits.map((u) => u?.chakra ?? 0),
        enemiesChakrasAfter: enemyUnits.map((u) => u?.chakra ?? 0),
        playersClonesAfter: playerUnits.map((u) => u?.cloneCount ?? 0),
        playersCloneTurnsAfter: playerUnits.map((u) => u?.cloneTurnsLeft ?? 0),
        logEntries: eventLogs,
      });
      triggeredCount += 1;

      const playerAliveNow = playerUnits.some((u) => u && u.hp > 0);
      const enemyAliveNow = enemyUnits.some((u) => u && u.hp > 0);
      const defendersAliveNow = actingSide === 'player' ? enemyAliveNow : playerAliveNow;
      const attackersAliveNow = actingSide === 'player' ? playerAliveNow : enemyAliveNow;
      if (!defendersAliveNow || (!ignoreAttackerTeamWipe && !attackersAliveNow)) {
        return { battleEnded: true, triggeredCount };
      }
    }

    return { battleEnded: false, triggeredCount };
  };

  let forcedWinnerSide: 'player' | 'enemy' | null = null;

  for (let round = 1; round <= 30; round++) {
    finalRound = round;

    const secondSide: 'player' | 'enemy' = firstSide === 'player' ? 'enemy' : 'player';

    // Start of Round 1 passive windows (before the first action of Round 1)
    if (round === 1) {
      if (runPassiveTriggerPhase('start-of-battle-attacking', 1)) break;
      if (runPassiveTriggerPhase('start-of-battle-defending', 1)) break;
    }

    let cursorFirst = 0;
    let cursorSecond = 0;
    let nextTurnSide: 'player' | 'enemy' = firstSide;

    const findNextAliveSlot = (units: (BattleUnit | null)[], startCursor: number): number => {
      for (let s = startCursor; s < 6; s++) {
        const u = units[s];
        if (u && u.hp > 0) return s;
      }
      return 6;
    };

    // Alternating 1-by-1 turn order: Squad A (highest combat) card 1 -> Squad B card 1 -> Squad A card 2 -> ...
    // Each squad progresses strictly in slot order: Front Row (0,1,2) then Back Row (3,4,5).
    while (cursorFirst < 6 || cursorSecond < 6) {
      const playerAliveNow = playerUnits.some((u) => u && u.hp > 0);
      const enemyAliveNow = enemyUnits.some((u) => u && u.hp > 0);
      if (!playerAliveNow || !enemyAliveNow) break;

      let actingSide: 'player' | 'enemy' | null = null;
      let actingSlot = 6;

      if (nextTurnSide === firstSide) {
        const foundFirst = findNextAliveSlot(
          firstSide === 'player' ? playerUnits : enemyUnits,
          cursorFirst
        );
        if (foundFirst < 6) {
          actingSide = firstSide;
          actingSlot = foundFirst;
          cursorFirst = foundFirst + 1;
          nextTurnSide = secondSide;
        } else {
          cursorFirst = 6;
          const foundSecond = findNextAliveSlot(
            secondSide === 'player' ? playerUnits : enemyUnits,
            cursorSecond
          );
          if (foundSecond < 6) {
            actingSide = secondSide;
            actingSlot = foundSecond;
            cursorSecond = foundSecond + 1;
            nextTurnSide = secondSide;
          } else {
            cursorSecond = 6;
          }
        }
      } else {
        const foundSecond = findNextAliveSlot(
          secondSide === 'player' ? playerUnits : enemyUnits,
          cursorSecond
        );
        if (foundSecond < 6) {
          actingSide = secondSide;
          actingSlot = foundSecond;
          cursorSecond = foundSecond + 1;
          nextTurnSide = firstSide;
        } else {
          cursorSecond = 6;
          const foundFirst = findNextAliveSlot(
            firstSide === 'player' ? playerUnits : enemyUnits,
            cursorFirst
          );
          if (foundFirst < 6) {
            actingSide = firstSide;
            actingSlot = foundFirst;
            cursorFirst = foundFirst + 1;
            nextTurnSide = firstSide;
          } else {
            cursorFirst = 6;
          }
        }
      }

      if (actingSide === null || actingSlot >= 6) break;

      const side = actingSide;
      const slot = actingSlot;
      const attackers = side === 'player' ? playerUnits : enemyUnits;
      const defenders = side === 'player' ? enemyUnits : playerUnits;
      const targetSide = side === 'player' ? 'enemy' : 'player';
      const atkUnit = attackers[slot];
      // Dead characters can NEVER act, release skills, or gain Wrath/Chakra
      if (!atkUnit || atkUnit.hp <= 0) continue;

      // PHASE 1 — Start of personal turn of X (before Stun check & action):
      // 1A. Decrement Taijutsu Shield, Ninjutsu Shield & Reflect by -1; remove at 0.
      let phase1ShieldTicked = false;
      if (
        atkUnit.statusEffects.some(
          (e) => e.id === 'ice-shield' || e.id === 'ninjutsu-shield' || e.id === 'taijutsu-reflect'
        )
      ) {
        atkUnit.statusEffects = atkUnit.statusEffects
          .map((eff) =>
            eff.id === 'ice-shield' ||
            eff.id === 'ninjutsu-shield' ||
            eff.id === 'taijutsu-reflect'
              ? { ...eff, turnsLeft: eff.turnsLeft - 1 }
              : eff
          )
          .filter((eff) => Boolean(eff.isPermanent) || eff.turnsLeft > 0);
        phase1ShieldTicked = true;
      }

      // 1B. Resolve DoT / HoT (Burn & Heal Buff) strictly one-by-one in pure FIFO chronological order.
      // Immediate death check after each tick: if HP <= 0, stop remaining FIFO effects and skip Phase 2 & 3.
      const dotHotQueue = atkUnit.statusEffects.filter(
        (e) => (e.isHot && (e.hotHeal ?? 0) > 0) || (e.isDot && (e.dotDamage ?? 0) > 0)
      );
      let emittedPhase1DotEvent = false;
      for (const eff of dotHotQueue) {
        if (atkUnit.hp <= 0) break;

        if (eff.isDot && (eff.dotDamage ?? 0) > 0) {
          const isAmaterasu = eff.id === 'amaterasu-flame';
          const isExplosiveTags = eff.id === 'explosive-tags';
          const isPoison = eff.id === 'poison';
          const isShock = eff.id === 'shock';
          const tickStacks = eff.stacks;
          const dmg = isExplosiveTags
            ? Math.round(atkUnit.maxHp * 0.05 * tickStacks)
            : (eff.dotDamage ?? 0);
          const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(atkUnit, dmg);
          if (!eff.isPermanent) {
            eff.turnsLeft -= 1;
          }
          if (atkUnit.hp <= 0) {
            atkUnit.statusEffects = [];
          } else {
            atkUnit.statusEffects = atkUnit.statusEffects.filter(
              (e) => Boolean(e.isPermanent) || e.turnsLeft > 0
            );
          }
          // Shock 15% Stun proc on surviving target (even if damage was partially or fully absorbed by Absorb).
          // Blocked if Kamui negated the lethal Shock tick.
          // Applied in Phase 1 with isSelfCast: false so it immediately skips Phase 2 of this same turn and decrements -1 in Phase 3.
          let shockTriggeredStun = false;
          if (isShock && !kamuiNegated && atkUnit.hp > 0 && Math.random() < 0.15) {
            applyStatusEffect(atkUnit, {
              id: 'stun',
              iconType: 'stun',
              label: 'Stun (Salta il prossimo turno)',
              turns: 1,
              stacksToSet: 1,
              maxStacks: 1,
              isSelfCast: false,
            });
            shockTriggeredStun = true;
          }
          const hit: HitResult = {
            targetSide: side,
            targetSlot: slot,
            damage: hpDamage,
            absorbedDamage,
            isHeal: false,
            missed: false,
            isCrit: false,
            kamuiNegated,
            stunned: shockTriggeredStun || undefined,
            dotKind: isExplosiveTags
              ? 'explosive-tags'
              : isAmaterasu
                ? 'amaterasu-flame'
                : isPoison
                  ? 'poison'
                  : isShock
                    ? 'shock'
                    : 'burn',
            dotStacks: isExplosiveTags ? tickStacks : undefined,
            targetHpAfter: atkUnit.hp,
            targetAbsorbAfter: atkUnit.absorbArmor,
            targetAbsorbMaxAfter: atkUnit.absorbMax,
            killed: atkUnit.hp === 0,
          };
          const dotLogs: BattleLogEntry[] = [
            {
              id: `log-${++logSeq}`,
              round,
              text: isExplosiveTags
                ? `Explosive Tags (x${tickStacks}) → ${formatHitSummary(hit)}`
                : isPoison
                  ? `Poison → ${formatHitSummary(hit)}`
                  : isShock
                    ? `Shock → ${formatHitSummary(hit)}`
                    : `${isAmaterasu ? 'Amaterasu Flame' : 'Burn'} → ${formatHitSummary(hit)}`,
              tone: kamuiNegated ? 'skill' : absorbedDamage > 0 ? 'absorb' : 'dot',
            },
          ];
          if (shockTriggeredStun) {
            dotLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `STUN! Shock paralizza ${getUnitLabel(side, slot)} (1 turno)`,
              tone: 'stun',
            });
          }
          allLogs.push(...dotLogs);
          events.push({
            kind: 'dot',
            round,
            playersStatusesAfter: snapshotStatuses(playerUnits),
            enemiesStatusesAfter: snapshotStatuses(enemyUnits),
            playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
            enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
            hits: [hit],
            logEntries: dotLogs,
          });
          emittedPhase1DotEvent = true;
          if (atkUnit.hp <= 0) break;
        } else if (eff.isHot && (eff.hotHeal ?? 0) > 0) {
          if (atkUnit.hp <= 0) break;
          const baseHeal = eff.hotHeal ?? 0;
          const { healAmount: rawHeal, reducedByWound } = applyWoundHealModifier(atkUnit, baseHeal);
          const prevHp = atkUnit.hp;
          atkUnit.hp = Math.min(atkUnit.maxHp, atkUnit.hp + rawHeal);
          const actualHeal = atkUnit.hp - prevHp;
          eff.turnsLeft -= 1;
          atkUnit.statusEffects = atkUnit.statusEffects.filter(
            (e) => Boolean(e.isPermanent) || e.turnsLeft > 0
          );
          const hit: HitResult = {
            targetSide: side,
            targetSlot: slot,
            damage: 0,
            heal: actualHeal > 0 ? actualHeal : rawHeal,
            isHeal: true,
            missed: false,
            isCrit: false,
            targetHpAfter: atkUnit.hp,
            targetAbsorbAfter: atkUnit.absorbArmor,
            targetAbsorbMaxAfter: atkUnit.absorbMax,
            killed: false,
          };
          const logEntry: BattleLogEntry = {
            id: `log-${++logSeq}`,
            round,
            text: `Heal Buff${reducedByWound ? ' (Wound -50%)' : ''} → ${formatHitSummary(hit)}`,
            tone: 'heal',
          };
          allLogs.push(logEntry);
          events.push({
            kind: 'dot',
            round,
            playersStatusesAfter: snapshotStatuses(playerUnits),
            enemiesStatusesAfter: snapshotStatuses(enemyUnits),
            playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
            enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
            hits: [hit],
            logEntries: [logEntry],
          });
          emittedPhase1DotEvent = true;
        }
      }

      if (phase1ShieldTicked && !emittedPhase1DotEvent) {
        events.push({
          kind: 'dot',
          round,
          playersStatusesAfter: snapshotStatuses(playerUnits),
          enemiesStatusesAfter: snapshotStatuses(enemyUnits),
          playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
          enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
          hits: [],
          logEntries: [],
        });
      }

      if (atkUnit.hp <= 0) {
        const playerAliveAfterPhase1 = playerUnits.some((u) => u && u.hp > 0);
        const enemyAliveAfterPhase1 = enemyUnits.some((u) => u && u.hp > 0);
        if (!playerAliveAfterPhase1 || !enemyAliveAfterPhase1) break;
        continue;
      }

      // PHASE 2 — Action of X (only if alive after Phase 1)
      // Check Stun & Seal control effects before choosing turn action
      const isStunned = atkUnit.statusEffects.some((e) => e.id === 'stun' && e.turnsLeft > 0);
      const isSealed = atkUnit.statusEffects.some((e) => e.id === 'seal' && e.turnsLeft > 0);

        // Turn Action Priority: Unique Skill (Wrath == 100, blocked by Seal while Wrath is preserved) > Active Skill (Chakra >= cost) > Normal Attack
        const canCastUnique = !isStunned && !isSealed && atkUnit.wrath >= MAX_WRATH;
        const uniqueBlockedBySeal = !isStunned && isSealed && atkUnit.wrath >= MAX_WRATH;
        const canCastActive =
          !isStunned &&
          !canCastUnique &&
          !atkUnit.isEnemy &&
          Boolean(atkUnit.activeSkill) &&
          atkUnit.chakra >= (atkUnit.activeSkill?.chakraCost ?? Infinity);

        const hits: HitResult[] = [];
        let actionType: 'unique' | 'active' | 'normal' | 'stun' = isStunned ? 'stun' : 'normal';
        let skillName: string | undefined;
        let damageType: DamageType = 'Taijutsu';
        let summonedClones: number | undefined;
        let allyClonesGranted: number | undefined;
        let weaknessInflicted: boolean | undefined;
        let iceShieldApplied: boolean | undefined;
        let iceShieldCharges: number | undefined;
        let ninjutsuShieldApplied: boolean | undefined;
        let ninjutsuShieldCharges: number | undefined;
        let teamNinjutsuShieldOutcome: { triggered: boolean; count: number } | undefined;
        let reflectApplied: boolean | undefined;
        let reflectCharges: number | undefined;
        let teamBurnInflicted: boolean | undefined;
        let c2BurnAppliedCount = 0;
        let c2BurnDotAmount = 0;
        let activeBurnAppliedCount = 0;
        let activeBurnDotAmount = 0;
        let activeBurnDurationTurns = 2;
        let absorbAdded: number | undefined;
        let stunnedTargets: number | undefined;
        let sealedTargets: number | undefined;
        let woundedTargets: number | undefined;
        let poisonedTargets:
          | { side: 'player' | 'enemy'; slot: number; dotDamage: number; durationTurns: number }[]
          | undefined;
        let shockedTargets:
          | { side: 'player' | 'enemy'; slot: number; dotDamage: number; durationTurns: number }[]
          | undefined;
        let explosiveTagsTargets: number | undefined;
        let selfSealed: boolean | undefined;
        let berserkTriggered: boolean | undefined;
        let healBuffPerTurn: number | undefined;
        let healBuffDurationTurns: number | undefined;
        let healBuffTargets: { side: 'player' | 'enemy'; slot: number; healPerTurn: number }[] | undefined;
        let selfHeal:
          | {
              side: 'player' | 'enemy';
              slot: number;
              healAmount: number;
              hpAfter: number;
              reducedByWound?: boolean;
            }
          | undefined;
        let ninjutsuShieldSelfPopup:
          | { side: 'player' | 'enemy'; slot: number; charges: number }
          | undefined;
        let healingPrincipleLogDetail: string | undefined;
        let cleansedTargets: { side: 'player' | 'enemy'; slot: number; removed: string[] }[] | undefined;
        let curseMarkOutcomes:
          | {
              side: 'player' | 'enemy';
              slot: number;
              kind: 'positive' | 'negative';
              stacks: number;
              cancelledOpposite: boolean;
            }[]
          | undefined;
        let casterSacrificed: boolean | undefined;
        const curseMarkLogDetails: string[] = [];
        const cleansedLogDetails: string[] = [];
        const poisonLogDetails: string[] = [];
        const shockLogDetails: string[] = [];
        const reflectLogEntries: BattleLogEntry[] = [];
        let castJustSummonedClones = false;

        // Helper: applies reflected Taijutsu damage directly to attacker (Absorb > HP, no Miss/Shield/Reflect chain).
        // Returns true if attacker died immediately (HP <= 0), signaling immediate stop of remaining multi-target hits.
        const applyReflectedDamageToAttacker = (
          reflectedDmg: number,
          reflectorSide: 'player' | 'enemy',
          reflectorSlot: number,
          wasCrit: boolean
        ): boolean => {
          if (atkUnit.hp <= 0 || reflectedDmg <= 0) return atkUnit.hp <= 0;
          const { absorbedDamage: refAbsorb, hpDamage: refHp, kamuiNegated: refKamuiNegated } =
            applyDamageWithAbsorb(atkUnit, reflectedDmg);
          if (atkUnit.hp <= 0) {
            atkUnit.statusEffects = [];
          }
          hits.push({
            targetSide: side,
            targetSlot: slot,
            damage: refHp,
            absorbedDamage: refAbsorb,
            missed: false,
            isCrit: wasCrit,
            isReflectDamage: true,
            kamuiNegated: refKamuiNegated,
            targetHpAfter: atkUnit.hp,
            targetAbsorbAfter: atkUnit.absorbArmor,
            targetAbsorbMaxAfter: atkUnit.absorbMax,
            killed: atkUnit.hp === 0,
          });
          const refDmgPart = refKamuiNegated
            ? 'KAMUI! NEGATED (0)'
            : refAbsorb > 0 && refHp > 0
              ? `ABSORB -${refAbsorb} & -${refHp} HP`
              : refAbsorb > 0
                ? `ABSORB -${refAbsorb}`
                : `-${refHp} HP`;
          const koTag = atkUnit.hp === 0 ? ' (K.O.!)' : '';
          reflectLogEntries.push({
            id: `log-${++logSeq}`,
            round,
            text: `Reflect (${getUnitLabel(reflectorSide, reflectorSlot)}) riflette ${reflectedDmg} danni Taijutsu su ${getUnitLabel(side, slot)} → ${refDmgPart}${koTag}`,
            tone: refKamuiNegated ? 'skill' : refAbsorb > 0 ? 'absorb' : 'skill',
          });
          return atkUnit.hp <= 0;
        };

        if (isStunned) {
          // Stunned card skips Normal Attack, Active Skill, and Unique Skill
          actionType = 'stun';
        } else if (canCastUnique) {
          actionType = 'unique';
          // Wrath resets to 0 immediately upon casting Unique Skill
          atkUnit.wrath = 0;
          damageType = atkUnit.uniqueDamageType;

          const isNaruto =
            atkUnit.ninja?.templateId === 'naruto-lvl-0' ||
            atkUnit.ninja?.id === 'naruto-lvl-0' ||
            atkUnit.id === 'naruto-lvl-0' ||
            atkUnit.id.startsWith('naruto') ||
            atkUnit.ninja?.ultimateName === 'Shadow Clone' ||
            atkUnit.ninja?.ultimateName === 'Multi Shadow Clone' ||
            atkUnit.ninja?.ultimateName === 'Demon Fox Chakra';

          if (isNaruto) {
            const skillLv = atkUnit.ninja ? getUniqueSkillLevel(atkUnit.ninja) : 0;
            const uniqueCfg = getUniqueSkillConfig(atkUnit.ninja);
            skillName = atkUnit.ninja?.ultimateName ?? 'Shadow Clone';
            const isDemonFoxChakra = skillName === 'Demon Fox Chakra';
            const isMultiShadowClone = skillName === 'Multi Shadow Clone';
            damageType = 'Ninjutsu';
            const mult = getUniqueSkillDamagePct(uniqueCfg.baseDmgPct, skillLv, uniqueCfg.perLevelPct) / 100;
            const atkTipo = getUnitFinalNAtk(atkUnit) * mult;

            if (isDemonFoxChakra) {
              const allies = side === 'player' ? playerUnits : enemyUnits;
              const livingOtherAllies = [0, 1, 2, 3, 4, 5].filter(
                (s) => s !== slot && allies[s] && allies[s]!.hp > 0
              );
              // Berserk Risk: 45% chance upon casting to lose control and unleash the attack + Burn on living allies (excluding self)
              const isBerserk = livingOtherAllies.length > 0 && Math.random() < 0.45;
              if (isBerserk) {
                berserkTriggered = true;
              }
              const targetPool = isBerserk ? allies : defenders;
              const actualTargetSide: 'player' | 'enemy' = isBerserk ? side : targetSide;
              const hitAndAliveUnits: BattleUnit[] = [];

              for (let tSlot = 0; tSlot < 6; tSlot++) {
                if (isBerserk && tSlot === slot) continue;
                const defUnit = targetPool[tSlot];
                if (!defUnit || defUnit.hp <= 0) continue;
                const res = resolveAttackStep(atkUnit, defUnit, atkTipo, damageType);
                const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(
                  defUnit,
                  res.damage
                );
                if (defUnit.hp > 0 && !res.missed && !kamuiNegated) {
                  hitAndAliveUnits.push(defUnit);
                }
                hits.push({
                  targetSide: actualTargetSide,
                  targetSlot: tSlot,
                  damage: hpDamage,
                  absorbedDamage,
                  missed: res.missed,
                  isCrit: res.isCrit,
                  shieldBlocked: res.shieldBlocked,
                  shieldBlockType: res.shieldBlockType,
                  kamuiNegated,
                  targetHpAfter: defUnit.hp,
                  targetAbsorbAfter: defUnit.absorbArmor,
                  targetAbsorbMaxAfter: defUnit.absorbMax,
                  killed: defUnit.hp === 0,
                });
              }

              // Inflicts Burn on 1 random hit target (who survived the hit) for 5 personal turns (5% of target's Max HP)
              if (hitAndAliveUnits.length > 0) {
                const burnTarget =
                  hitAndAliveUnits[Math.floor(Math.random() * hitAndAliveUnits.length)];
                const burnDot = Math.max(1, Math.round(burnTarget.maxHp * 0.05));
                applyStatusEffect(burnTarget, {
                  id: 'burn',
                  iconType: 'burn',
                  label: `Burn (${burnDot} DoT/turno)`,
                  turns: 5,
                  isDot: true,
                  dotDamage: burnDot,
                });
              }

              // Self-buffs (always granted if caster is alive): 1 Taijutsu Shield (3 turns) + Heal Buff 10% Max HP (5 turns)
              if (atkUnit.hp > 0) {
                applyStatusEffect(atkUnit, {
                  id: 'ice-shield',
                  iconType: 'ice-shield',
                  label: 'Taijutsu Shield (Blocks next 1 Taijutsu hit)',
                  turns: 3,
                  stacksToSet: 1,
                  maxStacks: 1,
                });
                iceShieldApplied = true;
                iceShieldCharges = 1;

                const foxHeal = Math.max(1, Math.round(atkUnit.maxHp * 0.1));
                applyStatusEffect(atkUnit, {
                  id: 'heal-buff',
                  iconType: 'heal-buff',
                  label: `Heal Buff (+${foxHeal} HP/turno)`,
                  turns: 5,
                  isHot: true,
                  hotHeal: foxHeal,
                });
              }
            } else {
              for (let tSlot = 0; tSlot < 6; tSlot++) {
                const defUnit = defenders[tSlot];
                if (!defUnit || defUnit.hp <= 0) continue;
                const res = resolveAttackStep(atkUnit, defUnit, atkTipo, damageType);
                const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(
                  defUnit,
                  res.damage
                );
                hits.push({
                  targetSide,
                  targetSlot: tSlot,
                  damage: hpDamage,
                  absorbedDamage,
                  missed: res.missed,
                  isCrit: res.isCrit,
                  shieldBlocked: res.shieldBlocked,
                  shieldBlockType: res.shieldBlockType,
                  kamuiNegated,
                  targetHpAfter: defUnit.hp,
                  targetAbsorbAfter: defUnit.absorbArmor,
                  targetAbsorbMaxAfter: defUnit.absorbMax,
                  killed: defUnit.hp === 0,
                });
              }

              // Secondary self-buff always triggers regardless of any Misses on enemies
              if (atkUnit.hp > 0) {
                const rolled = rollShadowClones();
                summonedClones = rolled;
                castJustSummonedClones = true;
                applyStatusEffect(atkUnit, {
                  id: 'shadow-clone',
                  iconType: 'shadow-clone',
                  label: `Shadow Clone (+${rolled * 15}% Base T.ATK · x${rolled})`,
                  turns: 3,
                  stacksToSet: rolled,
                  maxStacks: 5,
                  isSelfCast: true,
                });
                const updatedSelfClone = atkUnit.statusEffects.find((e) => e.id === 'shadow-clone');
                if (updatedSelfClone) {
                  atkUnit.cloneCount = updatedSelfClone.stacks;
                  atkUnit.cloneTurnsLeft = updatedSelfClone.turnsLeft;
                }

                // Secondary Effect 2 (Naruto II - Multi Shadow Clone):
                // Independently roll 20% for each living ally (excluding self) to grant 1 Clone for 3 of their turns
                if (isMultiShadowClone) {
                  const allies = side === 'player' ? playerUnits : enemyUnits;
                  let grantedCount = 0;
                  for (let aSlot = 0; aSlot < 6; aSlot++) {
                    if (aSlot === slot) continue;
                    const ally = allies[aSlot];
                    if (!ally || ally.hp <= 0) continue;
                    if (Math.random() < 0.2) {
                      applyStatusEffect(ally, {
                        id: 'shadow-clone',
                        iconType: 'shadow-clone',
                        label: 'Shadow Clone (+15% Base T.ATK · x1)',
                        turns: 3,
                        stacksToSet: 1,
                        maxStacks: 5,
                        isSelfCast: false,
                      });
                      const updatedAllyClone = ally.statusEffects.find((e) => e.id === 'shadow-clone');
                      if (updatedAllyClone) {
                        ally.cloneCount = updatedAllyClone.stacks;
                        ally.cloneTurnsLeft = updatedAllyClone.turnsLeft;
                      }
                      grantedCount += 1;
                    }
                  }
                  if (grantedCount > 0) {
                    allyClonesGranted = grantedCount;
                  }
                }
              }
            }
          } else if (atkUnit.ninja) {
            skillName = atkUnit.ninja?.ultimateName ?? 'Unique Skill';
            const skillLv = getUniqueSkillLevel(atkUnit.ninja);
            const uniqueCfg = getUniqueSkillConfig(atkUnit.ninja);
            damageType = uniqueCfg.damageType;
            const mult = getUniqueSkillDamagePct(uniqueCfg.baseDmgPct, skillLv, uniqueCfg.perLevelPct) / 100;
            const atkTipo = getAttackStatByType(atkUnit, damageType) * mult;
            const nid = (atkUnit.ninja?.templateId ?? atkUnit.id).toLowerCase();
            const isLoseControl = atkUnit.ninja?.ultimateName === 'Lose Control';
            const isFlameShuriken =
              !isLoseControl &&
              (atkUnit.ninja?.ultimateName === 'Flame Shuriken' ||
                atkUnit.ninja?.ultimateName === 'Flame Shuriken II: Sharingan' ||
                nid.includes('sasuke-uchiha'));
            const isSharinganFlameShuriken =
              atkUnit.ninja?.ultimateName === 'Flame Shuriken II: Sharingan';
            const isNinjutsuFlame =
              atkUnit.ninja?.ultimateName === 'Ninjutsu Flame' ||
              nid === 'itachi' ||
              nid.startsWith('itachi__');
            const isItachiFire = !isNinjutsuFlame && nid.includes('itachi');
            const isSnakeCurseSeal =
              atkUnit.ninja?.ultimateName === 'Snake Curse Seal' ||
              nid === 'orochimaru' ||
              nid.startsWith('orochimaru__');
            const isDefBreakUnique =
              !isSnakeCurseSeal && (nid.includes('shadow') || nid.includes('orochimaru'));
            const isGenjutsuUnique = (!isNinjutsuFlame && nid.includes('itachi')) || nid.includes('sasuke-taka');
            const isHealingPrinciple = atkUnit.ninja?.ultimateName === 'Healing Principle';
            const isHealingHands =
              !isHealingPrinciple &&
              (nid === 'sakura' ||
                nid.startsWith('sakura-') ||
                atkUnit.ninja?.ultimateName === 'Healing Hands' ||
                atkUnit.ninja?.ultimateName === 'Protective Healing');
            const isAdvancedHealing =
              atkUnit.ninja?.ultimateName === 'Advanced Healing' ||
              nid === 'tsunade' ||
              nid.startsWith('tsunade__');
            const isBarrierUnique = !isAdvancedHealing && nid.includes('tsunade');
            const isChidori2 = atkUnit.ninja?.ultimateName === 'Chidori II';
            const isChidori = !isChidori2 && atkUnit.ninja?.ultimateName === 'Chidori';
            const isLightingCut =
              !isChidori2 &&
              !isChidori &&
              (nid === 'kakashi' ||
                nid.startsWith('kakashi-') ||
                atkUnit.ninja?.ultimateName === 'Lighting cut');
            const isGreatWaterfall =
              nid === 'zabuza' ||
              nid.startsWith('zabuza-') ||
              atkUnit.ninja?.ultimateName === 'Great Waterfall';
            const isDeathMirror = atkUnit.ninja?.ultimateName === 'Death Mirror';
            const isMirrorIce =
              !isDeathMirror &&
              (nid === 'haku' ||
                nid.startsWith('haku-') ||
                atkUnit.ninja?.ultimateName === 'Mirror Ice');
            const isTaijutsuPunch =
              nid === 'neji' ||
              nid.startsWith('neji-') ||
              atkUnit.ninja?.ultimateName === 'Taijutsu punch';
            const isPuppetStrike =
              nid === 'kankuro' ||
              nid.startsWith('kankuro-') ||
              atkUnit.ninja?.ultimateName === 'Puppet Strike';
            const isGreatCursedSand =
              atkUnit.ninja?.ultimateName === 'Great Cursed Sand' ||
              (nid === 'gaara-iii' &&
                atkUnit.ninja?.ultimateName !== 'Cursed Sand' &&
                atkUnit.ninja?.ultimateName !== 'Sand Storm');
            const isCursedSand =
              !isGreatCursedSand &&
              (atkUnit.ninja?.ultimateName === 'Cursed Sand' ||
                (nid === 'gaara-ii' && atkUnit.ninja?.ultimateName !== 'Sand Storm'));
            const isSandStorm =
              !isGreatCursedSand &&
              !isCursedSand &&
              (atkUnit.ninja?.ultimateName === 'Sand Storm' ||
                nid === 'gaara' ||
                (nid.startsWith('gaara-') && nid !== 'gaara-ii' && nid !== 'gaara-iii'));
            const isSoundPierce =
              nid === 'dosu' ||
              nid.startsWith('dosu-') ||
              atkUnit.ninja?.ultimateName === 'Sound Pierce';
            const isSoundWave =
              nid === 'zaku' ||
              nid.startsWith('zaku-') ||
              atkUnit.ninja?.ultimateName === 'Sound Wave';
            const isSoundAttack =
              nid === 'kin' ||
              nid.startsWith('kin-') ||
              atkUnit.ninja?.ultimateName === 'Sound Attack';
            const isFlameGoemon =
              atkUnit.ninja?.ultimateName === 'Flame Goemon' ||
              nid === 'jiraiya' ||
              nid.startsWith('jiraiya__');
            const isEdoSeal =
              atkUnit.ninja?.ultimateName === 'Edo Seal' ||
              nid === 'edo-hashirama' ||
              nid.startsWith('edo-hashirama__');
            const isReaperSeal =
              atkUnit.ninja?.ultimateName === 'Reaper Seal' ||
              nid === 'sarutobi' ||
              nid.startsWith('sarutobi__');
            const isSharkBullet =
              atkUnit.ninja?.ultimateName === 'Shark Bullet' ||
              nid === 'kisame' ||
              nid.startsWith('kisame__');
            const isStrongFist =
              atkUnit.ninja?.ultimateName === 'Strong Fist' ||
              nid === 'might-guy' ||
              nid.startsWith('might-guy__');
            const isBoneDance =
              atkUnit.ninja?.ultimateName === 'Bone Dance' ||
              nid === 'kimimaro' ||
              nid.startsWith('kimimaro__');
            const isFiercePierce =
              atkUnit.ninja?.ultimateName === 'Fierce Pierce' ||
              nid === 'sakon' ||
              nid.startsWith('sakon__');
            const isRockWall =
              atkUnit.ninja?.ultimateName === 'Rock Wall' ||
              nid === 'jirobo' ||
              nid.startsWith('jirobo__');
            const isSpiderWarBow =
              atkUnit.ninja?.ultimateName === 'Spider War Bow' ||
              nid === 'kidomaru' ||
              nid.startsWith('kidomaru__');
            const isDemonicFlute =
              atkUnit.ninja?.ultimateName === 'Demonic Flute' ||
              nid === 'tayuya' ||
              nid.startsWith('tayuya__');
            const isC2 =
              atkUnit.ninja?.ultimateName === 'C2' ||
              nid === 'deidara' ||
              nid.startsWith('deidara__');
            const isRedPuppetStrike =
              atkUnit.ninja?.ultimateName === 'Red Puppet Strike' ||
              nid === 'sasori' ||
              nid.startsWith('sasori__');
            const isPoisonHands =
              atkUnit.ninja?.ultimateName === 'Poison Hands' ||
              nid === 'chiyo' ||
              nid.startsWith('chiyo__');
            const flameGoemonNAtkSnapshot = isFlameGoemon ? getUnitFinalNAtk(atkUnit) : 0;
            const ninjutsuFlameNAtkSnapshot = isNinjutsuFlame ? getUnitFinalNAtk(atkUnit) : 0;
            const c2NAtkSnapshot = isC2 ? getUnitFinalNAtk(atkUnit) : 0;
            const redPuppetStrikeNAtkSnapshot = isRedPuppetStrike ? getUnitFinalNAtk(atkUnit) : 0;
            const poisonHandsNAtkSnapshot = isPoisonHands ? getUnitFinalNAtk(atkUnit) : 0;
            const chidori2NAtkSnapshot = isChidori2 ? getUnitFinalNAtk(atkUnit) : 0;
            const c2Ratio = (150 + 2 * Math.max(0, skillLv - 1)) / 100;
            const effectiveDamageType: DamageType =
              isSpiderWarBow || isDemonicFlute || isC2 || isPoisonHands || isChidori2
                ? 'Ninjutsu'
                : isStrongFist ||
                    isBoneDance ||
                    isFiercePierce ||
                    isRockWall ||
                    isRedPuppetStrike ||
                    isHealingPrinciple
                  ? 'Taijutsu'
                  : damageType;
            damageType = effectiveDamageType;
            const effectiveAtkTipo = isStrongFist
              ? getAttackStatByType(atkUnit, 'Taijutsu') *
                (getUniqueSkillDamagePct(180, skillLv, 5.0) / 100)
              : isBoneDance
                ? getAttackStatByType(atkUnit, 'Taijutsu') *
                  (getUniqueSkillDamagePct(120, skillLv, 1.0) / 100)
                : isFiercePierce || isRockWall
                  ? getAttackStatByType(atkUnit, 'Taijutsu') *
                    (getUniqueSkillDamagePct(130, skillLv, 1.0) / 100)
                  : isRedPuppetStrike
                    ? getAttackStatByType(atkUnit, 'Taijutsu') *
                      (getUniqueSkillDamagePct(135, skillLv, 1.0) / 100)
                    : isHealingPrinciple
                      ? getAttackStatByType(atkUnit, 'Taijutsu') *
                        (1.5 + 0.03 * Math.max(0, skillLv - 1))
                      : isSpiderWarBow
                        ? getAttackStatByType(atkUnit, 'Ninjutsu') *
                          (getUniqueSkillDamagePct(180, skillLv, 1.0) / 100)
                        : isDemonicFlute
                          ? getAttackStatByType(atkUnit, 'Ninjutsu') *
                            (getUniqueSkillDamagePct(130, skillLv, 1.0) / 100)
                          : isC2
                            ? getAttackStatByType(atkUnit, 'Ninjutsu') * c2Ratio
                            : isPoisonHands
                              ? getAttackStatByType(atkUnit, 'Ninjutsu') *
                                (getUniqueSkillDamagePct(150, skillLv, 1.0) / 100)
                              : isChidori2
                                ? getAttackStatByType(atkUnit, 'Ninjutsu') *
                                  (1.5 + 0.03 * Math.max(0, skillLv - 1))
                                : atkTipo;

            const aliveDefSlots = [0, 1, 2, 3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
            const targetSlots =
              isStrongFist ||
              isFiercePierce ||
              isDemonicFlute ||
              isC2 ||
              isPoisonHands ||
              isChidori2 ||
              isHealingPrinciple
              ? (() => {
                  const frontAlive = [0, 1, 2].filter((s) => defenders[s] && defenders[s]!.hp > 0);
                  return frontAlive.length > 0
                    ? frontAlive
                    : [3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
                })()
              : isRockWall || isSpiderWarBow
                ? (() => {
                    const s = pickNormalAttackTargetSlot(slot, defenders);
                    return s !== null ? [s] : [];
                  })()
                : isBoneDance || isRedPuppetStrike
                  ? aliveDefSlots
                : uniqueCfg.targeting === 'single-random'
                  ? aliveDefSlots.length > 0
                    ? [aliveDefSlots[Math.floor(Math.random() * aliveDefSlots.length)]]
                    : []
                  : uniqueCfg.targeting === 'front-row'
                    ? (() => {
                        const frontAlive = [0, 1, 2].filter((s) => defenders[s] && defenders[s]!.hp > 0);
                        return frontAlive.length > 0
                          ? frontAlive
                          : [3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
                      })()
                    : uniqueCfg.targeting === 'opposite'
                      ? (() => {
                          const s = pickOppositeTargetSlot(slot, defenders);
                          return s !== null ? [s] : [];
                        })()
                      : aliveDefSlots;

            for (const tSlot of targetSlots) {
              if (atkUnit.hp <= 0) break;
              const defUnit = defenders[tSlot];
              if (!defUnit || defUnit.hp <= 0) continue;
              const res = resolveAttackStep(atkUnit, defUnit, effectiveAtkTipo, damageType);
              const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(
                defUnit,
                res.damage
              );
              let hitSealed = false;
              let hitStunned = false;
              let hitWounded = false;
              let hitExplosiveTags: number | undefined;
              if (defUnit.hp > 0 && !res.missed && !res.reflected && !kamuiNegated) {
                if (isLoseControl) {
                  const burnDot = Math.max(1, Math.round(getUnitFinalNAtk(atkUnit) * 0.5));
                  applyStatusEffect(defUnit, {
                    id: 'burn',
                    iconType: 'burn',
                    label: `Burn (${burnDot} DoT/turno)`,
                    turns: 2,
                    isDot: true,
                    dotDamage: burnDot,
                  });
                } else if (isFlameShuriken) {
                  const burnDot = Math.max(1, Math.round(getUnitFinalNAtk(atkUnit) * 0.25));
                  applyStatusEffect(defUnit, {
                    id: 'burn',
                    iconType: 'burn',
                    label: `Burn (${burnDot} DoT/turno)`,
                    turns: 3,
                    isDot: true,
                    dotDamage: burnDot,
                  });
                } else if (isNinjutsuFlame) {
                  // Ninjutsu Flame Secondary Effects 1 & 2 (100% On-Hit if target survives, even through Ninjutsu Shield / Absorb):
                  // 1. Stun for 1 personal turn of the target
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 1,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                  // 2. Burn for 2 personal turns of the target (150% of caster's final N.ATK snapshot)
                  const burnDot = Math.max(1, Math.round(ninjutsuFlameNAtkSnapshot * 1.5));
                  applyStatusEffect(defUnit, {
                    id: 'burn',
                    iconType: 'burn',
                    label: `Burn (${burnDot} DoT/turno)`,
                    turns: 2,
                    isDot: true,
                    dotDamage: burnDot,
                  });
                  teamBurnInflicted = true;
                } else if (isItachiFire) {
                  const burnDot = Math.max(1, Math.round(getUnitFinalNAtk(atkUnit) * 0.25));
                  applyStatusEffect(defUnit, {
                    id: 'burn',
                    iconType: 'burn',
                    label: `Burn (${burnDot} DoT/turno)`,
                    turns: 2,
                    isDot: true,
                    dotDamage: burnDot,
                  });
                }
                if (isSnakeCurseSeal) {
                  applyStatusEffect(defUnit, {
                    id: 'seal',
                    iconType: 'seal',
                    label: 'Seal (Unique Skill blocked)',
                    turns: 2,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  hitSealed = true;
                  sealedTargets = (sealedTargets ?? 0) + 1;
                }
                if (isReaperSeal) {
                  applyStatusEffect(defUnit, {
                    id: 'seal',
                    iconType: 'seal',
                    label: 'Seal (Unique Skill blocked)',
                    turns: 3,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  hitSealed = true;
                  sealedTargets = (sealedTargets ?? 0) + 1;
                }
                if (isDefBreakUnique) {
                  applyStatusEffect(defUnit, {
                    id: 'def-down',
                    iconType: 'def-down',
                    label: 'DEF Down (-20% DEF)',
                    turns: 2,
                  });
                }
                if (isGenjutsuUnique) {
                  applyStatusEffect(defUnit, {
                    id: 'genjutsu',
                    iconType: 'genjutsu',
                    label: 'Genjutsu (-15% Hit)',
                    turns: 2,
                  });
                }
                if (isChidori2) {
                  // Chidori II Secondary Effect 1 — 100% Stun (1 personal turn) on every hit surviving target in primary row
                  // (passes through Ninjutsu Shield & Absorb, never triggers on MISS!, reapplication uses Math.max(duration)).
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 1,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  hitStunned = true;
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if (isChidori && Math.random() < 0.4) {
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 1,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  hitStunned = true;
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if (isLightingCut && Math.random() < 0.3) {
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 1,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if (isDemonicFlute && Math.random() < 0.2) {
                  // Demonic Flute On-Hit Secondary Effect (20% fixed independent roll per surviving target hit;
                  // never triggers on MISS!, triggers normally through Ninjutsu Shield / Absorb)
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 1,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if (isDeathMirror && tSlot <= 2) {
                  const stunChance = 0.25 + 0.0015 * Math.max(0, skillLv - 1);
                  if (Math.random() < stunChance) {
                    applyStatusEffect(defUnit, {
                      id: 'stun',
                      iconType: 'stun',
                      label: 'Stun (Salta il prossimo turno)',
                      turns: 1,
                      stacksToSet: 1,
                      maxStacks: 1,
                      isSelfCast: false,
                    });
                    stunnedTargets = (stunnedTargets ?? 0) + 1;
                  }
                }
                if (isPuppetStrike && Math.random() < 0.2) {
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 2,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if ((isCursedSand || isGreatCursedSand) && Math.random() < 0.2) {
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 2,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if ((isSoundPierce || isSoundWave || isSoundAttack) && Math.random() < 0.15) {
                  applyStatusEffect(defUnit, {
                    id: 'stun',
                    iconType: 'stun',
                    label: 'Stun (Salta il prossimo turno)',
                    turns: 2,
                    stacksToSet: 1,
                    maxStacks: 1,
                    isSelfCast: false,
                  });
                  stunnedTargets = (stunnedTargets ?? 0) + 1;
                }
                if (isC2) {
                  // C2 Effect 1 — Explosive Tags (On-Hit on surviving Front Row / fallback Back Row targets;
                  // never applies on MISS!, passes normally through Ninjutsu Shield / Absorb):
                  // Independent uniform 1-5 stacks roll (20% each) for 2 personal turns.
                  const rolledStacks = Math.floor(Math.random() * 5) + 1;
                  const tagRes = applyExplosiveTagsStatus(defUnit, rolledStacks, 2);
                  if (tagRes) {
                    hitExplosiveTags = rolledStacks;
                    explosiveTagsTargets = (explosiveTagsTargets ?? 0) + 1;
                  }
                }
                if (isRedPuppetStrike) {
                  // Red Puppet Strike Effect 1 — Wound (100% On-Hit on surviving enemies for 3 personal turns;
                  // never applies on MISS! and blocked by Reflect, passes through Taijutsu Shield and Absorb).
                  if (applyWoundStatus(defUnit, 3, false)) {
                    hitWounded = true;
                    woundedTargets = (woundedTargets ?? 0) + 1;
                  }
                }
                if (isPoisonHands) {
                  // Poison Hands Effect 1 — Seal (80% fixed independent roll On-Hit on surviving Front/fallback Back Row targets
                  // for 2 personal turns; never applies on MISS!, passes through Ninjutsu Shield and Absorb).
                  if (Math.random() < 0.8) {
                    applyStatusEffect(defUnit, {
                      id: 'seal',
                      iconType: 'seal',
                      label: 'Seal (Unique Skill blocked)',
                      turns: 2,
                      stacksToSet: 1,
                      maxStacks: 1,
                      isSelfCast: false,
                    });
                    hitSealed = true;
                    sealedTargets = (sealedTargets ?? 0) + 1;
                  }
                  // Poison Hands Effect 2 — Poison (100% On-Hit on surviving Front/fallback Back Row targets for 2 personal turns;
                  // snapshot DoT = Math.round(effectiveNAtk * (0.60 + 0.02 * (Lv - 1))), never applies on MISS!, passes through Ninjutsu Shield & Absorb).
                  const poisonRatio = 0.6 + 0.02 * Math.max(0, skillLv - 1);
                  const poisonDot = Math.max(1, Math.round(poisonHandsNAtkSnapshot * poisonRatio));
                  const appliedDot = applyPoisonStatus(defUnit, poisonDot, 2);
                  if (appliedDot > 0) {
                    if (!poisonedTargets) poisonedTargets = [];
                    poisonedTargets.push({
                      side: targetSide,
                      slot: defUnit.slot,
                      dotDamage: appliedDot,
                      durationTurns: 2,
                    });
                    poisonLogDetails.push(
                      `${getUnitLabel(targetSide, defUnit.slot)} (${appliedDot} DoT/turno, 2 turni)`
                    );
                  }
                }
              }
              hits.push({
                targetSide,
                targetSlot: tSlot,
                damage: hpDamage,
                absorbedDamage,
                missed: res.missed,
                isCrit: res.isCrit,
                shieldBlocked: res.shieldBlocked,
                shieldBlockType: res.shieldBlockType,
                reflected: res.reflected,
                reflectedDamage: res.reflectedDamage,
                kamuiNegated,
                sealed: hitSealed || undefined,
                stunned: hitStunned || undefined,
                wounded: hitWounded || undefined,
                explosiveTagsApplied: hitExplosiveTags,
                targetHpAfter: defUnit.hp,
                targetAbsorbAfter: defUnit.absorbArmor,
                targetAbsorbMaxAfter: defUnit.absorbMax,
                killed: defUnit.hp === 0,
              });
              if (res.reflected && (res.reflectedDamage ?? 0) > 0) {
                const attackerDied = applyReflectedDamageToAttacker(
                  res.reflectedDamage!,
                  targetSide,
                  tSlot,
                  res.isCrit
                );
                if (attackerDied) break;
              }
            }

            // Chidori II Secondary Effect 2 — Shock on all other living enemies (outside primary row):
            // Always evaluated on cast (regardless of MISS! or K.O. on primary row), with an independent Step 1 Hit vs Dodge check per target.
            // Deals no direct damage (does not consume Ninjutsu Shield/Reflect and does not trigger 'after-damage-taken').
            // Snapshot DoT = Math.round(effectiveNAtk * (0.50 + 0.01 * (Lv - 1))) for 2 personal turns.
            if (isChidori2 && atkUnit.hp > 0) {
              const primarySlotSet = new Set(targetSlots);
              const otherLivingEnemies = [0, 1, 2, 3, 4, 5]
                .filter((s) => !primarySlotSet.has(s))
                .map((s) => defenders[s])
                .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
              if (otherLivingEnemies.length > 0) {
                const shockRatio = 0.5 + 0.01 * Math.max(0, skillLv - 1);
                const shockDot = Math.max(1, Math.round(chidori2NAtkSnapshot * shockRatio));
                for (const otherUnit of otherLivingEnemies) {
                  if (!rollHitCheck(atkUnit, otherUnit)) {
                    hits.push({
                      targetSide,
                      targetSlot: otherUnit.slot,
                      damage: 0,
                      missed: true,
                      isCrit: false,
                      targetHpAfter: otherUnit.hp,
                      targetAbsorbAfter: otherUnit.absorbArmor,
                      targetAbsorbMaxAfter: otherUnit.absorbMax,
                      killed: false,
                    });
                    shockLogDetails.push(`${getUnitLabel(targetSide, otherUnit.slot)} (MISS!)`);
                    continue;
                  }
                  const appliedDot = applyShockStatus(otherUnit, shockDot, 2);
                  if (appliedDot > 0) {
                    if (!shockedTargets) shockedTargets = [];
                    shockedTargets.push({
                      side: targetSide,
                      slot: otherUnit.slot,
                      dotDamage: appliedDot,
                      durationTurns: 2,
                    });
                    shockLogDetails.push(
                      `${getUnitLabel(targetSide, otherUnit.slot)} (${appliedDot} DoT/turno, 2 turni)`
                    );
                  }
                }
              }
            }

            // Red Puppet Strike Effect 2 — Poison (100% on cast, independent of MISS!, if Sasori survived):
            // Uniformly selects 1 remaining living enemy (Front + Back Row) and applies Poison for 3 personal turns
            // with snapshot DoT damage = Math.round(effectiveNAtk * (0.60 + 0.01 * (Lv - 1))).
            if (isRedPuppetStrike && atkUnit.hp > 0) {
              const remainingLivingEnemies = [0, 1, 2, 3, 4, 5]
                .map((s) => defenders[s])
                .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
              if (remainingLivingEnemies.length > 0) {
                const chosen =
                  remainingLivingEnemies[Math.floor(Math.random() * remainingLivingEnemies.length)];
                const poisonRatio = 0.6 + 0.01 * Math.max(0, skillLv - 1);
                const poisonDot = Math.max(1, Math.round(redPuppetStrikeNAtkSnapshot * poisonRatio));
                const appliedDot = applyPoisonStatus(chosen, poisonDot, 3);
                if (appliedDot > 0) {
                  poisonedTargets = [
                    { side: targetSide, slot: chosen.slot, dotDamage: appliedDot, durationTurns: 3 },
                  ];
                  poisonLogDetails.push(
                    `${getUnitLabel(targetSide, chosen.slot)} (${appliedDot} DoT/turno, 3 turni)`
                  );
                }
              }
            }

            // Reaper Seal Self-Debuff (always applies on cast, even on MISS or target K.O.):
            // Inflicts Seal on Sarutobi himself for 2 personal turns (isSelfCast prevents off-by-one decrement this turn).
            if (isReaperSeal && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'seal',
                iconType: 'seal',
                label: 'Seal (Unique Skill blocked)',
                turns: 2,
                stacksToSet: 1,
                maxStacks: 1,
                isSelfCast: true,
              });
              selfSealed = true;
            }

            // Ninjutsu Flame Secondary Effect 3 — Self-Buff Ninjutsu Shield (always applies on cast, even on MISS or target K.O.):
            // Grants 1 Ninjutsu Shield on Itachi himself for 1 personal turn (decrements at start of Itachi's next turn).
            if (isNinjutsuFlame && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'ninjutsu-shield',
                iconType: 'ninjutsu-shield',
                label: 'Ninjutsu Shield (Blocks next 1 Ninjutsu hit)',
                turns: 1,
                stacksToSet: 1,
                maxStacks: 1,
              });
              ninjutsuShieldApplied = true;
              ninjutsuShieldCharges = 1;
            }

            // Flame Goemon Secondary Effect 1 — Team Buff Ninjutsu Shield (always triggers on cast, independent of Hit/Miss):
            // Grants 1 Ninjutsu Shield (2 personal turns) to all living Front Row allies (slots 0..2, incl. caster),
            // falling back to all living Back Row allies (slots 3..5) if Front Row has no living allies.
            if (isFlameGoemon) {
              const frontLivingAllies = [0, 1, 2]
                .map((s) => attackers[s])
                .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
              const shieldTargets =
                frontLivingAllies.length > 0
                  ? frontLivingAllies
                  : [3, 4, 5]
                      .map((s) => attackers[s])
                      .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
              if (shieldTargets.length > 0) {
                for (const ally of shieldTargets) {
                  applyStatusEffect(ally, {
                    id: 'ninjutsu-shield',
                    iconType: 'ninjutsu-shield',
                    label: 'Ninjutsu Shield (Blocks next 1 Ninjutsu hit)',
                    turns: 2,
                    stacksToSet: 1,
                    maxStacks: 1,
                  });
                }
                ninjutsuShieldApplied = true;
                ninjutsuShieldCharges = 1;
              }
            }

            // Flame Goemon Secondary Effect 2 — Team Debuff Burn (single 20% roll, independent of Hit/Miss):
            // Inflicts Burn for 2 personal turns on all living enemies remaining on field (50% of caster effective N.ATK snapshot).
            if (isFlameGoemon && Math.random() < 0.2) {
              const burnDot = Math.max(1, Math.round(flameGoemonNAtkSnapshot * 0.5));
              let burnedAny = false;
              for (let eSlot = 0; eSlot < 6; eSlot++) {
                const livingEnemy = defenders[eSlot];
                if (!livingEnemy || livingEnemy.hp <= 0) continue;
                applyStatusEffect(livingEnemy, {
                  id: 'burn',
                  iconType: 'burn',
                  label: `Burn (${burnDot} DoT/turno)`,
                  turns: 2,
                  isDot: true,
                  dotDamage: burnDot,
                });
                burnedAny = true;
              }
              if (burnedAny) {
                teamBurnInflicted = true;
              }
            }

            // C2 Effect 2 — Team Debuff Burn (100% on cast, independent of Hit/Miss):
            // Inflicts Burn for 2 personal turns on ALL remaining living enemies (Front + Back Row),
            // snapshot damage = Math.round(effectiveNAtk * 0.30) fixed (no level scaling).
            if (isC2) {
              const burnDot = Math.max(1, Math.round(c2NAtkSnapshot * 0.3));
              let burnedCount = 0;
              for (let eSlot = 0; eSlot < 6; eSlot++) {
                const livingEnemy = defenders[eSlot];
                if (!livingEnemy || livingEnemy.hp <= 0) continue;
                applyStatusEffect(livingEnemy, {
                  id: 'burn',
                  iconType: 'burn',
                  label: `Burn (${burnDot} DoT/turno)`,
                  turns: 2,
                  isDot: true,
                  dotDamage: burnDot,
                });
                burnedCount += 1;
              }
              if (burnedCount > 0) {
                c2BurnAppliedCount = burnedCount;
                c2BurnDotAmount = burnDot;
                teamBurnInflicted = true;
              }
            }

            // Great Waterfall Team Debuff: single independent 20% roll for all living enemies (2 personal turns Weakness)
            if (isGreatWaterfall && Math.random() < 0.2) {
              let appliedAny = false;
              for (let eSlot = 0; eSlot < 6; eSlot++) {
                const livingEnemy = defenders[eSlot];
                if (!livingEnemy || livingEnemy.hp <= 0) continue;
                applyStatusEffect(livingEnemy, {
                  id: 'weakness',
                  iconType: 'weakness',
                  label: 'Weakness (-15% T.ATK, N.ATK, T.DEF)',
                  turns: 2,
                  stacksToSet: 1,
                  maxStacks: 1,
                  isSelfCast: false,
                });
                appliedAny = true;
              }
              if (appliedAny) {
                weaknessInflicted = true;
              }
            }

            // Shark Bullet Team Debuff: single independent 75% roll for all remaining living enemies (1 personal turn Weakness)
            if (isSharkBullet && Math.random() < 0.75) {
              let appliedAny = false;
              for (let eSlot = 0; eSlot < 6; eSlot++) {
                const livingEnemy = defenders[eSlot];
                if (!livingEnemy || livingEnemy.hp <= 0) continue;
                applyStatusEffect(livingEnemy, {
                  id: 'weakness',
                  iconType: 'weakness',
                  label: 'Weakness (-15% T.ATK, N.ATK, T.DEF)',
                  turns: 1,
                  stacksToSet: 1,
                  maxStacks: 1,
                  isSelfCast: false,
                });
                appliedAny = true;
              }
              if (appliedAny) {
                weaknessInflicted = true;
              }
            }

            if (isDeathMirror && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 3 Taijutsu hits)',
                turns: 3,
                stacksToSet: 3,
                maxStacks: 3,
              });
              iceShieldApplied = true;
              iceShieldCharges = 3;
            } else if (isMirrorIce && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 1 Taijutsu hit)',
                turns: 2,
                stacksToSet: 1,
                maxStacks: 1,
              });
              iceShieldApplied = true;
              iceShieldCharges = 1;
            } else if (isTaijutsuPunch && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 1 Taijutsu hit)',
                turns: 1,
                stacksToSet: 1,
                maxStacks: 1,
              });
              iceShieldApplied = true;
              iceShieldCharges = 1;
            } else if (isEdoSeal && atkUnit.hp > 0) {
              // Edo Seal Self-Buffs (always active on cast, independent of Hit/Miss):
              // 2 Taijutsu Shields (1 personal turn) + 1 Ninjutsu Shield (1 personal turn)
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 2 Taijutsu hits)',
                turns: 1,
                stacksToSet: 2,
                maxStacks: 2,
              });
              iceShieldApplied = true;
              iceShieldCharges = 2;
              applyStatusEffect(atkUnit, {
                id: 'ninjutsu-shield',
                iconType: 'ninjutsu-shield',
                label: 'Ninjutsu Shield (Blocks next 1 Ninjutsu hit)',
                turns: 1,
                stacksToSet: 1,
                maxStacks: 1,
              });
              ninjutsuShieldApplied = true;
              ninjutsuShieldCharges = 1;
            } else if (isGreatCursedSand && atkUnit.hp > 0) {
              // 1. Self-Buff: 1 Taijutsu Shield (4 personal turns)
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 1 Taijutsu hit)',
                turns: 4,
                stacksToSet: 1,
                maxStacks: 1,
              });
              iceShieldApplied = true;
              iceShieldCharges = 1;
              // 2. Self-Buff: Absorb Armor = round(maxHp * (0.25 + 0.02 * (Lv - 1)))
              const absorbFactor = getCursedSandAbsorbFactor(skillLv);
              const gainedArmor = applyAbsorbArmor(atkUnit, absorbFactor);
              if (gainedArmor > 0) {
                absorbAdded = gainedArmor;
              }
              // 3. Team Buff (always on cast, independent of enemy MISS!):
              //    Single fixed 80% roll for the whole team -> 1 Ninjutsu Shield (3 personal turns) on all living allies including caster
              if (Math.random() < 0.8) {
                let shieldedAllies = 0;
                for (let allySlot = 0; allySlot < attackers.length; allySlot++) {
                  const ally = attackers[allySlot];
                  if (!ally || ally.hp <= 0) continue;
                  applyStatusEffect(ally, {
                    id: 'ninjutsu-shield',
                    iconType: 'ninjutsu-shield',
                    label: 'Ninjutsu Shield (Blocks next 1 Ninjutsu hit)',
                    turns: 3,
                    stacksToSet: 1,
                    maxStacks: 1,
                  });
                  shieldedAllies += 1;
                }
                teamNinjutsuShieldOutcome = { triggered: true, count: shieldedAllies };
                if (shieldedAllies > 0) {
                  ninjutsuShieldApplied = true;
                  ninjutsuShieldCharges = 1;
                }
              } else {
                teamNinjutsuShieldOutcome = { triggered: false, count: 0 };
              }
            } else if (isCursedSand && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 1 Taijutsu hit)',
                turns: 4,
                stacksToSet: 1,
                maxStacks: 1,
              });
              iceShieldApplied = true;
              iceShieldCharges = 1;
              const absorbFactor = getCursedSandAbsorbFactor(skillLv);
              const gainedArmor = applyAbsorbArmor(atkUnit, absorbFactor);
              if (gainedArmor > 0) {
                absorbAdded = gainedArmor;
              }
            } else if (isSandStorm && atkUnit.hp > 0) {
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 3 Taijutsu hits)',
                turns: 2,
                stacksToSet: 3,
                maxStacks: 3,
              });
              iceShieldApplied = true;
              iceShieldCharges = 3;
            } else if (isBoneDance && atkUnit.hp > 0) {
              // Bone Dance Self-Buffs (always active on cast if caster survived, independent of MISS!):
              // 1. 1 charge of Taijutsu Reflect for 2 personal turns
              applyStatusEffect(atkUnit, {
                id: 'taijutsu-reflect',
                iconType: 'taijutsu-reflect',
                label: 'Reflect (Riflette il prossimo attacco Taijutsu)',
                turns: 2,
                stacksToSet: 1,
                maxStacks: 3,
              });
              reflectApplied = true;
              reflectCharges = 1;
              // 2. Heal Buff for 2 personal turns: 10% of caster's battle Max HP (fixed across skill levels)
              const boneHeal = Math.max(1, Math.round(atkUnit.maxHp * 0.1));
              applyStatusEffect(atkUnit, {
                id: 'heal-buff',
                iconType: 'heal-buff',
                label: `Heal Buff (+${boneHeal} HP/turno)`,
                turns: 2,
                isHot: true,
                hotHeal: boneHeal,
              });
              healBuffPerTurn = boneHeal;
            } else if (isFiercePierce && atkUnit.hp > 0) {
              // Fierce Pierce Self-Buff (always active on cast if caster survived, independent of MISS!):
              // 3 charges of Taijutsu Shield for 2 personal turns
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 3 Taijutsu hits)',
                turns: 2,
                stacksToSet: 3,
                maxStacks: 3,
              });
              iceShieldApplied = true;
              iceShieldCharges = 3;
            } else if (isRockWall && atkUnit.hp > 0) {
              // Rock Wall Self-Buff (always active on cast if caster survived, independent of MISS!):
              // 2 charges of Taijutsu Shield for 2 personal turns
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 2 Taijutsu hits)',
                turns: 2,
                stacksToSet: 2,
                maxStacks: 2,
              });
              iceShieldApplied = true;
              iceShieldCharges = 2;
            } else if (isPoisonHands && atkUnit.hp > 0) {
              // Poison Hands Effect 3 — Self-Buff Taijutsu Shield (always active on cast, independent of MISS!):
              // 2 charges of Taijutsu Shield for 2 personal turns (stack x2 in FIFO, coexists with Ninjutsu Shield & Reflect).
              applyStatusEffect(atkUnit, {
                id: 'ice-shield',
                iconType: 'ice-shield',
                label: 'Taijutsu Shield (Blocks next 2 Taijutsu hits)',
                turns: 2,
                stacksToSet: 2,
                maxStacks: 2,
              });
              iceShieldApplied = true;
              iceShieldCharges = 2;
            }

            if (isHealingPrinciple && atkUnit.hp > 0) {
              // Healing Principle Secondary Effects — ALWAYS active on cast (independent of MISS!),
              // provided Sakura III survives any Taijutsu Reflect damage, in EXACT order:
              // 1) Selective Cleanse (Burn, Weakness, Poison, Shock ONLY) on ALL living allies (incl. Sakura III)
              const livingAllies = attackers.filter(
                (u): u is BattleUnit => Boolean(u && u.hp > 0)
              );
              const cleanedList: { side: 'player' | 'enemy'; slot: number; removed: string[] }[] = [];
              for (const ally of livingAllies) {
                const removed = cleanseUnitStatuses(ally, ['burn', 'weakness', 'poison', 'shock']);
                if (removed.length > 0) {
                  cleanedList.push({ side, slot: ally.slot, removed });
                  const allyLabel = getUnitLabel(side, ally.slot);
                  const verb = removed.length === 1 ? 'rimosso' : 'rimossi';
                  cleansedLogDetails.push(`${allyLabel} (${verb} ${removed.join(', ')})`);
                }
              }
              if (cleanedList.length > 0) {
                cleansedTargets = cleanedList;
              }

              // 2) Instant Self-Heal on Sakura III using post-Cleanse effective N.ATK (100% + 2%/lv, HP only, Wound -50%)
              const postCleanseNAtkEff = getUnitFinalNAtk(atkUnit);
              const healMult = 1.0 + 0.02 * Math.max(0, skillLv - 1);
              const baseHealSnapshot = Math.max(1, Math.round(postCleanseNAtkEff * healMult));
              const { healAmount: finalSelfHeal, reducedByWound } = applyWoundHealModifier(
                atkUnit,
                baseHealSnapshot
              );
              atkUnit.hp = Math.min(atkUnit.maxHp, atkUnit.hp + finalSelfHeal);
              selfHeal = {
                side,
                slot: atkUnit.slot,
                healAmount: finalSelfHeal,
                hpAfter: atkUnit.hp,
                reducedByWound,
              };

              // 3) Heal Buff (1 personal turn, same post-Cleanse N.ATK_eff snapshot) on ALL living allies (incl. Sakura III)
              const hbTargets: { side: 'player' | 'enemy'; slot: number; healPerTurn: number }[] = [];
              for (const ally of livingAllies) {
                applyStatusEffect(ally, {
                  id: 'heal-buff',
                  iconType: 'heal-buff',
                  label: `Heal Buff (+${baseHealSnapshot} HP/turno)`,
                  turns: 1,
                  isHot: true,
                  hotHeal: baseHealSnapshot,
                });
                hbTargets.push({ side, slot: ally.slot, healPerTurn: baseHealSnapshot });
              }
              if (hbTargets.length > 0) {
                healBuffPerTurn = baseHealSnapshot;
                healBuffDurationTurns = 1;
                healBuffTargets = hbTargets;
              }

              // 4) Self-Buff Ninjutsu Shield (1 charge, 2 personal turns, FIFO Math.max)
              applyStatusEffect(atkUnit, {
                id: 'ninjutsu-shield',
                iconType: 'ninjutsu-shield',
                label: 'Ninjutsu Shield (Blocks next 1 Ninjutsu hit)',
                turns: 2,
                stacksToSet: 1,
                maxStacks: 99,
              });
              ninjutsuShieldApplied = true;
              ninjutsuShieldCharges = 1;
              ninjutsuShieldSelfPopup = { side, slot: atkUnit.slot, charges: 1 };

              const selfHealWoundTag = reducedByWound ? ' (Wound -50%)' : '';
              healingPrincipleLogDetail = `Cura Self +${finalSelfHeal} HP${selfHealWoundTag} · Heal Buff +${baseHealSnapshot} HP/turno (1 turno) a ${hbTargets.length} alleat${
                hbTargets.length === 1 ? 'o' : 'i'
              } · +1 Ninjutsu Shield (2 turni)`;
            }

            if (isHealingHands) {
              const healBase = uniqueCfg.healBase ?? 50;
              const healPerLevel = uniqueCfg.healPerLevel ?? 5;
              const healPerTurn = healBase + healPerLevel * Math.max(0, skillLv - 1);
              for (const ally of attackers) {
                if (!ally || ally.hp <= 0) continue;
                applyStatusEffect(ally, {
                  id: 'heal-buff',
                  iconType: 'heal-buff',
                  label: `Heal Buff (+${healPerTurn} HP/turno)`,
                  turns: 2,
                  isHot: true,
                  hotHeal: healPerTurn,
                });
              }
            }
            if (isAdvancedHealing) {
              // Advanced Healing Secondary Effect 1 — Team Heal Buff (always active on cast, independent of MISS!):
              // Applies Heal Buff (300 + 150*(Lv-1) HP/turno) for 2 personal turns to all living allies (incl. Tsunade).
              const healBase = uniqueCfg.healBase ?? 300;
              const healPerLevel = uniqueCfg.healPerLevel ?? 150;
              const healPerTurn = healBase + healPerLevel * Math.max(0, skillLv - 1);
              let healedAnyAlly = false;
              for (const ally of attackers) {
                if (!ally || ally.hp <= 0) continue;
                applyStatusEffect(ally, {
                  id: 'heal-buff',
                  iconType: 'heal-buff',
                  label: `Heal Buff (+${healPerTurn} HP/turno)`,
                  turns: 2,
                  isHot: true,
                  hotHeal: healPerTurn,
                });
                healedAnyAlly = true;
              }
              if (healedAnyAlly) {
                healBuffPerTurn = healPerTurn;
              }

              // Advanced Healing Secondary Effect 2 — Selective Cleanse (Burn, Weakness, Poison & Shock ONLY, always active on cast):
              // Targets all living Front Row allies (slots 0..2, incl. Tsunade if in front),
              // falling back to all living Back Row allies (slots 3..5) if Front Row has no living allies.
              const frontLivingAllies = [0, 1, 2]
                .map((s) => attackers[s])
                .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
              const cleanseTargets =
                frontLivingAllies.length > 0
                  ? frontLivingAllies
                  : [3, 4, 5]
                      .map((s) => attackers[s])
                      .filter((u): u is BattleUnit => Boolean(u && u.hp > 0));
              const cleanedList: { side: 'player' | 'enemy'; slot: number; removed: string[] }[] = [];
              for (const ally of cleanseTargets) {
                const removed = cleanseUnitStatuses(ally, ['burn', 'weakness', 'poison', 'shock']);
                if (removed.length > 0) {
                  cleanedList.push({ side, slot: ally.slot, removed });
                  const allyLabel = getUnitLabel(side, ally.slot);
                  const verb = removed.length === 1 ? 'rimosso' : 'rimossi';
                  cleansedLogDetails.push(`${allyLabel} (${verb} ${removed.join(', ')})`);
                }
              }
              if (cleanedList.length > 0) {
                cleansedTargets = cleanedList;
              }
            }
            if (isLoseControl && atkUnit.hp > 0) {
              const dodgeBoost = 100 + Math.max(0, skillLv - 1) * 3;
              applyStatusEffect(atkUnit, {
                id: 'sharingan-dodge',
                iconType: 'sharingan-dodge',
                label: `Lose Control (Dodge +${dodgeBoost})`,
                turns: 2,
                stacksToSet: 1,
                maxStacks: 1,
                isSelfCast: true,
                dodgeBonus: dodgeBoost,
              });
            }
            if (isSharinganFlameShuriken && atkUnit.hp > 0) {
              const dodgeBoost = 15 + Math.max(0, skillLv - 1);
              applyStatusEffect(atkUnit, {
                id: 'sharingan-dodge',
                iconType: 'sharingan-dodge',
                label: `Sharingan (Dodge +${dodgeBoost})`,
                turns: 2,
                stacksToSet: 1,
                maxStacks: 1,
                isSelfCast: true,
                dodgeBonus: dodgeBoost,
              });
            }
            if (isBarrierUnique) {
              for (const ally of attackers) {
                if (!ally || ally.hp <= 0) continue;
                applyStatusEffect(ally, {
                  id: 'shield-buff',
                  iconType: 'shield-buff',
                  label: 'Guard Barrier (+15% DEF)',
                  turns: 2,
                  isSelfCast: ally.slot === atkUnit.slot,
                });
              }
            }
          } else {
            // Enemy Unique Skill
            const isEnemyZabuza = atkUnit.enemyKey === 'zabuza';
            skillName = isEnemyZabuza ? 'Great Waterfall' : `${atkUnit.name} Arte Segreta`;
            const mult = 1.1;
            const atkTipo = getAttackStatByType(atkUnit, damageType) * mult;
            const targetSlots = isEnemyZabuza
              ? (() => {
                  const frontAlive = [0, 1, 2].filter((s) => defenders[s] && defenders[s]!.hp > 0);
                  return frontAlive.length > 0
                    ? frontAlive
                    : [3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0);
                })()
              : atkUnit.slot === 0
                ? [0, 1, 2, 3, 4, 5].filter((s) => defenders[s] && defenders[s]!.hp > 0)
                : (() => {
                    const s = pickOpponentTargetSlot(slot, defenders);
                    return s !== null ? [s] : [];
                  })();
            for (const tSlot of targetSlots) {
              if (atkUnit.hp <= 0) break;
              const defUnit = defenders[tSlot];
              if (!defUnit || defUnit.hp <= 0) continue;
              const res = resolveAttackStep(atkUnit, defUnit, atkTipo, damageType);
              const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(
                defUnit,
                res.damage
              );
              if (defUnit.hp > 0 && !res.missed && !res.reflected && !kamuiNegated) {
                if (atkUnit.enemyKey === 'itachi') {
                  applyStatusEffect(defUnit, {
                    id: 'genjutsu',
                    iconType: 'genjutsu',
                    label: 'Genjutsu (-15% Hit)',
                    turns: 2,
                  });
                } else if (atkUnit.enemyKey === 'orochimaru') {
                  applyStatusEffect(defUnit, {
                    id: 'def-down',
                    iconType: 'def-down',
                    label: 'DEF Down (-20% DEF)',
                    turns: 2,
                  });
                }
              }
              hits.push({
                targetSide,
                targetSlot: tSlot,
                damage: hpDamage,
                absorbedDamage,
                missed: res.missed,
                isCrit: res.isCrit,
                shieldBlocked: res.shieldBlocked,
                shieldBlockType: res.shieldBlockType,
                reflected: res.reflected,
                reflectedDamage: res.reflectedDamage,
                kamuiNegated,
                targetHpAfter: defUnit.hp,
                targetAbsorbAfter: defUnit.absorbArmor,
                targetAbsorbMaxAfter: defUnit.absorbMax,
                killed: defUnit.hp === 0,
              });
              if (res.reflected && (res.reflectedDamage ?? 0) > 0) {
                const attackerDied = applyReflectedDamageToAttacker(
                  res.reflectedDamage!,
                  targetSide,
                  tSlot,
                  res.isCrit
                );
                if (attackerDied) break;
              }
            }
            if (isEnemyZabuza && atkUnit.hp > 0 && Math.random() < 0.2) {
              let appliedAny = false;
              for (let eSlot = 0; eSlot < 6; eSlot++) {
                const livingEnemy = defenders[eSlot];
                if (!livingEnemy || livingEnemy.hp <= 0) continue;
                applyStatusEffect(livingEnemy, {
                  id: 'weakness',
                  iconType: 'weakness',
                  label: 'Weakness (-15% T.ATK, N.ATK, T.DEF)',
                  turns: 2,
                  stacksToSet: 1,
                  maxStacks: 1,
                  isSelfCast: false,
                });
                appliedAny = true;
              }
              if (appliedAny) {
                weaknessInflicted = true;
              }
            }
          }
        } else if (canCastActive && atkUnit.activeSkill) {
          actionType = 'active';
          const actSkill = atkUnit.activeSkill;
          skillName = actSkill.name;
          damageType = actSkill.damageType;
          atkUnit.chakra = Math.max(0, atkUnit.chakra - actSkill.chakraCost);

          const mult =
            actSkill.baseMultiplier !== undefined || actSkill.multiplierPerLevel !== undefined
              ? getActiveSkillDamageMultiplier(actSkill, actSkill.level)
              : getSkillDamagePct(actSkill.baseDmgPct, actSkill.level) / 100;
          const atkTipo = getAttackStatByType(atkUnit, damageType) * mult;
          const targetSlots = pickActiveSkillTargetSlots(actSkill, slot, defenders);

          for (const tSlot of targetSlots) {
            if (atkUnit.hp <= 0) break;
            const defUnit = defenders[tSlot];
            if (!defUnit || defUnit.hp <= 0) continue;
            const res = resolveAttackStep(atkUnit, defUnit, atkTipo, damageType);
            const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(
              defUnit,
              res.damage
            );
            if (defUnit.hp > 0 && !res.missed && !res.reflected && !kamuiNegated) {
              if (
                actSkill.secondaryEffect?.type === 'burn' &&
                actSkill.secondaryEffect.trigger === 'on-hit'
              ) {
                const burnRatio =
                  getActiveSkillBurnRatio(actSkill, actSkill.level) ??
                  actSkill.secondaryEffect.baseRatio;
                const burnDot = Math.max(1, Math.round(getUnitFinalNAtk(atkUnit) * burnRatio));
                const burnTurns = actSkill.secondaryEffect.durationTurns;
                applyStatusEffect(defUnit, {
                  id: 'burn',
                  iconType: 'burn',
                  label: `Burn (${burnDot} DoT/turno)`,
                  turns: burnTurns,
                  isDot: true,
                  dotDamage: burnDot,
                });
                activeBurnAppliedCount += 1;
                activeBurnDotAmount = burnDot;
                activeBurnDurationTurns = burnTurns;
              } else if (actSkill.id === 'act-fireball') {
                const burnDot = Math.max(1, Math.round(getUnitFinalNAtk(atkUnit) * 0.2));
                applyStatusEffect(defUnit, {
                  id: 'burn',
                  iconType: 'burn',
                  label: `Burn (${burnDot} DoT/turno)`,
                  turns: 2,
                  isDot: true,
                  dotDamage: burnDot,
                });
                activeBurnAppliedCount += 1;
                activeBurnDotAmount = burnDot;
                activeBurnDurationTurns = 2;
              } else if (actSkill.id === 'act-rasengan') {
                applyStatusEffect(defUnit, {
                  id: 'def-down',
                  iconType: 'def-down',
                  label: 'Guard Break (-20% DEF)',
                  turns: 2,
                });
              } else if (actSkill.id === 'act-tsukuyomi-echo') {
                applyStatusEffect(defUnit, {
                  id: 'genjutsu',
                  iconType: 'genjutsu',
                  label: 'Genjutsu (-15% Hit)',
                  turns: 1,
                });
              }
            }
            hits.push({
              targetSide,
              targetSlot: tSlot,
              damage: hpDamage,
              absorbedDamage,
              missed: res.missed,
              isCrit: res.isCrit,
              shieldBlocked: res.shieldBlocked,
              shieldBlockType: res.shieldBlockType,
              reflected: res.reflected,
              reflectedDamage: res.reflectedDamage,
              kamuiNegated,
              targetHpAfter: defUnit.hp,
              targetAbsorbAfter: defUnit.absorbArmor,
              targetAbsorbMaxAfter: defUnit.absorbMax,
              killed: defUnit.hp === 0,
            });
            if (res.reflected && (res.reflectedDamage ?? 0) > 0) {
              const attackerDied = applyReflectedDamageToAttacker(
                res.reflectedDamage!,
                targetSide,
                tSlot,
                res.isCrit
              );
              if (attackerDied) break;
            }
          }
          if (
            actSkill.secondaryEffect?.type === 'curse-mark-roll' &&
            actSkill.secondaryEffect.trigger === 'on-cast'
          ) {
            const posChance = actSkill.secondaryEffect.positiveChance;
            const outcomes: {
              side: 'player' | 'enemy';
              slot: number;
              kind: 'positive' | 'negative';
              stacks: number;
              cancelledOpposite: boolean;
            }[] = [];
            for (let allySlot = 0; allySlot < attackers.length; allySlot++) {
              const ally = attackers[allySlot];
              if (!ally || ally.hp <= 0) continue;
              const rolledKind: 'positive' | 'negative' =
                Math.random() < posChance ? 'positive' : 'negative';
              const applied = applyCurseMarkStatus(ally, rolledKind);
              if (!applied) continue;
              outcomes.push({
                side,
                slot: allySlot,
                kind: applied.kind,
                stacks: applied.stacks,
                cancelledOpposite: applied.cancelledOpposite,
              });
              const allyLabel = getUnitLabel(side, allySlot);
              if (applied.kind === 'positive') {
                const bonusPct = Math.round((Math.pow(1.3, applied.stacks) - 1) * 100);
                curseMarkLogDetails.push(
                  `${allyLabel}: Positive Curse Mark x${applied.stacks} (+${bonusPct}% N.ATK${
                    applied.cancelledOpposite ? ', annulla Negative' : ''
                  })`
                );
              } else {
                curseMarkLogDetails.push(
                  `${allyLabel}: Negative Curse Mark (-30% N.ATK${
                    applied.cancelledOpposite ? ', annulla Positive' : ''
                  })`
                );
              }
            }
            if (outcomes.length > 0) {
              curseMarkOutcomes = outcomes;
            }
          }
          if (
            actSkill.secondaryEffect?.type === 'self-sacrifice' &&
            actSkill.secondaryEffect.trigger === 'on-cast'
          ) {
            casterSacrificed = true;
            // Absolute self-sacrifice (C0 Dragon): always kills caster immediately regardless of Miss/Shields/Absorb/Reflect.
            // Does not push a damage HitResult on caster, so 'after-damage-taken' will never trigger on caster.
            atkUnit.hp = 0;
            atkUnit.absorbArmor = 0;
            atkUnit.absorbMax = 0;
            atkUnit.statusEffects = [];
            atkUnit.cloneCount = 0;
            atkUnit.cloneTurnsLeft = 0;
          }
          if (actSkill.id === 'act-shadow-clone' && atkUnit.hp > 0) {
            applyStatusEffect(atkUnit, {
              id: 'shadow-clone',
              iconType: 'shadow-clone',
              label: 'Shadow Clone (+15% Base T.ATK/clone)',
              turns: 2,
              maxStacks: 5,
              isSelfCast: true,
            });
            const updatedClone = atkUnit.statusEffects.find((e) => e.id === 'shadow-clone');
            if (updatedClone) {
              atkUnit.cloneCount = updatedClone.stacks;
              atkUnit.cloneTurnsLeft = updatedClone.turnsLeft;
            }
          }
        } else {
          // Normal Attack: always Taijutsu (T.ATK vs T.DEF), targets exact same row & column first
          actionType = 'normal';
          damageType = 'Taijutsu';
          const targetSlot = pickNormalAttackTargetSlot(slot, defenders);
          if (targetSlot !== null) {
            const defUnit = defenders[targetSlot]!;
            const atkTipo = getAttackStatByType(atkUnit, 'Taijutsu');
            const res = resolveAttackStep(atkUnit, defUnit, atkTipo, 'Taijutsu');
            const { absorbedDamage, hpDamage, kamuiNegated } = applyDamageWithAbsorb(
              defUnit,
              res.damage
            );
            hits.push({
              targetSide,
              targetSlot,
              damage: hpDamage,
              absorbedDamage,
              missed: res.missed,
              isCrit: res.isCrit,
              shieldBlocked: res.shieldBlocked,
              shieldBlockType: res.shieldBlockType,
              reflected: res.reflected,
              reflectedDamage: res.reflectedDamage,
              kamuiNegated,
              targetHpAfter: defUnit.hp,
              targetAbsorbAfter: defUnit.absorbArmor,
              targetAbsorbMaxAfter: defUnit.absorbMax,
              killed: defUnit.hp === 0,
            });
            if (res.reflected && (res.reflectedDamage ?? 0) > 0) {
              applyReflectedDamageToAttacker(
                res.reflectedDamage!,
                targetSide,
                targetSlot,
                res.isCrit
              );
            }
          }
        }

        const wrathAfterCast = atkUnit.wrath;
        const chakraAfterCast = atkUnit.chakra;

        const atkName = getUnitLabel(side, slot);
        const eventLogs: BattleLogEntry[] = [];
        if (actionType === 'stun') {
          eventLogs.push({
            id: `log-${++logSeq}`,
            round,
            text: `${atkName} è Stunnato e salta l'azione (+40 Wrath)`,
            tone: 'stun',
          });
        } else {
          const actionLabel =
            actionType === 'unique'
              ? `${skillName ?? 'Unique'} [Unique]`
              : actionType === 'active'
                ? `${skillName ?? 'Active'} [Active]`
                : 'Attacco Normale';
          const primaryTargetHits = hits.filter((h) => !h.isReflectDamage);
          const hitPart =
            primaryTargetHits.length > 0
              ? primaryTargetHits.map(formatHitSummary).join(' · ')
              : 'Nessun bersaglio';
          const buffParts: string[] = [];
          if (iceShieldApplied) buffParts.push(`+${iceShieldCharges ?? 1} Taijutsu Shield`);
          if (teamNinjutsuShieldOutcome) {
            if (teamNinjutsuShieldOutcome.triggered) {
              buffParts.push(
                `Team Ninjutsu Shield 80% OK (+1 ×${teamNinjutsuShieldOutcome.count} alleat${
                  teamNinjutsuShieldOutcome.count === 1 ? 'o' : 'i'
                }, 3 turni)`
              );
            } else {
              buffParts.push('Team Ninjutsu Shield 80% fallito');
            }
          } else if (ninjutsuShieldApplied) {
            buffParts.push(`+${ninjutsuShieldCharges ?? 1} Ninjutsu Shield`);
          }
          if (reflectApplied) buffParts.push(`+${reflectCharges ?? 1} Reflect (2 turni)`);
          if (explosiveTagsTargets && explosiveTagsTargets > 0) {
            buffParts.push(
              `Explosive Tags (${explosiveTagsTargets} bersagl${explosiveTagsTargets === 1 ? 'io' : 'i'}, 2 turni)`
            );
          }
          if (c2BurnAppliedCount > 0) {
            buffParts.push(`Burn ${c2BurnDotAmount}/turno (2 turni ×${c2BurnAppliedCount})`);
          } else if (teamBurnInflicted) {
            buffParts.push('Burn (2 turni)');
          }
          if (activeBurnAppliedCount > 0) {
            buffParts.push(
              `Burn ${activeBurnDotAmount}/turno (${activeBurnDurationTurns} ${activeBurnDurationTurns === 1 ? 'turno' : 'turni'} ×${activeBurnAppliedCount})`
            );
          }
          if (absorbAdded && absorbAdded > 0) buffParts.push(`Absorb +${absorbAdded} Armor`);
          if (stunnedTargets && stunnedTargets > 0) buffParts.push(`${stunnedTargets} Stun`);
          if (sealedTargets && sealedTargets > 0) {
            buffParts.push(selfSealed ? `${sealedTargets} Seal (3T)` : `${sealedTargets} Seal (2T)`);
          }
          if (woundedTargets && woundedTargets > 0) {
            buffParts.push(
              `Wound (${woundedTargets} bersagl${woundedTargets === 1 ? 'io' : 'i'}, 3 turni)`
            );
          }
          if (poisonedTargets && poisonedTargets.length > 0) {
            const pDur = poisonedTargets[0].durationTurns;
            const pCountSuffix = poisonedTargets.length > 1 ? ` ×${poisonedTargets.length}` : '';
            buffParts.push(
              `Poison ${poisonedTargets[0].dotDamage}/turno (${pDur} ${pDur === 1 ? 'turno' : 'turni'}${pCountSuffix})`
            );
          }
          if (shockedTargets && shockedTargets.length > 0) {
            const sDur = shockedTargets[0].durationTurns;
            const sCountSuffix = shockedTargets.length > 1 ? ` ×${shockedTargets.length}` : '';
            buffParts.push(
              `Shock ${shockedTargets[0].dotDamage}/turno (${sDur} ${sDur === 1 ? 'turno' : 'turni'}${sCountSuffix})`
            );
          }
          if (selfSealed) buffParts.push('Self-Seal (2T)');
          if (uniqueBlockedBySeal) buffParts.push('Seal: Unique bloccata');
          if (weaknessInflicted) buffParts.push('Weakness -15%');
          if (summonedClones && summonedClones > 0) buffParts.push(`+${summonedClones} Cloni`);
          if (allyClonesGranted && allyClonesGranted > 0) buffParts.push(`+1 Clone x${allyClonesGranted}`);
          if (selfHeal && selfHeal.healAmount > 0) {
            buffParts.push(
              `Self-Heal +${selfHeal.healAmount} HP${selfHeal.reducedByWound ? ' (Wound -50%)' : ''}`
            );
          }
          if (healBuffPerTurn && healBuffPerTurn > 0) {
            const hbTurns = healBuffDurationTurns ?? 2;
            buffParts.push(
              `Heal Buff +${healBuffPerTurn} HP/turno (${hbTurns} ${hbTurns === 1 ? 'turno' : 'turni'})`
            );
          }
          if (cleansedTargets && cleansedTargets.length > 0) {
            buffParts.push(`Cleanse (${cleansedTargets.length})`);
          }
          if (curseMarkOutcomes && curseMarkOutcomes.length > 0) {
            const posCnt = curseMarkOutcomes.filter((o) => o.kind === 'positive').length;
            const negCnt = curseMarkOutcomes.filter((o) => o.kind === 'negative').length;
            const cmSummary = [
              posCnt > 0 ? `+Curse ×${posCnt}` : '',
              negCnt > 0 ? `-Curse ×${negCnt}` : '',
            ]
              .filter(Boolean)
              .join(' / ');
            if (cmSummary) buffParts.push(`Curse Mark: ${cmSummary}`);
          }
          if (berserkTriggered) buffParts.push('BERSERK');
          if (casterSacrificed) buffParts.push('C0 SACRIFICE');
          const buffText = buffParts.length > 0 ? ` [${buffParts.join(', ')}]` : '';
          const anyAbsorb = hits.some((h) => (h.absorbedDamage ?? 0) > 0) || Boolean(absorbAdded && absorbAdded > 0);
          eventLogs.push({
            id: `log-${++logSeq}`,
            round,
            text: `${atkName} usa ${actionLabel}${buffText} → ${hitPart}`,
            tone: anyAbsorb ? 'absorb' : actionType === 'normal' ? 'attack' : 'skill',
          });
          if (casterSacrificed) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `${atkName} si sacrifica con ${skillName ?? 'C0 Dragon'}! (K.O. immediato — ignora Scudi, Absorb e Reflect)`,
              tone: 'skill',
            });
          }
          if (reflectLogEntries.length > 0) {
            eventLogs.push(...reflectLogEntries);
          }
          if (cleansedLogDetails.length > 0) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `Cleanse (${atkName}) → ${cleansedLogDetails.join(' · ')}`,
              tone: 'heal',
            });
          }
          if (healingPrincipleLogDetail) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `Healing Principle (${atkName}) → ${healingPrincipleLogDetail}`,
              tone: 'heal',
            });
          }
          if (poisonLogDetails.length > 0) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `Poison (${atkName}) → ${poisonLogDetails.join(' · ')}`,
              tone: 'dot',
            });
          }
          if (shockLogDetails.length > 0) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `Shock (${atkName}) → ${shockLogDetails.join(' · ')}`,
              tone: 'dot',
            });
          }
          if (curseMarkLogDetails.length > 0) {
            eventLogs.push({
              id: `log-${++logSeq}`,
              round,
              text: `Curse Mark (${atkName}) → ${curseMarkLogDetails.join(' · ')}`,
              tone: 'skill',
            });
          }
        }
        allLogs.push(...eventLogs);

        const attackEvent: AttackEvent = {
          kind: 'attack',
          round,
          attackerSide: side,
          attackerSlot: slot,
          attackerWrathAfterCast: wrathAfterCast,
          attackerWrathAfterTurn: wrathAfterCast,
          attackerChakraAfterCast: chakraAfterCast,
          attackerChakraAfterTurn: chakraAfterCast,
          actionType,
          isSkill: actionType === 'unique' || actionType === 'active',
          skillName,
          damageType,
          summonedClones,
          allyClonesGranted,
          weaknessInflicted,
          iceShieldApplied,
          iceShieldCharges,
          ninjutsuShieldApplied,
          ninjutsuShieldCharges,
          teamNinjutsuShieldOutcome,
          reflectApplied,
          reflectCharges,
          teamBurnInflicted,
          absorbAdded,
          stunnedTargets,
          sealedTargets,
          woundedTargets,
          poisonedTargets,
          shockedTargets,
          explosiveTagsTargets,
          selfSealed,
          uniqueBlockedBySeal: uniqueBlockedBySeal || undefined,
          berserkTriggered,
          healBuffPerTurn,
          healBuffDurationTurns,
          healBuffTargets,
          selfHeal,
          ninjutsuShieldSelfPopup,
          cleansedTargets,
          curseMarkOutcomes,
          casterSacrificed,
          attackerClonesAfter: atkUnit.cloneCount,
          attackerCloneTurnsAfter: atkUnit.cloneTurnsLeft,
          playersStatusesAfter: snapshotStatuses(playerUnits),
          enemiesStatusesAfter: snapshotStatuses(enemyUnits),
          playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
          enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
          hits,
          logEntries: eventLogs,
        };
        events.push(attackEvent);

        // Immediate victory/defeat check after Phase 2 action:
        // 1. If all opposing defenders are eliminated, battle ends immediately (no defender 'after-damage-taken').
        //    For self-sacrifice Active Skills (C0 Dragon), a 0-vs-0 double K.O. awards VICTORY to the caster's side.
        // 2. If >= 1 defender survived after a self-sacrifice, continue into defender 'after-damage-taken' triggers
        //    even if the caster was the last living ally on their team, then resolve defeat right after.
        const allDefendersDefeatedAfterAction = defenders.every((u) => !u || u.hp <= 0);
        const allPlayersDefeatedAfterAction = playerUnits.every((u) => !u || u.hp <= 0);
        const allEnemiesDefeatedAfterAction = enemyUnits.every((u) => !u || u.hp <= 0);
        if (allDefendersDefeatedAfterAction) {
          if (casterSacrificed) {
            forcedWinnerSide = side;
          }
          break;
        }
        if (!casterSacrificed && (allPlayersDefeatedAfterAction || allEnemiesDefeatedAfterAction)) {
          break;
        }

        // EQUIPMENT SPECIAL EFFECT TRIGGERS (after Phase 2 resolution, before Phase 3):
        // 1. Caster's 'after-unique-skill' or 'after-active-skill' (if caster survived; fires even if targets missed)
        // 2. Surviving directly damaged defenders' 'after-damage-taken' in slot order 0 -> 5 (even if Stunned/Sealed)
        let equipProcsThisTurn = 0;
        let battleEndedByEquip = false;
        if (actionType !== 'stun') {
          if (actionType === 'unique' && atkUnit.hp > 0) {
            const res = runEquipmentTriggerPhase(
              'after-unique-skill',
              side,
              slot,
              round,
              side,
              slot,
              null
            );
            equipProcsThisTurn += res.triggeredCount;
            if (res.battleEnded) battleEndedByEquip = true;
          } else if (actionType === 'active' && atkUnit.hp > 0) {
            const res = runEquipmentTriggerPhase(
              'after-active-skill',
              side,
              slot,
              round,
              side,
              slot,
              null
            );
            equipProcsThisTurn += res.triggeredCount;
            if (res.battleEnded) battleEndedByEquip = true;
          }

          if (!battleEndedByEquip) {
            const defenderSide: 'player' | 'enemy' = side === 'player' ? 'enemy' : 'player';
            const damagedDefenderSlotSet = new Set<number>();
            for (const h of hits) {
              if (
                h.targetSide === defenderSide &&
                !h.missed &&
                !h.shieldBlocked &&
                !h.reflected &&
                !h.kamuiNegated &&
                !h.isHeal &&
                !h.isReflectDamage &&
                (h.damage > 0 || (h.absorbedDamage ?? 0) > 0)
              ) {
                damagedDefenderSlotSet.add(h.targetSlot);
              }
            }
            const damagedDefenderSlots = Array.from(damagedDefenderSlotSet).sort((a, b) => a - b);
            const isSkillDamage = actionType === 'unique' || actionType === 'active';
            for (const dSlot of damagedDefenderSlots) {
              const defUnit = defenders[dSlot];
              if (!defUnit || defUnit.hp <= 0) continue;
              const res = runEquipmentTriggerPhase(
                'after-damage-taken',
                defenderSide,
                dSlot,
                round,
                side,
                slot,
                { side, slot },
                Boolean(casterSacrificed),
                isSkillDamage
              );
              equipProcsThisTurn += res.triggeredCount;
              if (res.battleEnded) {
                battleEndedByEquip = true;
                break;
              }
            }
          }
        }
        if (
          battleEndedByEquip ||
          playerUnits.every((u) => !u || u.hp <= 0) ||
          enemyUnits.every((u) => !u || u.hp <= 0)
        ) {
          break;
        }

        // PHASE 3 — End of personal turn of X (runs if alive, including when action was skipped due to Stun):
        // 1. Resource recovery: +40 Wrath (capped at 100); +Chakra Rec (except turn Active Skill was cast)
        if (atkUnit.hp > 0) {
          atkUnit.wrath = Math.min(MAX_WRATH, atkUnit.wrath + WRATH_PER_TURN);
        }
        if (atkUnit.hp > 0 && actionType !== 'active' && atkUnit.maxChakra > 0 && atkUnit.chakraRecovery > 0) {
          atkUnit.chakra = Math.min(atkUnit.maxChakra, atkUnit.chakra + atkUnit.chakraRecovery);
        }

        // 2. Decrement end-of-turn personal statuses (Stun, Seal, Weakness, Clones, Dodge, DEF Down, Genjutsu, Barrier).
        //    Phase 1 statuses (DoT, HoT, Taijutsu Shield, Ninjutsu Shield, Reflect) tick at start of personal turn, never here.
        //    Self-applied effects from Phase 2 or same-turn equipment procs skip decrement once via skipDecrementThisTurn.
        if (atkUnit.hp > 0) {
          atkUnit.statusEffects = atkUnit.statusEffects
            .map((eff) => {
              if (
                eff.isPermanent ||
                eff.isDot ||
                eff.isHot ||
                eff.id === 'ice-shield' ||
                eff.id === 'ninjutsu-shield' ||
                eff.id === 'taijutsu-reflect'
              ) {
                return eff;
              }
              if (eff.skipDecrementThisTurn) {
                return { ...eff, skipDecrementThisTurn: false };
              }
              return { ...eff, turnsLeft: eff.turnsLeft - 1 };
            })
            .filter((eff) => Boolean(eff.isPermanent) || eff.turnsLeft > 0);
        }

        if (!castJustSummonedClones && atkUnit.cloneTurnsLeft > 0) {
          atkUnit.cloneTurnsLeft -= 1;
          if (atkUnit.cloneTurnsLeft <= 0) {
            atkUnit.cloneTurnsLeft = 0;
            atkUnit.cloneCount = 0;
          }
        }
        const cloneEff = atkUnit.statusEffects.find((e) => e.id === 'shadow-clone');
        if (cloneEff) {
          atkUnit.cloneCount = cloneEff.stacks;
          atkUnit.cloneTurnsLeft = cloneEff.turnsLeft;
        } else {
          atkUnit.cloneCount = 0;
          atkUnit.cloneTurnsLeft = 0;
        }

        if (equipProcsThisTurn === 0) {
          attackEvent.attackerWrathAfterTurn = atkUnit.wrath;
          attackEvent.attackerChakraAfterTurn = atkUnit.chakra;
          attackEvent.attackerClonesAfter = atkUnit.cloneCount;
          attackEvent.attackerCloneTurnsAfter = atkUnit.cloneTurnsLeft;
          attackEvent.playersStatusesAfter = snapshotStatuses(playerUnits);
          attackEvent.enemiesStatusesAfter = snapshotStatuses(enemyUnits);
          attackEvent.playersAbsorbsAfter = snapshotAbsorbs(playerUnits);
          attackEvent.enemiesAbsorbsAfter = snapshotAbsorbs(enemyUnits);
        } else {
          const lastEv = events[events.length - 1];
          if (lastEv && lastEv.kind === 'equipment') {
            lastEv.endOfTurnSnapshot = {
              playersStatusesAfter: snapshotStatuses(playerUnits),
              enemiesStatusesAfter: snapshotStatuses(enemyUnits),
              playersAbsorbsAfter: snapshotAbsorbs(playerUnits),
              enemiesAbsorbsAfter: snapshotAbsorbs(enemyUnits),
              playersWrathsAfter: playerUnits.map((u) => u?.wrath ?? 0),
              enemiesWrathsAfter: enemyUnits.map((u) => u?.wrath ?? 0),
              playersChakrasAfter: playerUnits.map((u) => u?.chakra ?? 0),
              enemiesChakrasAfter: enemyUnits.map((u) => u?.chakra ?? 0),
              playersClonesAfter: playerUnits.map((u) => u?.cloneCount ?? 0),
              playersCloneTurnsAfter: playerUnits.map((u) => u?.cloneTurnsLeft ?? 0),
            };
          }
        }

      const allPlayersDefeated = playerUnits.every((u) => !u || u.hp <= 0);
      const allEnemiesDefeated = enemyUnits.every((u) => !u || u.hp <= 0);
      if (allPlayersDefeated || allEnemiesDefeated) break;
    }

    const playerAlive = playerUnits.some((u) => u && u.hp > 0);
    const enemyAlive = enemyUnits.some((u) => u && u.hp > 0);
    if (!playerAlive || !enemyAlive) break;

    // End of Round 1 passive window (after all living units finished their Round 1 personal turn, before Round 2)
    if (round === 1) {
      if (runPassiveTriggerPhase('end-of-round-1', 1)) break;
    }
  }

  const totalPlayerCards = initialPlayers.filter(Boolean).length;
  const alivePlayerCards = playerUnits.filter((u) => u && u.hp > 0).length;
  const enemyAlive = enemyUnits.some((u) => u && u.hp > 0);
  const won =
    forcedWinnerSide === 'player'
      ? true
      : forcedWinnerSide === 'enemy'
        ? false
        : !enemyAlive && alivePlayerCards > 0;

  let starsEarned = 0;
  if (won) {
    if (alivePlayerCards === totalPlayerCards) starsEarned = 3;
    else if (alivePlayerCards >= Math.ceil(totalPlayerCards / 2)) starsEarned = 2;
    else starsEarned = 1;
  }

  return {
    initialPlayers,
    initialEnemies,
    playerTotalCombat,
    enemyTotalCombat,
    firstSide,
    events,
    finalPlayersHp: playerUnits.map((u) => u?.hp ?? 0),
    finalEnemiesHp: enemyUnits.map((u) => u?.hp ?? 0),
    finalPlayersWrath: playerUnits.map((u) => u?.wrath ?? 0),
    finalEnemiesWrath: enemyUnits.map((u) => u?.wrath ?? 0),
    finalPlayersChakra: playerUnits.map((u) => u?.chakra ?? 0),
    finalEnemiesChakra: enemyUnits.map((u) => u?.chakra ?? 0),
    finalPlayersClones: playerUnits.map((u) => u?.cloneCount ?? 0),
    finalPlayersCloneTurns: playerUnits.map((u) => u?.cloneTurnsLeft ?? 0),
    finalPlayersStatuses: snapshotStatuses(playerUnits),
    finalEnemiesStatuses: snapshotStatuses(enemyUnits),
    finalPlayersAbsorbs: snapshotAbsorbs(playerUnits),
    finalEnemiesAbsorbs: snapshotAbsorbs(enemyUnits),
    allLogs,
    won,
    starsEarned,
    finalRound,
  };
}

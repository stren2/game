import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Pickaxe,
  ScrollText,
  Star,
  Swords,
  X,
} from 'lucide-react';
import { resolveDungeonEnemyNinja } from '../../data/trainData';
import { EXP_BOOK_BY_ID, formatExpNumber } from '../../data/expBooksData';
import {
  GAMABUNTA_ARENA_BG_URL,
  GamabuntaBookReward,
  rollGamabuntaRewards,
} from '../../data/gamabuntaEventData';
import { getChakraStoneById } from '../../data/skillsData';
import { DamageType, GameState, Ninja } from '../../types/game';
import { ExpBookIcon } from '../artwork/ExpBookIcons';
import {
  formatSilver,
  getNinjaLevelBorderClass,
  getNinjaMaxLevel,
  getNinjaXpNeeded,
} from '../../utils/combatPower';
import { playSfx } from '../../utils/sound';
import {
  AmaterasuFlameStatusIcon,
  BloodlineStoneIcon,
  ChakraStoneIcon,
  DungeonEnemyPortrait,
  EmblemBadge,
  ExplosiveTagsStatusIcon,
  GEAR_ITEM_IMAGE_MAP,
  KamuiStatusIcon,
  NegativeCurseMarkStatusIcon,
  NinjaPortraitArt,
  OreIcon,
  PoisonStatusIcon,
  PositiveCurseMarkStatusIcon,
  ReflectStatusIcon,
  SandIcon,
  SealOfOrochimaruIcon,
  SealStatusIcon,
  ShockStatusIcon,
  ShukakuEssenceIcon,
  SilverCoinIcon,
  WoundStatusIcon,
} from '../artwork/GameArt';
import type { DungeonStageDef } from './DungeonScreen';
import {
  AbsorbSnapshot,
  BattleLogEntry,
  BattleUnit,
  HitResult,
  MAX_WRATH,
  SimulationResult,
  SnapshotStatusEffect,
  StatusIconType,
  simulateBattle,
} from '../../utils/battleEngine';

interface DungeonBattleScreenProps {
  state: GameState;
  stage: DungeonStageDef;
  onResolve: (result: {
    won: boolean;
    starsEarned: number;
    droppedCardTemplateIds: string[];
    droppedGearKeys: string[];
    droppedFragments: { ninjaId: string; amount: number }[];
    droppedItems: { itemKey: string; amount: number }[];
    droppedExpBooks?: GamabuntaBookReward[];
  }) => void;
  onClose: () => void;
}

export const DungeonBattleScreen: React.FC<DungeonBattleScreenProps> = ({
  state,
  stage,
  onResolve,
  onClose,
}) => {
  const simRef = useRef<SimulationResult | null>(null);
  if (!simRef.current) {
    simRef.current = simulateBattle(state, stage);
  }
  const isMineBattle = stage.battleMode === 'mine';
  const isHeroBattle = stage.battleMode === 'fight-the-hero';
  const isGamabuntaEvent = stage.battleMode === 'gamabunta-event';
  const isNoLootBattle = isMineBattle || isHeroBattle || isGamabuntaEvent;
  const sim = simRef.current;

  const leveledNames = useMemo(() => {
    if (!sim.won || isNoLootBattle) return [] as string[];
    const list: string[] = [];
    for (const u of sim.initialPlayers) {
      if (!u?.ninja) continue;
      const cardMaxLv = getNinjaMaxLevel(u.ninja);
      const xpNeeded = getNinjaXpNeeded(u.level, cardMaxLv);
      if (u.level < cardMaxLv && xpNeeded > 0 && (u.ninja.xp ?? 0) + stage.expReward >= xpNeeded) {
        list.push(u.name);
      }
    }
    return list;
  }, [sim, stage.expReward, isNoLootBattle]);

  const [playerHps, setPlayerHps] = useState<number[]>(() =>
    sim.initialPlayers.map((u) => u?.hp ?? 0)
  );
  const [enemyHps, setEnemyHps] = useState<number[]>(() =>
    sim.initialEnemies.map((u) => u?.hp ?? 0)
  );
  const [playerWraths, setPlayerWraths] = useState<number[]>(() =>
    sim.initialPlayers.map((u) => u?.wrath ?? 0)
  );
  const [enemyWraths, setEnemyWraths] = useState<number[]>(() =>
    sim.initialEnemies.map((u) => u?.wrath ?? 0)
  );
  const [playerChakras, setPlayerChakras] = useState<number[]>(() =>
    sim.initialPlayers.map((u) => u?.chakra ?? 0)
  );
  const [enemyChakras, setEnemyChakras] = useState<number[]>(() =>
    sim.initialEnemies.map((u) => u?.chakra ?? 0)
  );
  const [playerClones, setPlayerClones] = useState<number[]>(() =>
    sim.initialPlayers.map(() => 0)
  );
  const [playerCloneTurns, setPlayerCloneTurns] = useState<number[]>(() =>
    sim.initialPlayers.map(() => 0)
  );
  const [playerStatuses, setPlayerStatuses] = useState<SnapshotStatusEffect[][]>(() =>
    sim.initialPlayers.map(() => [])
  );
  const [enemyStatuses, setEnemyStatuses] = useState<SnapshotStatusEffect[][]>(() =>
    sim.initialEnemies.map(() => [])
  );
  const [playerAbsorbs, setPlayerAbsorbs] = useState<AbsorbSnapshot[]>(() =>
    sim.initialPlayers.map(() => ({ armor: 0, max: 0 }))
  );
  const [enemyAbsorbs, setEnemyAbsorbs] = useState<AbsorbSnapshot[]>(() =>
    sim.initialEnemies.map(() => ({ armor: 0, max: 0 }))
  );
  const [battleLogs, setBattleLogs] = useState<BattleLogEntry[]>([]);
  const [logOpen, setLogOpen] = useState(false);
  const [round, setRound] = useState(1);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [showStartBanner, setShowStartBanner] = useState(true);
  const [skillBanner, setSkillBanner] = useState<{
    attackerName: string;
    skillName: string;
    actionType: 'unique' | 'active' | 'passive' | 'equipment';
    damageType: DamageType;
    passiveSummary?: string;
    gearName?: string;
    equipmentSummary?: string;
    summonedClones?: number;
    allyClonesGranted?: number;
    weaknessInflicted?: boolean;
    iceShieldApplied?: boolean;
    iceShieldCharges?: number;
    ninjutsuShieldApplied?: boolean;
    ninjutsuShieldCharges?: number;
    teamNinjutsuShieldCount?: number;
    reflectApplied?: boolean;
    reflectCharges?: number;
    teamBurnInflicted?: boolean;
    absorbAdded?: number;
    stunnedTargets?: number;
    sealedTargets?: number;
    woundedTargets?: number;
    poisonApplied?: boolean;
    poisonTurns?: number;
    poisonCount?: number;
    shockApplied?: boolean;
    shockTurns?: number;
    shockCount?: number;
    explosiveTagsTargets?: number;
    selfSealed?: boolean;
    berserkTriggered?: boolean;
    healBuffPerTurn?: number;
    selfHealAmount?: number;
    cleansedCount?: number;
    curseMarkPosCount?: number;
    curseMarkNegCount?: number;
    casterSacrificed?: boolean;
  } | null>(null);
  const [passiveHighlight, setPassiveHighlight] = useState<{
    casterKey: string;
    skillName: string;
    summaryText: string;
    affectedKeys: string[];
  } | null>(null);
  const [equipmentHighlight, setEquipmentHighlight] = useState<{
    holderKey: string;
    gearName: string;
    effectName: string;
    summaryText: string;
    affectedKeys: string[];
  } | null>(null);
  const [finished, setFinished] = useState(false);

  // Active lunge + multi-hit impact animation state
  const [activeLunge, setActiveLunge] = useState<{
    key: string;
    dx: number;
    dy: number;
  } | null>(null);
  const [activeHits, setActiveHits] = useState<
    Record<
      string,
      {
        damage: number;
        absorbedDamage?: number;
        heal?: number;
        isHeal?: boolean;
        missed: boolean;
        isCrit: boolean;
        shieldBlocked?: boolean;
        shieldBlockType?: 'taijutsu' | 'ninjutsu';
        reflected?: boolean;
        isReflectDamage?: boolean;
        kamuiNegated?: boolean;
        sealed?: boolean;
        stunned?: boolean;
        wounded?: boolean;
        explosiveTagsApplied?: number;
        dotKind?: 'burn' | 'amaterasu-flame' | 'explosive-tags' | 'poison' | 'shock';
        dotStacks?: number;
      }
    >
  >({});
  const [stunnedKey, setStunnedKey] = useState<string | null>(null);
  const [selfSealedKey, setSelfSealedKey] = useState<string | null>(null);
  const [sacrificedKey, setSacrificedKey] = useState<string | null>(null);
  const [kishoSacrificeKey, setKishoSacrificeKey] = useState<string | null>(null);
  const [revivedPopups, setRevivedPopups] = useState<Record<string, number>>({});
  const [equipSealedKeys, setEquipSealedKeys] = useState<string[]>([]);
  const [dodgeBuffPopups, setDodgeBuffPopups] = useState<Record<string, number>>({});
  const [equipWeaknessPopups, setEquipWeaknessPopups] = useState<Record<string, string>>({});
  const [cleansedKeys, setCleansedKeys] = useState<string[]>([]);
  const [selfHealPopups, setSelfHealPopups] = useState<
    Record<string, { amount: number; reducedByWound?: boolean }>
  >({});
  const [healBuffKeys, setHealBuffKeys] = useState<string[]>([]);
  const [ninjutsuShieldPopups, setNinjutsuShieldPopups] = useState<Record<string, number>>({});
  const [amaterasuKeys, setAmaterasuKeys] = useState<string[]>([]);
  const [poisonedKeys, setPoisonedKeys] = useState<string[]>([]);
  const [shockedKeys, setShockedKeys] = useState<string[]>([]);
  const [curseMarkPopups, setCurseMarkPopups] = useState<
    Record<string, { kind: 'positive' | 'negative'; stacks: number }>
  >({});
  const battlefieldOuterRef = useRef<HTMLDivElement | null>(null);
  const [battleScale, setBattleScale] = useState(1);

  const [cardsLooted, setCardsLooted] = useState(0);
  const [chestsLooted, setChestsLooted] = useState(0);
  const [silverLooted, setSilverLooted] = useState(0);
  const [droppedCardIds, setDroppedCardIds] = useState<string[]>([]);
  const [droppedGearKeys, setDroppedGearKeys] = useState<string[]>([]);
  const [droppedFragments, setDroppedFragments] = useState<{ ninjaId: string; amount: number }[]>([]);
  const [droppedItems, setDroppedItems] = useState<{ itemKey: string; amount: number }[]>([]);
  const [droppedExpBooks, setDroppedExpBooks] = useState<GamabuntaBookReward[]>([]);

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const speedRef = useRef<1 | 2>(1);
  speedRef.current = speed;
  const skippedRef = useRef(false);
  const resolvedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const finalizeBattle = (won: boolean, starsEarned: number) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setFinished(true);
    setActiveLunge(null);
    setActiveHits({});
    setStunnedKey(null);
    setSelfSealedKey(null);
    setSacrificedKey(null);
    setKishoSacrificeKey(null);
    setRevivedPopups({});
    setEquipSealedKeys([]);
    setDodgeBuffPopups({});
    setEquipWeaknessPopups({});
    setCleansedKeys([]);
    setSelfHealPopups({});
    setHealBuffKeys([]);
    setNinjutsuShieldPopups({});
    setAmaterasuKeys([]);
    setPoisonedKeys([]);
    setShockedKeys([]);
    setCurseMarkPopups({});
    setSkillBanner(null);
    setPassiveHighlight(null);
    setEquipmentHighlight(null);
    setShowStartBanner(false);
    const rolledCardIds: string[] = [];
    const rolledGearKeys: string[] = [];
    const rolledFragments: { ninjaId: string; amount: number }[] = [];
    const rolledItems: { itemKey: string; amount: number }[] = [];
    let rolledExpBooks: GamabuntaBookReward[] = [];
    if (won) {
      if (!isNoLootBattle) {
        for (const drop of stage.cardDrops ?? []) {
          if (Math.random() < drop.chance) {
            rolledCardIds.push(drop.templateId);
          }
        }
        for (const gDrop of stage.gearDrops ?? []) {
          if (Math.random() < gDrop.chance) {
            rolledGearKeys.push(gDrop.itemKey);
          }
        }
        for (const fDrop of stage.fragmentDrops ?? []) {
          if (Math.random() < fDrop.chance) {
            rolledFragments.push({ ninjaId: fDrop.ninjaId, amount: fDrop.amount });
          }
        }
        for (const iDrop of stage.itemDrops ?? []) {
          if (Math.random() < iDrop.chance) {
            rolledItems.push({ itemKey: iDrop.itemKey, amount: iDrop.amount });
          }
        }
        setDroppedCardIds(rolledCardIds);
        setDroppedGearKeys(rolledGearKeys);
        setDroppedFragments(rolledFragments);
        setDroppedItems(rolledItems);
        setCardsLooted(
          rolledCardIds.length +
            (stage.fragsReward ?? 0) +
            rolledFragments.reduce((sum, f) => sum + f.amount, 0)
        );
        setChestsLooted((stage.stonesReward ?? 0) + rolledGearKeys.length + rolledItems.length);
        setSilverLooted(stage.silverReward);
      } else if (isHeroBattle) {
        for (const gDrop of stage.gearDrops ?? []) {
          if (Math.random() < gDrop.chance) {
            rolledGearKeys.push(gDrop.itemKey);
          }
        }
        for (const iDrop of stage.itemDrops ?? []) {
          if (Math.random() < iDrop.chance) {
            rolledItems.push({ itemKey: iDrop.itemKey, amount: iDrop.amount });
          }
        }
        setDroppedGearKeys(rolledGearKeys);
        setDroppedItems(rolledItems);
        setChestsLooted(rolledGearKeys.length + rolledItems.length);
      } else if (isGamabuntaEvent) {
        rolledExpBooks = rollGamabuntaRewards();
        setDroppedExpBooks(rolledExpBooks);
      }
      playSfx('breakthrough', state.soundEnabled);
    } else {
      playSfx('error', state.soundEnabled);
    }
    onResolve({
      won,
      starsEarned,
      droppedCardTemplateIds: rolledCardIds,
      droppedGearKeys: rolledGearKeys,
      droppedFragments: rolledFragments,
      droppedItems: rolledItems,
      droppedExpBooks: isGamabuntaEvent ? rolledExpBooks : undefined,
    });
  };

  const handleSkip = () => {
    if (skippedRef.current || resolvedRef.current) return;
    skippedRef.current = true;
    clearAllTimers();
    setPlayerHps(sim.finalPlayersHp);
    setEnemyHps(sim.finalEnemiesHp);
    setPlayerWraths(sim.finalPlayersWrath);
    setEnemyWraths(sim.finalEnemiesWrath);
    setPlayerChakras(sim.finalPlayersChakra);
    setEnemyChakras(sim.finalEnemiesChakra);
    setPlayerClones(sim.finalPlayersClones);
    setPlayerCloneTurns(sim.finalPlayersCloneTurns);
    setPlayerStatuses(sim.finalPlayersStatuses);
    setEnemyStatuses(sim.finalEnemiesStatuses);
    setPlayerAbsorbs(sim.finalPlayersAbsorbs);
    setEnemyAbsorbs(sim.finalEnemiesAbsorbs);
    setBattleLogs(sim.allLogs);
    setRound(sim.finalRound);
    finalizeBattle(sim.won, sim.starsEarned);
  };

  useEffect(() => {
    let cancelled = false;

    const wait = (baseMs: number) =>
      new Promise<void>((resolve) => {
        const ms = Math.max(40, Math.round(baseMs / speedRef.current));
        const id = window.setTimeout(() => resolve(), ms);
        timersRef.current.push(id);
      });

    const run = async () => {
      await wait(850);
      if (cancelled || skippedRef.current) return;
      setShowStartBanner(false);

      for (let i = 0; i < sim.events.length; i++) {
        if (cancelled || skippedRef.current) return;
        const ev = sim.events[i];
        setRound(ev.round);

        if (ev.kind === 'dot') {
          if (ev.hits.length === 0) {
            setPlayerStatuses(ev.playersStatusesAfter);
            setEnemyStatuses(ev.enemiesStatusesAfter);
            setPlayerAbsorbs(ev.playersAbsorbsAfter);
            setEnemyAbsorbs(ev.enemiesAbsorbsAfter);
            continue;
          }
          const hasDamageHit = ev.hits.some((h) => !h.isHeal);
          playSfx(hasDamageHit ? 'hit' : 'upgrade', state.soundEnabled);
          const hitsMap: Record<
            string,
            {
              damage: number;
              absorbedDamage?: number;
              heal?: number;
              isHeal?: boolean;
              missed: boolean;
              isCrit: boolean;
              shieldBlocked?: boolean;
              shieldBlockType?: 'taijutsu' | 'ninjutsu';
              kamuiNegated?: boolean;
              stunned?: boolean;
              dotKind?: 'burn' | 'amaterasu-flame' | 'explosive-tags' | 'poison' | 'shock';
              dotStacks?: number;
            }
          > = {};
          const enemyHitMap = new Map<number, HitResult>();
          const playerHitMap = new Map<number, HitResult>();
          let killedEnemiesInEvent = 0;
          for (const h of ev.hits) {
            hitsMap[`${h.targetSide}-${h.targetSlot}`] = {
              damage: h.damage,
              absorbedDamage: h.absorbedDamage,
              heal: h.heal,
              isHeal: h.isHeal,
              missed: false,
              isCrit: false,
              shieldBlocked: h.shieldBlocked,
              shieldBlockType: h.shieldBlockType,
              kamuiNegated: h.kamuiNegated,
              stunned: h.stunned,
              dotKind: h.dotKind,
              dotStacks: h.dotStacks,
            };
            if (h.targetSide === 'enemy') {
              enemyHitMap.set(h.targetSlot, h);
              if (h.killed) killedEnemiesInEvent += 1;
            } else {
              playerHitMap.set(h.targetSlot, h);
            }
          }
          setActiveHits(hitsMap);
          if (enemyHitMap.size > 0) {
            setEnemyHps((prev) =>
              prev.map((hp, idx) => (enemyHitMap.has(idx) ? enemyHitMap.get(idx)!.targetHpAfter : hp))
            );
            setEnemyAbsorbs((prev) =>
              prev.map((ab, idx) => {
                const hit = enemyHitMap.get(idx);
                return hit && hit.targetAbsorbAfter !== undefined
                  ? { armor: hit.targetAbsorbAfter, max: hit.targetAbsorbMaxAfter ?? hit.targetAbsorbAfter }
                  : ab;
              })
            );
            if (killedEnemiesInEvent > 0) {
              const perKill = Math.round(
                stage.silverReward / Math.max(1, sim.initialEnemies.filter(Boolean).length)
              );
              setSilverLooted((s) => s + perKill * killedEnemiesInEvent);
            }
          }
          if (playerHitMap.size > 0) {
            setPlayerHps((prev) =>
              prev.map((hp, idx) => (playerHitMap.has(idx) ? playerHitMap.get(idx)!.targetHpAfter : hp))
            );
            setPlayerAbsorbs((prev) =>
              prev.map((ab, idx) => {
                const hit = playerHitMap.get(idx);
                return hit && hit.targetAbsorbAfter !== undefined
                  ? { armor: hit.targetAbsorbAfter, max: hit.targetAbsorbMaxAfter ?? hit.targetAbsorbAfter }
                  : ab;
              })
            );
          }
          setPlayerStatuses(ev.playersStatusesAfter);
          setEnemyStatuses(ev.enemiesStatusesAfter);
          if (ev.logEntries.length > 0) {
            setBattleLogs((prev) => [...prev, ...ev.logEntries]);
          }
          await wait(300);
          if (cancelled || skippedRef.current) return;
          setActiveHits({});
          await wait(110);
          continue;
        }

        if (ev.kind === 'passive') {
          const hasDamageHit = ev.hits.some((h) => !h.isHeal && !h.missed);
          playSfx(hasDamageHit ? 'hit' : 'upgrade', state.soundEnabled);
          setSkillBanner({
            attackerName: ev.casterName,
            skillName: ev.skillName,
            actionType: 'passive',
            damageType: 'Taijutsu',
            passiveSummary: ev.summaryText,
          });
          setPassiveHighlight({
            casterKey: `${ev.casterSide}-${ev.casterSlot}`,
            skillName: ev.skillName,
            summaryText: ev.summaryText,
            affectedKeys: ev.affectedTargets.map((t) => `${t.side}-${t.slot}`),
          });
          if (ev.hits.length > 0) {
            const hitsMap: Record<
              string,
              {
                damage: number;
                absorbedDamage?: number;
                heal?: number;
                isHeal?: boolean;
                missed: boolean;
                isCrit: boolean;
                shieldBlocked?: boolean;
                shieldBlockType?: 'taijutsu' | 'ninjutsu';
                reflected?: boolean;
                isReflectDamage?: boolean;
                kamuiNegated?: boolean;
                sealed?: boolean;
              }
            > = {};
            const enemyHitMap = new Map<number, HitResult>();
            const playerHitMap = new Map<number, HitResult>();
            let killedEnemiesInEvent = 0;
            for (const h of ev.hits) {
              hitsMap[`${h.targetSide}-${h.targetSlot}`] = {
                damage: h.damage,
                absorbedDamage: h.absorbedDamage,
                heal: h.heal,
                isHeal: h.isHeal,
                missed: h.missed,
                isCrit: h.isCrit,
                shieldBlocked: h.shieldBlocked,
                shieldBlockType: h.shieldBlockType,
                reflected: h.reflected,
                isReflectDamage: h.isReflectDamage,
                kamuiNegated: h.kamuiNegated,
                sealed: h.sealed,
              };
              if (h.targetSide === 'enemy') {
                enemyHitMap.set(h.targetSlot, h);
                if (h.killed) killedEnemiesInEvent += 1;
              } else {
                playerHitMap.set(h.targetSlot, h);
              }
            }
            setActiveHits(hitsMap);
            if (enemyHitMap.size > 0) {
              setEnemyHps((prev) =>
                prev.map((hp, idx) => (enemyHitMap.has(idx) ? enemyHitMap.get(idx)!.targetHpAfter : hp))
              );
              if (killedEnemiesInEvent > 0) {
                const perKill = Math.round(
                  stage.silverReward / Math.max(1, sim.initialEnemies.filter(Boolean).length)
                );
                setSilverLooted((s) => s + perKill * killedEnemiesInEvent);
              }
            }
            if (playerHitMap.size > 0) {
              setPlayerHps((prev) =>
                prev.map((hp, idx) => (playerHitMap.has(idx) ? playerHitMap.get(idx)!.targetHpAfter : hp))
              );
            }
          }
          if (ev.cleansedTargets && ev.cleansedTargets.length > 0) {
            setCleansedKeys(ev.cleansedTargets.map((c) => `${c.side}-${c.slot}`));
          }
          setPlayerStatuses(ev.playersStatusesAfter);
          setEnemyStatuses(ev.enemiesStatusesAfter);
          setPlayerAbsorbs(ev.playersAbsorbsAfter);
          setEnemyAbsorbs(ev.enemiesAbsorbsAfter);
          setPlayerWraths(ev.playersWrathsAfter);
          setEnemyWraths(ev.enemiesWrathsAfter);
          setPlayerChakras(ev.playersChakrasAfter);
          setEnemyChakras(ev.enemiesChakrasAfter);
          setPlayerClones(ev.playersClonesAfter);
          setPlayerCloneTurns(ev.playersCloneTurnsAfter);
          if (ev.logEntries.length > 0) {
            setBattleLogs((prev) => [...prev, ...ev.logEntries]);
          }
          await wait(780);
          if (cancelled || skippedRef.current) return;
          setActiveHits({});
          setCleansedKeys([]);
          setPassiveHighlight(null);
          setSkillBanner(null);
          await wait(160);
          continue;
        }

        if (ev.kind === 'equipment') {
          const hasDamageHit =
            ev.hits.some((h) => !h.isHeal && !h.missed) ||
            (ev.amaterasuTargets?.length ?? 0) > 0 ||
            (ev.shockedTargets?.length ?? 0) > 0 ||
            (ev.sealedTargets?.length ?? 0) > 0;
          playSfx(hasDamageHit ? 'hit' : 'upgrade', state.soundEnabled);
          setSkillBanner({
            attackerName: ev.holderName,
            skillName: ev.effectName,
            actionType: 'equipment',
            damageType: 'Taijutsu',
            gearName: ev.gearName,
            equipmentSummary: ev.summaryText,
          });
          setEquipmentHighlight({
            holderKey: `${ev.holderSide}-${ev.holderSlot}`,
            gearName: ev.gearName,
            effectName: ev.effectName,
            summaryText: ev.summaryText,
            affectedKeys: ev.affectedTargets.map((t) => `${t.side}-${t.slot}`),
          });
          if (ev.hits.length > 0) {
            const hitsMap: Record<
              string,
              {
                damage: number;
                absorbedDamage?: number;
                heal?: number;
                isHeal?: boolean;
                missed: boolean;
                isCrit: boolean;
                shieldBlocked?: boolean;
                shieldBlockType?: 'taijutsu' | 'ninjutsu';
                reflected?: boolean;
                isReflectDamage?: boolean;
                kamuiNegated?: boolean;
                sealed?: boolean;
              }
            > = {};
            const enemyHitMap = new Map<number, HitResult>();
            const playerHitMap = new Map<number, HitResult>();
            let killedEnemiesInEvent = 0;
            for (const h of ev.hits) {
              hitsMap[`${h.targetSide}-${h.targetSlot}`] = {
                damage: h.damage,
                absorbedDamage: h.absorbedDamage,
                heal: h.heal,
                isHeal: h.isHeal,
                missed: h.missed,
                isCrit: h.isCrit,
                shieldBlocked: h.shieldBlocked,
                shieldBlockType: h.shieldBlockType,
                reflected: h.reflected,
                isReflectDamage: h.isReflectDamage,
                kamuiNegated: h.kamuiNegated,
                sealed: h.sealed,
              };
              if (h.targetSide === 'enemy') {
                enemyHitMap.set(h.targetSlot, h);
                if (h.killed) killedEnemiesInEvent += 1;
              } else {
                playerHitMap.set(h.targetSlot, h);
              }
            }
            setActiveHits(hitsMap);
            if (enemyHitMap.size > 0 && killedEnemiesInEvent > 0) {
              const perKill = Math.round(
                stage.silverReward / Math.max(1, sim.initialEnemies.filter(Boolean).length)
              );
              setSilverLooted((s) => s + perKill * killedEnemiesInEvent);
            }
            if (!ev.enemiesHpAfter && enemyHitMap.size > 0) {
              setEnemyHps((prev) =>
                prev.map((hp, idx) => (enemyHitMap.has(idx) ? enemyHitMap.get(idx)!.targetHpAfter : hp))
              );
            }
            if (!ev.playersHpAfter && playerHitMap.size > 0) {
              setPlayerHps((prev) =>
                prev.map((hp, idx) => (playerHitMap.has(idx) ? playerHitMap.get(idx)!.targetHpAfter : hp))
              );
            }
          }
          if (ev.playersHpAfter) {
            setPlayerHps(ev.playersHpAfter);
          }
          if (ev.enemiesHpAfter) {
            setEnemyHps(ev.enemiesHpAfter);
          }
          if (ev.revivedTargets && ev.revivedTargets.length > 0) {
            const nextRevived: Record<string, number> = {};
            for (const rev of ev.revivedTargets) {
              nextRevived[`${rev.side}-${rev.slot}`] = rev.hpRestored;
            }
            setRevivedPopups(nextRevived);
          }
          if (ev.holderSacrificed) {
            setKishoSacrificeKey(`${ev.holderSide}-${ev.holderSlot}`);
          }
          if (ev.cleansedTargets && ev.cleansedTargets.length > 0) {
            setCleansedKeys(ev.cleansedTargets.map((c) => `${c.side}-${c.slot}`));
          }
          if (ev.amaterasuTargets && ev.amaterasuTargets.length > 0) {
            setAmaterasuKeys(ev.amaterasuTargets.map((a) => `${a.side}-${a.slot}`));
          }
          if (ev.shockedTargets && ev.shockedTargets.length > 0) {
            setShockedKeys(ev.shockedTargets.map((s) => `${s.side}-${s.slot}`));
          }
          if (ev.sealedTargets && ev.sealedTargets.length > 0) {
            setEquipSealedKeys(ev.sealedTargets.map((s) => `${s.side}-${s.slot}`));
          }
          if (ev.dodgeBuffTargets && ev.dodgeBuffTargets.length > 0) {
            const nextDodgePopups: Record<string, number> = {};
            for (const d of ev.dodgeBuffTargets) {
              nextDodgePopups[`${d.side}-${d.slot}`] = d.dodgeBonus;
            }
            setDodgeBuffPopups(nextDodgePopups);
          }
          if (ev.ninjutsuShieldTargets && ev.ninjutsuShieldTargets.length > 0) {
            const nextNsPopups: Record<string, number> = {};
            for (const ns of ev.ninjutsuShieldTargets) {
              nextNsPopups[`${ns.side}-${ns.slot}`] = ns.charges;
            }
            setNinjutsuShieldPopups(nextNsPopups);
          }
          if (ev.weaknessTargets && ev.weaknessTargets.length > 0) {
            const nextWeakPopups: Record<string, string> = {};
            for (const w of ev.weaknessTargets) {
              nextWeakPopups[`${w.side}-${w.slot}`] =
                ev.effectName === 'Samehada' ? 'SAMEHADA! WEAKNESS' : 'WEAKNESS!';
            }
            setEquipWeaknessPopups(nextWeakPopups);
          }
          if (ev.curseMarkOutcomes && ev.curseMarkOutcomes.length > 0) {
            const nextCmPopups: Record<string, { kind: 'positive' | 'negative'; stacks: number }> = {};
            for (const o of ev.curseMarkOutcomes) {
              nextCmPopups[`${o.side}-${o.slot}`] = { kind: o.kind, stacks: o.stacks };
            }
            setCurseMarkPopups(nextCmPopups);
          }
          setPlayerStatuses(ev.playersStatusesAfter);
          setEnemyStatuses(ev.enemiesStatusesAfter);
          setPlayerAbsorbs(ev.playersAbsorbsAfter);
          setEnemyAbsorbs(ev.enemiesAbsorbsAfter);
          setPlayerWraths(ev.playersWrathsAfter);
          setEnemyWraths(ev.enemiesWrathsAfter);
          setPlayerChakras(ev.playersChakrasAfter);
          setEnemyChakras(ev.enemiesChakrasAfter);
          setPlayerClones(ev.playersClonesAfter);
          setPlayerCloneTurns(ev.playersCloneTurnsAfter);
          if (ev.logEntries.length > 0) {
            setBattleLogs((prev) => [...prev, ...ev.logEntries]);
          }
          await wait(ev.revivedTargets && ev.revivedTargets.length > 0 ? 950 : 740);
          if (cancelled || skippedRef.current) return;
          setActiveHits({});
          setCleansedKeys([]);
          setAmaterasuKeys([]);
          setShockedKeys([]);
          setEquipSealedKeys([]);
          setDodgeBuffPopups({});
          setNinjutsuShieldPopups({});
          setEquipWeaknessPopups({});
          setCurseMarkPopups({});
          setRevivedPopups({});
          setKishoSacrificeKey(null);
          setEquipmentHighlight(null);
          setSkillBanner(null);
          if (ev.endOfTurnSnapshot) {
            setPlayerStatuses(ev.endOfTurnSnapshot.playersStatusesAfter);
            setEnemyStatuses(ev.endOfTurnSnapshot.enemiesStatusesAfter);
            setPlayerAbsorbs(ev.endOfTurnSnapshot.playersAbsorbsAfter);
            setEnemyAbsorbs(ev.endOfTurnSnapshot.enemiesAbsorbsAfter);
            setPlayerWraths(ev.endOfTurnSnapshot.playersWrathsAfter);
            setEnemyWraths(ev.endOfTurnSnapshot.enemiesWrathsAfter);
            setPlayerChakras(ev.endOfTurnSnapshot.playersChakrasAfter);
            setEnemyChakras(ev.endOfTurnSnapshot.enemiesChakrasAfter);
            setPlayerClones(ev.endOfTurnSnapshot.playersClonesAfter);
            setPlayerCloneTurns(ev.endOfTurnSnapshot.playersCloneTurnsAfter);
          }
          await wait(140);
          continue;
        }

        const attackerKey = `${ev.attackerSide}-${ev.attackerSlot}`;
        if (ev.actionType === 'stun') {
          setStunnedKey(attackerKey);
          if (ev.logEntries.length > 0) {
            setBattleLogs((prev) => [...prev, ...ev.logEntries]);
          }
          await wait(340);
          if (cancelled || skippedRef.current) return;
          if (ev.attackerSide === 'player') {
            setPlayerWraths((prev) =>
              prev.map((w, idx) => (idx === ev.attackerSlot ? ev.attackerWrathAfterTurn : w))
            );
            setPlayerChakras((prev) =>
              prev.map((ch, idx) => (idx === ev.attackerSlot ? ev.attackerChakraAfterTurn : ch))
            );
            setPlayerClones((prev) =>
              prev.map((c, idx) => (idx === ev.attackerSlot ? ev.attackerClonesAfter : c))
            );
            setPlayerCloneTurns((prev) =>
              prev.map((t, idx) => (idx === ev.attackerSlot ? ev.attackerCloneTurnsAfter : t))
            );
          } else {
            setEnemyWraths((prev) =>
              prev.map((w, idx) => (idx === ev.attackerSlot ? ev.attackerWrathAfterTurn : w))
            );
            setEnemyChakras((prev) =>
              prev.map((ch, idx) => (idx === ev.attackerSlot ? ev.attackerChakraAfterTurn : ch))
            );
          }
          setPlayerStatuses(ev.playersStatusesAfter);
          setEnemyStatuses(ev.enemiesStatusesAfter);
          setPlayerAbsorbs(ev.playersAbsorbsAfter);
          setEnemyAbsorbs(ev.enemiesAbsorbsAfter);
          setStunnedKey(null);
          await wait(120);
          continue;
        }

        const primaryHit = ev.hits[0];
        const primaryTargetKey = primaryHit ? `${primaryHit.targetSide}-${primaryHit.targetSlot}` : '';
        const atkEl = cardRefs.current[attackerKey];
        const tgtEl = primaryTargetKey ? cardRefs.current[primaryTargetKey] : null;

        let dx = 0;
        let dy = ev.attackerSide === 'player' ? -150 : 150;
        const primaryTargetCount = ev.hits.filter((h) => !h.isReflectDamage).length;
        if (ev.berserkTriggered) {
          dx = 0;
          dy = ev.attackerSide === 'player' ? -24 : 24;
        } else if (ev.isSkill && primaryTargetCount > 1) {
          dx = 0;
          dy = ev.attackerSide === 'player' ? -115 : 115;
        } else if (atkEl && tgtEl) {
          const ar = atkEl.getBoundingClientRect();
          const tr = tgtEl.getBoundingClientRect();
          dx = Math.round((tr.left + tr.width / 2 - (ar.left + ar.width / 2)) * 0.82);
          dy = Math.round((tr.top + tr.height / 2 - (ar.top + ar.height / 2)) * 0.82);
        }

        if (ev.isSkill && (ev.actionType === 'unique' || ev.actionType === 'active')) {
          const atkName =
            ev.attackerSide === 'player'
              ? sim.initialPlayers[ev.attackerSlot]?.name ?? 'Ninja'
              : sim.initialEnemies[ev.attackerSlot]?.name ?? 'Enemy';
          setSkillBanner({
            attackerName: atkName,
            skillName: ev.skillName ?? 'Skill',
            actionType: ev.actionType,
            damageType: ev.damageType,
            summonedClones: ev.summonedClones,
            allyClonesGranted: ev.allyClonesGranted,
            weaknessInflicted: ev.weaknessInflicted,
            iceShieldApplied: ev.iceShieldApplied,
            iceShieldCharges: ev.iceShieldCharges,
            ninjutsuShieldApplied: ev.ninjutsuShieldApplied,
            ninjutsuShieldCharges: ev.ninjutsuShieldCharges,
            teamNinjutsuShieldCount: ev.teamNinjutsuShieldOutcome?.triggered
              ? ev.teamNinjutsuShieldOutcome.count
              : undefined,
            reflectApplied: ev.reflectApplied,
            reflectCharges: ev.reflectCharges,
            teamBurnInflicted: ev.teamBurnInflicted,
            absorbAdded: ev.absorbAdded,
            stunnedTargets: ev.stunnedTargets,
            sealedTargets: ev.sealedTargets,
            woundedTargets: ev.woundedTargets,
            poisonApplied: Boolean(ev.poisonedTargets && ev.poisonedTargets.length > 0),
            poisonTurns: ev.poisonedTargets?.[0]?.durationTurns,
            poisonCount: ev.poisonedTargets?.length,
            shockApplied: Boolean(ev.shockedTargets && ev.shockedTargets.length > 0),
            shockTurns: ev.shockedTargets?.[0]?.durationTurns,
            shockCount: ev.shockedTargets?.length,
            explosiveTagsTargets: ev.explosiveTagsTargets,
            selfSealed: ev.selfSealed,
            berserkTriggered: ev.berserkTriggered,
            healBuffPerTurn: ev.healBuffPerTurn,
            selfHealAmount: ev.selfHeal?.healAmount,
            cleansedCount: ev.cleansedTargets?.length,
            curseMarkPosCount: ev.curseMarkOutcomes?.filter((o) => o.kind === 'positive').length,
            curseMarkNegCount: ev.curseMarkOutcomes?.filter((o) => o.kind === 'negative').length,
            casterSacrificed: ev.casterSacrificed,
          });
          if (ev.attackerSide === 'player') {
            setPlayerWraths((prev) =>
              prev.map((w, idx) => (idx === ev.attackerSlot ? ev.attackerWrathAfterCast : w))
            );
            setPlayerChakras((prev) =>
              prev.map((ch, idx) => (idx === ev.attackerSlot ? ev.attackerChakraAfterCast : ch))
            );
          } else {
            setEnemyWraths((prev) =>
              prev.map((w, idx) => (idx === ev.attackerSlot ? ev.attackerWrathAfterCast : w))
            );
            setEnemyChakras((prev) =>
              prev.map((ch, idx) => (idx === ev.attackerSlot ? ev.attackerChakraAfterCast : ch))
            );
          }
          playSfx('breakthrough', state.soundEnabled);
          await wait(320);
          if (cancelled || skippedRef.current) return;
        }

        // Phase 1: Lunge toward opponent card(s)
        setActiveLunge({ key: attackerKey, dx, dy });
        await wait(190);
        if (cancelled || skippedRef.current) return;

        // Phase 2: Hit impact effect(s) + HP / Absorb drop(s)
        playSfx('hit', state.soundEnabled);
        const hitsMap: Record<
          string,
          {
            damage: number;
            absorbedDamage?: number;
            missed: boolean;
            isCrit: boolean;
            shieldBlocked?: boolean;
            shieldBlockType?: 'taijutsu' | 'ninjutsu';
            reflected?: boolean;
            isReflectDamage?: boolean;
            kamuiNegated?: boolean;
            sealed?: boolean;
            stunned?: boolean;
            wounded?: boolean;
            explosiveTagsApplied?: number;
          }
        > = {};
        for (const h of ev.hits) {
          const hitKey = `${h.targetSide}-${h.targetSlot}`;
          const prevHit = hitsMap[hitKey];
          if (prevHit && h.isReflectDamage && prevHit.isReflectDamage) {
            hitsMap[hitKey] = {
              ...prevHit,
              damage: prevHit.damage + h.damage,
              absorbedDamage: (prevHit.absorbedDamage ?? 0) + (h.absorbedDamage ?? 0),
              isCrit: prevHit.isCrit || h.isCrit,
              kamuiNegated: prevHit.kamuiNegated || h.kamuiNegated,
            };
          } else {
            hitsMap[hitKey] = {
              damage: h.damage,
              absorbedDamage: h.absorbedDamage,
              missed: h.missed,
              isCrit: h.isCrit,
              shieldBlocked: h.shieldBlocked,
              shieldBlockType: h.shieldBlockType,
              reflected: h.reflected,
              isReflectDamage: h.isReflectDamage,
              kamuiNegated: h.kamuiNegated,
              sealed: h.sealed,
              stunned: h.stunned,
              wounded: h.wounded,
              explosiveTagsApplied: h.explosiveTagsApplied,
            };
          }
        }
        setActiveHits(hitsMap);
        if (ev.selfSealed) {
          setSelfSealedKey(attackerKey);
        }
        if (
          (ev.cleansedTargets && ev.cleansedTargets.length > 0) ||
          (ev.poisonedTargets && ev.poisonedTargets.length > 0) ||
          (ev.shockedTargets && ev.shockedTargets.length > 0) ||
          (ev.curseMarkOutcomes && ev.curseMarkOutcomes.length > 0) ||
          Boolean(ev.selfHeal) ||
          (ev.healBuffTargets && ev.healBuffTargets.length > 0) ||
          Boolean(ev.ninjutsuShieldSelfPopup) ||
          ev.hits.some((h) => h.reflected || h.kamuiNegated)
        ) {
          if (ev.cleansedTargets && ev.cleansedTargets.length > 0) {
            setCleansedKeys(ev.cleansedTargets.map((c) => `${c.side}-${c.slot}`));
          }
          if (ev.selfHeal && ev.selfHeal.healAmount > 0) {
            setSelfHealPopups({
              [`${ev.selfHeal.side}-${ev.selfHeal.slot}`]: {
                amount: ev.selfHeal.healAmount,
                reducedByWound: ev.selfHeal.reducedByWound,
              },
            });
          }
          if (ev.healBuffTargets && ev.healBuffTargets.length > 0) {
            setHealBuffKeys(ev.healBuffTargets.map((t) => `${t.side}-${t.slot}`));
          }
          if (ev.ninjutsuShieldSelfPopup) {
            setNinjutsuShieldPopups({
              [`${ev.ninjutsuShieldSelfPopup.side}-${ev.ninjutsuShieldSelfPopup.slot}`]:
                ev.ninjutsuShieldSelfPopup.charges,
            });
          }
          if (ev.poisonedTargets && ev.poisonedTargets.length > 0) {
            setPoisonedKeys(ev.poisonedTargets.map((p) => `${p.side}-${p.slot}`));
          }
          if (ev.shockedTargets && ev.shockedTargets.length > 0) {
            setShockedKeys(ev.shockedTargets.map((s) => `${s.side}-${s.slot}`));
          }
          if (ev.curseMarkOutcomes && ev.curseMarkOutcomes.length > 0) {
            const nextCmPopups: Record<string, { kind: 'positive' | 'negative'; stacks: number }> = {};
            for (const o of ev.curseMarkOutcomes) {
              nextCmPopups[`${o.side}-${o.slot}`] = { kind: o.kind, stacks: o.stacks };
            }
            setCurseMarkPopups(nextCmPopups);
          }
          setPlayerStatuses(ev.playersStatusesAfter);
          setEnemyStatuses(ev.enemiesStatusesAfter);
        }

        const enemyHitMap = new Map<number, HitResult>();
        const playerHitMap = new Map<number, HitResult>();
        let killedEnemiesInEvent = 0;
        for (const h of ev.hits) {
          if (h.targetSide === 'enemy') {
            enemyHitMap.set(h.targetSlot, h);
            if (h.killed) killedEnemiesInEvent += 1;
          } else {
            playerHitMap.set(h.targetSlot, h);
          }
        }

        if (enemyHitMap.size > 0) {
          setEnemyHps((prev) =>
            prev.map((hp, idx) => (enemyHitMap.has(idx) ? enemyHitMap.get(idx)!.targetHpAfter : hp))
          );
          setEnemyAbsorbs((prev) =>
            prev.map((ab, idx) => {
              const hit = enemyHitMap.get(idx);
              return hit && hit.targetAbsorbAfter !== undefined
                ? { armor: hit.targetAbsorbAfter, max: hit.targetAbsorbMaxAfter ?? hit.targetAbsorbAfter }
                : ab;
            })
          );
          if (killedEnemiesInEvent > 0) {
            const perKill = Math.round(
              stage.silverReward / Math.max(1, sim.initialEnemies.filter(Boolean).length)
            );
            setSilverLooted((s) => s + perKill * killedEnemiesInEvent);
          }
        }
        if (playerHitMap.size > 0) {
          setPlayerHps((prev) =>
            prev.map((hp, idx) => (playerHitMap.has(idx) ? playerHitMap.get(idx)!.targetHpAfter : hp))
          );
          setPlayerAbsorbs((prev) =>
            prev.map((ab, idx) => {
              const hit = playerHitMap.get(idx);
              return hit && hit.targetAbsorbAfter !== undefined
                ? { armor: hit.targetAbsorbAfter, max: hit.targetAbsorbMaxAfter ?? hit.targetAbsorbAfter }
                : ab;
            })
          );
        }
        if (ev.selfHeal) {
          const healTargetSlot = ev.selfHeal.slot;
          const healedHpAfter = ev.selfHeal.hpAfter;
          if (ev.selfHeal.side === 'player') {
            setPlayerHps((prev) =>
              prev.map((hp, idx) => (idx === healTargetSlot ? healedHpAfter : hp))
            );
          } else {
            setEnemyHps((prev) =>
              prev.map((hp, idx) => (idx === healTargetSlot ? healedHpAfter : hp))
            );
          }
        }
        if (ev.casterSacrificed) {
          setSacrificedKey(attackerKey);
          if (ev.attackerSide === 'player') {
            setPlayerHps((prev) => prev.map((hp, idx) => (idx === ev.attackerSlot ? 0 : hp)));
            setPlayerAbsorbs((prev) =>
              prev.map((ab, idx) => (idx === ev.attackerSlot ? { armor: 0, max: 0 } : ab))
            );
          } else {
            setEnemyHps((prev) => prev.map((hp, idx) => (idx === ev.attackerSlot ? 0 : hp)));
            setEnemyAbsorbs((prev) =>
              prev.map((ab, idx) => (idx === ev.attackerSlot ? { armor: 0, max: 0 } : ab))
            );
          }
        }

        if (ev.logEntries.length > 0) {
          setBattleLogs((prev) => [...prev, ...ev.logEntries]);
        }

        await wait(ev.isSkill ? 300 : 240);
        if (cancelled || skippedRef.current) return;

        // Phase 3: Return attacker, update Clones, Absorb Armor & accumulate Wrath / Chakra recovery
        if (ev.attackerSide === 'player') {
          setPlayerWraths((prev) =>
            prev.map((w, idx) => (idx === ev.attackerSlot ? ev.attackerWrathAfterTurn : w))
          );
          setPlayerChakras((prev) =>
            prev.map((ch, idx) => (idx === ev.attackerSlot ? ev.attackerChakraAfterTurn : ch))
          );
          setPlayerClones((prev) =>
            prev.map((c, idx) => (idx === ev.attackerSlot ? ev.attackerClonesAfter : c))
          );
          setPlayerCloneTurns((prev) =>
            prev.map((t, idx) => (idx === ev.attackerSlot ? ev.attackerCloneTurnsAfter : t))
          );
        } else {
          setEnemyWraths((prev) =>
            prev.map((w, idx) => (idx === ev.attackerSlot ? ev.attackerWrathAfterTurn : w))
          );
          setEnemyChakras((prev) =>
            prev.map((ch, idx) => (idx === ev.attackerSlot ? ev.attackerChakraAfterTurn : ch))
          );
        }
        setPlayerStatuses(ev.playersStatusesAfter);
        setEnemyStatuses(ev.enemiesStatusesAfter);
        setPlayerAbsorbs(ev.playersAbsorbsAfter);
        setEnemyAbsorbs(ev.enemiesAbsorbsAfter);
        setActiveLunge(null);
        await wait(170);
        if (cancelled || skippedRef.current) return;
        setActiveHits({});
        setSelfSealedKey(null);
        setSacrificedKey(null);
        setCleansedKeys([]);
        setSelfHealPopups({});
        setHealBuffKeys([]);
        setNinjutsuShieldPopups({});
        setPoisonedKeys([]);
        setShockedKeys([]);
        setCurseMarkPopups({});
        setSkillBanner(null);
      }

      if (!cancelled && !skippedRef.current) {
        finalizeBattle(sim.won, sim.starsEarned);
      }
    };

    run();

    return () => {
      cancelled = true;
      clearAllTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim]);

  const enemyHasBackRow = sim.initialEnemies.slice(3, 6).some(Boolean);
  const playerHasBackRow = sim.initialPlayers.slice(3, 6).some(Boolean);
  const enemyBackSlots = [3, 4, 5];
  const enemyFrontSlots = [0, 1, 2];
  const playerFrontSlots = [0, 1, 2];
  const playerBackSlots = [3, 4, 5];

  useEffect(() => {
    const updateScale = () => {
      const outer = battlefieldOuterRef.current;
      if (!outer) return;
      const availW = outer.clientWidth;
      const availH = outer.clientHeight;
      if (availW <= 0 || availH <= 0) return;
      const baseW = 358;
      const baseH = (enemyHasBackRow ? 254 : 170) + 26 + (playerHasBackRow ? 254 : 170);
      const nextScale = Math.min(1.14, (availW - 8) / baseW, (availH - 6) / baseH);
      const clamped = Math.max(0.65, Number(nextScale.toFixed(3)));
      setBattleScale(clamped);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (battlefieldOuterRef.current) ro.observe(battlefieldOuterRef.current);
    return () => ro.disconnect();
  }, [enemyHasBackRow, playerHasBackRow]);

  const cardW = Math.round(110 * battleScale);
  const cardH = Math.round(142 * battleScale);
  const slotW = cardW + 4;
  const statusH = Math.round(19 * battleScale);
  const statusIconSize = Math.max(14, Math.round(18 * battleScale));
  const hpH = Math.max(6, Math.round(7 * battleScale));
  const slotH = statusH + 1 + hpH + 1 + cardH;
  const rowOverlap = Math.round(86 * battleScale);
  const gridGap = Math.max(4, Math.round(8 * battleScale));
  const gridW = slotW * 3 + gridGap * 2;
  const orbSize = Math.max(20, Math.round(28 * battleScale));

  const renderStatusArt = (iconType: StatusIconType) => {
    if (iconType === 'shadow-clone') {
      return (
        <img
          src="/assets/aistudio/image_17dc2e73.png"
          alt="Shadow Clone"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'shield-buff') {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#3b82f6] to-[#1e3a8a] flex items-center justify-center p-0.5">
          <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow" aria-hidden="true">
            <path
              d="M12 2L4 5.5v6.2c0 5.1 3.4 9.5 8 10.8 4.6-1.3 8-5.7 8-10.8V5.5L12 2z"
              fill="#e2e8f0"
              stroke="#0f172a"
              strokeWidth="1.4"
            />
            <path d="M12 4.2v16.1c3.2-1 5.6-4.4 5.6-8.3V6.8L12 4.2z" fill="#94a3b8" />
          </svg>
        </div>
      );
    }
    if (iconType === 'def-down') {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#475569] to-[#0f172a] flex items-center justify-center p-0.5">
          <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow" aria-hidden="true">
            <path
              d="M12 2L4 5.5v6.2c0 5.1 3.4 9.5 8 10.8 4.6-1.3 8-5.7 8-10.8V5.5L12 2z"
              fill="#64748b"
              stroke="#0f172a"
              strokeWidth="1.4"
            />
            <path d="M9 5l4 5-3 4 4 6" fill="none" stroke="#f87171" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    }
    if (iconType === 'genjutsu') {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#7e22ce] to-[#3b0764] flex items-center justify-center p-0.5">
          <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="#581c87" />
            <path
              d="M12 12c0-1.5 1.5-2.5 2.8-1.8 1.8 1 1.6 3.8-.3 4.8-2.6 1.4-5.7-.4-5.8-3.4-.2-3.8 3.6-6.6 7.2-5.4 3.4 1.1 4.8 5.2 3.1 8.4"
              fill="none"
              stroke="#f472b6"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    }
    if (iconType === 'burn') {
      return (
        <img
          src="/assets/aistudio/image_a09b5a39.png"
          alt="Burn"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'heal-buff') {
      return (
        <img
          src="/assets/aistudio/image_a333ab45.png"
          alt="Heal Buff"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'sharingan-dodge') {
      return (
        <img
          src="/assets/aistudio/image_ae37c13f.png"
          alt="Sharingan Dodge"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'stun') {
      return (
        <img
          src="/assets/aistudio/image_788d8963.png"
          alt="Stun"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'weakness') {
      return (
        <img
          src="/assets/aistudio/image_2bb9c5b6.png"
          alt="Weakness"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'ice-shield') {
      return (
        <img
          src="/assets/aistudio/image_d8478992.png"
          alt="Taijutsu Shield"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'ninjutsu-shield') {
      return (
        <img
          src="/assets/aistudio/image_211004a3.png"
          alt="Ninjutsu Shield"
          className="w-full h-full object-cover"
        />
      );
    }
    if (iconType === 'seal') {
      return <SealStatusIcon />;
    }
    if (iconType === 'taijutsu-reflect') {
      return <ReflectStatusIcon />;
    }
    if (iconType === 'positive-curse-mark') {
      return <PositiveCurseMarkStatusIcon />;
    }
    if (iconType === 'negative-curse-mark') {
      return <NegativeCurseMarkStatusIcon />;
    }
    if (iconType === 'amaterasu-flame') {
      return <AmaterasuFlameStatusIcon />;
    }
    if (iconType === 'explosive-tags') {
      return <ExplosiveTagsStatusIcon />;
    }
    if (iconType === 'wound') {
      return <WoundStatusIcon />;
    }
    if (iconType === 'poison') {
      return <PoisonStatusIcon />;
    }
    if (iconType === 'shock') {
      return <ShockStatusIcon />;
    }
    if (iconType === 'kamui') {
      return <KamuiStatusIcon />;
    }
    return (
      <div className="w-full h-full bg-gradient-to-b from-[#fbbf24] via-[#ea580c] to-[#9a3412] flex items-center justify-center p-0.5">
        <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow" aria-hidden="true">
          <path
            d="M12.8 2.5c.6 3.4-1.5 5.4-1.5 5.4s3.2-.8 4.4 2.6c1.1 3.1-.7 6.8-3.7 8.1-3-1.3-4.8-4.7-3.6-8 .7-2 2.1-3.1 2.1-3.1s-.3 2.1 1 2.7c.7-2.6 1.3-5.1 1.3-7.7z"
            fill="#fef08a"
            stroke="#dc2626"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    );
  };

  const renderCardSlot = (
    unit: BattleUnit | null,
    curHp: number,
    curWrath: number,
    curChakra: number,
    side: 'player' | 'enemy',
    slot: number,
    statuses: SnapshotStatusEffect[] = [],
    curAbsorb: AbsorbSnapshot = { armor: 0, max: 0 }
  ) => {
    const key = `${side}-${slot}`;
    if (!unit) {
      return (
        <div
          key={key}
          style={{ width: `${slotW}px`, height: `${slotH}px` }}
          className="pointer-events-none"
        />
      );
    }

    const isDead = curHp <= 0;
    const isLunging = activeLunge?.key === key;
    const hitInfo = activeHits[key];
    const isHit = hitInfo !== undefined;
    const hpPct = Math.max(0, Math.min(100, Math.round((curHp / Math.max(1, unit.maxHp)) * 100)));
    const wrathPct = Math.max(0, Math.min(100, Math.round((curWrath / MAX_WRATH) * 100)));
    const chakraPct =
      unit.maxChakra > 0 ? Math.max(0, Math.min(100, Math.round((curChakra / unit.maxChakra) * 100))) : 0;

    const frameBorder = getNinjaLevelBorderClass(unit.level, unit.ninja?.evolutionStage ?? 1);

    const visibleStatuses = !isDead ? statuses.slice(0, 4) : [];
    const overflowCount = !isDead && statuses.length > 4 ? statuses.length - 4 : 0;
    const baseZ = (side === 'enemy' && slot < 3) || (side === 'player' && slot >= 3) ? 20 : 10;

    const isPassiveCaster = !isDead && passiveHighlight?.casterKey === key;
    const isPassiveAffected = !isDead && Boolean(passiveHighlight?.affectedKeys.includes(key));
    const isEquipHolder = !isDead && equipmentHighlight?.holderKey === key;
    const isEquipAffected = !isDead && Boolean(equipmentHighlight?.affectedKeys.includes(key));

    return (
      <div
        key={key}
        ref={(el) => {
          cardRefs.current[key] = el;
        }}
        style={{
          width: `${slotW}px`,
          transform: isLunging
            ? `translate3d(${Math.round(activeLunge.dx)}px, ${Math.round(activeLunge.dy)}px, 0px)`
            : isHit && !hitInfo.missed && !hitInfo.kamuiNegated
              ? `translate3d(0px, ${side === 'enemy' ? '-7px' : '7px'}, 0px)`
              : 'translate3d(0px, 0px, 0px)',
          transition: 'transform 165ms cubic-bezier(0.22, 1, 0.36, 1)',
          zIndex: isLunging ? 45 : isPassiveCaster || isEquipHolder ? 35 : baseZ,
        }}
        className={`relative flex flex-col items-center select-none ${
          isDead ? 'opacity-40 grayscale' : 'opacity-100'
        }`}
      >
        {/* Status Effect Icons Row (Max 4 visible + +N overflow, chronological order, above HP bar) */}
        <div
          style={{ width: `${cardW}px`, height: `${statusH}px` }}
          className="mb-[1px] flex items-end justify-start gap-[2px]"
        >
          {visibleStatuses.map((eff) => (
            <div
              key={eff.id}
              title={
                eff.isPermanent
                  ? eff.label
                  : eff.id === 'wound' || eff.id === 'poison' || eff.id === 'shock'
                    ? `${eff.label} (${eff.turnsLeft}T)`
                    : `${eff.label} (x${eff.stacks} · ${eff.turnsLeft}T)`
              }
              style={{ width: `${statusIconSize}px`, height: `${statusIconSize}px` }}
              className="relative rounded-[3px] border border-[#f5d068]/90 bg-[#140c08] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.9)] shrink-0"
            >
              {renderStatusArt(eff.iconType)}
              {eff.id !== 'negative-curse-mark' &&
                eff.id !== 'amaterasu-flame' &&
                eff.id !== 'kamui' &&
                eff.id !== 'wound' &&
                eff.id !== 'poison' &&
                eff.id !== 'shock' && (
                  <span className="pointer-events-none absolute bottom-0 right-[1px] text-[7.5px] font-black text-white leading-none text-stroke-dark">
                    x{eff.stacks}
                  </span>
                )}
            </div>
          ))}
          {overflowCount > 0 && (
            <div
              title={statuses
                .slice(4)
                .map((s) => (s.isPermanent ? s.label : `${s.label} (x${s.stacks})`))
                .join(', ')}
              style={{ width: `${statusIconSize}px`, height: `${statusIconSize}px` }}
              className="rounded-[3px] border border-[#e7d39a] bg-gradient-to-b from-[#6b5a2e] to-[#3f3418] flex items-center justify-center shadow-[0_1px_3px_rgba(0,0,0,0.9)] shrink-0"
            >
              <span className="text-[9px] font-black text-white leading-none text-stroke-dark tabular-nums">
                +{overflowCount}
              </span>
            </div>
          )}
        </div>

        {/* Green HP Bar flush on top border of card (no HP number) */}
        <div
          style={{ width: `${cardW}px`, height: `${hpH}px` }}
          className="mb-[1px] bg-[#1a0f0a] border border-[#a1824a] rounded-[2px] overflow-hidden shadow"
        >
          <div
            className="h-full bg-gradient-to-b from-[#4ade80] via-[#22c55e] to-[#15803d] transition-all duration-200"
            style={{ width: `${hpPct}%` }}
          />
        </div>

        {/* Card Portrait Body */}
        <div
          style={{ width: `${cardW}px`, height: `${cardH}px` }}
          className={`relative rounded-[5px] border-2 ${frameBorder} bg-[#110a06] overflow-hidden ${
            isEquipHolder || isEquipAffected
              ? 'ring-2 ring-[#38bdf8] shadow-[0_0_16px_rgba(56,189,248,0.85)]'
              : isPassiveCaster || isPassiveAffected
                ? 'ring-2 ring-[#fde047] shadow-[0_0_16px_rgba(250,204,21,0.85)]'
                : 'shadow-[0_7px_16px_rgba(0,0,0,0.88)]'
          }`}
        >
          {unit.ninja ? (
            <NinjaPortraitArt
              artKey={unit.ninja.artKey}
              imageUrl={unit.ninja.imageUrl}
              alt={unit.name}
            />
          ) : (
            <DungeonEnemyPortrait enemyKey={unit.enemyKey ?? 'iruka'} />
          )}

          {/* Split Chakra (Left Blue) & Wrath (Right Red) Gauge Orb Top-Left */}
          <div
            title={`Chakra: ${curChakra}/${unit.maxChakra} · Wrath: ${curWrath}/${MAX_WRATH}`}
            style={{ width: `${orbSize}px`, height: `${orbSize}px` }}
            className="absolute top-1.5 left-1.5 rounded-full border-[1.5px] border-[#0a0a0a] shadow-[0_2px_6px_rgba(0,0,0,0.85)] flex overflow-hidden bg-[#09090b]"
          >
            {/* Left Half: Chakra (Blue, fills from bottom to top) */}
            <div className="relative w-1/2 h-full bg-[#09090b] overflow-hidden">
              <div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1d4ed8] via-[#0ea5e9] to-[#7dd3fc] transition-all duration-200"
                style={{ height: `${chakraPct}%` }}
              />
            </div>
            {/* Right Half: Wrath (Red, fills from bottom to top) */}
            <div className="relative w-1/2 h-full bg-[#09090b] overflow-hidden">
              <div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#991b1b] via-[#ef4444] to-[#fca5a5] transition-all duration-200"
                style={{ height: `${wrathPct}%` }}
              />
            </div>
            {/* Center Metallic Divider */}
            <span className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-[#cbd5e1]/90" />
          </div>

          {/* Bottom-Right Emblem */}
          <div className="absolute bottom-1 right-1 pointer-events-none scale-110 origin-bottom-right">
            <EmblemBadge type={unit.ninja?.emblem ?? 'shuriken'} size="sm" />
          </div>

          {/* Semi-transparent Centered Absorb Armor Bar (visible only when armor > 0, no numbers inside) */}
          {!isDead && curAbsorb.armor > 0 && (
            <div
              title={`Absorb Armor: ${curAbsorb.armor}`}
              className="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-1/2 z-20 h-[9px] rounded-full bg-black/45 border border-[#fde68a]/70 overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
            >
              <div
                className="h-full bg-gradient-to-r from-[#f59e0b]/70 via-[#fde047]/80 to-[#fef08a]/75 transition-all duration-200"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round((curAbsorb.armor / Math.max(1, curAbsorb.max || curAbsorb.armor)) * 100)
                    )
                  )}%`,
                }}
              />
            </div>
          )}

          {/* Stunned Turn Skip Indicator */}
          {!isDead && stunnedKey === key && (
            <div className="pointer-events-none absolute inset-0 bg-sky-950/45 flex items-center justify-center">
              <span className="px-2 py-0.5 rounded bg-black/75 border border-sky-300/80 font-condensed text-[13px] font-extrabold text-sky-300 tracking-wider text-stroke-dark animate-pulse">
                STUNNED!
              </span>
            </div>
          )}

          {/* K.O. Stamp if defeated */}
          {isDead && (
            <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
              <span className="font-display text-base font-extrabold text-red-400 tracking-wider text-stroke-dark">
                K.O.
              </span>
            </div>
          )}
        </div>

        {/* Hit Slash Impact VFX + Floating Damage / Heal / CRIT / MISS / SHIELD / REFLECT / ABSORB */}
        {isHit && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            {!hitInfo.missed &&
              !hitInfo.isHeal &&
              !hitInfo.shieldBlocked &&
              !hitInfo.reflected &&
              !hitInfo.kamuiNegated &&
              hitInfo.dotKind === 'amaterasu-flame' && (
                <div
                  className="w-20 h-20 rounded-full border-4 border-[#991b1b] bg-[#09040a]/75 shadow-[0_0_20px_rgba(220,38,38,0.95)] animate-ping"
                  style={{ animationDuration: '280ms' }}
                />
              )}
            {!hitInfo.missed &&
              !hitInfo.isHeal &&
              !hitInfo.shieldBlocked &&
              !hitInfo.reflected &&
              !hitInfo.kamuiNegated &&
              hitInfo.dotKind === 'explosive-tags' && (
                <div
                  className="w-20 h-20 rounded-full border-4 border-[#f59e0b] bg-[#ea580c]/35 shadow-[0_0_20px_rgba(245,158,11,0.95)] animate-ping"
                  style={{ animationDuration: '280ms' }}
                />
              )}
            {!hitInfo.missed &&
              !hitInfo.isHeal &&
              !hitInfo.shieldBlocked &&
              !hitInfo.reflected &&
              !hitInfo.kamuiNegated &&
              hitInfo.dotKind === 'poison' && (
                <div
                  className="w-20 h-20 rounded-full border-4 border-[#a855f7] bg-[#581c87]/45 shadow-[0_0_20px_rgba(168,85,247,0.95)] animate-ping"
                  style={{ animationDuration: '280ms' }}
                />
              )}
            {!hitInfo.missed &&
              !hitInfo.isHeal &&
              !hitInfo.shieldBlocked &&
              !hitInfo.reflected &&
              !hitInfo.kamuiNegated &&
              hitInfo.dotKind === 'shock' && (
                <div
                  className="w-20 h-20 rounded-full border-4 border-[#38bdf8] bg-[#0c4a6e]/45 shadow-[0_0_22px_rgba(56,189,248,0.95)] animate-ping"
                  style={{ animationDuration: '280ms' }}
                />
              )}
            {!hitInfo.missed &&
              !hitInfo.isHeal &&
              !hitInfo.shieldBlocked &&
              !hitInfo.reflected &&
              !hitInfo.kamuiNegated &&
              hitInfo.dotKind !== 'amaterasu-flame' &&
              hitInfo.dotKind !== 'explosive-tags' &&
              hitInfo.dotKind !== 'poison' &&
              hitInfo.dotKind !== 'shock' && (
              <svg
                viewBox="0 0 120 120"
                className="w-28 h-28 drop-shadow-[0_0_12px_rgba(255,200,40,0.95)] animate-ping"
                style={{ animationDuration: '280ms' }}
              >
                <circle
                  cx="60"
                  cy="60"
                  r="28"
                  fill="none"
                  stroke={hitInfo.isCrit ? '#facc15' : '#fef08a'}
                  strokeWidth={hitInfo.isCrit ? '7' : '5'}
                  opacity="0.9"
                />
                <path d="M18,24 L104,96" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                <path
                  d="M98,20 L22,102"
                  stroke={hitInfo.isCrit ? '#ef4444' : '#f97316'}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {hitInfo.kamuiNegated && (
              <div
                className="w-20 h-20 rounded-full border-4 border-[#ef4444] bg-[#09040a]/65 shadow-[0_0_22px_rgba(239,68,68,0.95)] animate-ping"
                style={{ animationDuration: '300ms' }}
              />
            )}
            {hitInfo.reflected && (
              <div
                className="w-20 h-20 rounded-full border-4 border-[#f87171] bg-[#dc2626]/25 shadow-[0_0_18px_rgba(248,113,113,0.9)] animate-ping"
                style={{ animationDuration: '280ms' }}
              />
            )}
            {hitInfo.shieldBlocked && (
              <div
                className={
                  hitInfo.shieldBlockType === 'ninjutsu'
                    ? 'w-20 h-20 rounded-full border-4 border-[#60a5fa] bg-[#2563eb]/25 shadow-[0_0_18px_rgba(59,130,246,0.9)] animate-ping'
                    : 'w-20 h-20 rounded-full border-4 border-[#7dd3fc] bg-[#38bdf8]/25 shadow-[0_0_18px_rgba(125,211,252,0.9)] animate-ping'
                }
                style={{ animationDuration: '280ms' }}
              />
            )}
            {hitInfo.reflected ? (
              <div className="absolute -top-2 font-condensed text-[21px] font-extrabold tracking-wide text-[#f87171] text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
                REFLECT!
              </div>
            ) : hitInfo.kamuiNegated && hitInfo.damage === 0 && (hitInfo.absorbedDamage ?? 0) === 0 ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                <span className="px-1.5 py-[1px] rounded bg-[#450a0a]/95 border border-[#ef4444] text-[15px] tracking-wider text-[#fecaca] whitespace-nowrap shadow-[0_0_12px_rgba(239,68,68,0.9)]">
                  KAMUI! NEGATED
                </span>
              </div>
            ) : !hitInfo.missed && !hitInfo.isHeal && !hitInfo.shieldBlocked && (hitInfo.absorbedDamage ?? 0) > 0 ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                {hitInfo.dotKind === 'amaterasu-flame' && (
                  <span className="px-1 rounded bg-[#09040a]/95 border border-[#dc2626] text-[10px] tracking-wider text-[#fca5a5] whitespace-nowrap">
                    AMATERASU
                  </span>
                )}
                {hitInfo.dotKind === 'explosive-tags' && (
                  <span className="px-1 rounded bg-[#451a03]/95 border border-[#f59e0b] text-[10px] tracking-wider text-[#fde68a] whitespace-nowrap">
                    EXPLOSIVE TAGS{hitInfo.dotStacks ? ` x${hitInfo.dotStacks}` : ''}
                  </span>
                )}
                {hitInfo.dotKind === 'poison' && (
                  <span className="px-1 rounded bg-[#2e1065]/95 border border-[#a855f7] text-[10px] tracking-wider text-[#e9d5ff] whitespace-nowrap">
                    POISON
                  </span>
                )}
                {hitInfo.dotKind === 'shock' && (
                  <span className="px-1 rounded bg-[#082f49]/95 border border-[#38bdf8] text-[10px] tracking-wider text-[#bae6fd] whitespace-nowrap">
                    SHOCK
                  </span>
                )}
                <span className="text-[17px] text-[#fde047] whitespace-nowrap">
                  ABSORB -{hitInfo.absorbedDamage}
                </span>
                {hitInfo.damage > 0 && (
                  <span
                    className={
                      hitInfo.isCrit
                        ? 'text-[26px] text-[#facc15] whitespace-nowrap'
                        : hitInfo.dotKind === 'amaterasu-flame'
                          ? 'text-[24px] text-[#f87171] whitespace-nowrap'
                          : hitInfo.dotKind === 'explosive-tags'
                            ? 'text-[24px] text-[#fb923c] whitespace-nowrap'
                            : hitInfo.dotKind === 'poison'
                              ? 'text-[24px] text-[#c084fc] whitespace-nowrap'
                              : hitInfo.dotKind === 'shock'
                                ? 'text-[24px] text-[#38bdf8] whitespace-nowrap'
                                : 'text-[24px] text-[#ff3b30] whitespace-nowrap'
                    }
                  >
                    {hitInfo.isCrit ? `CRIT -${hitInfo.damage}` : `-${hitInfo.damage}`}
                  </span>
                )}
              </div>
            ) : hitInfo.dotKind === 'amaterasu-flame' && !hitInfo.missed && !hitInfo.isHeal ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="px-1 rounded bg-[#09040a]/95 border border-[#dc2626] text-[10px] tracking-wider text-[#fca5a5] whitespace-nowrap">
                  AMATERASU
                </span>
                <span className="text-[25px] text-[#f87171] whitespace-nowrap">
                  -{hitInfo.damage}
                </span>
              </div>
            ) : hitInfo.dotKind === 'explosive-tags' && !hitInfo.missed && !hitInfo.isHeal ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="px-1 rounded bg-[#451a03]/95 border border-[#f59e0b] text-[10px] tracking-wider text-[#fde68a] whitespace-nowrap">
                  EXPLOSIVE TAGS{hitInfo.dotStacks ? ` x${hitInfo.dotStacks}` : ''}
                </span>
                <span className="text-[25px] text-[#fb923c] whitespace-nowrap">
                  -{hitInfo.damage}
                </span>
              </div>
            ) : hitInfo.dotKind === 'poison' && !hitInfo.missed && !hitInfo.isHeal ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="px-1 rounded bg-[#2e1065]/95 border border-[#a855f7] text-[10px] tracking-wider text-[#e9d5ff] whitespace-nowrap">
                  POISON
                </span>
                <span className="text-[25px] text-[#c084fc] whitespace-nowrap">
                  -{hitInfo.damage}
                </span>
              </div>
            ) : hitInfo.dotKind === 'shock' && !hitInfo.missed && !hitInfo.isHeal ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="px-1.5 py-[1px] rounded bg-[#082f49]/90 border border-[#38bdf8] text-[19px] tracking-wide text-[#38bdf8] whitespace-nowrap shadow-[0_0_10px_rgba(56,189,248,0.65)]">
                  SHOCK -{hitInfo.damage}
                </span>
              </div>
            ) : hitInfo.shieldBlocked && hitInfo.shieldBlockType === 'ninjutsu' ? (
              <div className="absolute -top-3 flex flex-col items-center leading-none font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="text-[13px] text-[#93c5fd] tracking-wide whitespace-nowrap">
                  NINJUTSU
                </span>
                <span className="text-[19px] text-[#60a5fa] whitespace-nowrap">
                  SHIELD 0
                </span>
              </div>
            ) : hitInfo.isHeal && equipmentHighlight?.effectName === 'Sakura Gloves' ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="px-1.5 py-[1px] rounded bg-[#500724]/95 border border-[#f472b6] text-[11px] tracking-wider text-[#fbcfe8] whitespace-nowrap shadow-[0_0_10px_rgba(244,114,182,0.85)]">
                  SAKURA GLOVES!
                </span>
                <span className="text-[24px] text-[#4ade80] whitespace-nowrap">
                  +{hitInfo.heal ?? hitInfo.damage}
                </span>
              </div>
            ) : hitInfo.isHeal && equipmentHighlight?.effectName === 'Slug' ? (
              <div className="absolute -top-3 flex flex-col items-center leading-tight font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums">
                <span className="px-1.5 py-[1px] rounded bg-[#052e16]/95 border border-[#34d399] text-[11px] tracking-wider text-[#a7f3d0] whitespace-nowrap shadow-[0_0_10px_rgba(52,211,153,0.85)]">
                  SLUG! +{hitInfo.heal ?? hitInfo.damage}
                </span>
              </div>
            ) : (
              <div
                className={`absolute -top-2 font-condensed font-extrabold text-stroke-dark drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] tabular-nums ${
                  hitInfo.missed
                    ? 'text-[22px] text-[#cbd5e1]'
                    : hitInfo.shieldBlocked
                      ? 'text-[21px] text-[#7dd3fc]'
                      : hitInfo.isHeal
                        ? 'text-[26px] text-[#4ade80]'
                        : hitInfo.isCrit
                          ? 'text-[30px] text-[#facc15]'
                          : 'text-[27px] text-[#ff3b30]'
                }`}
              >
                {hitInfo.missed
                  ? 'MISS!'
                  : hitInfo.shieldBlocked
                    ? 'SHIELD 0'
                    : hitInfo.isHeal
                      ? `+${hitInfo.heal ?? hitInfo.damage}`
                      : hitInfo.isCrit
                        ? `CRIT -${hitInfo.damage}`
                        : `-${hitInfo.damage}`}
              </div>
            )}
            {hitInfo.sealed && (
              <div className="absolute bottom-2 px-1.5 py-[1px] rounded bg-[#1a0b04]/90 border border-[#fb923c] font-condensed text-[12px] font-extrabold tracking-wider text-[#fdba74] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
                SEAL
              </div>
            )}
            {hitInfo.stunned && (
              <div className="absolute bottom-2 px-1.5 py-[1px] rounded bg-[#082f49]/95 border border-[#38bdf8] font-condensed text-[12px] font-extrabold tracking-wider text-[#7dd3fc] text-stroke-dark shadow-[0_2px_8px_rgba(56,189,248,0.85)] whitespace-nowrap">
                STUN!
              </div>
            )}
            {hitInfo.wounded && (
              <div className="absolute bottom-2 px-1.5 py-[1px] rounded bg-[#450a0a]/95 border border-[#ef4444] font-condensed text-[12px] font-extrabold tracking-wider text-[#fca5a5] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
                WOUND
              </div>
            )}
            {hitInfo.explosiveTagsApplied != null && hitInfo.explosiveTagsApplied > 0 && (
              <div className="absolute bottom-2 px-1.5 py-[1px] rounded bg-[#451a03]/95 border border-[#f59e0b] font-condensed text-[11px] font-extrabold tracking-wider text-[#fde68a] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
                EXPLOSIVE TAGS x{hitInfo.explosiveTagsApplied}
              </div>
            )}
          </div>
        )}
        {!isDead && (selfSealedKey === key || equipSealedKeys.includes(key)) && !hitInfo?.sealed && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-end justify-center pb-2">
            <div className="px-1.5 py-[1px] rounded bg-[#1a0b04]/90 border border-[#fb923c] font-condensed text-[12px] font-extrabold tracking-wider text-[#fdba74] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
              SEAL
            </div>
          </div>
        )}
        {!isDead &&
          (cleansedKeys.includes(key) ||
            selfHealPopups[key] != null ||
            healBuffKeys.includes(key) ||
            ninjutsuShieldPopups[key] != null) && (
            <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center gap-0.5">
              {cleansedKeys.includes(key) && (
                <div className="px-2 py-0.5 rounded bg-[#052e16]/90 border border-[#4ade80] font-condensed text-[13px] font-extrabold tracking-wider text-[#86efac] text-stroke-dark shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap animate-pulse">
                  CLEANSE!
                </div>
              )}
              {selfHealPopups[key] != null && (
                <div className="px-1.5 py-[1px] rounded bg-[#052e16]/95 border border-[#22c55e] font-condensed text-[14px] font-extrabold tracking-wide text-[#4ade80] text-stroke-dark shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap">
                  +{selfHealPopups[key].amount}
                  {selfHealPopups[key].reducedByWound ? ' (-50%)' : ''}
                </div>
              )}
              {healBuffKeys.includes(key) && (
                <div className="px-1.5 py-[1px] rounded bg-[#042f2e]/95 border border-[#34d399] font-condensed text-[10.5px] font-extrabold tracking-wider text-[#6ee7b7] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
                  HEAL BUFF
                </div>
              )}
              {ninjutsuShieldPopups[key] != null &&
                !(
                  isEquipHolder &&
                  equipmentHighlight &&
                  (equipmentHighlight.effectName === 'Clay Bird' ||
                    equipmentHighlight.effectName === 'Samehada')
                ) && (
                  <div className="px-1.5 py-[1px] rounded bg-[#0c4a6e]/95 border border-[#38bdf8] font-condensed text-[10px] font-extrabold tracking-wide text-[#bae6fd] text-stroke-dark shadow-[0_2px_8px_rgba(56,189,248,0.85)] whitespace-nowrap">
                    +{ninjutsuShieldPopups[key]} NINJUTSU SHIELD
                  </div>
                )}
            </div>
          )}
        {!isDead && amaterasuKeys.includes(key) && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="px-2 py-0.5 rounded bg-[#09040a]/95 border border-[#dc2626] font-condensed text-[13px] font-extrabold tracking-wider text-[#fca5a5] text-stroke-dark shadow-[0_0_12px_rgba(220,38,38,0.95)] whitespace-nowrap">
              AMATERASU!
            </div>
          </div>
        )}
        {!isDead && poisonedKeys.includes(key) && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="px-2 py-0.5 rounded bg-[#2e1065]/95 border border-[#a855f7] font-condensed text-[13px] font-extrabold tracking-wider text-[#e9d5ff] text-stroke-dark shadow-[0_0_12px_rgba(168,85,247,0.95)] whitespace-nowrap">
              POISON!
            </div>
          </div>
        )}
        {!isDead && shockedKeys.includes(key) && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="max-w-full truncate px-1.5 py-0.5 rounded bg-[#082f49]/95 border border-[#38bdf8] font-condensed text-[11px] font-extrabold tracking-wider text-[#bae6fd] text-stroke-dark shadow-[0_0_12px_rgba(56,189,248,0.95)] whitespace-nowrap">
              {equipmentHighlight?.effectName === 'Chidori Gauntlet'
                ? 'CHIDORI GAUNTLET! SHOCK'
                : 'SHOCK!'}
            </div>
          </div>
        )}
        {!isDead && curseMarkPopups[key] && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div
              className={`px-1.5 py-0.5 rounded border font-condensed text-[12px] font-extrabold tracking-wider text-stroke-dark shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap ${
                curseMarkPopups[key].kind === 'positive'
                  ? 'bg-[#450a0a]/95 border-[#f87171] text-[#fecaca]'
                  : 'bg-[#18181b]/95 border-[#a1a1aa] text-[#d4d4d8]'
              }`}
            >
              {curseMarkPopups[key].kind === 'positive'
                ? curseMarkPopups[key].stacks > 1
                  ? `CURSE +30% x${curseMarkPopups[key].stacks}`
                  : 'CURSE +30%'
                : 'CURSE -30%'}
            </div>
          </div>
        )}
        {!isDead && isPassiveCaster && passiveHighlight && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="px-1.5 py-0.5 rounded bg-[#451a03]/95 border border-[#fde047] font-condensed text-[11px] font-extrabold tracking-wide text-[#fef08a] text-stroke-dark shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap">
              {passiveHighlight.skillName}
            </div>
          </div>
        )}
        {!isDead && isEquipHolder && equipmentHighlight && (
          <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center gap-1">
            {equipmentHighlight.effectName === 'Totsuka Blade' ? (
              <div className="max-w-full truncate px-2 py-0.5 rounded bg-[#450a0a]/95 border border-[#fb923c] font-condensed text-[12px] font-extrabold tracking-wider text-[#fed7aa] text-stroke-dark shadow-[0_0_12px_rgba(249,115,22,0.9)] whitespace-nowrap">
                TOTSUKA BLADE!
              </div>
            ) : equipmentHighlight.effectName === 'Slug' ? (
              hitInfo?.isHeal ? null : (
                <div className="max-w-full truncate px-2 py-0.5 rounded bg-[#052e16]/95 border border-[#34d399] font-condensed text-[12px] font-extrabold tracking-wider text-[#a7f3d0] text-stroke-dark shadow-[0_0_10px_rgba(52,211,153,0.85)] whitespace-nowrap">
                  SLUG!
                </div>
              )
            ) : equipmentHighlight.effectName === 'Clay Bird' ? (
              <div className="max-w-full truncate px-1.5 py-0.5 rounded bg-[#0c4a6e]/95 border border-[#38bdf8] font-condensed text-[10.5px] font-extrabold tracking-wide text-[#e0f2fe] text-stroke-dark shadow-[0_0_12px_rgba(56,189,248,0.9)] whitespace-nowrap">
                CLAY BIRD! +1 NINJUTSU SHIELD
              </div>
            ) : equipmentHighlight.effectName === 'Kamui' ? (
              <div className="max-w-full truncate px-2 py-0.5 rounded bg-[#450a0a]/95 border border-[#ef4444] font-condensed text-[12.5px] font-extrabold tracking-wider text-[#fecaca] text-stroke-dark shadow-[0_0_14px_rgba(239,68,68,0.95)] whitespace-nowrap">
                KAMUI!
              </div>
            ) : equipmentHighlight.effectName === 'Sakura Gloves' ? (
              hitInfo?.isHeal ? null : (
                <div className="max-w-full truncate px-2 py-0.5 rounded bg-[#500724]/95 border border-[#f472b6] font-condensed text-[11.5px] font-extrabold tracking-wider text-[#fbcfe8] text-stroke-dark shadow-[0_0_12px_rgba(244,114,182,0.85)] whitespace-nowrap">
                  SAKURA GLOVES!
                </div>
              )
            ) : equipmentHighlight.effectName === 'Puppet Tail' ? (
              <div className="max-w-full truncate px-2 py-0.5 rounded bg-[#3b0764]/95 border border-[#c084fc] font-condensed text-[11.5px] font-extrabold tracking-wider text-[#f3e8ff] text-stroke-dark shadow-[0_0_12px_rgba(192,132,252,0.85)] whitespace-nowrap">
                PUPPET TAIL!
              </div>
            ) : equipmentHighlight.effectName === 'Samehada' ? (
              <div className="max-w-full truncate px-1.5 py-0.5 rounded bg-[#0c4a6e]/95 border border-[#38bdf8] font-condensed text-[10.5px] font-extrabold tracking-wide text-[#e0f2fe] text-stroke-dark shadow-[0_0_12px_rgba(56,189,248,0.9)] whitespace-nowrap">
                {ninjutsuShieldPopups[key] != null
                  ? `SAMEHADA! +${ninjutsuShieldPopups[key]} NINJUTSU SHIELD`
                  : 'SAMEHADA!'}
              </div>
            ) : equipmentHighlight.effectName === 'Chidori Gauntlet' ? (
              <div className="max-w-full truncate px-1.5 py-0.5 rounded bg-[#082f49]/95 border border-[#38bdf8] font-condensed text-[10.5px] font-extrabold tracking-wide text-[#bae6fd] text-stroke-dark shadow-[0_0_12px_rgba(56,189,248,0.95)] whitespace-nowrap">
                CHIDORI GAUNTLET!
              </div>
            ) : (
              <div className="max-w-full truncate px-1.5 py-0.5 rounded bg-[#082f49]/95 border border-[#38bdf8] font-condensed text-[11px] font-extrabold tracking-wide text-[#e0f2fe] text-stroke-dark shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap">
                EQUIP · {equipmentHighlight.effectName}
              </div>
            )}
            {dodgeBuffPopups[key] != null && (
              <div className="px-1.5 py-[1px] rounded bg-[#0c4a6e]/95 border border-[#7dd3fc] font-condensed text-[11px] font-extrabold tracking-wider text-[#e0f2fe] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
                DODGE +{dodgeBuffPopups[key]}
              </div>
            )}
          </div>
        )}
        {!isDead && dodgeBuffPopups[key] != null && !(isEquipHolder && equipmentHighlight) && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="px-1.5 py-[1px] rounded bg-[#0c4a6e]/95 border border-[#7dd3fc] font-condensed text-[12px] font-extrabold tracking-wider text-[#e0f2fe] text-stroke-dark shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap">
              DODGE +{dodgeBuffPopups[key]}
            </div>
          </div>
        )}
        {!isDead && equipWeaknessPopups[key] != null && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="max-w-full truncate px-1.5 py-0.5 rounded bg-[#450a0a]/95 border border-[#f87171] font-condensed text-[11px] font-extrabold tracking-wide text-[#fecaca] text-stroke-dark shadow-[0_0_12px_rgba(248,113,113,0.9)] whitespace-nowrap">
              {equipWeaknessPopups[key]}
            </div>
          </div>
        )}
        {sacrificedKey === key && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="px-1.5 py-0.5 rounded bg-[#450a0a]/95 border border-[#facc15] font-condensed text-[11.5px] font-extrabold tracking-wider text-[#fef08a] text-stroke-dark shadow-[0_0_14px_rgba(250,204,21,0.95)] whitespace-nowrap animate-pulse">
              C0 SACRIFICE!
            </div>
          </div>
        )}
        {kishoSacrificeKey === key && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
            <div className="px-1.5 py-0.5 rounded bg-[#3b0764]/95 border border-[#e879f9] font-condensed text-[11.5px] font-extrabold tracking-wider text-[#fae8ff] text-stroke-dark shadow-[0_0_16px_rgba(217,70,239,0.95)] whitespace-nowrap animate-pulse">
              KISHŌ TENSEI!
            </div>
          </div>
        )}
        {!isDead && revivedPopups[key] != null && (
          <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center gap-1">
            <div
              className="w-20 h-20 rounded-full border-4 border-[#34d399] bg-[#064e3b]/45 shadow-[0_0_22px_rgba(52,211,153,0.95)] animate-ping"
              style={{ animationDuration: '320ms' }}
            />
            <div className="absolute -top-2 px-1.5 py-0.5 rounded bg-[#052e16]/95 border border-[#4ade80] font-condensed text-[13px] font-extrabold tracking-wide text-[#86efac] text-stroke-dark shadow-[0_0_14px_rgba(74,222,128,0.95)] whitespace-nowrap tabular-nums">
              REVIVED! +{revivedPopups[key]}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-between overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, #234d44 0%, #102a26 52%, #071413 100%)',
      }}
    >
      {/* Capture PVE Mine / Fight The Hero / Chapter 1-8 Dungeon Backdrops */}
      {isMineBattle ? (
        <>
          <img
            src="/assets/aistudio/image_36c6d0e3.png"
            alt={`${stage.title} PvE Cavern Arena`}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover brightness-[0.65] saturate-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 45%, rgba(217, 119, 6, 0.24) 0%, rgba(28, 12, 6, 0.58) 58%, rgba(10, 4, 2, 0.84) 100%)',
            }}
          />
        </>
      ) : isHeroBattle ? (
        <>
          <img
            src="/assets/aistudio/image_99aed27f.png"
            alt={`Fight The Hero · ${stage.title} Boss Arena`}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover brightness-[0.72] saturate-[1.15]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 44%, rgba(220, 38, 38, 0.22) 0%, rgba(36, 8, 8, 0.55) 60%, rgba(12, 3, 4, 0.84) 100%)',
            }}
          />
        </>
      ) : isGamabuntaEvent ? (
        <>
          <img
            src={stage.customArenaBgUrl ?? GAMABUNTA_ARENA_BG_URL}
            alt="Fight Gamabunta Event Arena"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover brightness-[0.76] saturate-[1.1]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 44%, rgba(168, 85, 247, 0.16) 0%, rgba(20, 10, 28, 0.45) 62%, rgba(8, 4, 12, 0.78) 100%)',
            }}
          />
        </>
      ) : stage.key.startsWith('hero-1-') ||
      stage.key.startsWith('hero-3-') ||
      stage.key.startsWith('hero-4-') ||
      stage.key.startsWith('hero-5-') ||
      stage.key.startsWith('hero-6-') ||
      stage.key.startsWith('hero-7-') ||
      stage.key.startsWith('hero-8-') ||
      stage.key.startsWith('hero-9-') ||
      stage.key.startsWith('normal-1-') ||
      stage.key.startsWith('normal-3-') ||
      stage.key.startsWith('normal-4-') ||
      stage.key.startsWith('normal-5-') ||
      stage.key.startsWith('normal-6-') ||
      stage.key.startsWith('normal-7-') ||
      stage.key.startsWith('normal-8-') ||
      stage.key.startsWith('normal-9-') ? (
        <>
          <img
            src={
              stage.key.startsWith('hero-1-')
                ? '/assets/aistudio/image_99aed27f.png'
                : stage.key.startsWith('normal-9-') || stage.key.startsWith('hero-9-')
                  ? '/assets/aistudio/image_9d526a13.png'
                  : stage.key.startsWith('normal-8-') || stage.key.startsWith('hero-8-')
                    ? '/assets/aistudio/image_36c6d0e3.png'
                    : stage.key.startsWith('normal-7-') || stage.key.startsWith('hero-7-')
                      ? '/assets/aistudio/image_c99c4f96.png'
                      : stage.key.startsWith('normal-6-') || stage.key.startsWith('hero-6-')
                        ? '/assets/aistudio/image_bfaed38b.png'
                        : stage.key.startsWith('normal-5-') || stage.key.startsWith('hero-5-')
                          ? '/assets/aistudio/image_7e8b0e18.png'
                          : stage.key.startsWith('normal-4-') || stage.key.startsWith('hero-4-')
                            ? '/assets/aistudio/image_55437ab6.png'
                            : stage.key.startsWith('normal-3-') || stage.key.startsWith('hero-3-')
                              ? '/assets/aistudio/image_84267ae6.png'
                              : '/assets/aistudio/image_5c1c9c5f.png'
            }
            alt={
              stage.key.startsWith('hero-1-')
                ? 'Hero Konoha Burning Forest Battlefield'
                : stage.key.startsWith('normal-9-') || stage.key.startsWith('hero-9-')
                  ? 'Kazekage Rescue Mission Battlefield'
                  : stage.key.startsWith('normal-8-') || stage.key.startsWith('hero-8-')
                    ? 'Valley of the End Battlefield'
                    : stage.key.startsWith('normal-7-') || stage.key.startsWith('hero-7-')
                      ? 'Sasuke Retrieval Battlefield'
                      : stage.key.startsWith('normal-6-') || stage.key.startsWith('hero-6-')
                        ? 'Search for Tsunade Battlefield'
                        : stage.key.startsWith('normal-5-') || stage.key.startsWith('hero-5-')
                          ? 'Destruction of Konoha Battlefield'
                          : stage.key.startsWith('normal-4-') || stage.key.startsWith('hero-4-')
                            ? 'Konoha Invasion Battlefield'
                            : stage.key.startsWith('normal-3-') || stage.key.startsWith('hero-3-')
                              ? 'Chunin Exams Arena Battlefield'
                              : 'Konoha Forest Battlefield'
            }
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/45"
          />
        </>
      ) : (
        <svg
          viewBox="0 0 430 850"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mistBeam" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="40,0 160,0 280,850 110,850" fill="url(#mistBeam)" />
          <polygon points="220,0 340,0 430,780 290,850" fill="url(#mistBeam)" />
          {/* Tree trunks */}
          <path d="M0,0 L42,0 L28,850 L0,850 Z" fill="#061210" opacity="0.85" />
          <path d="M386,0 L430,0 L430,850 L398,850 Z" fill="#061210" opacity="0.85" />
          <path d="M88,0 L114,0 L102,420 L76,420 Z" fill="#0c201c" opacity="0.6" />
          <path d="M308,0 L338,0 L328,430 L298,430 Z" fill="#0c201c" opacity="0.6" />
          {/* Subtle stone & forest floor */}
          <ellipse cx="215" cy="610" rx="220" ry="120" fill="#0b241f" opacity="0.6" />
        </svg>
      )}

      {/* Top Battle HUD Bar */}
      <header className="relative z-20 flex items-center justify-between px-3 pt-1 pb-0.5 bg-gradient-to-b from-black/75 to-transparent">
        {isMineBattle ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#180c06]/90 border border-[#d6b168]/85 shadow">
              <Pickaxe className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
              <span className="font-display text-[13px] font-extrabold text-[#fde69e] text-stroke-dark truncate">
                {stage.title}
              </span>
            </div>
            {stage.mineOresPerCycle != null && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#101c28]/90 border border-[#38bdf8]/65 tabular-nums">
                <OreIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-condensed text-[14px] font-extrabold text-[#bae6fd] leading-none">
                  {stage.mineOresPerCycle.toLocaleString('it-IT')} / 2h
                </span>
              </div>
            )}
          </div>
        ) : isHeroBattle || isGamabuntaEvent ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded shadow min-w-0 ${
                isGamabuntaEvent
                  ? 'bg-[#210d2e]/92 border border-[#c084fc]/85'
                  : 'bg-[#2a0b09]/92 border border-[#facc15]/85'
              }`}
            >
              <Swords className="w-3.5 h-3.5 text-[#fde047] shrink-0" />
              <span className="font-display text-[12.5px] font-extrabold text-[#fde69e] text-stroke-dark truncate">
                {stage.title}
              </span>
              <span
                className={`shrink-0 px-1 py-[1px] rounded text-[9px] font-black ${
                  isGamabuntaEvent
                    ? 'bg-[#581c87] border border-[#c084fc]/85 text-[#f5d0fe]'
                    : 'bg-[#7f1d1d] border border-[#facc15]/75 text-[#fde047]'
                }`}
              >
                BOSS
              </span>
            </div>
          </div>
        ) : (
          /* Left Loot Counters (Card · Chest · Silver) */
          <div className="flex items-center gap-3 tabular-nums">
            <div className="flex items-center gap-1">
              <span className="w-5 h-6 rounded-[2px] border border-purple-300 bg-gradient-to-b from-purple-600 to-indigo-950 flex items-center justify-center text-[10px] font-extrabold text-amber-200 shadow">
                ★
              </span>
              <span className="font-condensed text-[19px] font-extrabold text-white text-stroke-dark">
                {cardsLooted}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <span className="w-5 h-5 rounded-[3px] border border-amber-300 bg-gradient-to-b from-amber-400 to-amber-800 flex items-center justify-center text-[11px] shadow">
                🧰
              </span>
              <span className="font-condensed text-[19px] font-extrabold text-white text-stroke-dark">
                {chestsLooted}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <SilverCoinIcon className="w-5 h-5" />
              <span className="font-condensed text-[19px] font-extrabold text-white text-stroke-dark">
                {formatSilver(silverLooted)}
              </span>
            </div>
          </div>
        )}

        {/* Right Round Counter: Round 01/30 */}
        <div className="flex items-baseline gap-1.5 tabular-nums shrink-0">
          <span className="font-display text-[17px] font-extrabold text-[#f97316] text-stroke-dark tracking-wide">
            Round
          </span>
          <span className="font-condensed text-[23px] font-extrabold text-[#fde047] text-stroke-dark leading-none">
            {String(round).padStart(2, '0')}/30
          </span>
        </div>
      </header>

      {/* Middle Battlefield: Enemy Squad (Top) + Fight Start + Player Squad (Bottom) */}
      <div
        ref={battlefieldOuterRef}
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center overflow-hidden px-1"
      >
        <div
          style={{ width: `${gridW + 4}px` }}
          className="shrink-0 flex flex-col items-center justify-center"
        >
          {/* ENEMY SQUAD */}
          <div className="flex flex-col items-center justify-start">
            {enemyHasBackRow && (
              <div
                style={{ width: `${gridW}px`, gap: `${gridGap}px` }}
                className="grid grid-cols-3 justify-items-center items-end"
              >
                {enemyBackSlots.map((slot) =>
                  renderCardSlot(
                    sim.initialEnemies[slot],
                    enemyHps[slot] ?? 0,
                    enemyWraths[slot] ?? 0,
                    enemyChakras[slot] ?? 0,
                    'enemy',
                    slot,
                    enemyStatuses[slot] ?? [],
                    enemyAbsorbs[slot]
                  )
                )}
              </div>
            )}
            <div
              style={{
                width: `${gridW}px`,
                gap: `${gridGap}px`,
                marginTop: enemyHasBackRow ? `-${rowOverlap}px` : undefined,
              }}
              className="grid grid-cols-3 justify-items-center items-end"
            >
              {enemyFrontSlots.map((slot) =>
                renderCardSlot(
                  sim.initialEnemies[slot],
                  enemyHps[slot] ?? 0,
                  enemyWraths[slot] ?? 0,
                  enemyChakras[slot] ?? 0,
                  'enemy',
                  slot,
                  enemyStatuses[slot] ?? [],
                  enemyAbsorbs[slot]
                )
              )}
            </div>
          </div>

          {/* CENTER CLASH DIVIDER / "Fight Start" / Skill Activation Banner */}
          <div className="relative z-30 h-[26px] w-full flex items-center justify-center pointer-events-none">
            {showStartBanner && (
              <div className="animate-pulse font-display italic text-[24px] font-extrabold tracking-wide bg-gradient-to-b from-[#fef08a] via-[#f97316] to-[#dc2626] bg-clip-text text-transparent drop-shadow-[0_3px_6px_rgba(0,0,0,0.95)]">
                Fight Start
              </div>
            )}
            {!showStartBanner && skillBanner && !finished && (
              <div
                className={`max-w-[354px] truncate px-3 py-0.5 rounded-full border shadow-[0_0_16px_rgba(250,204,21,0.7)] text-[10.5px] font-extrabold text-stroke-dark ${
                  skillBanner.actionType === 'equipment'
                    ? 'bg-gradient-to-r from-[#083344] via-[#0e7490] to-[#083344] border-[#38bdf8] text-[#e0f2fe]'
                    : skillBanner.actionType === 'passive'
                      ? 'bg-gradient-to-r from-[#451a03] via-[#a16207] to-[#451a03] border-[#fde047] text-[#fef9c3]'
                      : skillBanner.actionType === 'unique'
                        ? 'bg-gradient-to-r from-[#7c2d12] via-[#b91c1c] to-[#7c2d12] border-[#fde047] text-[#fef08a]'
                        : 'bg-gradient-to-r from-[#0c4a6e] via-[#1d4ed8] to-[#0c4a6e] border-[#7dd3fc] text-[#e0f2fe]'
                }`}
              >
                {skillBanner.actionType === 'equipment' ? (
                  <>
                    [EQUIP] {skillBanner.attackerName}: {skillBanner.gearName ?? skillBanner.skillName}
                    {skillBanner.gearName ? ` · ${skillBanner.skillName}` : ''}!
                    {skillBanner.equipmentSummary ? ` (${skillBanner.equipmentSummary})` : ''}
                  </>
                ) : skillBanner.actionType === 'passive' ? (
                  <>
                    [PASSIVE] {skillBanner.attackerName}: {skillBanner.skillName}!
                    {skillBanner.passiveSummary ? ` (${skillBanner.passiveSummary})` : ''}
                  </>
                ) : (
                  <>
                    [{skillBanner.actionType === 'unique' ? 'UNIQUE' : 'ACTIVE'} · {skillBanner.damageType}]{' '}
                    {skillBanner.attackerName}: {skillBanner.skillName}!
                    {skillBanner.summonedClones != null && skillBanner.summonedClones > 0
                      ? ` (+${skillBanner.summonedClones} Cloni · +${skillBanner.summonedClones * 15}% T.ATK)`
                      : ''}
                    {skillBanner.allyClonesGranted != null && skillBanner.allyClonesGranted > 0
                      ? ` (+1 Clone a ${skillBanner.allyClonesGranted} alleat${skillBanner.allyClonesGranted === 1 ? 'o' : 'i'})`
                      : ''}
                    {skillBanner.weaknessInflicted ? ' (Weakness -15%!)' : ''}
                    {skillBanner.iceShieldApplied
                      ? ` (+${skillBanner.iceShieldCharges ?? 1} Taijutsu Shield!)`
                      : ''}
                    {skillBanner.teamNinjutsuShieldCount != null && skillBanner.teamNinjutsuShieldCount > 0
                      ? ` (+1 Ninjutsu Shield a ${skillBanner.teamNinjutsuShieldCount} alleat${
                          skillBanner.teamNinjutsuShieldCount === 1 ? 'o' : 'i'
                        }!)`
                      : skillBanner.ninjutsuShieldApplied
                        ? ` (+${skillBanner.ninjutsuShieldCharges ?? 1} Ninjutsu Shield!)`
                        : ''}
                    {skillBanner.reflectApplied
                      ? ` (+${skillBanner.reflectCharges ?? 1} Reflect!)`
                      : ''}
                    {skillBanner.teamBurnInflicted ? ' (Burn!)' : ''}
                    {skillBanner.absorbAdded != null && skillBanner.absorbAdded > 0
                      ? ` (+Absorb ${skillBanner.absorbAdded}!)`
                      : ''}
                    {skillBanner.stunnedTargets != null && skillBanner.stunnedTargets > 0
                      ? ` (${skillBanner.stunnedTargets} Stun!)`
                      : ''}
                    {skillBanner.sealedTargets != null && skillBanner.sealedTargets > 0
                      ? ` (${skillBanner.sealedTargets} Seal${skillBanner.selfSealed ? ' 3T' : ' 2T'}!)`
                      : ''}
                    {skillBanner.woundedTargets != null && skillBanner.woundedTargets > 0
                      ? ` (Wound ×${skillBanner.woundedTargets}!)`
                      : ''}
                    {skillBanner.poisonApplied
                      ? ` (Poison ${skillBanner.poisonTurns ?? 3}T${
                          (skillBanner.poisonCount ?? 1) > 1 ? ` ×${skillBanner.poisonCount}` : ''
                        }!)`
                      : ''}
                    {skillBanner.shockApplied
                      ? ` (Shock ${skillBanner.shockTurns ?? 2}T${
                          (skillBanner.shockCount ?? 1) > 1 ? ` ×${skillBanner.shockCount}` : ''
                        }!)`
                      : ''}
                    {skillBanner.explosiveTagsTargets != null && skillBanner.explosiveTagsTargets > 0
                      ? ` (Explosive Tags ×${skillBanner.explosiveTagsTargets}!)`
                      : ''}
                    {skillBanner.selfSealed ? ' (Self-Seal 2T!)' : ''}
                    {skillBanner.selfHealAmount != null && skillBanner.selfHealAmount > 0
                      ? ` (+Self Heal ${skillBanner.selfHealAmount})`
                      : ''}
                    {skillBanner.healBuffPerTurn != null && skillBanner.healBuffPerTurn > 0
                      ? ` (+Heal ${skillBanner.healBuffPerTurn}/T)`
                      : ''}
                    {skillBanner.cleansedCount != null && skillBanner.cleansedCount > 0
                      ? ' (CLEANSE!)'
                      : ''}
                    {(skillBanner.curseMarkPosCount ?? 0) > 0 || (skillBanner.curseMarkNegCount ?? 0) > 0
                      ? ` (${[
                          (skillBanner.curseMarkPosCount ?? 0) > 0
                            ? `+Curse ×${skillBanner.curseMarkPosCount}`
                            : '',
                          (skillBanner.curseMarkNegCount ?? 0) > 0
                            ? `-Curse ×${skillBanner.curseMarkNegCount}`
                            : '',
                        ]
                          .filter(Boolean)
                          .join(' / ')})`
                      : ''}
                    {skillBanner.berserkTriggered ? ' · BERSERK!' : ''}
                    {skillBanner.casterSacrificed ? ' · C0 SACRIFICE!' : ''}
                  </>
                )}
              </div>
            )}
            {!showStartBanner && !skillBanner && !finished && (
              <div className="max-w-[354px] truncate px-3 py-0.5 rounded-full bg-black/45 border border-amber-400/35 text-[10px] font-extrabold text-amber-100/90 tabular-nums">
                {sim.firstSide === 'player' ? 'La tua squadra attacca per prima' : 'Il nemico attacca per primo'} · Combat{' '}
                {formatSilver(sim.playerTotalCombat)} vs {formatSilver(sim.enemyTotalCombat)}
              </div>
            )}
          </div>

          {/* PLAYER SQUAD (In exact Formation order: Prima Fila = 0..2, Seconda Fila = 3..5) */}
          <div className="flex flex-col items-center justify-end">
            {/* Prima Fila (Slots 0, 1, 2) */}
            <div
              style={{ width: `${gridW}px`, gap: `${gridGap}px` }}
              className="grid grid-cols-3 justify-items-center items-end"
            >
              {playerFrontSlots.map((slot) =>
                renderCardSlot(
                  sim.initialPlayers[slot],
                  playerHps[slot] ?? 0,
                  playerWraths[slot] ?? 0,
                  playerChakras[slot] ?? 0,
                  'player',
                  slot,
                  playerStatuses[slot] ?? [],
                  playerAbsorbs[slot]
                )
              )}
            </div>
            {/* Seconda Fila (Slots 3, 4, 5) */}
            {playerHasBackRow && (
              <div
                style={{
                  width: `${gridW}px`,
                  gap: `${gridGap}px`,
                  marginTop: `-${rowOverlap}px`,
                }}
                className="grid grid-cols-3 justify-items-center items-end"
              >
                {playerBackSlots.map((slot) =>
                  renderCardSlot(
                    sim.initialPlayers[slot],
                    playerHps[slot] ?? 0,
                    playerWraths[slot] ?? 0,
                    playerChakras[slot] ?? 0,
                    'player',
                    slot,
                    playerStatuses[slot] ?? [],
                    playerAbsorbs[slot]
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Speed (x1/x2) & Skip Controls */}
      <footer className="relative z-20 flex items-center justify-between px-3 pb-1.5 pt-0">
        {/* x1 / x2 Speed Toggle */}
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
          className="group relative h-[34px] px-3.5 flex items-center gap-1 rounded-md bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] border-2 border-[#ffedd5] shadow-[0_4px_12px_rgba(0,0,0,0.85)] hover:brightness-110 active:scale-95 transition-all"
        >
          <span className="font-condensed text-[18px] font-extrabold italic text-white text-stroke-dark leading-none">
            &raquo; ×{speed}
          </span>
        </button>

        {/* Skip Battle Button */}
        <button
          type="button"
          onClick={handleSkip}
          disabled={finished}
          className="relative h-[34px] px-3.5 flex items-center gap-1 rounded-md bg-gradient-to-b from-[#6366f1] via-[#4338ca] to-[#1e1b4b] border-2 border-[#c7d2fe] shadow-[0_4px_12px_rgba(0,0,0,0.85)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-45"
        >
          <span className="font-condensed text-[18px] font-extrabold italic text-white text-stroke-dark leading-none">
            &raquo; Skip
          </span>
        </button>
      </footer>

      {/* Victory / Defeat Result Modal */}
      {finished && (
        <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-[340px] hud-plate rounded-lg overflow-hidden shadow-2xl border-2 border-[#e5be5c]">
            <div
              className={`px-4 py-2.5 text-center border-b border-[#c6a15b] ${
                sim.won
                  ? 'bg-gradient-to-b from-[#5c2c0e] to-[#261105]'
                  : 'bg-gradient-to-b from-[#4c1010] to-[#1c0606]'
              }`}
            >
              <h2 className="font-display text-xl font-extrabold tracking-wide text-[#fde69e] text-stroke-dark">
                {isMineBattle
                  ? sim.won
                    ? `MINE CAPTURED · ${stage.title}`
                    : `ASSAULT FAILED · ${stage.title}`
                  : isHeroBattle || isGamabuntaEvent
                    ? sim.won
                      ? `VICTORY · ${stage.title}`
                      : `DEFEAT · ${stage.title}`
                    : sim.won
                      ? `VICTORY · ${stage.code}`
                      : `DEFEAT · ${stage.code}`}
              </h2>
              {sim.won && !isNoLootBattle && (
                <div className="mt-1 flex items-center justify-center gap-1.5">
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`w-6 h-6 ${
                        idx <= sim.starsEarned
                          ? 'fill-[#fde047] text-[#92400e] drop-shadow-[0_0_6px_rgba(250,204,21,0.85)]'
                          : 'fill-stone-800 text-stone-950'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="p-3.5 space-y-3 text-xs">
              {isMineBattle ? (
                sim.won ? (
                  <div className="bg-[#120905] border border-[#4ade80]/60 rounded p-3 space-y-2 tabular-nums">
                    <div className="text-center font-extrabold text-[#4ade80] text-[13px]">
                      Hai conquistato {stage.title}!
                    </div>
                    <div className="flex items-center justify-between border-t border-[#5e4423]/70 pt-1.5">
                      <span className="text-amber-200/85 font-bold">Durata Occupazione:</span>
                      <span className="text-[#fef08a] font-extrabold">02:00:00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-amber-200/85 font-bold">Produzione (2h):</span>
                      <span className="text-[#7dd3fc] font-extrabold flex items-center gap-1">
                        <OreIcon className="w-3.5 h-3.5" />+
                        {(stage.mineOresPerCycle ?? 0).toLocaleString('it-IT')} Ores
                      </span>
                    </div>
                    <div className="text-[10.5px] text-amber-200/75 text-center pt-1 border-t border-[#5e4423]/70">
                      Timer avviato: al termine premi <strong>Collect</strong> per incassare tutte le Ores.
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#120905] border border-[#7f1d1d] rounded p-3 text-center space-y-1.5">
                    <div className="font-extrabold text-red-300">
                      Difensori della miniera troppo forti!
                    </div>
                    <div className="text-[11px] text-amber-200/85">
                      I <strong>6 Stamina</strong> restano consumati, ma <strong>nessuna conquista giornaliera</strong> è stata scalata.
                    </div>
                  </div>
                )
              ) : isHeroBattle ? (
                sim.won ? (
                  <div className="space-y-2.5">
                    <div className="bg-[#120905] border border-[#4ade80]/60 rounded p-3 text-center space-y-1.5">
                      <div className="font-extrabold text-[#4ade80] text-[13px]">
                        Hai sconfitto il Boss {stage.title}!
                      </div>
                      <div className="text-[11px] text-amber-200/80 border-t border-[#5e4423]/70 pt-1.5">
                        {droppedGearKeys.length > 0 || droppedItems.length > 0
                          ? 'Drop ottenuto! (0 EXP · 0 Silver · 0 Gold)'
                          : 'Nessun drop ottenuto in questa sfida (0 EXP · 0 Silver · 0 Gold).'}
                      </div>
                    </div>

                    {droppedGearKeys.length > 0 && (
                      <div className="bg-[#1b0e06] border border-[#ef4444]/85 rounded p-2 space-y-1.5">
                        <div className="text-[11px] font-extrabold text-[#fecaca] text-center">
                          Equipaggiamento Ottenuto (aggiunto all&apos;Inventario)!
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {droppedGearKeys.map((gKey, idx) => {
                            const isMightGuySuit = gKey === 'might-guy-suit';
                            const isMightyBelt = gKey === 'mighty-belt';
                            const isHandBandages = gKey === 'hand-bandages';
                            const isTsunadeCoat = gKey === 'tsunade-coat';
                            const isTsunadeNecklace = gKey === 'tsunade-necklace';
                            const isOrochimaruRing = gKey === 'orochimaru-ring';
                            const isSwordOfKusanagi = gKey === 'sword-of-kusanagi';
                            const isSlug = gKey === 'slug';
                            const isSacrifice = gKey === 'sacrifice';
                            const isSakuraGloves = gKey === 'sakura-gloves';
                            const isGamabunta = gKey === 'gamabunta';
                            const isShukakuBody = gKey === 'shukaku-body';
                            const isUniqueDrop =
                              isMightGuySuit ||
                              isMightyBelt ||
                              isHandBandages ||
                              isTsunadeCoat ||
                              isTsunadeNecklace ||
                              isOrochimaruRing ||
                              isSwordOfKusanagi ||
                              isSlug ||
                              isSacrifice ||
                              isSakuraGloves ||
                              isGamabunta ||
                              isShukakuBody;
                            const uniqueOwnerLabel =
                              isMightGuySuit || isMightyBelt || isHandBandages
                                ? 'Might Guy'
                                : isTsunadeCoat || isTsunadeNecklace || isSlug
                                  ? 'Tsunade'
                                  : isOrochimaruRing || isSwordOfKusanagi
                                    ? 'Orochimaru'
                                    : isSacrifice
                                      ? 'Chiyo'
                                      : isSakuraGloves
                                        ? 'Sakura'
                                        : isGamabunta
                                          ? 'Naruto / Jiraiya'
                                          : isShukakuBody
                                            ? 'Gaara'
                                            : undefined;
                            const gearName = isSacrifice
                              ? 'Sacrifice'
                              : isSakuraGloves
                                ? 'Sakura Gloves'
                                : isSlug
                                  ? 'Slug'
                                  : isSwordOfKusanagi
                                    ? 'Sword of Kusanagi'
                                    : isOrochimaruRing
                                      ? 'Orochimaru Ring'
                                      : isTsunadeNecklace
                                        ? 'Tsunade Necklace'
                                        : isTsunadeCoat
                                          ? 'Tsunade Coat'
                                          : isHandBandages
                                            ? 'Hand Bandages'
                                            : isMightyBelt
                                              ? 'Mighty Belt'
                                              : isMightGuySuit
                                                ? 'Might Guy Suit'
                                                : isGamabunta
                                                  ? 'Gamabunta'
                                                  : isShukakuBody
                                                    ? 'Shukaku Body'
                                                    : gKey;
                            const gearImg =
                              GEAR_ITEM_IMAGE_MAP[gKey] ?? '/assets/aistudio/image_089aa989.png';
                            const gearStatsLabel = isSacrifice
                              ? 'Lv.1 · HP +3600'
                              : isSakuraGloves
                                ? 'Lv.1 · T.ATK +1800 / N.ATK +1300 / Hit +25'
                                : isSlug
                                  ? 'Lv.1 · T.DEF +1800 / HP +720'
                                  : isSwordOfKusanagi
                                    ? 'Lv.1 · N.ATK +1200 / HP +240'
                                    : isOrochimaruRing
                                      ? 'Lv.1 · Chakra Rec +30 / Crit Rate +50'
                                      : isTsunadeNecklace
                                        ? 'Lv.1 · N.DEF +1200 / Chakra Max +100 / Hit +60'
                                        : isTsunadeCoat
                                          ? 'Lv.1 · HP +3600 / N.DEF +600'
                                          : isHandBandages
                                            ? 'Lv.1 · T.ATK +1200'
                                            : isMightyBelt
                                              ? 'Lv.1 · HP +900 / Crit Rate +25'
                                              : isMightGuySuit
                                                ? 'Lv.1 · Dodge +84 / T.DEF +360 / N.DEF +480'
                                                : isGamabunta
                                                  ? 'Lv.1 · N.ATK +1500 / N.DEF +180 / Chakra +150'
                                                  : 'Lv.1 · HP +6000 / T.DEF +360';
                            return (
                              <div
                                key={`${gKey}-${idx}`}
                                className={`flex items-center gap-1.5 px-2 py-1 rounded ${
                                  isUniqueDrop
                                    ? 'bg-[#220a0a] border border-[#ef4444]'
                                    : 'bg-[#120905] border border-[#38bdf8]/60'
                                }`}
                              >
                                <div
                                  className={`w-7 h-7 rounded-[3px] border overflow-hidden shrink-0 ${
                                    isUniqueDrop ? 'border-[#ef4444]' : 'border-[#38bdf8]'
                                  }`}
                                >
                                  <img
                                    src={gearImg}
                                    alt={gearName}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="leading-tight">
                                  <div className="flex items-center gap-1 flex-wrap">
                                    <span className="text-[11px] font-extrabold text-white">{gearName}</span>
                                    {isUniqueDrop && (
                                      <span className="px-1 py-[1px] rounded-[2px] bg-[#ef4444] text-[8.5px] font-black tracking-wide text-white leading-none">
                                        UNIQUE
                                      </span>
                                    )}
                                    {isUniqueDrop && uniqueOwnerLabel && (
                                      <span className="text-[9.5px] font-extrabold text-red-300">
                                        Solo: {uniqueOwnerLabel}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[9.5px] font-bold text-emerald-300">{gearStatsLabel}</div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {droppedItems.length > 0 && (
                      <div className="bg-[#1b0e06] border border-[#e11d48]/85 rounded p-2 space-y-1.5">
                        <div className="text-[11px] font-extrabold text-[#fecdd3] text-center">
                          Oggetti Progression Ottenuti (aggiunti al Package)!
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {droppedItems.map((it, idx) => {
                            const isBloodlineStone = it.itemKey === 'bloodline-stone';
                            return (
                              <div
                                key={`${it.itemKey}-${idx}`}
                                className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#120905] border border-[#e11d48]"
                              >
                                <div className="w-7 h-7 rounded-[3px] border border-[#e11d48] overflow-hidden shrink-0 flex items-center justify-center bg-[#180d07]">
                                  {isBloodlineStone ? (
                                    <BloodlineStoneIcon className="w-6 h-6" />
                                  ) : (
                                    <BloodlineStoneIcon className="w-6 h-6" />
                                  )}
                                </div>
                                <div className="leading-tight">
                                  <div className="text-[11px] font-extrabold text-white">
                                    {isBloodlineStone ? 'Bloodline Stone' : it.itemKey}
                                  </div>
                                  <div className="text-[9.5px] font-bold text-[#fda4af]">
                                    +{it.amount}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-[#120905] border border-[#7f1d1d] rounded p-3 text-center space-y-1.5">
                    <div className="font-extrabold text-red-300 text-[13px]">
                      Sconfitta contro {stage.title}!
                    </div>
                    <div className="text-[11px] text-amber-200/85">
                      I <strong>{stage.stamina} Stamina</strong> restano consumati. Nessuna ricompensa ottenuta.
                    </div>
                  </div>
                )
              ) : isGamabuntaEvent ? (
                sim.won ? (
                  <div className="space-y-2.5">
                    <div className="bg-[#160b20] border border-[#a855f7]/80 rounded p-2.5 text-center space-y-1">
                      <div className="font-extrabold text-[#4ade80] text-[13px]">
                        Hai sconfitto Gamabunta!
                      </div>
                      <div className="text-[10.5px] text-purple-200/85">
                        Exp Books accreditati in <strong>Package &rarr; Experience</strong> (0 EXP diretti &middot; 0 Silver &middot; 0 Gold &middot; 0 Bloodline Stone).
                      </div>
                    </div>

                    <div className="bg-[#1b0e06] border border-[#f5d068]/75 rounded p-2.5 space-y-2">
                      <div className="text-[11px] font-extrabold text-[#fde68a] text-center">
                        Exp Books Ottenuti
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {droppedExpBooks.map((entry) => {
                          const def = EXP_BOOK_BY_ID[entry.bookId];
                          return (
                            <div
                              key={entry.bookId}
                              className={`relative flex flex-col items-center rounded p-1.5 text-center border ${
                                entry.isBonus
                                  ? 'bg-[#2a0a0d] shadow-[0_0_12px_rgba(239,68,68,0.45)]'
                                  : 'bg-[#120905]'
                              }`}
                              style={{ borderColor: def.borderColor }}
                            >
                              {entry.isBonus && (
                                <span className="absolute -top-2 right-1 px-1 py-[1px] rounded bg-[#dc2626] border border-[#facc15] text-[8px] font-black text-[#fef08a] leading-none">
                                  BONUS
                                </span>
                              )}
                              <ExpBookIcon bookId={entry.bookId} size={32} />
                              <div className="text-[10.5px] font-extrabold text-white leading-tight mt-0.5">
                                {def.name}
                              </div>
                              <div className="text-[11px] font-black text-[#fde047] leading-tight tabular-nums">
                                &times;{entry.amount}
                              </div>
                              <div className="text-[8.5px] font-bold text-emerald-300/90 leading-tight tabular-nums">
                                {formatExpNumber(def.expValue)} EXP
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#120905] border border-[#7f1d1d] rounded p-3 text-center space-y-1.5">
                    <div className="font-extrabold text-red-300 text-[13px]">
                      Sconfitta contro Gamabunta!
                    </div>
                    <div className="text-[11px] text-amber-200/85">
                      I <strong>{stage.stamina} Stamina</strong> e <strong>1 tentativo giornaliero</strong> restano consumati. Nessun Exp Book ottenuto.
                    </div>
                  </div>
                )
              ) : sim.won ? (
                <>
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5 tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="text-amber-200/85 font-bold">EXP per Carta:</span>
                      <span className="text-[#4ade80] font-extrabold">+{stage.expReward} EXP</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-amber-200/85 font-bold">Silver Ottenuti:</span>
                      <span className="text-white font-extrabold flex items-center gap-1">
                        <SilverCoinIcon className="w-3.5 h-3.5" />+{formatSilver(stage.silverReward)}
                      </span>
                    </div>
                    {(stage.stonesReward ?? 0) > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-amber-200/85 font-bold">Breakthrough Stones:</span>
                        <span className="text-purple-300 font-extrabold">+{stage.stonesReward}</span>
                      </div>
                    )}
                  </div>

                  {droppedCardIds.length > 0 && (
                    <div className="bg-[#1b0e06] border border-[#eab308]/75 rounded p-2 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-[#fde047] text-center">
                        Carte Ottenute (Lv.0 · aggiunte all&apos;Inventario)!
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {droppedCardIds.map((tid, idx) => {
                          const tpl = resolveDungeonEnemyNinja(tid, state.ninjas);
                          const label = tpl?.shortName ?? tpl?.name ?? tid;
                          return (
                            <div
                              key={`${tid}-${idx}`}
                              className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#120905] border border-[#f5d068]/60"
                            >
                              {tpl && (
                                <div className="w-7 h-7 rounded-[3px] border-2 border-[#22c55e] overflow-hidden shrink-0">
                                  <NinjaPortraitArt
                                    artKey={tpl.artKey}
                                    imageUrl={tpl.imageUrl}
                                    alt={label}
                                  />
                                </div>
                              )}
                              <div className="leading-tight">
                                <div className="text-[11px] font-extrabold text-white">{label}</div>
                                <div className="text-[9.5px] font-bold text-emerald-300">Lv.0</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {droppedGearKeys.length > 0 && (
                    <div className="bg-[#1b0e06] border border-[#38bdf8]/75 rounded p-2 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-[#bae6fd] text-center">
                        Equipaggiamento Ottenuto (aggiunto all&apos;Inventario)!
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {droppedGearKeys.map((gKey, idx) => {
                          const isKunai2 = gKey === 'kunai-ii';
                          const isArmor2 = gKey === 'armor-ii';
                          const isNecklace2 = gKey === 'necklace-ii';
                          const isGloves2 = gKey === 'gloves-ii';
                          const isShoes2 = gKey === 'shoes-ii';
                          const isHeadband2 = gKey === 'headband-ii';
                          const isRing2 = gKey === 'ring-ii';
                          const isShuriken2 = gKey === 'shuriken-ii';
                          const isLeafHeadband = gKey === 'leaf-headband';
                          const isChuninArmor = gKey === 'chunin-armor';
                          const isNinjaShoes = gKey === 'ninja-shoes';
                          const isLeafNecklace = gKey === 'leaf-necklace';
                          const isTacticalGloves = gKey === 'tactical-gloves';
                          const isChuninRing = gKey === 'chunin-ring';
                          const isLightShuriken = gKey === 'light-shuriken';
                          const isShukakuBody = gKey === 'shukaku-body';
                          const isGamabunta = gKey === 'gamabunta';
                          const isMightGuySuit = gKey === 'might-guy-suit';
                          const isMightyBelt = gKey === 'mighty-belt';
                          const isHandBandages = gKey === 'hand-bandages';
                          const isTsunadeCoat = gKey === 'tsunade-coat';
                          const isTsunadeNecklace = gKey === 'tsunade-necklace';
                          const isOrochimaruRing = gKey === 'orochimaru-ring';
                          const isSwordOfKusanagi = gKey === 'sword-of-kusanagi';
                          const isSlug = gKey === 'slug';
                          const isKamui = gKey === 'kamui';
                          const isClayBody = gKey === 'clay-body';
                          const isItachiRing = gKey === 'itachi-ring';
                          const isTotsukaBlade = gKey === 'totsuka-blade';
                          const isSacrifice = gKey === 'sacrifice';
                          const isClayBird = gKey === 'clay-bird';
                          const isUniqueDrop =
                            isShukakuBody ||
                            isGamabunta ||
                            isMightGuySuit ||
                            isMightyBelt ||
                            isHandBandages ||
                            isTsunadeCoat ||
                            isTsunadeNecklace ||
                            isOrochimaruRing ||
                            isSwordOfKusanagi ||
                            isSlug ||
                            isKamui ||
                            isClayBody ||
                            isItachiRing ||
                            isTotsukaBlade ||
                            isSacrifice ||
                            isClayBird;
                          const uniqueOwnerLabel =
                            isMightGuySuit || isMightyBelt || isHandBandages
                              ? 'Might Guy'
                              : isTsunadeCoat || isTsunadeNecklace || isSlug
                                ? 'Tsunade'
                                : isOrochimaruRing || isSwordOfKusanagi
                                  ? 'Orochimaru'
                                  : isGamabunta
                                    ? 'Naruto / Jiraiya'
                                    : isShukakuBody
                                      ? 'Gaara'
                                      : isKamui
                                        ? 'Kakashi'
                                        : isClayBody || isClayBird
                                          ? 'Deidara'
                                          : isItachiRing || isTotsukaBlade
                                            ? 'Itachi'
                                            : isSacrifice
                                              ? 'Chiyo'
                                              : undefined;
                          const gearName = isClayBird
                            ? 'Clay Bird'
                            : isSacrifice
                              ? 'Sacrifice'
                              : isTotsukaBlade
                                ? 'Totsuka Blade'
                                : isItachiRing
                                  ? 'Itachi Ring'
                                  : isClayBody
                                    ? 'Clay Body'
                                    : isKamui
                                      ? 'Kamui'
                                      : isSlug
                                        ? 'Slug'
                                        : isSwordOfKusanagi
                                          ? 'Sword of Kusanagi'
                                          : isOrochimaruRing
                                            ? 'Orochimaru Ring'
                                            : isTsunadeNecklace
                                              ? 'Tsunade Necklace'
                                              : isTsunadeCoat
                                                ? 'Tsunade Coat'
                                                : isHandBandages
                                                  ? 'Hand Bandages'
                                                  : isMightyBelt
                                                    ? 'Mighty Belt'
                                                    : isMightGuySuit
                                                      ? 'Might Guy Suit'
                                                      : isGamabunta
                                                        ? 'Gamabunta'
                                                        : isShukakuBody
                                                          ? 'Shukaku Body'
                                                          : isLightShuriken
                                                            ? 'Light Shuriken'
                                                            : isChuninRing
                                                              ? 'Chunin Ring'
                                                              : isTacticalGloves
                                                                ? 'Tactical Gloves'
                                                                : isLeafNecklace
                                                                  ? 'Leaf necklace'
                                                                  : isNinjaShoes
                                                                    ? 'Ninja Shoes'
                                                                    : isChuninArmor
                                                                      ? 'Chunin armor'
                                                                      : isLeafHeadband
                                                                        ? 'Leaf Headband'
                                                                        : isShuriken2
                                                                          ? 'Shuriken II'
                                                                          : isRing2
                                                                            ? 'Ring II'
                                                                            : isHeadband2
                                                                              ? 'Headband II'
                                                                          : isShoes2
                                                                            ? 'Shoes II'
                                                                            : isGloves2
                                                                              ? 'Gloves II'
                                                                              : isNecklace2
                                                                                ? 'Necklace II'
                                                                                : isArmor2
                                                                                  ? 'Armor II'
                                                                                  : isKunai2
                                                                                    ? 'Kunai II'
                                                                                    : 'Kunai';
                          const gearImg =
                            GEAR_ITEM_IMAGE_MAP[gKey] ?? '/assets/aistudio/image_56b0f347.png';
                          const gearStatsLabel = isClayBird
                            ? 'Lv.1 · N.ATK +1440 / Hit +60 / Chakra Max +50'
                            : isSacrifice
                              ? 'Lv.1 · HP +3600'
                              : isTotsukaBlade
                                ? 'Lv.1 · N.ATK +2400 / Crit Rate +50 / Hit +60'
                                : isItachiRing
                                  ? 'Lv.1 · HP +1800 / N.ATK +1200 / Hit +60'
                                  : isClayBody
                                    ? 'Lv.1 · T.DEF +1200 / N.DEF +1200 / Crit Res +120'
                                    : isKamui
                                      ? 'Lv.1 · Dodge +240 / Crit Def +200 / T.DEF +1800'
                                      : isSlug
                                        ? 'Lv.1 · T.DEF +1800 / HP +720'
                                        : isSwordOfKusanagi
                                          ? 'Lv.1 · N.ATK +1200 / HP +240'
                                          : isOrochimaruRing
                                            ? 'Lv.1 · Chakra Rec +30 / Crit Rate +50'
                                            : isTsunadeNecklace
                                              ? 'Lv.1 · N.DEF +1200 / Chakra Max +100 / Hit +60'
                                              : isTsunadeCoat
                                                ? 'Lv.1 · HP +3600 / N.DEF +600'
                                                : isHandBandages
                                                  ? 'Lv.1 · T.ATK +1200'
                                                  : isMightyBelt
                                                    ? 'Lv.1 · HP +900 / Crit Rate +25'
                                                    : isMightGuySuit
                                                      ? 'Lv.1 · Dodge +84 / T.DEF +360 / N.DEF +480'
                                                      : isGamabunta
                                                        ? 'Lv.1 · N.ATK +1500 / N.DEF +180 / Chakra +150'
                                                        : isShukakuBody
                                                          ? 'Lv.1 · HP +6000 / T.DEF +360'
                                                          : isLightShuriken
                                                            ? 'Lv.1 · T.ATK +60 / N.ATK +60'
                                                            : isChuninRing
                                                              ? 'Lv.1 · Crit Rate +5 / Crit Scaler +5 / N.DEF +12'
                                                              : isTacticalGloves
                                                                ? 'Lv.1 · T.ATK +12 / N.ATK +12 / Hit +6'
                                                                : isLeafNecklace
                                                                  ? 'Lv.1 · N.DEF +54 / Dodge +4'
                                                                  : isNinjaShoes
                                                                    ? 'Lv.1 · HP +120 / Crit Res +2'
                                                                    : isChuninArmor
                                                                      ? 'Lv.1 · T.DEF +66 / N.DEF +54'
                                                                      : isLeafHeadband
                                                                        ? 'Lv.1 · HP +60 / T.DEF +30'
                                                                        : isShuriken2
                                                                          ? 'Lv.1 · N.ATK +420 / T.ATK +240'
                                                                          : isRing2
                                                                            ? 'Lv.1 · Crit Rate +30 / Crit Scaler +120 / N.DEF +240'
                                                                            : isHeadband2
                                                                              ? 'Lv.1 · HP +720 / N.DEF +360'
                                                                          : isShoes2
                                                                            ? 'Lv.1 · HP +720 / Crit Def +5 / Crit Res +120'
                                                                            : isGloves2
                                                                              ? 'Lv.1 · T.ATK +300 / N.ATK +180 / Hit +60'
                                                                              : isNecklace2
                                                                                ? 'Lv.1 · N.DEF +300 / Dodge +96'
                                                                                : isArmor2
                                                                                  ? 'Lv.1 · T.DEF +480 / N.DEF +360 / G.DEF +60'
                                                                                  : isKunai2
                                                                                    ? 'Lv.1 · T.ATK +420 / N.ATK +240'
                                                                                    : 'Lv.1 · T.ATK +12 / N.ATK +4';
                          return (
                            <div
                              key={`${gKey}-${idx}`}
                              className={`flex items-center gap-1.5 px-2 py-1 rounded ${
                                isUniqueDrop
                                  ? 'bg-[#220a0a] border border-[#ef4444]'
                                  : 'bg-[#120905] border border-[#38bdf8]/60'
                              }`}
                            >
                              <div
                                className={`w-7 h-7 rounded-[3px] border overflow-hidden shrink-0 ${
                                  isUniqueDrop ? 'border-[#ef4444]' : 'border-[#38bdf8]'
                                }`}
                              >
                                <img
                                  src={gearImg}
                                  alt={gearName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="leading-tight">
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-[11px] font-extrabold text-white">{gearName}</span>
                                  {isUniqueDrop && (
                                    <span className="px-1 py-[1px] rounded-[2px] bg-[#ef4444] text-[8.5px] font-black tracking-wide text-white leading-none">
                                      UNIQUE
                                    </span>
                                  )}
                                  {isUniqueDrop && uniqueOwnerLabel && (
                                    <span className="text-[9.5px] font-extrabold text-red-300">
                                      Solo: {uniqueOwnerLabel}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[9.5px] font-bold text-emerald-300">{gearStatsLabel}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {droppedFragments.length > 0 && (
                    <div className="bg-[#1b0e06] border border-[#c084fc]/75 rounded p-2 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-[#e9d5ff] text-center">
                        Frammenti Ottenuti!
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {droppedFragments.map((fd, idx) => {
                          const tpl = state.ninjas.find((n) => n.id === fd.ninjaId);
                          const label = tpl?.shortName ?? tpl?.name ?? fd.ninjaId;
                          return (
                            <div
                              key={`${fd.ninjaId}-${idx}`}
                              className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#120905] border border-[#c084fc]/60"
                            >
                              {tpl && (
                                <div className="w-7 h-7 rounded-[3px] border border-[#c084fc] overflow-hidden shrink-0">
                                  <NinjaPortraitArt
                                    artKey={tpl.artKey}
                                    imageUrl={tpl.imageUrl}
                                    alt={label}
                                  />
                                </div>
                              )}
                              <div className="leading-tight">
                                <div className="text-[11px] font-extrabold text-white">{label} Fragment</div>
                                <div className="text-[9.5px] font-bold text-purple-300">+{fd.amount}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {droppedItems.length > 0 && (
                    <div className="bg-[#1b0e06] border border-[#f59e0b]/75 rounded p-2 space-y-1.5">
                      <div className="text-[11px] font-extrabold text-[#fde68a] text-center">
                        Oggetti Progression Ottenuti (aggiunti al Package)!
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {droppedItems.map((it, idx) => {
                          const stoneDef = getChakraStoneById(it.itemKey);
                          const isBloodlineStone = it.itemKey === 'bloodline-stone';
                          const isIceMirror = it.itemKey === 'ice-mirror';
                          const isSingleSharingan = it.itemKey === 'single-sharingan';
                          const isShukakuEssence = it.itemKey === 'shukaku-essence';
                          const isSand = it.itemKey === 'sand';
                          const isSealOfOrochimaru = it.itemKey === 'seal-of-orochimaru';
                          return (
                            <div
                              key={`${it.itemKey}-${idx}`}
                              className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#120905] border"
                              style={{
                                borderColor: stoneDef
                                  ? stoneDef.colors.main
                                  : isBloodlineStone
                                    ? '#e11d48'
                                    : isIceMirror
                                      ? '#38bdf8'
                                      : isSingleSharingan
                                        ? '#ef4444'
                                        : isShukakuEssence
                                          ? '#f59e0b'
                                          : isSand
                                            ? '#eab308'
                                            : isSealOfOrochimaru
                                              ? '#a855f7'
                                              : 'rgba(245, 158, 11, 0.6)',
                              }}
                            >
                              <div
                                className="w-7 h-7 rounded-[3px] border overflow-hidden shrink-0 flex items-center justify-center bg-[#180d07]"
                                style={{
                                  borderColor: stoneDef
                                    ? stoneDef.colors.main
                                    : isBloodlineStone
                                      ? '#e11d48'
                                      : isIceMirror
                                        ? '#38bdf8'
                                        : isSingleSharingan
                                          ? '#ef4444'
                                          : isShukakuEssence
                                            ? '#f59e0b'
                                            : isSand
                                              ? '#eab308'
                                              : isSealOfOrochimaru
                                                ? '#a855f7'
                                                : '#f59e0b',
                                }}
                              >
                                {stoneDef ? (
                                  <ChakraStoneIcon tier={stoneDef.tier} className="w-6 h-6" />
                                ) : isBloodlineStone ? (
                                  <BloodlineStoneIcon className="w-6 h-6" />
                                ) : isIceMirror ? (
                                  <img
                                    src="/assets/aistudio/image_dfde8081.png"
                                    alt="Ice Mirror"
                                    className="w-full h-full object-cover"
                                  />
                                ) : isSingleSharingan ? (
                                  <img
                                    src="/assets/aistudio/image_ae37c13f.png"
                                    alt="Single Sharingan"
                                    className="w-full h-full object-cover"
                                  />
                                ) : isShukakuEssence ? (
                                  <ShukakuEssenceIcon className="w-6 h-6" />
                                ) : isSand ? (
                                  <SandIcon className="w-6 h-6" />
                                ) : isSealOfOrochimaru ? (
                                  <SealOfOrochimaruIcon className="w-6 h-6" />
                                ) : (
                                  <img
                                    src="/assets/aistudio/image_652c8bab.png"
                                    alt="Jutsu Scrolls"
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="leading-tight">
                                <div className="text-[11px] font-extrabold text-white">
                                  {stoneDef
                                    ? stoneDef.name
                                    : isBloodlineStone
                                      ? 'Bloodline Stone'
                                      : isIceMirror
                                        ? 'Ice Mirror'
                                        : isSingleSharingan
                                          ? 'Single Sharingan'
                                          : isShukakuEssence
                                            ? 'Shukaku Essence'
                                            : isSand
                                              ? 'Sand'
                                              : isSealOfOrochimaru
                                                ? 'Seal of Orochimaru'
                                                : 'Jutsu Scrolls'}
                                </div>
                                <div className="text-[9.5px] font-bold text-amber-300">+{it.amount}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {leveledNames.length > 0 && (
                    <div className="bg-emerald-950/55 border border-emerald-500/50 rounded px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-200 text-center">
                      Level Up! {leveledNames.join(', ')}
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-[#120905] border border-[#7f1d1d] rounded p-3 text-center space-y-1">
                  <div className="font-extrabold text-red-300">La tua squadra è stata sconfitta!</div>
                  <div className="text-[11px] text-amber-200/80">
                    Nessuna EXP ottenuta. Potenzia le carte o equipaggia oggetti in Equipment!
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLogOpen(true)}
                  className="px-3 py-2.5 rounded bg-[#1b0e06] border border-[#d6b168] text-xs font-extrabold text-[#fde69e] hover:brightness-115 active:scale-95 transition-all flex items-center gap-1 shrink-0"
                >
                  <ScrollText className="w-3.5 h-3.5" />
                  Log
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 gold-action-btn rounded py-2.5 text-sm font-extrabold"
                >
                  {isMineBattle
                    ? 'Return to Mine'
                    : isHeroBattle
                      ? 'Return to Fight The Hero'
                      : 'Return to Dungeon'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Battle Log Overlay Modal */}
      {logOpen && (
        <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-3">
          <div className="w-full max-w-[360px] max-h-[80%] hud-plate rounded-lg overflow-hidden shadow-2xl border-2 border-[#e5be5c] flex flex-col">
            <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#3d2314] to-[#1e1008] border-b border-[#c6a15b]">
              <div className="flex items-center gap-1.5">
                <ScrollText className="w-4 h-4 text-[#fde047]" />
                <h3 className="font-display text-sm font-extrabold text-[#fde69e]">Battle Log</h3>
              </div>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                aria-label="Chiudi Battle Log"
                className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll p-2.5 space-y-1.5 text-[11px]">
              {battleLogs.length === 0 ? (
                <div className="text-center text-amber-200/70 py-4 font-bold">
                  Nessuna azione registrata finora.
                </div>
              ) : (
                battleLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded px-2 py-1 border leading-snug ${
                      entry.tone === 'absorb'
                        ? 'bg-amber-950/50 border-[#fde047]/55 text-[#fef08a]'
                        : entry.tone === 'skill'
                          ? 'bg-orange-950/45 border-orange-400/45 text-amber-100'
                          : entry.tone === 'heal'
                            ? 'bg-emerald-950/45 border-emerald-400/45 text-emerald-200'
                            : entry.tone === 'stun'
                              ? 'bg-sky-950/45 border-sky-400/45 text-sky-200'
                              : entry.tone === 'dot'
                                ? 'bg-red-950/45 border-red-400/45 text-red-200'
                                : 'bg-[#120905]/85 border-[#5e4423] text-stone-200'
                    }`}
                  >
                    <span className="font-extrabold text-[#fde047] mr-1.5 tabular-nums">
                      [R{String(entry.round).padStart(2, '0')}]
                    </span>
                    <span className="font-semibold">{entry.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

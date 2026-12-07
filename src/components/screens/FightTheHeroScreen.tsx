import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, Flame, Lock, Shield, Swords, X } from 'lucide-react';
import { BLOODLINE_STONE_FIGHT_THE_HERO_DROP_CHANCE } from '../../data/bloodlineData';
import {
  computeHeroBossCombat,
  FIGHT_THE_HERO_STAGES,
  FightTheHeroStageDef,
} from '../../data/fightTheHeroData';
import { resolveDungeonEnemyNinja } from '../../data/trainData';
import { GameState } from '../../types/game';
import { formatSilver, getNinjaLevelBorderClass } from '../../utils/combatPower';
import { playSfx } from '../../utils/sound';
import { getFightTheHeroStageUnlockInfo } from '../../utils/unlocks';
import {
  BloodlineStoneIcon,
  CrimsonCloudWing,
  DungeonEnemyPortrait,
  GEAR_ITEM_IMAGE_MAP,
  ShurikenActionButton,
} from '../artwork/GameArt';

interface FightTheHeroScreenProps {
  state: GameState;
  onReturn: () => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

export const FightTheHeroScreen: React.FC<FightTheHeroScreenProps> = ({
  state,
  onReturn,
  onAction,
}) => {
  const [detailStage, setDetailStage] = useState<FightTheHeroStageDef | null>(null);

  const hasValidFormationNinja = useMemo(() => {
    const activeSlots = (state.formations[state.activeFormIndex] ?? []).slice(0, 6);
    return activeSlots.some(
      (nid) => Boolean(nid) && state.ninjas.some((n) => n.id === nid && n.owned)
    );
  }, [state.formations, state.activeFormIndex, state.ninjas]);

  const handleReturn = () => {
    playSfx('click', state.soundEnabled);
    onReturn();
  };

  const handleStartBattle = (stage: FightTheHeroStageDef) => {
    onAction('fight-the-hero-start-battle', { stageId: stage.id });
  };

  return (
    <div className="relative flex-1 min-h-0 flex flex-col px-2 pt-1.5 pb-1 bg-[#1b0b06]/78">
      {/* Top Event Header Bar with Back button */}
      <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5">
        <button
          type="button"
          onClick={handleReturn}
          className="h-8 px-2.5 rounded-[5px] hud-plate flex items-center gap-1 text-xs font-bold text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <Flame className="w-4 h-4 text-[#f97316] shrink-0" />
          <span className="font-display text-[14px] font-extrabold text-[#fde69e] text-stroke-dark truncate">
            Fight The Hero
          </span>
        </div>

        <span className="shrink-0 text-[11px] font-extrabold text-[#fde047] bg-[#2a120a] border border-[#c6a15b]/80 rounded px-2 py-0.5 tabular-nums shadow-sm">
          20 Stamina
        </span>
      </div>

      {/* Ornate Chapter-Style Banner flanked by Crimson Clouds (matching DungeonScreen) */}
      <div className="relative z-10 flex items-center justify-center">
        <CrimsonCloudWing />
        <div className="flex-1 -mx-3 h-[34px] bg-gradient-to-b from-[#3b1512] via-[#1c0908] to-[#290d0b] border-y-[1.5px] border-[#d6b168] shadow-[0_3px_8px_rgba(0,0,0,0.8)] flex items-center justify-center gap-2 px-3">
          <Swords className="w-4 h-4 text-[#facc15] shrink-0" />
          <span className="font-display text-[13.5px] font-extrabold text-[#fde69e] tracking-wide text-stroke-dark">
            Boss Challenge
          </span>
          <span className="px-1.5 py-[1px] rounded bg-[#7f1d1d] border border-[#facc15]/80 text-[9.5px] font-black tracking-wider text-[#fde047]">
            OPEN
          </span>
        </div>
        <CrimsonCloudWing flip />
      </div>

      {!hasValidFormationNinja && (
        <div className="mt-1.5 mx-1 px-2.5 py-1.5 rounded bg-[#3b1010]/90 border border-red-400/70 text-[11px] font-bold text-red-100 text-center shadow">
          Inserisci almeno 1 ninja nella Formation attiva per sfidare i Boss.
        </div>
      )}

      {/* Rolled Parchment Stage List (identical layout to DungeonScreen, NO Swp button) */}
      <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll py-2 px-1 space-y-2.5">
        {FIGHT_THE_HERO_STAGES.map((stage) => {
          const bossNinja = resolveDungeonEnemyNinja(stage.bossNinjaId, state.ninjas);
          const bossCombat = computeHeroBossCombat(stage.unitStats);
          const unlockInfo = getFightTheHeroStageUnlockInfo(stage.id, state.dungeonStars);
          const isLocked = !unlockInfo.unlocked;
          const canAffordStamina = state.stamina >= stage.staminaCost;
          const canAttack = !isLocked && canAffordStamina && hasValidFormationNinja;
          const formBorderClass = getNinjaLevelBorderClass(
            bossNinja?.level ?? 0,
            stage.bossEvolutionStage
          );

          return (
            <div key={stage.id} className="relative pt-1.5 pb-1">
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
                    'linear-gradient(180deg, rgba(226,204,170,0.90) 0%, rgba(201,171,128,0.84) 55%, rgba(182,148,104,0.90) 100%)',
                }}
              >
                {/* Left: Boss Portrait with Forma Border */}
                <div className="relative shrink-0">
                  <div
                    className={`w-[50px] h-[50px] rounded-[3px] border-2 overflow-hidden shadow bg-[#1e293b] ring-1 ring-[#facc15]/85 ${formBorderClass} ${
                      isLocked ? 'grayscale brightness-50' : ''
                    }`}
                  >
                    {bossNinja?.imageUrl ? (
                      <img
                        src={bossNinja.imageUrl}
                        alt={stage.bossDisplayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <DungeonEnemyPortrait enemyKey={stage.enemyKey} />
                    )}
                  </div>
                  {stage.slotUnits && stage.slotUnits.length > 1 && (
                    <span className="absolute -bottom-1 -right-1 px-1 py-[0.5px] rounded bg-[#4c1d95] border border-[#facc15] text-[8.5px] font-black text-[#fef08a] leading-none shadow">
                      ×{stage.slotUnits.length}
                    </span>
                  )}
                  {isLocked && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-6 h-6 rounded-full bg-[#180a06]/90 border border-[#facc15] flex items-center justify-center shadow">
                        <Lock className="w-3.5 h-3.5 text-[#fde047]" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Center: Stage Code + BOSS Tag + Title + Boss Info + Instance Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="shrink-0 px-2 py-[1px] rounded-full border text-[11.5px] font-extrabold leading-tight tabular-nums shadow-sm bg-gradient-to-b from-[#b91c1c] to-[#450a0a] border-[#facc15] text-[#fde047]">
                      {stage.code}
                    </span>
                    <span className="shrink-0 px-1.5 py-[1px] rounded bg-[#7f1d1d] border border-[#facc15]/80 text-[9.5px] font-black tracking-wider text-[#fde047] shadow-sm">
                      BOSS
                    </span>
                    <span className="text-[13.5px] font-extrabold text-white leading-tight truncate text-stroke-dark">
                      {stage.title}
                    </span>
                  </div>

                  <div className="text-[10.5px] font-extrabold text-[#3d1c0a] leading-tight truncate">
                    {stage.bossDisplayName} · {stage.uniqueSkillName} Lv.{stage.skillLevel} · HP{' '}
                    {formatSilver(stage.unitStats.hp)}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click', state.soundEnabled);
                        setDetailStage(stage);
                      }}
                      className="w-fit flex items-center gap-1 bg-gradient-to-b from-[#3f352e] to-[#1c1512] border border-[#6e5a47] rounded-[3px] pr-2 pl-0.5 py-[1px] hover:brightness-115 active:scale-95 transition-all shadow-sm cursor-pointer"
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-b from-slate-200 to-slate-500 border border-slate-800 flex items-center justify-center text-slate-900">
                        <ChevronDown className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span className="text-[10.5px] font-bold text-white leading-none">
                        Instance Details
                      </span>
                    </button>

                    <span className="text-[10px] font-extrabold text-[#fef08a] text-stroke-dark tabular-nums">
                      {stage.staminaCost} Stamina
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {stage.gearDrops?.map((gd) => {
                      const gearImg = GEAR_ITEM_IMAGE_MAP[gd.itemKey];
                      const isUniqueDrop = Boolean(
                        gd.isUnique ||
                          gd.itemKey === 'might-guy-suit' ||
                          gd.itemKey === 'mighty-belt' ||
                          gd.itemKey === 'hand-bandages'
                      );
                      return (
                        <span
                          key={gd.itemKey}
                          className={`inline-flex items-center gap-1 px-1.5 py-[1px] rounded text-[9px] font-extrabold shadow-sm ${
                            isUniqueDrop
                              ? 'bg-[#2a0a0a]/95 border border-[#ef4444] text-[#fecaca]'
                              : 'bg-[#182230]/95 border border-[#38bdf8]/70 text-[#bae6fd]'
                          }`}
                        >
                          {gearImg && (
                            <img
                              src={gearImg}
                              alt={gd.label}
                              className={`w-3.5 h-3.5 rounded-[2px] object-cover border shrink-0 ${
                                isUniqueDrop ? 'border-[#ef4444]' : 'border-[#38bdf8]/70'
                              }`}
                            />
                          )}
                          {isUniqueDrop && (
                            <span className="px-1 py-[0.5px] rounded-[2px] bg-[#ef4444] text-[7.5px] font-black tracking-wide text-white leading-none">
                              UNIQUE
                            </span>
                          )}
                          <span className="whitespace-nowrap">
                            {Math.round(gd.chance * 100)}% {gd.label.replace(/\s*\(Lv\.1\)$/, '')}
                          </span>
                        </span>
                      );
                    })}
                    <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded text-[9px] font-extrabold shadow-sm bg-[#2b0812]/95 border border-[#e11d48] text-[#fecdd3]">
                      <BloodlineStoneIcon className="w-3.5 h-3.5 shrink-0" />
                      <span className="whitespace-nowrap">
                        {Math.round(BLOODLINE_STONE_FIGHT_THE_HERO_DROP_CHANCE * 100)}% Bloodline Stone
                      </span>
                    </span>
                  </div>
                </div>

                {/* Right: ONLY Atk Shuriken Button (NO Swp Button) or Lock Pill */}
                <div className="flex flex-col items-end justify-center gap-1 shrink-0">
                  {isLocked ? (
                    <div className="px-2 py-1.5 rounded-[5px] bg-[#1a0b07]/92 border border-[#b8924d] flex flex-col items-center gap-0.5 shadow text-center">
                      <Lock className="w-4 h-4 text-[#fde047]" />
                      <span className="text-[9.5px] font-black text-[#fef3c7] leading-tight whitespace-nowrap">
                        {unlockInfo.requirementLabel}
                      </span>
                    </div>
                  ) : (
                    <ShurikenActionButton
                      label="Atk"
                      disabled={!canAttack}
                      onClick={() => handleStartBattle(stage)}
                      title={
                        !hasValidFormationNinja
                          ? 'Inserisci almeno 1 ninja nella formazione attiva'
                          : !canAffordStamina
                            ? `Stamina insufficiente (${stage.staminaCost} richiesta)`
                            : `Sfida ${stage.title} (${stage.bossDisplayName} · Combat ${formatSilver(bossCombat)} · ${stage.staminaCost} Stamina)`
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Boss Instance Details Modal (NO Sweep button) */}
      {detailStage && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4">
          {(() => {
            const bossNinja = resolveDungeonEnemyNinja(detailStage.bossNinjaId, state.ninjas);
            const bossCombat = computeHeroBossCombat(detailStage.unitStats);
            const formBorderClass = getNinjaLevelBorderClass(
              bossNinja?.level ?? 0,
              detailStage.bossEvolutionStage
            );
            const detailUnlock = getFightTheHeroStageUnlockInfo(detailStage.id, state.dungeonStars);
            const canBattle =
              detailUnlock.unlocked &&
              state.stamina >= detailStage.staminaCost &&
              hasValidFormationNinja;

            return (
              <div className="w-full max-w-[350px] hud-plate rounded-lg overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-b from-[#4a1812] to-[#1e0b08] border-b border-[#c6a15b]">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="font-display text-sm font-extrabold text-[#fde69e] truncate">
                      {detailStage.code} · {detailStage.title}
                    </h2>
                    <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#7f1d1d] border border-[#facc15]/80 text-[9.5px] font-black text-[#fde047]">
                      BOSS
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailStage(null)}
                    aria-label="Close boss details"
                    className="w-7 h-7 rounded-full bg-[#140a06] border border-[#b8924d] flex items-center justify-center text-amber-200 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 space-y-2.5 text-xs">
                  {/* Boss Header (single or multi-unit formation) */}
                  {detailStage.slotUnits && detailStage.slotUnits.length > 0 ? (
                    <div className="space-y-1.5">
                      {detailStage.slotUnits.map((unitSpec) => {
                        const unitNinja = resolveDungeonEnemyNinja(unitSpec.ninjaId, state.ninjas);
                        const unitBorderClass = getNinjaLevelBorderClass(
                          unitNinja?.level ?? 0,
                          unitSpec.evolutionStage
                        );
                        return (
                          <div
                            key={`${detailStage.id}-slot-${unitSpec.slot}`}
                            className="flex items-center gap-2.5 bg-[#120905] border border-[#6e4f28] rounded p-2"
                          >
                            <div
                              className={`w-11 h-11 rounded-[3px] border-2 overflow-hidden shrink-0 bg-[#1e293b] ${unitBorderClass}`}
                            >
                              {unitNinja?.imageUrl ? (
                                <img
                                  src={unitNinja.imageUrl}
                                  alt={unitSpec.displayName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <DungeonEnemyPortrait enemyKey={detailStage.enemyKey} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-[13px] font-extrabold text-[#fde69e] truncate">
                                  {unitSpec.displayName}
                                </span>
                                <span className="text-[9.5px] font-extrabold text-amber-200/80 shrink-0">
                                  {unitSpec.positionLabel}
                                </span>
                              </div>
                              <div className="text-[10.5px] font-bold text-orange-300 truncate">
                                Unique: {unitSpec.uniqueSkillName} Lv.{unitSpec.skillLevel} · Wrath{' '}
                                {unitSpec.startingWrath}
                              </div>
                              {unitSpec.passiveSkills && unitSpec.passiveSkills.length > 0 && (
                                <div className="text-[10px] font-bold text-emerald-300 truncate">
                                  Passive:{' '}
                                  {unitSpec.passiveSkills
                                    .map((p) => `${p.name} Lv.${p.level}`)
                                    .join(', ')}
                                </div>
                              )}
                              {unitSpec.equippedGear && unitSpec.equippedGear.length > 0 && (
                                <div className="text-[10px] font-bold text-rose-200/95 truncate">
                                  Equip: {unitSpec.equippedGear.map((g) => g.name).join(' · ')}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 bg-[#120905] border border-[#6e4f28] rounded p-2">
                      <div
                        className={`w-12 h-12 rounded-[3px] border-2 overflow-hidden shrink-0 bg-[#1e293b] ${formBorderClass}`}
                      >
                        {bossNinja?.imageUrl ? (
                          <img
                            src={bossNinja.imageUrl}
                            alt={detailStage.bossDisplayName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <DungeonEnemyPortrait enemyKey={detailStage.enemyKey} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[13.5px] font-extrabold text-[#fde69e] truncate">
                            {detailStage.bossDisplayName}
                          </span>
                          <span className="text-[10px] font-extrabold text-amber-200/80 shrink-0">
                            {detailStage.bossFormLabel}
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-orange-300">
                          Unique: {detailStage.uniqueSkillName} Lv.{detailStage.skillLevel}
                          {detailStage.startingWrath != null
                            ? ` · Wrath Iniziale ${detailStage.startingWrath}`
                            : ''}
                        </div>
                        {detailStage.passiveSkills && detailStage.passiveSkills.length > 0 && (
                          <div className="text-[10.5px] font-bold text-emerald-300 truncate">
                            Passive:{' '}
                            {detailStage.passiveSkills
                              .map((p) => `${p.name} Lv.${p.level}`)
                              .join(', ')}
                          </div>
                        )}
                        {detailStage.equippedGear && detailStage.equippedGear.length > 0 && (
                          <div className="text-[10px] font-bold text-rose-200/95 truncate">
                            Equip: {detailStage.equippedGear.map((g) => g.name).join(' · ')}
                          </div>
                        )}
                        <div className="text-[10.5px] text-amber-100/80 tabular-nums">
                          Posizione: Front Row (Centro) · Combat {formatSilver(bossCombat)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Full Boss Stats Grid */}
                  <div className="bg-[#120905] border border-[#5e4423] rounded p-2.5 space-y-1.5 tabular-nums">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#fde047] border-b border-[#5e4423]/70 pb-1">
                      <Shield className="w-3.5 h-3.5" />
                      <span>Statistiche Boss</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">HP</span>
                        <span className="font-extrabold text-emerald-300">
                          {formatSilver(detailStage.unitStats.hp)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">Stamina</span>
                        <span className="font-extrabold text-sky-300">
                          {detailStage.staminaCost}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">T.ATK</span>
                        <span className="font-bold text-white">
                          {formatSilver(detailStage.unitStats.tAtk)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">N.ATK</span>
                        <span className="font-bold text-white">
                          {formatSilver(detailStage.unitStats.nAtk)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">T.DEF</span>
                        <span className="font-bold text-white">
                          {formatSilver(detailStage.unitStats.tDef)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">N.DEF</span>
                        <span className="font-bold text-white">
                          {formatSilver(detailStage.unitStats.nDef)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">G.DEF</span>
                        <span className="font-bold text-white">
                          {formatSilver(detailStage.unitStats.gDef)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">Hit / Dodge</span>
                        <span className="font-bold text-white">
                          {detailStage.unitStats.hit} / {detailStage.unitStats.dodge}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">Crit Rate / Res</span>
                        <span className="font-bold text-white">
                          {detailStage.unitStats.critRate} / {detailStage.unitStats.critRes}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-amber-200/75">Crit Scaler / Def</span>
                        <span className="font-bold text-white">
                          {detailStage.unitStats.critScaler} / {detailStage.unitStats.critDef}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rewards / Boss Drops Notice */}
                  <div className="bg-[#120905] border border-[#5e4423] rounded px-2.5 py-2 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-amber-200/80 font-bold">Ricompense:</span>
                      <span className="font-bold text-amber-100/90">0 EXP · 0 Silver · 0 Gold</span>
                    </div>
                    <div className="pt-1 border-t border-[#3b2712] flex flex-wrap gap-1.5">
                      {detailStage.gearDrops?.map((gd) => {
                        const gearImg = GEAR_ITEM_IMAGE_MAP[gd.itemKey];
                        const isUniqueDrop = Boolean(
                          gd.isUnique ||
                            gd.itemKey === 'might-guy-suit' ||
                            gd.itemKey === 'mighty-belt' ||
                            gd.itemKey === 'hand-bandages'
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
                                className={`w-4 h-4 rounded-[2px] object-cover border ${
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
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-extrabold bg-[#2b0812] border border-[#e11d48] text-[#fecdd3]">
                        <BloodlineStoneIcon className="w-4 h-4 shrink-0" />
                        <span>
                          {Math.round(BLOODLINE_STONE_FIGHT_THE_HERO_DROP_CHANCE * 100)}% Bloodline Stone (×1)
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Single Battle Action (NO Sweep) */}
                  <button
                    type="button"
                    disabled={!canBattle}
                    onClick={() => {
                      if (!detailUnlock.unlocked) return;
                      const target = detailStage;
                      setDetailStage(null);
                      handleStartBattle(target);
                    }}
                    className="w-full gold-action-btn rounded py-2 text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
                  >
                    {detailUnlock.unlocked ? (
                      <>
                        <Swords className="w-3.5 h-3.5" />
                        <span>Battle Now ({detailStage.staminaCost} Stamina)</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Bloccato · {detailUnlock.requirementLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

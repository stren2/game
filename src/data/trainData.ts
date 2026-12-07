import { FrameStyle, GameState, Ninja, NinjaGrade } from '../types/game';
import { EVOLUTION_STAGE_TABLE, getCardIdentityKey, getNinjaMaxLevel } from '../utils/combatPower';
import { INITIAL_GAME_STATE } from './initialData';

export interface TrainMaterialRequirement {
  id: string;
  label: string;
  kind?: 'ninja' | 'item';
  templateId?: string;
  requiredEvolutionStage?: number;
  inventoryKey?: keyof GameState['inventory'];
  count: number;
  imageUrl?: string;
  iconType?: 'shukaku-essence' | 'sand' | 'seal-of-orochimaru';
  artKey?: Ninja['artKey'];
  frameStyle: FrameStyle;
}

export interface TrainEvolutionRecipe {
  id: string;
  sourceTemplateId: string;
  sourceStage?: number;
  targetStage?: number;
  sourcePreviewName?: string;
  sourcePreviewImageUrl?: string;
  requiredLevel: number;
  baseMaxLevel: number;
  evolvedMaxLevel: number;
  currentSkillName: string;
  newSkillName: string;
  evolvedName: string;
  evolvedShortName: string;
  evolvedTitle: string;
  evolvedImageUrl: string;
  evolvedGrade: NinjaGrade;
  evolvedFrameStyle: FrameStyle;
  materials: TrainMaterialRequirement[];
}

export const TRAIN_EVOLUTIONS: TrainEvolutionRecipe[] = [
  {
    id: 'train-naruto-2',
    sourceTemplateId: 'naruto-lvl-0',
    sourceStage: 1,
    targetStage: 2,
    requiredLevel: EVOLUTION_STAGE_TABLE[2].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(1),
    evolvedMaxLevel: getNinjaMaxLevel(2),
    currentSkillName: 'Shadow Clone',
    newSkillName: 'Multi Shadow Clone',
    evolvedName: 'Naruto (Forbidden Scroll)',
    evolvedShortName: 'Naruto II',
    evolvedTitle: 'Konoha Genin · Forbidden Scroll',
    evolvedImageUrl: '/assets/aistudio/image_0870da07.png',
    evolvedGrade: 'S',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-naruto',
        label: 'Naruto',
        templateId: 'naruto-lvl-0',
        count: 1,
        imageUrl: '/assets/aistudio/image_3b3e75b9.png',
        artKey: 'naruto-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-sasuke',
        label: 'Sasuke',
        templateId: 'sasuke-uchiha-lvl-0',
        count: 1,
        imageUrl: '/assets/aistudio/image_4831d31f.png',
        artKey: 'sasuke-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-jutsu-scroll',
        label: 'Jutsu Scroll',
        kind: 'item',
        inventoryKey: 'jutsuScrolls',
        count: 1,
        imageUrl: '/assets/aistudio/image_652c8bab.png',
        frameStyle: 'gold',
      },
    ],
  },
  {
    id: 'train-naruto-3',
    sourceTemplateId: 'naruto-lvl-0',
    sourceStage: 2,
    targetStage: 3,
    sourcePreviewName: 'Naruto II',
    sourcePreviewImageUrl: '/assets/aistudio/image_0870da07.png',
    requiredLevel: EVOLUTION_STAGE_TABLE[3].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(2),
    evolvedMaxLevel: getNinjaMaxLevel(3),
    currentSkillName: 'Multi Shadow Clone',
    newSkillName: 'Demon Fox Chakra',
    evolvedName: 'Naruto (Demon Fox Chakra)',
    evolvedShortName: 'Naruto III',
    evolvedTitle: 'Konoha Genin · Nine-Tails Chakra',
    evolvedImageUrl: '/assets/aistudio/image_b8a447b9.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-naruto-2',
        label: 'Naruto II',
        templateId: 'naruto-lvl-0',
        requiredEvolutionStage: 2,
        count: 1,
        imageUrl: '/assets/aistudio/image_0870da07.png',
        artKey: 'naruto-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-sasuke-2',
        label: 'Sasuke II',
        templateId: 'sasuke-uchiha-lvl-0',
        requiredEvolutionStage: 2,
        count: 1,
        imageUrl: '/assets/aistudio/image_3e5265e2.png',
        artKey: 'sasuke-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-haku',
        label: 'Haku',
        templateId: 'haku',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_74e61699.png',
        artKey: 'haku-mist',
        frameStyle: 'purple',
      },
      {
        id: 'mat-ice-mirror',
        label: 'Ice Mirror',
        kind: 'item',
        inventoryKey: 'iceMirrors',
        count: 10,
        imageUrl: '/assets/aistudio/image_dfde8081.png',
        frameStyle: 'purple',
      },
    ],
  },
  {
    id: 'train-sasuke-2',
    sourceTemplateId: 'sasuke-uchiha-lvl-0',
    sourceStage: 1,
    targetStage: 2,
    requiredLevel: EVOLUTION_STAGE_TABLE[2].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(1),
    evolvedMaxLevel: getNinjaMaxLevel(2),
    currentSkillName: 'Flame Shuriken',
    newSkillName: 'Flame Shuriken II: Sharingan',
    evolvedName: 'Sasuke (Sharingan)',
    evolvedShortName: 'Sasuke II',
    evolvedTitle: 'Konoha Genin · Two-Tomoe Sharingan',
    evolvedImageUrl: '/assets/aistudio/image_3e5265e2.png',
    evolvedGrade: 'S',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-naruto',
        label: 'Naruto',
        templateId: 'naruto-lvl-0',
        count: 1,
        imageUrl: '/assets/aistudio/image_3b3e75b9.png',
        artKey: 'naruto-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-sakura',
        label: 'Sakura',
        templateId: 'sakura',
        count: 1,
        imageUrl: '/assets/aistudio/image_c5399e2f.png',
        artKey: 'sakura-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-single-sharingan',
        label: 'Single Sharingan',
        kind: 'item',
        inventoryKey: 'singleSharingans',
        count: 10,
        imageUrl: '/assets/aistudio/image_ae37c13f.png',
        frameStyle: 'crimson-gold',
      },
    ],
  },
  {
    id: 'train-sasuke-3',
    sourceTemplateId: 'sasuke-uchiha-lvl-0',
    sourceStage: 2,
    targetStage: 3,
    sourcePreviewName: 'Sasuke II',
    sourcePreviewImageUrl: '/assets/aistudio/image_3e5265e2.png',
    requiredLevel: EVOLUTION_STAGE_TABLE[3].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(2),
    evolvedMaxLevel: getNinjaMaxLevel(3),
    currentSkillName: 'Flame Shuriken II: Sharingan',
    newSkillName: 'Lose Control',
    evolvedName: 'Sasuke (Curse Mark)',
    evolvedShortName: 'Sasuke III',
    evolvedTitle: 'Konoha Genin · Curse Mark of Heaven',
    evolvedImageUrl: '/assets/aistudio/image_6ebe35bf.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-naruto-3',
        label: 'Naruto III',
        templateId: 'naruto-lvl-0',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_b8a447b9.png',
        artKey: 'naruto-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-sakura-2',
        label: 'Sakura II',
        templateId: 'sakura',
        requiredEvolutionStage: 2,
        count: 1,
        imageUrl: '/assets/aistudio/image_fca895a4.png',
        artKey: 'sakura-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-seal-of-orochimaru',
        label: 'Seal of Orochimaru',
        kind: 'item',
        inventoryKey: 'sealOfOrochimaru',
        count: 1,
        iconType: 'seal-of-orochimaru',
        frameStyle: 'purple',
      },
    ],
  },
  {
    id: 'train-sakura-2',
    sourceTemplateId: 'sakura',
    sourceStage: 1,
    targetStage: 2,
    requiredLevel: EVOLUTION_STAGE_TABLE[2].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(1),
    evolvedMaxLevel: getNinjaMaxLevel(2),
    currentSkillName: 'Healing Hands',
    newSkillName: 'Protective Healing',
    evolvedName: 'Sakura (Medical Chunin)',
    evolvedShortName: 'Sakura II',
    evolvedTitle: 'Konoha Chunin · Medical Ninja',
    evolvedImageUrl: '/assets/aistudio/image_fca895a4.png',
    evolvedGrade: 'S',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-naruto',
        label: 'Naruto',
        templateId: 'naruto-lvl-0',
        count: 1,
        imageUrl: '/assets/aistudio/image_3b3e75b9.png',
        artKey: 'naruto-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-sasuke',
        label: 'Sasuke',
        templateId: 'sasuke-uchiha-lvl-0',
        count: 1,
        imageUrl: '/assets/aistudio/image_4831d31f.png',
        artKey: 'sasuke-genin',
        frameStyle: 'green',
      },
    ],
  },
  {
    id: 'train-sakura-3',
    sourceTemplateId: 'sakura',
    sourceStage: 2,
    targetStage: 3,
    sourcePreviewName: 'Sakura II',
    sourcePreviewImageUrl: '/assets/aistudio/image_fca895a4.png',
    requiredLevel: EVOLUTION_STAGE_TABLE[3].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(2),
    evolvedMaxLevel: getNinjaMaxLevel(3),
    currentSkillName: 'Protective Healing',
    newSkillName: 'Healing Principle',
    evolvedName: 'Sakura III',
    evolvedShortName: 'Sakura III',
    evolvedTitle: 'Konoha Jonin · Hundred Healings Disciple',
    evolvedImageUrl: '/assets/aistudio/image_86abcb57.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-sasori',
        label: 'Sasori',
        templateId: 'sasori',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_57679b67.png',
        artKey: 'sasori',
        frameStyle: 'purple',
      },
      {
        id: 'mat-chiyo',
        label: 'Chiyo',
        templateId: 'chiyo',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_5e29bf91.png',
        artKey: 'chiyo',
        frameStyle: 'purple',
      },
      {
        id: 'mat-naruto-3',
        label: 'Naruto III',
        templateId: 'naruto-lvl-0',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_b8a447b9.png',
        artKey: 'naruto-genin',
        frameStyle: 'purple',
      },
    ],
  },
  {
    id: 'train-haku-2',
    sourceTemplateId: 'haku',
    sourceStage: 1,
    targetStage: 2,
    requiredLevel: EVOLUTION_STAGE_TABLE[2].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(1),
    evolvedMaxLevel: getNinjaMaxLevel(2),
    currentSkillName: 'Mirror Ice',
    newSkillName: 'Death Mirror',
    evolvedName: 'Haku (Death Mirror)',
    evolvedShortName: 'Haku II',
    evolvedTitle: 'Hidden Mist · Demonic Ice Mirrors',
    evolvedImageUrl: '/assets/aistudio/image_57fc27ca.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-naruto-3',
        label: 'Naruto III',
        templateId: 'naruto-lvl-0',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_b8a447b9.png',
        artKey: 'naruto-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-kakashi',
        label: 'Kakashi',
        templateId: 'kakashi',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_814cdd4b.png',
        artKey: 'kakashi-jonin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-zabuza',
        label: 'Zabuza',
        templateId: 'zabuza',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_1d439d84.png',
        artKey: 'zabuza-mist',
        frameStyle: 'purple',
      },
      {
        id: 'mat-ice-mirror',
        label: 'Ice Mirror',
        kind: 'item',
        inventoryKey: 'iceMirrors',
        count: 10,
        imageUrl: '/assets/aistudio/image_dfde8081.png',
        frameStyle: 'purple',
      },
    ],
  },
  {
    id: 'train-gaara-2',
    sourceTemplateId: 'gaara',
    sourceStage: 1,
    targetStage: 2,
    requiredLevel: EVOLUTION_STAGE_TABLE[2].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(1),
    evolvedMaxLevel: getNinjaMaxLevel(2),
    currentSkillName: 'Sand Storm',
    newSkillName: 'Cursed Sand',
    evolvedName: 'Gaara II',
    evolvedShortName: 'Gaara II',
    evolvedTitle: 'Hidden Sand · Shukaku Awakening',
    evolvedImageUrl: '/assets/aistudio/image_ebd514f7.png',
    evolvedGrade: 'S',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-kankuro',
        label: 'Kankuro',
        templateId: 'kankuro',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_f9b218ce.png',
        artKey: 'kankuro-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-temari',
        label: 'Temari',
        templateId: 'temari',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_8321186b.png',
        artKey: 'temari-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-sand',
        label: 'Sand',
        kind: 'item',
        inventoryKey: 'sands',
        count: 150,
        iconType: 'sand',
        frameStyle: 'gold',
      },
      {
        id: 'mat-shukaku-essence',
        label: 'Shukaku Essence',
        kind: 'item',
        inventoryKey: 'shukakuEssences',
        count: 100,
        iconType: 'shukaku-essence',
        frameStyle: 'purple',
      },
    ],
  },
  {
    id: 'train-gaara-3',
    sourceTemplateId: 'gaara',
    sourceStage: 2,
    targetStage: 3,
    sourcePreviewName: 'Gaara II',
    sourcePreviewImageUrl: '/assets/aistudio/image_ebd514f7.png',
    requiredLevel: EVOLUTION_STAGE_TABLE[3].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(2),
    evolvedMaxLevel: getNinjaMaxLevel(3),
    currentSkillName: 'Cursed Sand',
    newSkillName: 'Great Cursed Sand',
    evolvedName: 'Gaara III',
    evolvedShortName: 'Gaara III',
    evolvedTitle: 'Hidden Sand · Shukaku Manifestation',
    evolvedImageUrl: '/assets/aistudio/image_189bcee8.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-sasuke-3',
        label: 'Sasuke III',
        templateId: 'sasuke-uchiha-lvl-0',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_6ebe35bf.png',
        artKey: 'sasuke-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-naruto-2',
        label: 'Naruto II',
        templateId: 'naruto-lvl-0',
        requiredEvolutionStage: 2,
        count: 1,
        imageUrl: '/assets/aistudio/image_0870da07.png',
        artKey: 'naruto-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-kankuro',
        label: 'Kankuro',
        templateId: 'kankuro',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_f9b218ce.png',
        artKey: 'kankuro-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-temari',
        label: 'Temari',
        templateId: 'temari',
        requiredEvolutionStage: 1,
        count: 1,
        imageUrl: '/assets/aistudio/image_8321186b.png',
        artKey: 'temari-genin',
        frameStyle: 'green',
      },
      {
        id: 'mat-sand',
        label: 'Sand',
        kind: 'item',
        inventoryKey: 'sands',
        count: 200,
        iconType: 'sand',
        frameStyle: 'gold',
      },
    ],
  },
  {
    id: 'train-kakashi-2',
    sourceTemplateId: 'kakashi',
    sourceStage: 1,
    targetStage: 2,
    requiredLevel: EVOLUTION_STAGE_TABLE[2].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(1),
    evolvedMaxLevel: getNinjaMaxLevel(2),
    currentSkillName: 'Lighting cut',
    newSkillName: 'Chidori',
    evolvedName: 'Kakashi II',
    evolvedShortName: 'Kakashi II',
    evolvedTitle: 'Konoha Jonin · Sharingan Chidori',
    evolvedImageUrl: '/assets/aistudio/image_ede53e9c.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-sasuke-3',
        label: 'Sasuke III',
        templateId: 'sasuke-uchiha-lvl-0',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_6ebe35bf.png',
        artKey: 'sasuke-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-single-sharingan',
        label: 'Single Sharingan',
        kind: 'item',
        inventoryKey: 'singleSharingans',
        count: 20,
        imageUrl: '/assets/aistudio/image_ae37c13f.png',
        frameStyle: 'crimson-gold',
      },
    ],
  },
  {
    id: 'train-kakashi-3',
    sourceTemplateId: 'kakashi',
    sourceStage: 2,
    targetStage: 3,
    sourcePreviewName: 'Kakashi II',
    sourcePreviewImageUrl: '/assets/aistudio/image_ede53e9c.png',
    requiredLevel: EVOLUTION_STAGE_TABLE[3].requiredLevelToUnlock,
    baseMaxLevel: getNinjaMaxLevel(2),
    evolvedMaxLevel: getNinjaMaxLevel(3),
    currentSkillName: 'Chidori',
    newSkillName: 'Chidori II',
    evolvedName: 'Kakashi III',
    evolvedShortName: 'Kakashi III',
    evolvedTitle: 'Konoha Jonin · Lightning Blade Sharingan',
    evolvedImageUrl: '/assets/aistudio/image_54279b86.png',
    evolvedGrade: 'SS',
    evolvedFrameStyle: 'purple',
    materials: [
      {
        id: 'mat-kakashi-2',
        label: 'Kakashi II',
        templateId: 'kakashi',
        requiredEvolutionStage: 2,
        count: 1,
        imageUrl: '/assets/aistudio/image_ede53e9c.png',
        artKey: 'kakashi-ii',
        frameStyle: 'purple',
      },
      {
        id: 'mat-sasuke-3',
        label: 'Sasuke III',
        templateId: 'sasuke-uchiha-lvl-0',
        requiredEvolutionStage: 3,
        count: 1,
        imageUrl: '/assets/aistudio/image_6ebe35bf.png',
        artKey: 'sasuke-genin',
        frameStyle: 'purple',
      },
      {
        id: 'mat-seal-of-orochimaru',
        label: 'Seal of Orochimaru',
        kind: 'item',
        inventoryKey: 'sealOfOrochimaru',
        count: 3,
        iconType: 'seal-of-orochimaru',
        frameStyle: 'purple',
      },
    ],
  },
];

export interface MaterialEvaluation {
  requirement: TrainMaterialRequirement;
  matchedIds: string[];
  consumedInventoryKey?: keyof GameState['inventory'];
  consumedInventoryCount?: number;
  haveCount: number;
  satisfied: boolean;
}

export interface TrainEvaluation {
  recipe: TrainEvolutionRecipe;
  sourceNinja: Ninja | null;
  alreadyEvolved: boolean;
  hasRequiredLevel: boolean;
  materialStatuses: MaterialEvaluation[];
  available: boolean;
}

export function getDeployedNinjaIds(state: Pick<GameState, 'formations'>): Set<string> {
  const deployed = new Set<string>();
  state.formations.forEach((f) =>
    f.forEach((id) => {
      if (id) deployed.add(id);
    })
  );
  return deployed;
}

export function findTrainEvolutionForNinja(ninja: Pick<Ninja, 'id' | 'templateId'>): TrainEvolutionRecipe | undefined {
  const key = getCardIdentityKey(ninja);
  return TRAIN_EVOLUTIONS.find((r) => r.sourceTemplateId === key);
}

export function evaluateTrainRecipe(
  state: Pick<GameState, 'ninjas' | 'formations' | 'activeFormIndex' | 'inventory'>,
  recipe: TrainEvolutionRecipe,
  preferredSourceId?: string
): TrainEvaluation {
  const deployedIds = getDeployedNinjaIds(state);
  const activeFormIds = new Set((state.formations[state.activeFormIndex] ?? []).filter(Boolean));

  const sourceStage = recipe.sourceStage ?? 1;
  const targetStage = recipe.targetStage ?? 2;
  const ownedMatching = state.ninjas.filter(
    (n) => n.owned && getCardIdentityKey(n) === recipe.sourceTemplateId
  );
  const eligibleSources = ownedMatching.filter((n) => (n.evolutionStage ?? 1) === sourceStage);
  const alreadyEvolvedOnes = ownedMatching.filter((n) => (n.evolutionStage ?? 1) >= targetStage);

  let sourceNinja: Ninja | null = null;
  let alreadyEvolved = false;

  if (preferredSourceId) {
    const explicit = ownedMatching.find(
      (n) => n.id === preferredSourceId && (n.evolutionStage ?? 1) >= sourceStage
    );
    if (explicit) {
      sourceNinja = explicit;
      alreadyEvolved = (explicit.evolutionStage ?? 1) >= targetStage;
    }
  }

  if (!sourceNinja) {
    if (eligibleSources.length > 0) {
      const sorted = [...eligibleSources].sort((a, b) => {
        const aReady = a.level >= recipe.requiredLevel ? 1 : 0;
        const bReady = b.level >= recipe.requiredLevel ? 1 : 0;
        if (aReady !== bReady) return bReady - aReady;
        const aAct = activeFormIds.has(a.id) ? 1 : 0;
        const bAct = activeFormIds.has(b.id) ? 1 : 0;
        if (aAct !== bAct) return bAct - aAct;
        const aDep = deployedIds.has(a.id) ? 1 : 0;
        const bDep = deployedIds.has(b.id) ? 1 : 0;
        if (aDep !== bDep) return bDep - aDep;
        if (a.level !== b.level) return b.level - a.level;
        return a.templateId ? 1 : -1;
      });
      sourceNinja = sorted[0];
      alreadyEvolved = false;
    } else if (alreadyEvolvedOnes.length > 0) {
      sourceNinja = alreadyEvolvedOnes[0];
      alreadyEvolved = true;
    }
  }

  const hasRequiredLevel = Boolean(sourceNinja && sourceNinja.level >= recipe.requiredLevel);

  // Never consume cards that are locked, in any Formation, wrong evolution stage, or the target card itself
  const usedIds = new Set<string>(sourceNinja ? [sourceNinja.id] : []);
  const materialStatuses: MaterialEvaluation[] = recipe.materials.map((req) => {
    if (req.kind === 'item' && req.inventoryKey) {
      const haveCount = Math.max(0, state.inventory?.[req.inventoryKey] ?? 0);
      return {
        requirement: req,
        matchedIds: [],
        consumedInventoryKey: req.inventoryKey,
        consumedInventoryCount: req.count,
        haveCount,
        satisfied: haveCount >= req.count,
      };
    }

    const reqStage = req.requiredEvolutionStage ?? 1;
    const eligiblePool = state.ninjas
      .filter((n) => {
        if (!n.owned) return false;
        if (usedIds.has(n.id)) return false;
        if (getCardIdentityKey(n) !== req.templateId) return false;
        if ((n.evolutionStage ?? 1) !== reqStage) return false;
        // Strict rule: never use locked cards OR cards in any Formation
        if (n.locked) return false;
        if (deployedIds.has(n.id)) return false;
        return true;
      })
      .sort((a, b) => {
        // Consume lowest-level duplicate cards first so players keep higher-level spares
        if (a.level !== b.level) return a.level - b.level;
        const aDup = a.templateId ? 1 : 0;
        const bDup = b.templateId ? 1 : 0;
        return bDup - aDup;
      });

    const picked = eligiblePool.slice(0, req.count);
    picked.forEach((p) => usedIds.add(p.id));
    return {
      requirement: req,
      matchedIds: picked.map((p) => p.id),
      haveCount: eligiblePool.length,
      satisfied: eligiblePool.length >= req.count,
    };
  });

  const allMaterialsOk = materialStatuses.every((m) => m.satisfied);
  const available = Boolean(
    sourceNinja && !alreadyEvolved && hasRequiredLevel && allMaterialsOk
  );

  return {
    recipe,
    sourceNinja,
    alreadyEvolved,
    hasRequiredLevel,
    materialStatuses,
    available,
  };
}

const EVOLVED_ENEMY_RECIPE_MAP: Record<string, string> = {
  'naruto-ii': 'train-naruto-2',
  'naruto-iii': 'train-naruto-3',
  'sasuke-ii': 'train-sasuke-2',
  'sasuke-iii': 'train-sasuke-3',
  'sakura-ii': 'train-sakura-2',
  'sakura-iii': 'train-sakura-3',
  'haku-ii': 'train-haku-2',
  'gaara-iii': 'train-gaara-3',
  'kakashi-ii': 'train-kakashi-2',
  'kakashi-iii': 'train-kakashi-3',
};

export function resolveDungeonEnemyNinja(
  enemyId: string,
  ninjasPool: Ninja[] = INITIAL_GAME_STATE.ninjas
): Ninja | undefined {
  const recipeId = EVOLVED_ENEMY_RECIPE_MAP[enemyId];
  if (recipeId) {
    const recipe = TRAIN_EVOLUTIONS.find((r) => r.id === recipeId);
    if (recipe) {
      const baseTpl =
        INITIAL_GAME_STATE.ninjas.find((n) => n.id === recipe.sourceTemplateId) ??
        ninjasPool.find((n) => n.id === recipe.sourceTemplateId);
      if (baseTpl) {
        return {
          ...baseTpl,
          templateId: baseTpl.id,
          name: recipe.evolvedName,
          shortName: recipe.evolvedShortName,
          title: recipe.evolvedTitle,
          imageUrl: recipe.evolvedImageUrl,
          grade: recipe.evolvedGrade,
          frameStyle: recipe.evolvedFrameStyle,
          evolutionStage: recipe.targetStage ?? 2,
          skillLevel: 1,
          ultimateName: recipe.newSkillName,
        };
      }
    }
  }
  return (
    INITIAL_GAME_STATE.ninjas.find((n) => n.id === enemyId) ??
    ninjasPool.find((n) => n.id === enemyId)
  );
}

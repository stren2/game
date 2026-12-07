export type GameEventId =
  | 'ramen-sushi'
  | 'capture-pve-mine'
  | 'ninja-world-war'
  | 'konoha-forest'
  | 'fight-the-hero';

export type GameEventStatus = 'In Progress';

export interface GameEventTheme {
  key: GameEventId;
  headlineColor: string;
  subtitleColor: string;
  accentGlow: string;
  scrimGradient: string;
}

export interface GameEventDef {
  id: GameEventId;
  title: string;
  headline: string;
  subtitle: string;
  status: GameEventStatus;
  theme: GameEventTheme;
  /** Optional custom image URL to override the built-in SVG/CSS banner artwork */
  bannerImage?: string;
}

export const GAME_EVENTS: GameEventDef[] = [
  {
    id: 'ramen-sushi',
    title: 'Ramen e Sushi',
    headline: 'Ramen e Sushi',
    subtitle: 'Ristoro quotidiano dello Shinobi',
    status: 'In Progress',
    bannerImage: '/assets/aistudio/image_6d8babbe.png',
    theme: {
      key: 'ramen-sushi',
      headlineColor: '#ffcf6e',
      subtitleColor: '#fff1d6',
      accentGlow: 'rgba(251, 146, 60, 0.35)',
      scrimGradient:
        'linear-gradient(90deg, rgba(16, 8, 5, 0.20) 0%, rgba(22, 10, 6, 0.54) 48%, rgba(18, 8, 6, 0.72) 100%)',
    },
  },
  {
    id: 'capture-pve-mine',
    title: 'Capture PVE Mine',
    headline: 'Capture PVE Mine',
    subtitle: 'Conquista le miniere e raccogli risorse',
    status: 'In Progress',
    bannerImage: '/assets/aistudio/image_9cf082c1.png',
    theme: {
      key: 'capture-pve-mine',
      headlineColor: '#facc15',
      subtitleColor: '#fef3c7',
      accentGlow: 'rgba(245, 158, 11, 0.35)',
      scrimGradient:
        'linear-gradient(90deg, rgba(14, 10, 8, 0.22) 0%, rgba(20, 14, 9, 0.54) 48%, rgba(15, 10, 7, 0.74) 100%)',
    },
  },
  {
    id: 'ninja-world-war',
    title: 'Ninja World War',
    headline: 'Ninja World War',
    subtitle: 'Sfida la Grande Guerra Ninja',
    status: 'In Progress',
    theme: {
      key: 'ninja-world-war',
      headlineColor: '#7dd3fc',
      subtitleColor: '#fde68a',
      accentGlow: 'rgba(220, 38, 38, 0.38)',
      scrimGradient:
        'linear-gradient(90deg, rgba(8, 12, 24, 0.28) 0%, rgba(18, 12, 24, 0.56) 45%, rgba(15, 10, 18, 0.75) 100%)',
    },
  },
  {
    id: 'konoha-forest',
    title: 'Konoha Forest',
    headline: 'Konoha Forest',
    subtitle: 'Esplora la foresta di Konoha',
    status: 'In Progress',
    theme: {
      key: 'konoha-forest',
      headlineColor: '#86efac',
      subtitleColor: '#ecfdf5',
      accentGlow: 'rgba(16, 185, 129, 0.32)',
      scrimGradient:
        'linear-gradient(90deg, rgba(6, 18, 11, 0.24) 0%, rgba(8, 22, 13, 0.52) 48%, rgba(6, 18, 11, 0.72) 100%)',
    },
  },
  {
    id: 'fight-the-hero',
    title: 'Fight The Hero',
    headline: 'Fight The Hero',
    subtitle: 'Sfida gli eroi leggendari in battaglie Boss',
    status: 'In Progress',
    bannerImage: '/assets/aistudio/image_382b8a60.png',
    theme: {
      key: 'fight-the-hero',
      headlineColor: '#fde047',
      subtitleColor: '#fecaca',
      accentGlow: 'rgba(220, 38, 38, 0.42)',
      scrimGradient:
        'linear-gradient(90deg, rgba(24, 6, 8, 0.22) 0%, rgba(36, 9, 10, 0.56) 48%, rgba(22, 6, 6, 0.76) 100%)',
    },
  },
];

export function getGameEventById(id: GameEventId): GameEventDef | undefined {
  return GAME_EVENTS.find((ev) => ev.id === id);
}

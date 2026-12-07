import { GameState, Ninja, ScreenRoute } from '../../types/game';

export interface CommonScreenProps {
  state: GameState;
  selectedNinjaId: string;
  onSelectNinja: (id: string) => void;
  onBack: () => void;
  onNavigate: (route: ScreenRoute, ninjaId?: string) => void;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}


export function sortNinjasActiveTeamFirst(
  ninjas: Ninja[],
  activeFormationSlots: readonly (string | null | undefined)[],
  priorityOrder: readonly string[] = []
): Ninja[] {
  const slotOrderMap = new Map<string, number>();
  activeFormationSlots.slice(0, 6).forEach((id, idx) => {
    if (id && !slotOrderMap.has(id)) {
      slotOrderMap.set(id, idx);
    }
  });

  return [...ninjas].sort((a, b) => {
    const aSlot = slotOrderMap.get(a.id);
    const bSlot = slotOrderMap.get(b.id);
    const aInTeam = aSlot !== undefined;
    const bInTeam = bSlot !== undefined;
    if (aInTeam !== bInTeam) return aInTeam ? -1 : 1;
    if (aInTeam && bInTeam) return aSlot - bSlot;

    if (priorityOrder.length > 0) {
      const ia = priorityOrder.indexOf(a.id);
      const ib = priorityOrder.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    }
    return 0;
  });
}

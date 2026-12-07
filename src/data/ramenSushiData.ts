import { RamenSushiState } from '../types/game';

export type RamenSushiMealType = 'ramen' | 'sushi';

export type RamenSlotId = 'ramen-1' | 'ramen-2' | 'ramen-3';
export type SushiSlotId = 'sushi-1' | 'sushi-2' | 'sushi-3';
export type RamenSushiSlotId = RamenSlotId | SushiSlotId;

export interface RamenSushiSlotDef {
  id: RamenSushiSlotId;
  mealType: RamenSushiMealType;
  /** Inclusive local start hour (0..23) */
  startHour: number;
  /** Exclusive local end hour (1..24, or 3 when wrapsMidnight is true) */
  endHour: number;
  /** True when the window crosses midnight (e.g. 21:00–02:59) */
  wrapsMidnight?: boolean;
  displayRange: string;
  startLabel: string;
}

export interface RamenSushiMealDef {
  type: RamenSushiMealType;
  title: string;
  tagline: string;
  staminaReward: number;
  slots: RamenSushiSlotDef[];
}

export const RAMEN_SLOTS: RamenSushiSlotDef[] = [
  {
    id: 'ramen-1',
    mealType: 'ramen',
    startHour: 6,
    endHour: 12,
    displayRange: '06:00–12:00',
    startLabel: '06:00',
  },
  {
    id: 'ramen-2',
    mealType: 'ramen',
    startHour: 12,
    endHour: 18,
    displayRange: '12:00–18:00',
    startLabel: '12:00',
  },
  {
    id: 'ramen-3',
    mealType: 'ramen',
    startHour: 18,
    endHour: 24,
    displayRange: '18:00–24:00',
    startLabel: '18:00',
  },
];

export const SUSHI_SLOTS: RamenSushiSlotDef[] = [
  {
    id: 'sushi-1',
    mealType: 'sushi',
    startHour: 9,
    endHour: 15,
    displayRange: '09:00–15:00',
    startLabel: '09:00',
  },
  {
    id: 'sushi-2',
    mealType: 'sushi',
    startHour: 15,
    endHour: 21,
    displayRange: '15:00–21:00',
    startLabel: '15:00',
  },
  {
    id: 'sushi-3',
    mealType: 'sushi',
    startHour: 21,
    endHour: 3,
    wrapsMidnight: true,
    displayRange: '21:00–03:00',
    startLabel: '21:00',
  },
];

export const RAMEN_SUSHI_MEALS: Record<RamenSushiMealType, RamenSushiMealDef> = {
  ramen: {
    type: 'ramen',
    title: 'Ramen',
    tagline: 'Ciotola fumante di Ichiraku · 3 fasce al giorno',
    staminaReward: 60,
    slots: RAMEN_SLOTS,
  },
  sushi: {
    type: 'sushi',
    title: 'Sushi',
    tagline: 'Piatto fresco dello Shinobi · 3 fasce al giorno',
    staminaReward: 20,
    slots: SUSHI_SLOTS,
  },
};

export const RAMEN_SUSHI_MEAL_ORDER: RamenSushiMealType[] = ['ramen', 'sushi'];

const VALID_SLOT_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}:(ramen-[123]|sushi-[123])$/;

/**
 * Formats a Date into local YYYY-MM-DD string.
 */
export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultRamenSushiState(): RamenSushiState {
  return {
    claimedSlotKeys: [],
  };
}

/**
 * Keeps only valid, deduplicated claimed slot keys from the last 2 days
 * (keeps today, yesterday, and 2 days ago; prunes anything strictly older than 2 days).
 */
export function pruneRamenSushiClaimedKeys(keys: unknown, now: Date = new Date()): string[] {
  if (!Array.isArray(keys)) return [];
  const cutoffDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);
  const cutoffKey = formatLocalDateKey(cutoffDate);
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const raw of keys) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!VALID_SLOT_KEY_PATTERN.test(trimmed)) continue;
    const datePart = trimmed.slice(0, 10);
    if (datePart < cutoffKey) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    kept.push(trimmed);
  }
  return kept;
}

export function normalizeRamenSushiState(raw: unknown, now: Date = new Date()): RamenSushiState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultRamenSushiState();
  }
  const obj = raw as { claimedSlotKeys?: unknown };
  return {
    claimedSlotKeys: pruneRamenSushiClaimedKeys(obj.claimedSlotKeys, now),
  };
}

export interface ActiveRamenSushiSlot {
  slot: RamenSushiSlotDef;
  logicalDate: string;
  slotKey: string;
}

/**
 * Returns the currently active slot (and its canonical `${logicalDate}:${slotId}` key)
 * for the given meal type at local time `now`, or `null` if currently outside all windows.
 *
 * For `sushi-3` (21:00–02:59), hours 00:00–02:59 use yesterday's local date as `logicalDate`
 * so crossing midnight never resets the slot.
 */
export function getActiveRamenSushiSlot(
  mealType: RamenSushiMealType,
  now: Date = new Date()
): ActiveRamenSushiSlot | null {
  const hour = now.getHours();
  const slots = RAMEN_SUSHI_MEALS[mealType].slots;

  for (const slot of slots) {
    if (slot.wrapsMidnight) {
      if (hour >= slot.startHour && hour < 24) {
        const logicalDate = formatLocalDateKey(now);
        return {
          slot,
          logicalDate,
          slotKey: `${logicalDate}:${slot.id}`,
        };
      }
      if (hour >= 0 && hour < slot.endHour) {
        const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const logicalDate = formatLocalDateKey(yesterday);
        return {
          slot,
          logicalDate,
          slotKey: `${logicalDate}:${slot.id}`,
        };
      }
    } else if (hour >= slot.startHour && hour < slot.endHour) {
      const logicalDate = formatLocalDateKey(now);
      return {
        slot,
        logicalDate,
        slotKey: `${logicalDate}:${slot.id}`,
      };
    }
  }

  return null;
}

export interface NextRamenSushiSlotInfo {
  nextStartDate: Date;
  nextStartLabel: string;
  msRemaining: number;
}

/**
 * Computes the exact local Date of the next slot start for a meal type
 * (used when the active slot is already claimed or when outside any active slot).
 */
export function getNextRamenSushiSlotStart(
  mealType: RamenSushiMealType,
  now: Date = new Date()
): NextRamenSushiSlotInfo {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const hour = now.getHours();

  let nextStartDate: Date;
  let nextStartLabel: string;

  if (mealType === 'ramen') {
    if (hour < 6) {
      nextStartDate = new Date(y, m, d, 6, 0, 0, 0);
      nextStartLabel = '06:00';
    } else if (hour < 12) {
      nextStartDate = new Date(y, m, d, 12, 0, 0, 0);
      nextStartLabel = '12:00';
    } else if (hour < 18) {
      nextStartDate = new Date(y, m, d, 18, 0, 0, 0);
      nextStartLabel = '18:00';
    } else {
      nextStartDate = new Date(y, m, d + 1, 6, 0, 0, 0);
      nextStartLabel = '06:00';
    }
  } else {
    // Sushi: 09:00–14:59, 15:00–20:59, 21:00–02:59
    if (hour < 9) {
      // Covers both 00:00–02:59 (active sushi-3) and 03:00–08:59 (outside window)
      nextStartDate = new Date(y, m, d, 9, 0, 0, 0);
      nextStartLabel = '09:00';
    } else if (hour < 15) {
      nextStartDate = new Date(y, m, d, 15, 0, 0, 0);
      nextStartLabel = '15:00';
    } else if (hour < 21) {
      nextStartDate = new Date(y, m, d, 21, 0, 0, 0);
      nextStartLabel = '21:00';
    } else {
      nextStartDate = new Date(y, m, d + 1, 9, 0, 0, 0);
      nextStartLabel = '09:00';
    }
  }

  return {
    nextStartDate,
    nextStartLabel,
    msRemaining: Math.max(0, nextStartDate.getTime() - now.getTime()),
  };
}

export type RamenSushiSlotVisualStatus = 'active' | 'claimed' | 'past' | 'upcoming';

export interface RamenSushiSlotRowState {
  slot: RamenSushiSlotDef;
  status: RamenSushiSlotVisualStatus;
  isCurrentWindow: boolean;
}

export interface RamenSushiMealStatus {
  meal: RamenSushiMealDef;
  activeSlot: ActiveRamenSushiSlot | null;
  canClaim: boolean;
  isActiveClaimed: boolean;
  nextSlot: NextRamenSushiSlotInfo;
  slotRows: RamenSushiSlotRowState[];
}

/**
 * Evaluates full live status for a meal card (Ramen or Sushi) at local time `now`.
 */
export function getRamenSushiMealStatus(
  mealType: RamenSushiMealType,
  claimedSlotKeys: readonly string[],
  now: Date = new Date()
): RamenSushiMealStatus {
  const meal = RAMEN_SUSHI_MEALS[mealType];
  const claimedSet = new Set(claimedSlotKeys);
  const activeSlot = getActiveRamenSushiSlot(mealType, now);
  const isActiveClaimed = Boolean(activeSlot && claimedSet.has(activeSlot.slotKey));
  const canClaim = Boolean(activeSlot && !isActiveClaimed);
  const nextSlot = getNextRamenSushiSlotStart(mealType, now);

  const hour = now.getHours();
  const todayKey = formatLocalDateKey(now);

  const slotRows: RamenSushiSlotRowState[] = meal.slots.map((slot) => {
    const isCurrentWindow = activeSlot?.slot.id === slot.id;
    if (isCurrentWindow && activeSlot) {
      return {
        slot,
        isCurrentWindow: true,
        status: claimedSet.has(activeSlot.slotKey) ? 'claimed' : 'active',
      };
    }

    const todaySlotKey = `${todayKey}:${slot.id}`;
    if (claimedSet.has(todaySlotKey)) {
      return {
        slot,
        isCurrentWindow: false,
        status: 'claimed',
      };
    }

    if (slot.wrapsMidnight) {
      // sushi-3 is only active during 21..23 and 0..2; at any other hour (3..20) it's upcoming today
      return {
        slot,
        isCurrentWindow: false,
        status: 'upcoming',
      };
    }

    if (hour >= slot.endHour) {
      return {
        slot,
        isCurrentWindow: false,
        status: 'past',
      };
    }

    return {
      slot,
      isCurrentWindow: false,
      status: 'upcoming',
    };
  });

  return {
    meal,
    activeSlot,
    canClaim,
    isActiveClaimed,
    nextSlot,
    slotRows,
  };
}

/**
 * Formats remaining milliseconds as HH:MM:SS.
 */
export function formatRamenSushiCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

import type { DeliveryMissionStatus } from "./missions/deliveryMission";

export interface GameSave {
  version: 2;
  discoveredDistricts: string[];
  deliveryMissionStatus: DeliveryMissionStatus;
  credits: number;
}

const SAVE_KEY = "gtv6-save-v2";
const LEGACY_SAVE_KEY = "gtv6-blockout-save-v1";

const DEFAULT_SAVE: GameSave = {
  version: 2,
  discoveredDistricts: [],
  deliveryMissionStatus: "available",
  credits: 0,
};

function isMissionStatus(value: unknown): value is DeliveryMissionStatus {
  return value === "available" || value === "active" || value === "completed";
}

export function loadGameSave(validDistrictIds: readonly string[]): GameSave {
  try {
    const current = localStorage.getItem(SAVE_KEY);
    if (current) {
      const parsed: unknown = JSON.parse(current);
      if (parsed && typeof parsed === "object" && "version" in parsed && parsed.version === 2) {
        const candidate = parsed as Partial<GameSave>;
        return {
          version: 2,
          discoveredDistricts: Array.isArray(candidate.discoveredDistricts)
            ? candidate.discoveredDistricts.filter((id): id is string => typeof id === "string" && validDistrictIds.includes(id))
            : [],
          deliveryMissionStatus: isMissionStatus(candidate.deliveryMissionStatus) ? candidate.deliveryMissionStatus : "available",
          credits: typeof candidate.credits === "number" && Number.isFinite(candidate.credits)
            ? Math.max(0, Math.floor(candidate.credits))
            : 0,
        };
      }
    }

    // Migrate the first blockout save format (an array of discovered district IDs).
    const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacy) {
      const parsed: unknown = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        return {
          ...DEFAULT_SAVE,
          discoveredDistricts: parsed.filter((id): id is string => typeof id === "string" && validDistrictIds.includes(id)),
        };
      }
    }
  } catch {
    // A disabled or corrupt browser save must never prevent the game from starting.
  }

  return { ...DEFAULT_SAVE };
}

export function writeGameSave(save: GameSave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage can be unavailable in private browsing or under browser quota limits.
  }
}

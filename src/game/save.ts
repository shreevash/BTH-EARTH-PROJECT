import type { DeliveryMissionStatus } from "./missions/deliveryMission";

export interface GameSave {
  version: 4;
  discoveredDistricts: string[];
  deliveryMissionStatus: DeliveryMissionStatus;
  credits: number;
  collectedCollectibles: string[];
  cityTourCompleted: boolean;
}

const SAVE_KEY = "gtv6-save-v4";
const PREVIOUS_SAVE_KEY = "gtv6-save-v3";
const LEGACY_V2_SAVE_KEY = "gtv6-save-v2";
const LEGACY_SAVE_KEY = "gtv6-blockout-save-v1";

const DEFAULT_SAVE: GameSave = {
  version: 4,
  discoveredDistricts: [],
  deliveryMissionStatus: "available",
  credits: 0,
  collectedCollectibles: [],
  cityTourCompleted: false,
};

function isMissionStatus(value: unknown): value is DeliveryMissionStatus {
  return value === "available" || value === "active" || value === "completed";
}

function validIds(value: unknown, allowed: readonly string[]): string[] {
  return Array.isArray(value)
    ? Array.from(new Set(value.filter((id): id is string => typeof id === "string" && allowed.includes(id))))
    : [];
}

function normalizedProgress(candidate: Partial<GameSave>, validDistrictIds: readonly string[], validCollectibleIds: readonly string[]): GameSave {
  return {
    version: 4,
    discoveredDistricts: validIds(candidate.discoveredDistricts, validDistrictIds),
    deliveryMissionStatus: isMissionStatus(candidate.deliveryMissionStatus) ? candidate.deliveryMissionStatus : "available",
    credits: typeof candidate.credits === "number" && Number.isFinite(candidate.credits)
      ? Math.max(0, Math.floor(candidate.credits))
      : 0,
    collectedCollectibles: validIds(candidate.collectedCollectibles, validCollectibleIds),
    cityTourCompleted: typeof candidate.cityTourCompleted === "boolean"
      ? candidate.cityTourCompleted
      : validIds(candidate.discoveredDistricts, validDistrictIds).length === validDistrictIds.length,
  };
}

export function loadGameSave(validDistrictIds: readonly string[], validCollectibleIds: readonly string[] = []): GameSave {
  try {
    const current = localStorage.getItem(SAVE_KEY);
    if (current) {
      const parsed: unknown = JSON.parse(current);
      if (parsed && typeof parsed === "object" && "version" in parsed && parsed.version === 4) {
        return normalizedProgress(parsed as Partial<GameSave>, validDistrictIds, validCollectibleIds);
      }
    }

    // Migrate version 3 saves without resetting exploration, mission progress or collectibles.
    const previous = localStorage.getItem(PREVIOUS_SAVE_KEY);
    if (previous) {
      const parsed: unknown = JSON.parse(previous);
      if (parsed && typeof parsed === "object" && "version" in parsed && parsed.version === 3) {
        return normalizedProgress(parsed as Partial<GameSave>, validDistrictIds, validCollectibleIds);
      }
    }

    const previousV2 = localStorage.getItem(LEGACY_V2_SAVE_KEY);
    if (previousV2) {
      const parsed: unknown = JSON.parse(previousV2);
      if (parsed && typeof parsed === "object" && "version" in parsed && parsed.version === 2) {
        return normalizedProgress(parsed as Partial<GameSave>, validDistrictIds, validCollectibleIds);
      }
    }

    // Migrate the first blockout save format (an array of discovered district IDs).
    const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacy) {
      const parsed: unknown = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        return {
          ...DEFAULT_SAVE,
          discoveredDistricts: validIds(parsed, validDistrictIds),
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

import type { DeliveryMissionStatus } from "./missions/deliveryMission";
import { DEFAULT_OUTFIT_ID, VALID_OUTFIT_IDS } from "./shop";
import { SIDE_MISSIONS } from "./missions/sideMissions";

export interface GameSave {
  version: 7;
  discoveredDistricts: string[];
  deliveryMissionStatus: DeliveryMissionStatus;
  credits: number;
  collectedCollectibles: string[];
  cityTourCompleted: boolean;
  talkedToNpcIds: string[];
  ownedOutfitIds: string[];
  equippedOutfitId: string;
  activeSideMissionId: string | null;
  completedSideMissionIds: string[];
}

const SAVE_KEY = "gtv6-save-v7";
const PREVIOUS_V6_SAVE_KEY = "gtv6-save-v6";
const PREVIOUS_SAVE_KEY = "gtv6-save-v5";
const LEGACY_V4_SAVE_KEY = "gtv6-save-v4";
const LEGACY_V3_SAVE_KEY = "gtv6-save-v3";
const LEGACY_V2_SAVE_KEY = "gtv6-save-v2";
const LEGACY_SAVE_KEY = "gtv6-blockout-save-v1";

const DEFAULT_SAVE: GameSave = {
  version: 7,
  discoveredDistricts: [],
  deliveryMissionStatus: "available",
  credits: 0,
  collectedCollectibles: [],
  cityTourCompleted: false,
  talkedToNpcIds: [],
  ownedOutfitIds: [DEFAULT_OUTFIT_ID],
  equippedOutfitId: DEFAULT_OUTFIT_ID,
  activeSideMissionId: null,
  completedSideMissionIds: [],
};

function isMissionStatus(value: unknown): value is DeliveryMissionStatus {
  return value === "available" || value === "active" || value === "completed";
}

function validIds(value: unknown, allowed: readonly string[]): string[] {
  return Array.isArray(value)
    ? Array.from(new Set(value.filter((id): id is string => typeof id === "string" && allowed.includes(id))))
    : [];
}

function normalizedProgress(candidate: Partial<GameSave>, validDistrictIds: readonly string[], validCollectibleIds: readonly string[], validNpcIds: readonly string[]): GameSave {
  const discoveredDistricts = validIds(candidate.discoveredDistricts, validDistrictIds);
  const ownedOutfitIds = Array.from(new Set([DEFAULT_OUTFIT_ID, ...validIds(candidate.ownedOutfitIds, VALID_OUTFIT_IDS)]));
  const completedSideMissionIds = validIds(candidate.completedSideMissionIds, SIDE_MISSIONS.map((mission) => mission.id));
  const savedActiveSideMissionId = typeof candidate.activeSideMissionId === "string" ? candidate.activeSideMissionId : null;
  const activeSideMissionId = savedActiveSideMissionId && SIDE_MISSIONS.some((mission) => mission.id === savedActiveSideMissionId) && !completedSideMissionIds.includes(savedActiveSideMissionId) ? savedActiveSideMissionId : null;
  return {
    version: 7,
    discoveredDistricts,
    deliveryMissionStatus: isMissionStatus(candidate.deliveryMissionStatus) ? candidate.deliveryMissionStatus : "available",
    credits: typeof candidate.credits === "number" && Number.isFinite(candidate.credits) ? Math.max(0, Math.floor(candidate.credits)) : 0,
    collectedCollectibles: validIds(candidate.collectedCollectibles, validCollectibleIds),
    cityTourCompleted: typeof candidate.cityTourCompleted === "boolean" ? candidate.cityTourCompleted : discoveredDistricts.length === validDistrictIds.length,
    talkedToNpcIds: validIds(candidate.talkedToNpcIds, validNpcIds),
    ownedOutfitIds,
    equippedOutfitId: typeof candidate.equippedOutfitId === "string" && ownedOutfitIds.includes(candidate.equippedOutfitId) ? candidate.equippedOutfitId : DEFAULT_OUTFIT_ID,
    activeSideMissionId,
    completedSideMissionIds,
  };
}

export function loadGameSave(validDistrictIds: readonly string[], validCollectibleIds: readonly string[] = [], validNpcIds: readonly string[] = []): GameSave {
  try {
    const keys = [SAVE_KEY, PREVIOUS_V6_SAVE_KEY, PREVIOUS_SAVE_KEY, LEGACY_V4_SAVE_KEY, LEGACY_V3_SAVE_KEY, LEGACY_V2_SAVE_KEY];
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && "version" in parsed && [2, 3, 4, 5, 6, 7].includes(Number(parsed.version))) {
        return normalizedProgress(parsed as Partial<GameSave>, validDistrictIds, validCollectibleIds, validNpcIds);
      }
    }
    const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacy) {
      const parsed: unknown = JSON.parse(legacy);
      if (Array.isArray(parsed)) return { ...DEFAULT_SAVE, discoveredDistricts: validIds(parsed, validDistrictIds) };
    }
  } catch {
    // A disabled or corrupt browser save must never prevent the game from starting.
  }
  return { ...DEFAULT_SAVE };
}

export function writeGameSave(save: GameSave): void {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {
    // Storage can be unavailable in private browsing or under browser quota limits.
  }
}

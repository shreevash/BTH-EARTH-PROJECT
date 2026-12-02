import { create } from "zustand";
import { DISTRICTS } from "./districts";
import type { DeliveryMissionStatus, MissionInteraction } from "./missions/deliveryMission";
import type { GameSave } from "./save";

interface GameStore {
  currentDistrict: string;
  nearbyDistrict: string | null;
  discoveredDistricts: string[];
  nearbyVehicle: boolean;
  isDriving: boolean;
  nearbyMissionAction: MissionInteraction;
  deliveryMissionStatus: DeliveryMissionStatus;
  credits: number;
  playerPosition: { x: number; z: number };
  nearbyCollectibleId: string | null;
  collectedCollectibles: string[];
  cityTourCompleted: boolean;
  nearbyNpcId: string | null;
  talkedToNpcIds: string[];
  lastNpcGreeting: string | null;
  setCurrentDistrict: (id: string) => void;
  setNearbyDistrict: (id: string | null) => void;
  discoverDistrict: (id: string) => void;
  loadDiscoveredDistricts: (ids: string[]) => void;
  setNearbyVehicle: (nearby: boolean) => void;
  setDriving: (driving: boolean) => void;
  setNearbyMissionAction: (action: MissionInteraction) => void;
  setDeliveryMissionStatus: (status: DeliveryMissionStatus) => void;
  addCredits: (amount: number) => void;
  setPlayerPosition: (x: number, z: number) => void;
  setNearbyCollectible: (id: string | null) => void;
  collectCollectible: (id: string, reward: number) => void;
  setNearbyNpc: (id: string | null) => void;
  talkToNpc: (id: string, greeting: string, reward: number) => void;
  clearNpcGreeting: () => void;
  loadGameProgress: (save: GameSave) => void;
  resetGameProgress: () => void;
}

const initialProgress = {
  discoveredDistricts: [] as string[],
  deliveryMissionStatus: "available" as DeliveryMissionStatus,
  credits: 0,
  collectedCollectibles: [] as string[],
  cityTourCompleted: false,
  talkedToNpcIds: [] as string[],
};

export const useGameStore = create<GameStore>((set) => ({
  currentDistrict: "d1_meridian_core",
  nearbyDistrict: "d1_meridian_core",
  nearbyVehicle: false,
  isDriving: false,
  nearbyMissionAction: null,
  nearbyCollectibleId: null,
  nearbyNpcId: null,
  lastNpcGreeting: null,
  ...initialProgress,
  playerPosition: { x: 0, z: 0 },
  setCurrentDistrict: (id) => set((state) => state.currentDistrict === id ? state : { currentDistrict: id }),
  setNearbyDistrict: (id) => set((state) => state.nearbyDistrict === id ? state : { nearbyDistrict: id }),
  discoverDistrict: (id) => set((state) => {
    if (state.discoveredDistricts.includes(id)) return state;
    const discoveredDistricts = [...state.discoveredDistricts, id];
    const completesTour = !state.cityTourCompleted && discoveredDistricts.length >= DISTRICTS.length;
    return { discoveredDistricts, ...(completesTour ? { cityTourCompleted: true, credits: state.credits + 500 } : {}) };
  }),
  loadDiscoveredDistricts: (ids) => set({ discoveredDistricts: Array.from(new Set(ids)) }),
  setNearbyVehicle: (nearby) => set((state) => state.nearbyVehicle === nearby ? state : { nearbyVehicle: nearby }),
  setDriving: (driving) => set((state) => state.isDriving === driving ? state : { isDriving: driving }),
  setNearbyMissionAction: (action) => set((state) => state.nearbyMissionAction === action ? state : { nearbyMissionAction: action }),
  setDeliveryMissionStatus: (status) => set((state) => state.deliveryMissionStatus === status ? state : { deliveryMissionStatus: status }),
  addCredits: (amount) => set((state) => ({ credits: Math.max(0, state.credits + Math.floor(amount)) })),
  setPlayerPosition: (x, z) => set((state) => Math.hypot(x - state.playerPosition.x, z - state.playerPosition.z) < 3 ? state : { playerPosition: { x, z } }),
  setNearbyCollectible: (id) => set((state) => state.nearbyCollectibleId === id ? state : { nearbyCollectibleId: id }),
  collectCollectible: (id, reward) => set((state) => {
    if (state.collectedCollectibles.includes(id)) return state;
    return { collectedCollectibles: [...state.collectedCollectibles, id], nearbyCollectibleId: null, credits: Math.max(0, state.credits + Math.floor(reward)) };
  }),
  setNearbyNpc: (id) => set((state) => state.nearbyNpcId === id ? state : { nearbyNpcId: id }),
  talkToNpc: (id, greeting, reward) => set((state) => {
    if (state.talkedToNpcIds.includes(id)) return { lastNpcGreeting: "You have already spoken with this neighbour." };
    return { talkedToNpcIds: [...state.talkedToNpcIds, id], credits: state.credits + Math.floor(reward), lastNpcGreeting: greeting, nearbyNpcId: null };
  }),
  clearNpcGreeting: () => set({ lastNpcGreeting: null }),
  loadGameProgress: (save) => set({
    discoveredDistricts: Array.from(new Set(save.discoveredDistricts)),
    deliveryMissionStatus: save.deliveryMissionStatus,
    credits: save.credits,
    collectedCollectibles: Array.from(new Set(save.collectedCollectibles)),
    cityTourCompleted: save.cityTourCompleted,
    talkedToNpcIds: Array.from(new Set(save.talkedToNpcIds)),
    nearbyCollectibleId: null,
    nearbyNpcId: null,
    lastNpcGreeting: null,
  }),
  resetGameProgress: () => set({ ...initialProgress, nearbyMissionAction: null, nearbyCollectibleId: null, nearbyNpcId: null, lastNpcGreeting: null }),
}));

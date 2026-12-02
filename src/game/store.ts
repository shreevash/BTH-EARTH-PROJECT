import { create } from "zustand";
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
  loadGameProgress: (save: GameSave) => void;
  resetGameProgress: () => void;
}

const initialProgress = {
  discoveredDistricts: [] as string[],
  deliveryMissionStatus: "available" as DeliveryMissionStatus,
  credits: 0,
};

export const useGameStore = create<GameStore>((set) => ({
  currentDistrict: "d1_meridian_core",
  nearbyDistrict: "d1_meridian_core",
  nearbyVehicle: false,
  isDriving: false,
  nearbyMissionAction: null,
  ...initialProgress,\n  playerPosition: { x: 0, z: 0 },
  setCurrentDistrict: (id) => set((state) => state.currentDistrict === id ? state : { currentDistrict: id }),
  setNearbyDistrict: (id) => set((state) => state.nearbyDistrict === id ? state : { nearbyDistrict: id }),
  discoverDistrict: (id) => set((state) => state.discoveredDistricts.includes(id) ? state : { discoveredDistricts: [...state.discoveredDistricts, id] }),
  loadDiscoveredDistricts: (ids) => set({ discoveredDistricts: Array.from(new Set(ids)) }),
  setNearbyVehicle: (nearby) => set((state) => state.nearbyVehicle === nearby ? state : { nearbyVehicle: nearby }),
  setDriving: (driving) => set((state) => state.isDriving === driving ? state : { isDriving: driving }),
  setNearbyMissionAction: (action) => set((state) => state.nearbyMissionAction === action ? state : { nearbyMissionAction: action }),
  setDeliveryMissionStatus: (status) => set((state) => state.deliveryMissionStatus === status ? state : { deliveryMissionStatus: status }),
  addCredits: (amount) => set((state) => ({ credits: Math.max(0, state.credits + Math.floor(amount)) })),\n  setPlayerPosition: (x, z) => set((state) => Math.hypot(x - state.playerPosition.x, z - state.playerPosition.z) < 3 ? state : { playerPosition: { x, z } }),
  loadGameProgress: (save) => set({
    discoveredDistricts: Array.from(new Set(save.discoveredDistricts)),
    deliveryMissionStatus: save.deliveryMissionStatus,
    credits: save.credits,
  }),
  resetGameProgress: () => set({ ...initialProgress, nearbyMissionAction: null }),
}));

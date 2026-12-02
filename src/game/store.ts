import { create } from "zustand";

interface GameStore {
  currentDistrict: string;
  nearbyDistrict: string | null;
  discoveredDistricts: string[];
  nearbyVehicle: boolean;
  isDriving: boolean;
  setCurrentDistrict: (id: string) => void;
  setNearbyDistrict: (id: string | null) => void;
  discoverDistrict: (id: string) => void;
  loadDiscoveredDistricts: (ids: string[]) => void;
  setNearbyVehicle: (nearby: boolean) => void;
  setDriving: (driving: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  currentDistrict: "d1_meridian_core",
  nearbyDistrict: "d1_meridian_core",
  discoveredDistricts: [],
  nearbyVehicle: false,
  isDriving: false,
  setCurrentDistrict: (id) => set((state) => state.currentDistrict === id ? state : { currentDistrict: id }),
  setNearbyDistrict: (id) => set((state) => state.nearbyDistrict === id ? state : { nearbyDistrict: id }),
  discoverDistrict: (id) => set((state) => state.discoveredDistricts.includes(id) ? state : { discoveredDistricts: [...state.discoveredDistricts, id] }),
  loadDiscoveredDistricts: (ids) => set({ discoveredDistricts: Array.from(new Set(ids)) }),
  setNearbyVehicle: (nearby) => set((state) => state.nearbyVehicle === nearby ? state : { nearbyVehicle: nearby }),
  setDriving: (driving) => set((state) => state.isDriving === driving ? state : { isDriving: driving }),
}));

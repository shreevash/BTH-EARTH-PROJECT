import { create } from "zustand";

interface GameStore {
  currentDistrict: string;
  nearbyDistrict: string | null;
  discoveredDistricts: string[];
  setCurrentDistrict: (id: string) => void;
  setNearbyDistrict: (id: string | null) => void;
  discoverDistrict: (id: string) => void;
  loadDiscoveredDistricts: (ids: string[]) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  currentDistrict: "d1_meridian_core",
  nearbyDistrict: "d1_meridian_core",
  discoveredDistricts: [],
  setCurrentDistrict: (id) => set((state) => state.currentDistrict === id ? state : { currentDistrict: id }),
  setNearbyDistrict: (id) => set((state) => state.nearbyDistrict === id ? state : { nearbyDistrict: id }),
  discoverDistrict: (id) => set((state) => state.discoveredDistricts.includes(id) ? state : { discoveredDistricts: [...state.discoveredDistricts, id] }),
  loadDiscoveredDistricts: (ids) => set({ discoveredDistricts: Array.from(new Set(ids)) }),
}));

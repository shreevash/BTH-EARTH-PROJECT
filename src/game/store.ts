import { create } from "zustand";
import { DISTRICTS } from "./districts";
import { DEFAULT_OUTFIT_ID, SHOP_OUTFITS } from "./shop";
import type { DeliveryMissionStatus, MissionInteraction } from "./missions/deliveryMission";
import type { GameSave } from "./save";
import type { SideMissionAction } from "./missions/sideMissions";
import { SIDE_MISSIONS } from "./missions/sideMissions";

interface GameStore {
  currentDistrict: string;
  nearbyDistrict: string | null;
  discoveredDistricts: string[];
  nearbyVehicle: boolean;
  isDriving: boolean;
  vehicleSpeedKmh: number;
  vehicleGear: string;
  nearbyMissionAction: MissionInteraction;
  deliveryMissionStatus: DeliveryMissionStatus;
  activeSideMissionId: string | null;
  completedSideMissionIds: string[];
  nearbySideMissionAction: SideMissionAction;
  credits: number;
  playerPosition: { x: number; z: number };
  nearbyCollectibleId: string | null;
  collectedCollectibles: string[];
  cityTourCompleted: boolean;
  nearbyNpcId: string | null;
  talkedToNpcIds: string[];
  lastNpcGreeting: string | null;
  shopOpen: boolean;
  ownedOutfitIds: string[];
  equippedOutfitId: string;
  setCurrentDistrict: (id: string) => void;
  setNearbyDistrict: (id: string | null) => void;
  discoverDistrict: (id: string) => void;
  loadDiscoveredDistricts: (ids: string[]) => void;
  setNearbyVehicle: (nearby: boolean) => void;
  setDriving: (driving: boolean) => void;
  setVehicleSpeed: (speedKmh: number) => void;
  setVehicleGear: (gear: string) => void;
  setNearbyMissionAction: (action: MissionInteraction) => void;
  setDeliveryMissionStatus: (status: DeliveryMissionStatus) => void;
  setNearbySideMissionAction: (action: SideMissionAction) => void;
  startSideMission: (id: string) => void;
  completeSideMission: (id: string) => void;
  addCredits: (amount: number) => void;
  setPlayerPosition: (x: number, z: number) => void;
  setNearbyCollectible: (id: string | null) => void;
  collectCollectible: (id: string, reward: number) => void;
  setNearbyNpc: (id: string | null) => void;
  talkToNpc: (id: string, greeting: string, reward: number) => void;
  clearNpcGreeting: () => void;
  openMarketShop: () => void;
  closeMarketShop: () => void;
  buyOutfit: (id: string) => void;
  equipOutfit: (id: string) => void;
  loadGameProgress: (save: GameSave) => void;
  resetGameProgress: () => void;
}

const initialProgress = {
  discoveredDistricts: [] as string[],
  deliveryMissionStatus: "available" as DeliveryMissionStatus,
  activeSideMissionId: null as string | null,
  completedSideMissionIds: [] as string[],
  credits: 0,
  collectedCollectibles: [] as string[],
  cityTourCompleted: false,
  talkedToNpcIds: [] as string[],
  shopOpen: false,
  ownedOutfitIds: [DEFAULT_OUTFIT_ID],
  equippedOutfitId: DEFAULT_OUTFIT_ID,
};

export const useGameStore = create<GameStore>((set) => ({
  currentDistrict: "d1_meridian_core",
  nearbyDistrict: "d1_meridian_core",
  nearbyVehicle: false,
  isDriving: false,
  vehicleSpeedKmh: 0,
  vehicleGear: "D1",
  nearbyMissionAction: null,
  nearbySideMissionAction: null,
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
  setDriving: (driving) => set((state) => state.isDriving === driving ? state : { isDriving: driving, ...(driving ? {} : { vehicleSpeedKmh: 0, vehicleGear: "D1" }) }),
  setVehicleSpeed: (speedKmh) => set((state) => Math.abs(state.vehicleSpeedKmh - speedKmh) < 1 ? state : { vehicleSpeedKmh: speedKmh }),
  setVehicleGear: (gear) => set((state) => state.vehicleGear === gear ? state : { vehicleGear: gear }),
  setNearbyMissionAction: (action) => set((state) => state.nearbyMissionAction === action ? state : { nearbyMissionAction: action }),
  setDeliveryMissionStatus: (status) => set((state) => state.deliveryMissionStatus === status ? state : { deliveryMissionStatus: status }),
  setNearbySideMissionAction: (action) => set((state) => JSON.stringify(state.nearbySideMissionAction) === JSON.stringify(action) ? state : { nearbySideMissionAction: action }),
  startSideMission: (id) => set((state) => state.activeSideMissionId || state.completedSideMissionIds.includes(id) || !SIDE_MISSIONS.some((mission) => mission.id === id) ? state : { activeSideMissionId: id, nearbySideMissionAction: null }),
  completeSideMission: (id) => set((state) => {
    const mission = SIDE_MISSIONS.find((item) => item.id === id);
    if (!mission || state.activeSideMissionId !== id || state.completedSideMissionIds.includes(id)) return state;
    return { activeSideMissionId: null, completedSideMissionIds: [...state.completedSideMissionIds, id], nearbySideMissionAction: null, credits: state.credits + mission.rewardCredits };
  }),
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
  openMarketShop: () => set({ shopOpen: true, lastNpcGreeting: null }),
  closeMarketShop: () => set({ shopOpen: false }),
  buyOutfit: (id) => set((state) => {
    const outfit = SHOP_OUTFITS.find((item) => item.id === id);
    if (!outfit || state.ownedOutfitIds.includes(id) || state.credits < outfit.price) return state;
    return { credits: state.credits - outfit.price, ownedOutfitIds: [...state.ownedOutfitIds, id], equippedOutfitId: id };
  }),
  equipOutfit: (id) => set((state) => state.ownedOutfitIds.includes(id) ? { equippedOutfitId: id } : state),
  loadGameProgress: (save) => set({
    discoveredDistricts: Array.from(new Set(save.discoveredDistricts)),
    deliveryMissionStatus: save.deliveryMissionStatus,
    activeSideMissionId: save.activeSideMissionId,
    completedSideMissionIds: Array.from(new Set(save.completedSideMissionIds)),
    nearbySideMissionAction: null,
    credits: save.credits,
    collectedCollectibles: Array.from(new Set(save.collectedCollectibles)),
    cityTourCompleted: save.cityTourCompleted,
    talkedToNpcIds: Array.from(new Set(save.talkedToNpcIds)),
    ownedOutfitIds: Array.from(new Set(save.ownedOutfitIds)),
    equippedOutfitId: save.ownedOutfitIds.includes(save.equippedOutfitId) ? save.equippedOutfitId : DEFAULT_OUTFIT_ID,
    nearbyCollectibleId: null,
    nearbyNpcId: null,
    lastNpcGreeting: null,
    shopOpen: false,
  }),
  resetGameProgress: () => set({ ...initialProgress, nearbyMissionAction: null, nearbySideMissionAction: null, nearbyCollectibleId: null, nearbyNpcId: null, lastNpcGreeting: null }),
}));

export interface CommunityNpc {
  id: string;
  name: string;
  role: string;
  districtId: string;
  position: [number, number];
  greeting: string;
  rewardCredits: number;
}

export const COMMUNITY_NPCS: CommunityNpc[] = [
  { id: "npc_meridian_guide", name: "Avery", role: "City guide", districtId: "d1_meridian_core", position: [12, 20], greeting: "Welcome to Meridian. Explore one neighbourhood at a time and get to know the people who make this city special.", rewardCredits: 40 },
  { id: "npc_sunline_keeper", name: "Mina", role: "Pier keeper", districtId: "d2_sunline_coast", position: [660, -155], greeting: "The coast is peaceful at sunrise. Enjoy the view and help keep the promenade clean.", rewardCredits: 40 },
  { id: "npc_lanternwick_vendor", name: "Theo", role: "Market vendor", districtId: "d3_lanternwick", position: [-520, 190], greeting: "Lanternwick thrives because neighbours help one another. Remember to support the small local shops.", rewardCredits: 40 },
  { id: "npc_ironquay_coordinator", name: "Rhea", role: "Harbour coordinator", districtId: "d4_ironquay", position: [450, 520], greeting: "The harbour keeps the region moving. Thanks for taking an interest in the people who work here.", rewardCredits: 40 },
  { id: "npc_cedar_host", name: "Jonah", role: "Lookout host", districtId: "d5_cedar_rise", position: [-730, 690], greeting: "You can see almost the whole region from the lookout. The hillside paths are worth exploring slowly.", rewardCredits: 40 },
  { id: "npc_willow_ranger", name: "Sage", role: "Park ranger", districtId: "d6_willowmere_reserve", position: [-700, -485], greeting: "Welcome to Willowmere. Leave the trails as you found them so everyone can enjoy the reserve.", rewardCredits: 40 },
  { id: "npc_gullwing_host", name: "Kai", role: "Terminal host", districtId: "d7_gullwing_gateway", position: [960, 750], greeting: "Gullwing connects the region to the wider world. There is always somewhere new to discover.", rewardCredits: 40 },
];

export function getNearbyNpcId(x: number, z: number, radius = 6): string | null {
  let nearestId: string | null = null;
  let nearestDistance = radius;
  for (const npc of COMMUNITY_NPCS) {
    const distance = Math.hypot(x - npc.position[0], z - npc.position[1]);
    if (distance <= nearestDistance) {
      nearestDistance = distance;
      nearestId = npc.id;
    }
  }
  return nearestId;
}

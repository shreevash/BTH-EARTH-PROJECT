export interface WorldCollectible {
  id: string;
  name: string;
  districtId: string;
  position: [number, number];
  rewardCredits: number;
  description: string;
}

export const WORLD_COLLECTIBLES: WorldCollectible[] = [
  { id: "souvenir_meridian", name: "Meridian Postcard", districtId: "d1_meridian_core", position: [-25, 30], rewardCredits: 75, description: "A postcard from the civic heart of the city." },
  { id: "souvenir_sunline", name: "Sunline Seashell", districtId: "d2_sunline_coast", position: [700, -220], rewardCredits: 75, description: "A keepsake from the promenade." },
  { id: "souvenir_lanternwick", name: "Market Token", districtId: "d3_lanternwick", position: [-500, 175], rewardCredits: 75, description: "A small token from Market Street." },
  { id: "souvenir_ironquay", name: "Harbour Badge", districtId: "d4_ironquay", position: [460, 585], rewardCredits: 75, description: "A memento from the old freight harbour." },
  { id: "souvenir_cedar", name: "Lookout Sketch", districtId: "d5_cedar_rise", position: [-760, 700], rewardCredits: 75, description: "A hand-drawn view from Cedar Rise." },
  { id: "souvenir_willowmere", name: "Willowmere Leaf", districtId: "d6_willowmere_reserve", position: [-620, -480], rewardCredits: 75, description: "A pressed leaf from the nature reserve." },
  { id: "souvenir_gullwing", name: "Gateway Model Plane", districtId: "d7_gullwing_gateway", position: [1100, 900], rewardCredits: 75, description: "A miniature keepsake from Gullwing Gateway." },
];

export function getNearbyCollectibleId(
  x: number,
  z: number,
  collectedIds: readonly string[],
  radius = 5,
): string | null {
  let nearestId: string | null = null;
  let nearestDistance = radius;
  for (const collectible of WORLD_COLLECTIBLES) {
    if (collectedIds.includes(collectible.id)) continue;
    const distance = Math.hypot(x - collectible.position[0], z - collectible.position[1]);
    if (distance <= nearestDistance) {
      nearestDistance = distance;
      nearestId = collectible.id;
    }
  }
  return nearestId;
}

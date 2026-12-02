export interface SideMission {
  id: string;
  title: string;
  description: string;
  objective: string;
  start: [number, number];
  destination: [number, number];
  rewardCredits: number;
  startLabel: string;
  destinationLabel: string;
  color: string;
}

export type SideMissionAction = { missionId: string; action: "start" | "complete" } | null;

export const SIDE_MISSIONS: SideMission[] = [
  {
    id: "mission_willowmere_cleanup",
    title: "A Greener Willowmere",
    description: "Help the reserve team keep the lakeside paths welcoming for everyone.",
    objective: "Visit the lakeside collection point and return to the Nature Centre.",
    start: [-700, -500],
    destination: [-820, -630],
    rewardCredits: 120,
    startLabel: "Lakeside collection point",
    destinationLabel: "Willowmere Nature Centre",
    color: "#83c69a",
  },
  {
    id: "mission_ironquay_schedule",
    title: "Harbour Notice",
    description: "Carry the updated community schedule from the freight yard to the gateway host.",
    objective: "Pick up the schedule at Ironquay and deliver it to Gullwing Gateway.",
    start: [450, 500],
    destination: [955, 755],
    rewardCredits: 160,
    startLabel: "Ironquay freight desk",
    destinationLabel: "Gullwing terminal host",
    color: "#83c7d1",
  },
  {
    id: "mission_cedar_postcard",
    title: "A View Worth Sharing",
    description: "Collect a postcard at the Cedar Rise lookout and take it to the Sunline promenade.",
    objective: "Pick up the postcard at Hilltop Lookout and deliver it to the Sunline pier.",
    start: [-760, 700],
    destination: [660, -120],
    rewardCredits: 200,
    startLabel: "Cedar Rise lookout",
    destinationLabel: "Sunline Coast pier",
    color: "#e6bd79",
  },
];

export function getNearbySideMissionAction(
  activeMissionId: string | null,
  completedMissionIds: readonly string[],
  x: number,
  z: number,
  radius = 9,
): SideMissionAction {
  if (activeMissionId) {
    const active = SIDE_MISSIONS.find((mission) => mission.id === activeMissionId);
    if (!active) return null;
    return Math.hypot(x - active.destination[0], z - active.destination[1]) <= radius
      ? { missionId: active.id, action: "complete" }
      : null;
  }

  let nearest: SideMission | null = null;
  let nearestDistance = radius;
  for (const mission of SIDE_MISSIONS) {
    if (completedMissionIds.includes(mission.id)) continue;
    const distance = Math.hypot(x - mission.start[0], z - mission.start[1]);
    if (distance <= nearestDistance) {
      nearest = mission;
      nearestDistance = distance;
    }
  }
  return nearest ? { missionId: nearest.id, action: "start" } : null;
}

export type DeliveryMissionStatus = "available" | "active" | "completed";
export type MissionInteraction = "start" | "complete" | null;

export const DELIVERY_MISSION = {
  id: "mission_welcome_delivery",
  title: "A Welcome Delivery",
  description: "Collect the sealed parcel at Central Plaza and deliver it to the Sunline Coast pier.",
  pickup: [-18, 26] as const,
  destination: [646, -120] as const,
  pickupRadius: 8,
  destinationRadius: 12,
  rewardCredits: 250,
};

export function getDeliveryMissionInteraction(
  status: DeliveryMissionStatus,
  x: number,
  z: number,
): MissionInteraction {
  if (status === "available") {
    const distance = Math.hypot(x - DELIVERY_MISSION.pickup[0], z - DELIVERY_MISSION.pickup[1]);
    return distance <= DELIVERY_MISSION.pickupRadius ? "start" : null;
  }

  if (status === "active") {
    const distance = Math.hypot(x - DELIVERY_MISSION.destination[0], z - DELIVERY_MISSION.destination[1]);
    return distance <= DELIVERY_MISSION.destinationRadius ? "complete" : null;
  }

  return null;
}

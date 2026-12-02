export interface District {
  id: string;
  name: string;
  type: string;
  researchZone: string;
  description: string;
  center: [number, number];
  color: string;
  landmark: string;
}

// Research-zone mapping follows GTV6_Complete_Research_Reference_100_Resources.md §4.1.
// District names remain stable for save compatibility; positions now follow the owner-approved coastal plan.
import { WORLD_DISTRICT_ANCHORS } from "./worldLayout";
export const DISTRICTS: District[] = [
  { id: "d1_meridian_core", name: "Meridian Core", type: "Downtown", researchZone: "Downtown", description: "Civic plaza, tall buildings and the central transit hub.", center: WORLD_DISTRICT_ANCHORS.d1_meridian_core, color: "#d8ad73", landmark: "Central Plaza" },
  { id: "d2_sunline_coast", name: "Sunline Coast", type: "Coastal", researchZone: "Beachfront", description: "A promenade, pier and a small marina district.", center: WORLD_DISTRICT_ANCHORS.d2_sunline_coast, color: "#70b9c2", landmark: "Promenade Pier" },
  { id: "d3_lanternwick", name: "Lanternwick", type: "Residential", researchZone: "Residential", description: "Older neighbourhood streets, homes and a community park.", center: WORLD_DISTRICT_ANCHORS.d3_lanternwick, color: "#c79c73", landmark: "Market Street" },
  { id: "d4_ironquay", name: "Ironquay", type: "Industrial", researchZone: "Industrial/Port", description: "Warehouses, a freight yard and port-side work spaces.", center: WORLD_DISTRICT_ANCHORS.d4_ironquay, color: "#a4aeb5", landmark: "Freight Yard" },
  { id: "d5_cedar_rise", name: "Cedar Rise", type: "Hillside", researchZone: "Suburbs", description: "Elevated homes, lookout points and a shopping strip.", center: WORLD_DISTRICT_ANCHORS.d5_cedar_rise, color: "#9ab986", landmark: "Hilltop Lookout" },
  { id: "d6_willowmere_reserve", name: "Willowmere Reserve", type: "Nature", researchZone: "Countryside", description: "Woodland paths, a lake and open green spaces.", center: WORLD_DISTRICT_ANCHORS.d6_willowmere_reserve, color: "#83ad7b", landmark: "Nature Centre" },
  { id: "d7_gullwing_gateway", name: "Gullwing Gateway", type: "Transport", researchZone: "Airport/Marina", description: "Airport terminal, runway and ferry connections.", center: WORLD_DISTRICT_ANCHORS.d7_gullwing_gateway, color: "#aeb8c7", landmark: "Gateway Terminal" },
];

// This graph is the authoritative starter road network from WORLD_LAYOUT.md.
// Keeping connections as stable district IDs prevents accidental spoke roads
// from connecting every district directly to the city centre.
import { WORLD_ROAD_PATHS } from "./worldLayout";
export const DISTRICT_CONNECTIONS: ReadonlyArray<readonly [string, string]> =
  WORLD_ROAD_PATHS.map(({ fromId, toId }) => [fromId, toId] as const);

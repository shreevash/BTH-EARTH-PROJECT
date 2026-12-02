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
// These are provisional labels only; names, positions, coastline and roads are not final.
export const DISTRICTS: District[] = [
  { id: "d1_meridian_core", name: "Meridian Core", type: "Downtown", researchZone: "Downtown", description: "Civic plaza, tall buildings and the central transit hub.", center: [0, 0], color: "#d8ad73", landmark: "Central Plaza" },
  { id: "d2_sunline_coast", name: "Sunline Coast", type: "Coastal", researchZone: "Beachfront", description: "A promenade, pier and a small marina district.", center: [0, 176], color: "#70b9c2", landmark: "Promenade Pier" },
  { id: "d3_lanternwick", name: "Lanternwick", type: "Residential", researchZone: "Residential", description: "Older neighbourhood streets, homes and a community park.", center: [-140, 88], color: "#c79c73", landmark: "Market Street" },
  { id: "d4_ironquay", name: "Ironquay", type: "Industrial", researchZone: "Industrial/Port", description: "Warehouses, a freight yard and port-side work spaces.", center: [142, 88], color: "#a4aeb5", landmark: "Freight Yard" },
  { id: "d5_cedar_rise", name: "Cedar Rise", type: "Hillside", researchZone: "Suburbs", description: "Elevated homes, lookout points and a shopping strip.", center: [-145, -94], color: "#9ab986", landmark: "Hilltop Lookout" },
  { id: "d6_willowmere_reserve", name: "Willowmere Reserve", type: "Nature", researchZone: "Countryside", description: "Woodland paths, a lake and open green spaces.", center: [0, -184], color: "#83ad7b", landmark: "Nature Centre" },
  { id: "d7_gullwing_gateway", name: "Gullwing Gateway", type: "Transport", researchZone: "Airport/Marina", description: "Airport terminal, runway and ferry connections.", center: [148, -100], color: "#aeb8c7", landmark: "Gateway Terminal" },
];

// This graph is the authoritative starter road network from WORLD_LAYOUT.md.
// Keeping connections as stable district IDs prevents accidental spoke roads
// from connecting every district directly to the city centre.
export const DISTRICT_CONNECTIONS: ReadonlyArray<readonly [string, string]> = [
  ["d1_meridian_core", "d2_sunline_coast"],
  ["d1_meridian_core", "d3_lanternwick"],
  ["d1_meridian_core", "d4_ironquay"],
  ["d2_sunline_coast", "d7_gullwing_gateway"],
  ["d3_lanternwick", "d5_cedar_rise"],
  ["d4_ironquay", "d7_gullwing_gateway"],
  ["d5_cedar_rise", "d6_willowmere_reserve"],
  ["d6_willowmere_reserve", "d7_gullwing_gateway"],
];

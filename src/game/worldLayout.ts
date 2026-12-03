export type WorldPoint = [number, number];

export const WORLD_BOUNDS = {
  minX: -1050, maxX: 1250, minZ: -950, maxZ: 1200,
} as const;

export const WORLD_DISTRICT_ANCHORS: Record<string, WorldPoint> = {
  d1_meridian_core: [0, 0],
  d2_sunline_coast: [620, -180],
  d3_lanternwick: [-470, 130],
  d4_ironquay: [420, 540],
  d5_cedar_rise: [-680, 610],
  d6_willowmere_reserve: [-720, -520],
  d7_gullwing_gateway: [930, 760],
};

// Keep the district beacon plinths in nearby plaza pockets, clear of road corridors.
export const DISTRICT_BEACON_OFFSETS: Record<string, WorldPoint> = {
  d1_meridian_core: [-10, -15],
  d2_sunline_coast: [10, -10],
  d3_lanternwick: [-10, -10],
  d4_ironquay: [-10, 10],
  d5_cedar_rise: [-10, 10],
  d6_willowmere_reserve: [-10, -10],
  d7_gullwing_gateway: [10, 10],
};

// Bench and tree positions are authored relative to district anchors and audited against roads.
export const DISTRICT_BENCH_OFFSETS: Record<string, WorldPoint[]> = {
  d1_meridian_core: [[-20, 20], [14, -26]],
  d2_sunline_coast: [[-20, 20], [20, -20]],
  d3_lanternwick: [[-20, 20], [20, -20]],
  d4_ironquay: [[-20, 20], [10, -26]],
  d5_cedar_rise: [[-20, 20], [20, -20]],
  d6_willowmere_reserve: [[-20, 20], [16, -24]],
  d7_gullwing_gateway: [[-20, 20], [20, -20]],
};

export const DISTRICT_TREE_OFFSETS: Record<string, WorldPoint[]> = {
  d1_meridian_core: [[-26, 25]],
  d2_sunline_coast: [[-25, -24], [21, -26]],
  d3_lanternwick: [[-25, 24], [20, 25], [-28, -25]],
  d4_ironquay: [[-26, 25]],
  d5_cedar_rise: [[-25, 24], [-20, 25], [-36, -17]],
  d6_willowmere_reserve: [[-25, 24], [26, 25], [-28, -19]],
  d7_gullwing_gateway: [[-26, 25]],
};

// Pedestrians use dedicated footpaths away from arterial/local road corridors.
export interface WorldPedestrianPath {
  id: string;
  districtId: string;
  points: [WorldPoint, WorldPoint];
}

export const DISTRICT_PEDESTRIAN_PATHS: WorldPedestrianPath[] = [
  { id: "P-MERIDIAN", districtId: "d1_meridian_core", points: [[-64, -12], [-8, -12]] },
  { id: "P-SUNLINE", districtId: "d2_sunline_coast", points: [[592, -194], [648, -194]] },
  { id: "P-LANTERNWICK", districtId: "d3_lanternwick", points: [[-534, 120], [-478, 120]] },
  { id: "P-IRONQUAY", districtId: "d4_ironquay", points: [[356, 550], [412, 550]] },
  { id: "P-CEDAR", districtId: "d5_cedar_rise", points: [[-708, 622], [-652, 622]] },
  { id: "P-WILLOWMERE", districtId: "d6_willowmere_reserve", points: [[-784, -528], [-728, -528]] },
  { id: "P-GULLWING", districtId: "d7_gullwing_gateway", points: [[938, 770], [994, 770]] },
];

// Two low-profile streetlights per footpath, outside both the walking line and road edges.
export const DISTRICT_STREETLIGHT_OFFSETS: Record<string, WorldPoint[]> = {
  d1_meridian_core: [[-68, -12], [-8, -16]],
  d2_sunline_coast: [[-32, -14], [28, -18]],
  d3_lanternwick: [[-68, -10], [-8, -14]],
  d4_ironquay: [[-68, 10], [-8, 14]],
  d5_cedar_rise: [[-32, 12], [28, 8]],
  d6_willowmere_reserve: [[-68, -8], [-8, -12]],
  d7_gullwing_gateway: [[8, 14], [64, 14]],
};

// World-space shoreline controls. These are deliberately irregular, not a circular island.
export const MAINLAND_SHORELINE: WorldPoint[] = [
  [-1050,-650],[-980,-830],[-720,-900],[-350,-920],[0,-880],[330,-790],
  [560,-650],[700,-440],[780,-210],[810,0],[790,180],[840,260],[740,320],[650,440],
  [560,540],[650,690],[450,700],[250,870],[-80,960],[-450,1030],[-820,960],[-1030,800],
];

// Airport / marina land on the far side of the sheltered inlet.
export const GATEWAY_SHORELINE: WorldPoint[] = [
  [840,260],[960,340],[1090,500],[1170,690],[1190,900],[1100,1080],
  [930,1120],[760,1020],[700,850],[700,700],[760,580],[850,500],[820,430],[810,350],
];

// Narrow dry north-neck joins the mainland to the airport side; A6 stays on land.
export const NORTH_NECK_SHORELINE: WorldPoint[] = [
  [750,60],[790,75],[830,140],[860,230],[860,285],[830,300],[800,250],[775,180],
];

export const DISTRICT_BUILDING_OFFSETS: Record<string, WorldPoint[]> = {
  d1_meridian_core: [[-36,-36],[-60,-36],[-84,-36],[-36,-60],[-60,-60],[-84,-60],[-36,-84],[-60,-84]],
  d2_sunline_coast: [[-36,-36],[0,-36],[36,-36],[-36,-60],[0,-60],[36,-60],[-36,-84],[0,-84]],
  d3_lanternwick: [[36,36],[60,36],[84,36],[36,60],[60,60],[84,60],[36,84],[60,84]],
  d4_ironquay: [[-36,36],[-60,36],[-84,36],[-36,60],[-60,60],[-84,60],[-36,84],[-60,84]],
  d5_cedar_rise: [[-36,36],[0,36],[36,36],[-36,60],[0,60],[36,60],[-36,84],[0,84]],
  d6_willowmere_reserve: [[-36,-36],[-60,-36],[-84,-36],[-36,-60],[-60,-60],[-84,-60],[-36,-84],[-60,-84]],
  d7_gullwing_gateway: [[36,36],[60,36],[84,36],[36,60],[60,60],[84,60],[36,84],[60,84]],
};

// District cross-street offsets keep internal streets outside the generated building rows.
export const DISTRICT_CROSS_STREET_X_OFFSETS: Record<string, number> = {
  d2_sunline_coast: 54,
  d5_cedar_rise: 54,
};

export interface WorldRoadPath {
  id: string;
  fromId: string;
  toId: string;
  width: number;
  kind: "arterial" | "rural" | "bridge";
  points: WorldPoint[];
}

export const WORLD_ROAD_PATHS: WorldRoadPath[] = [
  { id:"A1", fromId:"d1_meridian_core", toId:"d2_sunline_coast", width:18, kind:"arterial", points:[[0,0],[180,-45],[380,-115],[620,-180]] },
  { id:"A2", fromId:"d1_meridian_core", toId:"d3_lanternwick", width:18, kind:"arterial", points:[[0,0],[-160,35],[-320,85],[-470,130]] },
  { id:"A3", fromId:"d1_meridian_core", toId:"d4_ironquay", width:18, kind:"arterial", points:[[0,0],[120,125],[265,315],[420,540]] },
  { id:"A4", fromId:"d3_lanternwick", toId:"d5_cedar_rise", width:14, kind:"arterial", points:[[-470,130],[-525,270],[-600,430],[-680,610]] },
  { id:"A5", fromId:"d5_cedar_rise", toId:"d6_willowmere_reserve", width:12, kind:"rural", points:[[-680,610],[-810,390],[-865,120],[-820,-210],[-720,-520]] },
  { id:"A6", fromId:"d6_willowmere_reserve", toId:"d7_gullwing_gateway", width:14, kind:"rural", points:[[-720,-520],[-470,-660],[-130,-710],[220,-650],[500,-500],[680,-300],[760,-80],[780,100],[820,160],[840,260],[900,380],[930,560],[930,760]] },
  { id:"A7", fromId:"d2_sunline_coast", toId:"d7_gullwing_gateway", width:18, kind:"bridge", points:[[620,-180],[710,-70],[780,100],[850,330],[880,560],[930,760]] },
  { id:"A8", fromId:"d4_ironquay", toId:"d7_gullwing_gateway", width:16, kind:"bridge", points:[[420,540],[550,620],[650,690],[790,735],[870,750],[930,760]] },
];

export interface WorldLocalRoad {
  id: string;
  districtId: string;
  width: number;
  points: WorldPoint[];
}

export const WORLD_LOCAL_ROADS: WorldLocalRoad[] = [
  { id:"L-DOWNTOWN-CIVIC", districtId:"d1_meridian_core", width:7, points:[[0,0],[40,-40],[80,-80]] },
  { id:"L-DOWNTOWN-PARKING", districtId:"d1_meridian_core", width:6, points:[[0,0],[38,25],[54,25]] },
  { id:"L-BEACH-PIER", districtId:"d2_sunline_coast", width:7, points:[[620,-180],[680,-180],[720,-220],[718,-270]] },
  { id:"L-RESIDENTIAL-MARKET", districtId:"d3_lanternwick", width:7, points:[[-470,130],[-470,170],[-510,180]] },
  { id:"L-PORT-ACCESS", districtId:"d4_ironquay", width:7, points:[[420,540],[450,500],[460,585]] },
  { id:"L-PORT-YARD", districtId:"d4_ironquay", width:7, points:[[420,540],[500,500],[540,500]] },
  { id:"L-SUBURB-LOOKOUT", districtId:"d5_cedar_rise", width:7, points:[[-680,610],[-760,540],[-760,700]] },
  { id:"L-COUNTRY-LAKE", districtId:"d6_willowmere_reserve", width:7, points:[[-720,-520],[-850,-520],[-850,-630]] },
  { id:"L-COUNTRY-KEEPSAKE", districtId:"d6_willowmere_reserve", width:6, points:[[-720,-520],[-620,-480]] },
  { id:"L-GATEWAY-RUNWAY", districtId:"d7_gullwing_gateway", width:8, points:[[930,760],[1040,760],[1040,900],[1050,900],[1100,900]] },
];

export const PLAYER_SPAWN: WorldPoint = [38, 25];
export const VEHICLE_SPAWN: WorldPoint = [54, 25];
// Local parking road runs east (+X); this is the vehicle's world-space forward direction.
export const VEHICLE_SPAWN_DIRECTION: WorldPoint = [1, 0];
export const MARKET_STALL_POSITION: WorldPoint = [-520, 185];
export const CIVIC_LANDMARK_POSITION: WorldPoint = [80, -80];
export const BEACH_PIER_POSITION: WorldPoint = [740, -270];
export const PORT_LANDMARK_POSITION: WorldPoint = [560, 500];
export const SUBURB_LOOKOUT_POSITION: WorldPoint = [-760, 730];
export const NATURE_LAKE_POSITION: WorldPoint = [-820, -630];
export const AIRPORT_TERMINAL_POSITION: WorldPoint = [1080, 820];
export const AIRPORT_RUNWAY_POSITION: WorldPoint = [1050, 900];

export const WORLD_FIXED_OBSTACLES: { id: string; x: number; z: number; width: number; depth: number }[] = [
  { id: "civic-fountain", x: 80, z: -52, width: 18, depth: 18 },
  { id: "beach-pier", x: 740, z: -270, width: 34, depth: 18 },
  { id: "port-cargo", x: 560, z: 524, width: 54, depth: 8 },
  { id: "suburb-lookout", x: -760, z: 752, width: 28, depth: 22 },
  { id: "nature-lake", x: -820, z: -610, width: 30, depth: 30 },
  { id: "airport-terminal", x: 1080, z: 840, width: 30, depth: 18 },
  { id: "market-stall", x: -520, z: 185, width: 6.8, depth: 3 },
];

export const WORLD_BRIDGE_SPANS: { id: string; width: number; points: WorldPoint[] }[] = [
  { id: "A7", width: 18, points: [[780, 100], [850, 330]] },
  { id: "A8", width: 16, points: [[550, 620], [650, 690], [790, 735]] },
];

import { DISTRICTS, DISTRICT_CONNECTIONS } from "./districts";

type Point = [number, number];
type BuildingObstacle = { x: number; z: number; halfWidth: number; halfDepth: number };
export interface DistrictRoadPath {
  fromId: string;
  toId: string;
  points: Point[];
}

const GRID_STEP = 4;
const ROAD_CLEARANCE = 7.25;
const BUILDING_OFFSETS: Point[] = [
  [-36, -36], [36, -36], [-36, 36], [36, 36],
  [-18, -46], [18, -46], [-18, 46], [18, 46],
];

const obstacles: BuildingObstacle[] = DISTRICTS.flatMap((district, districtIndex) =>
  BUILDING_OFFSETS.map(([offsetX, offsetZ], index) => {
    const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
    const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
    return {
      x: district.center[0] + offsetX,
      z: district.center[1] + offsetZ,
      halfWidth: width / 2 + ROAD_CLEARANCE,
      halfDepth: depth / 2 + ROAD_CLEARANCE,
    };
  }),
);

function isBlocked(x: number, z: number): boolean {
  return obstacles.some((item) =>
    Math.abs(x - item.x) < item.halfWidth && Math.abs(z - item.z) < item.halfDepth,
  );
}

function segmentIsClear(from: Point, to: Point): boolean {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  return obstacles.every((item) => {
    const minX = item.x - item.halfWidth;
    const maxX = item.x + item.halfWidth;
    const minZ = item.z - item.halfDepth;
    const maxZ = item.z + item.halfDepth;
    let low = 0;
    let high = 1;
    const clips: Array<[number, number]> = [
      [-dx, from[0] - minX],
      [dx, maxX - from[0]],
      [-dz, from[1] - minZ],
      [dz, maxZ - from[1]],
    ];
    for (const [p, q] of clips) {
      if (Math.abs(p) < 1e-9) {
        if (q < 0) return true;
      } else {
        const t = q / p;
        if (p < 0) low = Math.max(low, t);
        else high = Math.min(high, t);
        if (low > high) return true;
      }
    }
    return high < 0 || low > 1;
  });
}

interface SearchNode {
  x: number;
  z: number;
  cost: number;
  estimate: number;
}

function nodeKey(x: number, z: number): string {
  return x + "," + z;
}

function heuristic(x: number, z: number, endX: number, endZ: number): number {
  return Math.hypot(endX - x, endZ - z);
}

function findGridPath(from: Point, to: Point): Point[] {
  const startX = Math.round(from[0] / GRID_STEP);
  const startZ = Math.round(from[1] / GRID_STEP);
  const endX = Math.round(to[0] / GRID_STEP);
  const endZ = Math.round(to[1] / GRID_STEP);
  const minX = Math.floor(Math.min(startX, endX) - 24);
  const maxX = Math.ceil(Math.max(startX, endX) + 24);
  const minZ = Math.floor(Math.min(startZ, endZ) - 24);
  const maxZ = Math.ceil(Math.max(startZ, endZ) + 24);
  const open: SearchNode[] = [{
    x: startX, z: startZ, cost: 0,
    estimate: heuristic(startX, startZ, endX, endZ),
  }];
  const costs = new Map<string, number>([[nodeKey(startX, startZ), 0]]);
  const previous = new Map<string, string>();
  const closed = new Set<string>();
  const directions: Array<[number, number, number]> = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, Math.SQRT2], [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
  ];
  const endKey = nodeKey(endX, endZ);

  while (open.length > 0) {
    open.sort((a, b) => a.estimate - b.estimate);
    const current = open.shift()!;
    const currentKey = nodeKey(current.x, current.z);
    if (closed.has(currentKey)) continue;
    if (currentKey === endKey) {
      const result: Point[] = [];
      let key: string | undefined = endKey;
      while (key) {
        const [x, z] = key.split(",").map(Number);
        result.push([x * GRID_STEP, z * GRID_STEP]);
        key = previous.get(key);
      }
      return result.reverse();
    }
    closed.add(currentKey);

    for (const [dx, dz, multiplier] of directions) {
      const x = current.x + dx;
      const z = current.z + dz;
      if (x < minX || x > maxX || z < minZ || z > maxZ) continue;
      if (isBlocked(x * GRID_STEP, z * GRID_STEP)) continue;
      if (dx !== 0 && dz !== 0 &&
        (isBlocked((current.x + dx) * GRID_STEP, current.z * GRID_STEP) ||
         isBlocked(current.x * GRID_STEP, (current.z + dz) * GRID_STEP))) continue;
      const key = nodeKey(x, z);
      if (closed.has(key)) continue;
      const nextCost = current.cost + GRID_STEP * multiplier;
      if (nextCost >= (costs.get(key) ?? Number.POSITIVE_INFINITY)) continue;
      costs.set(key, nextCost);
      previous.set(key, currentKey);
      open.push({
        x, z, cost: nextCost,
        estimate: nextCost + heuristic(x, z, endX, endZ) * GRID_STEP,
      });
    }
  }
  throw new Error("Unable to route district road around building obstacles.");
}

function createObstacleFreePath(from: Point, to: Point): Point[] {
  const gridPath = findGridPath(from, to);
  const raw = [from, ...gridPath, to];
  const path: Point[] = [raw[0]];
  let anchor = 0;
  while (anchor < raw.length - 1) {
    let next = raw.length - 1;
    while (next > anchor + 1 && !segmentIsClear(raw[anchor], raw[next])) next -= 1;
    path.push(raw[next]);
    anchor = next;
  }
  return path;
}

export const DISTRICT_ROAD_PATHS: DistrictRoadPath[] = DISTRICT_CONNECTIONS.map(([fromId, toId]) => {
  const from = DISTRICTS.find((district) => district.id === fromId);
  const to = DISTRICTS.find((district) => district.id === toId);
  if (!from || !to) throw new Error("District road references an unknown district.");
  return {
    fromId,
    toId,
    points: createObstacleFreePath(from.center, to.center),
  };
});

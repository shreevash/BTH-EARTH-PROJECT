import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(resolve(root, "src/game/worldLayout.ts"), "utf8");

function readExport(name) {
  const marker = new RegExp("export\\s+const\\s+" + name + "(?:\\s*:[^=]+)?\\s*=");
  const match = marker.exec(source);
  if (!match) throw new Error("Missing world layout export: " + name);
  let start = match.index + match[0].length;
  while (/\s/.test(source[start] ?? "")) start += 1;
  const opening = source[start];
  const closing = opening === "[" ? "]" : opening === "{" ? "}" : null;
  if (!closing) throw new Error("Unsupported world layout value: " + name);
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "\"" || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === opening) depth += 1;
    if (char === closing) {
      depth -= 1;
      if (depth === 0) {
        const expression = source.slice(start, index + 1);
        return Function('"use strict"; return (' + expression + ');')();
      }
    }
  }
  throw new Error("Unclosed world layout export: " + name);
}

const bounds = readExport("WORLD_BOUNDS");
const anchors = readExport("WORLD_DISTRICT_ANCHORS");
const buildings = readExport("DISTRICT_BUILDING_OFFSETS");
const roads = readExport("WORLD_ROAD_PATHS");
const localRoads = readExport("WORLD_LOCAL_ROADS");
const mainland = readExport("MAINLAND_SHORELINE");
const gateway = readExport("GATEWAY_SHORELINE");
const neck = readExport("NORTH_NECK_SHORELINE");
const bridges = readExport("WORLD_BRIDGE_SPANS");
const crossStreetOffsets = readExport("DISTRICT_CROSS_STREET_X_OFFSETS");
const fixedObstacles = readExport("WORLD_FIXED_OBSTACLES");
const beaconOffsets = readExport("DISTRICT_BEACON_OFFSETS");
const land = [mainland, gateway, neck];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function inBounds([x, z]) {
  return x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ;
}
function pointInPolygon(point, polygon) {
  const [x, z] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, zi] = polygon[i];
    const [xj, zj] = polygon[j];
    const crosses = (zi > z) !== (zj > z) &&
      x < ((xj - xi) * (z - zi)) / ((zj - zi) || 1e-12) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}
function pointSegmentDistance(point, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / lengthSq)) : 0;
  return Math.hypot(point[0] - (a[0] + t * dx), point[1] - (a[1] + t * dz));
}
function segmentHitsRect(a, b, rect, pad) {
  const minX = rect.x - rect.width / 2 - pad;
  const maxX = rect.x + rect.width / 2 + pad;
  const minZ = rect.z - rect.depth / 2 - pad;
  const maxZ = rect.z + rect.depth / 2 + pad;
  const dx = b[0] - a[0], dz = b[1] - a[1];
  let low = 0, high = 1;
  const clips = [[-dx, a[0] - minX], [dx, maxX - a[0]], [-dz, a[1] - minZ], [dz, maxZ - a[1]]];
  for (const [p, q] of clips) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) low = Math.max(low, t);
      else high = Math.min(high, t);
      if (low > high) return false;
    }
  }
  return true;
}
function isLand(point) {
  return land.some((polygon) => pointInPolygon(point, polygon));
}
function isBridge(point) {
  return bridges.some((bridge) => bridge.points.slice(1).some((p, i) =>
    pointSegmentDistance(point, bridge.points[i], p) <= bridge.width / 2 + 0.75));
}

let roadEdgeSamples = 0;
function assertRoadEdgesSupported(road, allowBridge = true) {
  for (let segment = 1; segment < road.points.length; segment += 1) {
    const a = road.points[segment - 1], b = road.points[segment];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    assert(length > 0, "Road has a zero-length segment: " + road.id);
    const steps = Math.max(1, Math.ceil(length / 5));
    const normalX = -dz / length, normalZ = dx / length;
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const centerX = a[0] + dx * t, centerZ = a[1] + dz * t;
      for (const side of [-1, 1]) {
        const edge = [centerX + normalX * road.width / 2 * side, centerZ + normalZ * road.width / 2 * side];
        assert(inBounds(edge), "Road edge leaves world bounds: " + road.id);
        assert(isLand(edge) || (allowBridge && isBridge(edge)),
          "Road " + road.id + " edge leaves land/bridge support at " + edge.map((value) => value.toFixed(1)).join(","));
        roadEdgeSamples += 1;
      }
    }
  }
}

for (const [id, point] of Object.entries(anchors)) {
  assert(inBounds(point), "District anchor out of bounds: " + id);
  assert(isLand(point), "District anchor is not on land: " + id);
}

let buildingCount = 0;
for (const [districtId, offsets] of Object.entries(buildings)) {
  const anchor = anchors[districtId];
  assert(anchor, "Building layout has unknown district: " + districtId);
  const districtIndex = Object.keys(anchors).indexOf(districtId);
  for (let index = 0; index < offsets.length; index += 1) {
    const [ox, oz] = offsets[index];
    const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
    const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
    const point = [anchor[0] + ox, anchor[1] + oz];
    assert(inBounds(point) && isLand(point), "Building outside playable land: " + districtId + " #" + (index + 1));
    buildingCount += 1;
    for (const road of roads) {
      const clearance = road.width / 2 + 0.75;
      for (let segment = 1; segment < road.points.length; segment += 1) {
        const rect = { x: point[0], z: point[1], width, depth };
        assert(!segmentHitsRect(road.points[segment - 1], road.points[segment], rect, clearance),
          "Road " + road.id + " overlaps " + districtId + " building #" + (index + 1));
      }
    }
  }
}

const districtCrossStreets = [];
for (const [districtId, anchor] of Object.entries(anchors)) {
  const x = anchor[0] + (crossStreetOffsets[districtId] ?? 0);
  const z = anchor[1];
  districtCrossStreets.push(
    { id: "C-" + districtId + "-H", width: 8, points: [[x - 54, z], [x + 54, z]] },
    { id: "C-" + districtId + "-V", width: 8, points: [[x, z - 54], [x, z + 54]] },
  );
}
for (const street of districtCrossStreets) {
  for (let segment = 1; segment < street.points.length; segment += 1) {
    for (const [districtId, offsets] of Object.entries(buildings)) {
      const anchor = anchors[districtId];
      const districtIndex = Object.keys(anchors).indexOf(districtId);
      for (let index = 0; index < offsets.length; index += 1) {
        const [ox, oz] = offsets[index];
        const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
        const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
        const rect = { x: anchor[0] + ox, z: anchor[1] + oz, width, depth };
        assert(!segmentHitsRect(street.points[segment - 1], street.points[segment], rect, street.width / 2 + 0.75),
          "District cross-street " + street.id + " overlaps " + districtId + " building #" + (index + 1));
      }
    }
  }
  assertRoadEdgesSupported(street, false);
}

const roadIds = new Set();
const adjacency = new Map(Object.keys(anchors).map((id) => [id, []]));
let roadSamples = 0;
for (const road of roads) {
  assert(!roadIds.has(road.id), "Duplicate road ID: " + road.id);
  roadIds.add(road.id);
  assert(anchors[road.fromId] && anchors[road.toId], "Road has unknown endpoint: " + road.id);
  assert(JSON.stringify(road.points[0]) === JSON.stringify(anchors[road.fromId]), "Wrong start anchor: " + road.id);
  assert(JSON.stringify(road.points[road.points.length - 1]) === JSON.stringify(anchors[road.toId]), "Wrong end anchor: " + road.id);
  adjacency.get(road.fromId).push(road.toId);
  adjacency.get(road.toId).push(road.fromId);
  for (let segment = 1; segment < road.points.length; segment += 1) {
    const a = road.points[segment - 1], b = road.points[segment];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(length / 5));
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      assert(inBounds(point), "Road leaves world bounds: " + road.id);
      assert(isLand(point) || isBridge(point), "Road " + road.id + " crosses water without a bridge");
      roadSamples += 1;
    }
  }
  assertRoadEdgesSupported(road);
}
for (const road of localRoads) {
  const anchor = anchors[road.districtId];
  assert(anchor, "Local road has unknown district: " + road.id);
  assert(JSON.stringify(road.points[0]) === JSON.stringify(anchor), "Local road must begin at its district anchor: " + road.id);
  for (let segment = 1; segment < road.points.length; segment += 1) {
    const a = road.points[segment - 1], b = road.points[segment];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.ceil(length / 5));
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      assert(inBounds(point), "Local road leaves world bounds: " + road.id);
      assert(isLand(point) || isBridge(point), "Local road " + road.id + " crosses water");
      roadSamples += 1;
    }
    for (const [districtId, offsets] of Object.entries(buildings)) {
      const buildingAnchor = anchors[districtId];
      const districtIndex = Object.keys(anchors).indexOf(districtId);
      for (let index = 0; index < offsets.length; index += 1) {
        const [ox, oz] = offsets[index];
        const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
        const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
        const rect = { x: buildingAnchor[0] + ox, z: buildingAnchor[1] + oz, width, depth };
        assert(!segmentHitsRect(a, b, rect, road.width / 2 + 0.75),
          "Local road " + road.id + " overlaps " + districtId + " building #" + (index + 1));
      }
    }
  }
  assertRoadEdgesSupported(road);
}

const allRoadSegments = [...roads, ...localRoads, ...districtCrossStreets];
for (const road of allRoadSegments) {
  for (let segment = 1; segment < road.points.length; segment += 1) {
    for (const obstacle of fixedObstacles) {
      const rect = { x: obstacle.x, z: obstacle.z, width: obstacle.width, depth: obstacle.depth };
      assert(!segmentHitsRect(road.points[segment - 1], road.points[segment], rect, road.width / 2 + 0.75),
        "Road " + road.id + " intersects fixed obstacle " + obstacle.id);
    }
  }
}

assert(Object.keys(beaconOffsets).length === Object.keys(anchors).length,
  "Every district must define exactly one off-road beacon position");
for (const [districtId, offset] of Object.entries(beaconOffsets)) {
  const anchor = anchors[districtId];
  assert(anchor && Array.isArray(offset) && offset.length === 2, "Invalid beacon offset: " + districtId);
  const point = [anchor[0] + offset[0], anchor[1] + offset[1]];
  assert(inBounds(point) && isLand(point), "District beacon is outside playable land: " + districtId);
  for (const road of allRoadSegments) {
    for (let segment = 1; segment < road.points.length; segment += 1) {
      assert(pointSegmentDistance(point, road.points[segment - 1], road.points[segment]) > road.width / 2 + 3.5,
        "District beacon " + districtId + " obstructs road " + road.id);
    }
  }
  for (const [buildingDistrictId, offsets] of Object.entries(buildings)) {
    const buildingAnchor = anchors[buildingDistrictId];
    const districtIndex = Object.keys(anchors).indexOf(buildingDistrictId);
    for (let index = 0; index < offsets.length; index += 1) {
      const [ox, oz] = offsets[index];
      const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
      const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
      assert(Math.abs(point[0] - (buildingAnchor[0] + ox)) > width / 2 + 3.5 ||
        Math.abs(point[1] - (buildingAnchor[1] + oz)) > depth / 2 + 3.5,
        "District beacon " + districtId + " overlaps " + buildingDistrictId + " building #" + (index + 1));
    }
  }
  for (const obstacle of fixedObstacles) {
    assert(Math.abs(point[0] - obstacle.x) > obstacle.width / 2 + 3.5 ||
      Math.abs(point[1] - obstacle.z) > obstacle.depth / 2 + 3.5,
      "District beacon " + districtId + " overlaps fixed obstacle " + obstacle.id);
  }
}

const visited = new Set();
const queue = [Object.keys(anchors)[0]];
while (queue.length) {
  const id = queue.shift();
  if (visited.has(id)) continue;
  visited.add(id);
  for (const next of adjacency.get(id) ?? []) if (!visited.has(next)) queue.push(next);
}
assert(visited.size === Object.keys(anchors).length, "District road graph is disconnected");

console.log("World layout validation passed: " + roads.length + " arterials, " + localRoads.length +
  " local roads, " + districtCrossStreets.length + " district cross-streets, " + buildingCount + " building footprints, " + roadSamples +
  " sampled road points, " + roadEdgeSamples + " road-edge samples, " + bridges.length + " bridge spans, " + visited.size + " connected districts.");

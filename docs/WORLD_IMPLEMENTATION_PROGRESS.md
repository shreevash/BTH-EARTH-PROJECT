# Coastal World Foundation — Implementation Progress

Status: **Coastal foundation and district local-access roads merged to main; CI and GitHub Pages deployment successful. Browser traversal and device acceptance remain pending.**

## Included in this phase

- Added `src/game/worldLayout.ts` as the shared coordinate source for bounds, district anchors, land polygons, building sectors, roads, bridge spans and spawns.
- Replaced the circular island and invisible circular boundary with an irregular polygonal mainland, a separate airport/marina landmass and a narrow dry north-neck corridor.
- Added static trimesh terrain colliders for land, visible ocean outside the coast, and two bridge decks with fixed collision and side rails.
- Replaced straight-line district roads with the eight authored A1–A8 routes. Traffic follows the same road-path data.
- Moved the seven stable district centres, building footprints, player and vehicle spawns, mission points, keepsakes, NPCs, vendor, landmarks, nature grove, lake and runway.
- Updated the map to draw the same shoreline, road paths, districts, mission marker and keepsakes from shared world data.
- Preserved stable district, mission, NPC, collectible and outfit IDs, plus save version 7.
- Added a fall recovery to player and vehicle controllers so leaving land does not leave the prototype falling indefinitely.
- Added `scripts/validate-world-layout.mjs` and wired it into `npm run build`; the validator checks full road-width land/bridge support, arterial/local/cross-street clearance, building footprints, fixed landmark obstacles, off-road district beacon placement and district graph connectivity.
- Moved district beacons away from road junction centre-lines into validated nearby plaza pockets.
- Repositioned benches, trees, NPCs, keepsakes and mission markers that were intruding into road corridors; their locations now receive automated road-clearance checks.
- Replaced pedestrian loops that crossed district arterial junctions with seven dedicated, shared-data footpaths; the 3D sidewalks and walking NPCs now use the same paths.
- Relocated streetlights beside the new footpaths, outside audited road corridors.
- Smoothed ambient traffic-car heading changes at authored route bends while retaining the shared arterial centre-lines.

## Automated validation scope

The validator checks:
- All district anchors and building centres are within world bounds and on land.
- Every road starts/ends at its declared district anchor.
- Every road is sampled along its length and remains on land or inside a defined bridge corridor.
- Arterial and local road corridors do not intersect the 56 generated building footprints, using road half-width plus 0.75 m clearance.
- Local roads and district cross-streets are sampled for land coverage; all generated cross-streets are checked against building footprints.
- Authored road corridors are checked against the registered fixed landmark obstacles.
- All seven districts are connected through the road graph.
- All seven pedestrian paths are sampled along their full length and checked against road corridors, buildings, fixed landmarks, benches, trees and community NPCs.
- All fourteen district streetlights are checked against roads, buildings, landmarks, footpaths and NPCs.
- Player and vehicle spawn points are checked to sit on the drivable road network and remain separated; the vehicle's initial heading is checked against its parking-road direction, road widths are checked against the 2.16 m vehicle collider plus side clearance, and every physical bridge deck segment must match its authored road centreline and width.

It does not yet validate every decorative prop or every possible player-driven route through the live physics scene. The new checks remain geometry-level tests: they do not simulate Rapier vehicle acceleration, steering, collisions, braking or camera response. It also does not prove actual traffic/pedestrian collision behaviour, detailed shoreline smoothing, slope/grade, bridge rail appearance or real vehicle handling.

## Remaining before this phase is accepted

1. Automated CI, asset provenance validation, world-layout validation, TypeScript check and production build have passed on main.
2. GitHub Pages deployment has succeeded.
3. Review the live browser build for coastline orientation, collider alignment, bridge continuity and landmark placement.
4. Walk and drive all eight routes, including both bridge spans and the north-neck connector; verify the new footpaths, traffic turns, save v7 and fall recovery.
5. Run real Android testing before making any FPS or device-performance claims.

This is the first coastal greybox foundation, not final art, a finished world, or a performance certification.

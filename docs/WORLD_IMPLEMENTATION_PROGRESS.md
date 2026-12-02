# Coastal World Foundation — Implementation Progress

Status: **Coastal foundation merged to main with CI and Pages deployment successful; district local-access extension in progress.**

## Included in this phase

- Added `src/game/worldLayout.ts` as the shared coordinate source for bounds, district anchors, land polygons, building sectors, roads, bridge spans and spawns.
- Replaced the circular island and invisible circular boundary with an irregular polygonal mainland, a separate airport/marina landmass and a narrow dry north-neck corridor.
- Added static trimesh terrain colliders for land, visible ocean outside the coast, and two bridge decks with fixed collision and side rails.
- Replaced straight-line district roads with the eight authored A1–A8 routes. Traffic follows the same road-path data.
- Moved the seven stable district centres, building footprints, player and vehicle spawns, mission points, keepsakes, NPCs, vendor, landmarks, nature grove, lake and runway.
- Updated the map to draw the same shoreline, road paths, districts, mission marker and keepsakes from shared world data.
- Preserved stable district, mission, NPC, collectible and outfit IDs, plus save version 7.
- Added a fall recovery to player and vehicle controllers so leaving land does not leave the prototype falling indefinitely.
- Added `scripts/validate-world-layout.mjs` and wired it into `npm run build`; the validator now also checks local access road clearance and land coverage.

## Automated validation scope

The validator checks:
- All district anchors and building centres are within world bounds and on land.
- Every road starts/ends at its declared district anchor.
- Every road is sampled along its length and remains on land or inside a defined bridge corridor.
- Road corridors do not intersect the 56 generated building footprints, using the road half-width plus 0.75 m clearance.
- All seven districts are connected through the road graph.

It does not yet validate road crossings against every decorative prop, detailed shoreline smoothing, slope/grade, bridge rail appearance, NPC paths, or actual vehicle handling.

## Remaining before this phase is accepted

1. CI must pass the asset validator, world-layout validator, TypeScript check and production build.
2. Review the deployed browser build for coastline orientation, collider alignment, bridge continuity and landmark placement.
3. Walk and drive all eight routes, including both bridge spans and the north-neck connector.
4. Verify an existing save v7 retains progress and that player/vehicle recovery behaves correctly.
5. Run real Android testing before making any FPS or device-performance claims.

This is the first coastal greybox foundation, not final art, a finished world, or a performance certification.

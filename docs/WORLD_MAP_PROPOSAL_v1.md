# GTV 6 — Coastal Region World Map Proposal v1

Status: **Owner-approved design direction — detailed coordinate plan prepared separately; live world not yet migrated.**

This is an original design proposal built from the seven broad zone categories in `GTV6_Complete_Research_Reference_100_Resources.md` §4.1 and the preserved baseline GDD. The research establishes the categories and broad coastal-region direction; every coordinate, shoreline shape, road, bridge, landmark placement and district relationship below is an original proposal, not a fact from the research.

## 1. Design goals

- One coherent coastal region with seven recognisable zones and a believable geography.
- A road network with a readable hierarchy, connected junctions and at least two useful route choices between major areas.
- Distinct roles: dense urban core, public waterfront, older residential neighbourhood, working port, outer suburbs, rural nature reserve, and airport/marina gateway.
- A clear visual silhouette from the top-down map and from ground level.
- Compact enough for browser and Android streaming; detailed art is deferred until greybox geometry and performance budgets are verified.
- Keep current controls, vehicle prototype, mission/save identifiers and player progression intact during any later migration.

## 2. Proposed regional shape

**Concept:** a broad mainland coast wrapping around a sheltered southeastern inlet. The city occupies the central and western mainland. The industrial port sits on the inlet's western bank. The airport and marina occupy a low peninsula across the inlet to the southeast. A beach promenade follows the open eastern coast north of the inlet. Countryside rises toward the northwest; suburban hills form the transition between the residential city and the countryside.

This avoids the current artificial circular-island silhouette. The shoreline should be irregular and readable: headlands, coves, a sheltered bay, a river mouth/wetland edge, and a few small offshore rocks. Do not create a uniform circular coastline.

### Schematic (not to scale)

```mermaid
flowchart TB
  C["Countryside · uplands / reserve"] --- S["Suburbs · hillside neighbourhoods"]
  S --- R["Residential · older city neighbourhood"]
  R --- D["Downtown · civic and commercial core"]
  D --- B["Beachfront · promenade / public coast"]
  D --- P["Industrial / Port · freight and repair"]
  B --- A["Airport / Marina · gateway peninsula"]
  P --- A
  C --- A
```

The diagram shows intended connectivity, not literal road geometry or a surveyed map.

## 3. Proposed coordinate framework

Use X east, Z south, Y up; 1 world unit = 1 metre. Downtown civic plaza is the local origin. Coordinates below are **planning anchors** for district-centre placement, not exact building or road coordinates. Proposed playable bounds are approximately X = -1,050 to +1,250 m and Z = -950 to +1,200 m. Allow extra sea space outside the playable land for horizon and water.

| Research zone | Proposed district role | Anchor (X, Z) metres | Terrain / edge |
|---|---|---:|---|
| Downtown | Civic-commercial core | (0, 0) | Broad low-rise basin with denser central blocks |
| Beachfront | Public promenade and beach | (+620, -180) | Open eastern coast, coves and pier |
| Residential | Older mixed residential streets | (-470, +130) | Gentle slope west of downtown |
| Industrial/Port | Warehouses, freight and repair | (+420, +540) | Sheltered western bank of the inlet |
| Suburbs | Lower-density hillside homes | (-680, +610) | Rising western ridge |
| Countryside | Woodland, lake and rural routes | (-720, -520) | Northwest uplands and reserve |
| Airport/Marina | Airport terminal, runway and marina | (+930, +760) | Southeastern peninsula across the inlet |

These anchors deliberately differ from the current prototype coordinates. Do not change code coordinates until all dependent player spawns, missions, collectibles, NPC paths, landmarks, vehicle tests and save compatibility have been audited.

## 4. Road hierarchy and route graph

### Primary arterial routes
- **A1 Civic Boulevard:** Downtown ↔ Beachfront. A strong urban-to-waterfront route with a transition from dense blocks to a promenade edge.
- **A2 West Avenue:** Downtown ↔ Residential. Main commuter route; connect to the older neighbourhood street grid.
- **A3 Port Avenue:** Downtown ↔ Industrial/Port. Freight-capable arterial with a clear service-road split before the warehouses.
- **A4 Hill Road:** Residential ↔ Suburbs. Winding, climbing route with safe curves and lookout pull-offs.
- **A5 Country Route:** Suburbs ↔ Countryside. Scenic two-lane road with lower speed design and trail access.
- **A6 Inland Connector:** Countryside ↔ Airport/Marina. Longer outer route, passing through low-density landscape and a controlled access junction.
- **A7 Coastal Bridge:** Beachfront ↔ Airport/Marina. Signature bridge across the inlet mouth; pedestrian access only where safe and separated.
- **A8 Port Link:** Industrial/Port ↔ Airport/Marina. Freight/service bridge or causeway across the sheltered inlet, with distinct geometry from A7.

### Network rules
- Every road segment ends at a designed junction or a deliberate terminal; no floating ends.
- Arterials have continuous sidewalks only where the district context supports them.
- Freight access should not route heavy vehicles through the residential market street.
- The two inlet crossings must be visually and functionally distinct; avoid placing both bridges parallel and adjacent.
- Add local street grids only after the arterial alignment and district footprints are approved.
- The graph must remain connected if one bridge is closed for a mission/event; test alternate routing via A6.

## 5. Proposed landmarks and activity anchors

| Zone | Primary landmark | Secondary anchor | Gameplay purpose |
|---|---|---|---|
| Downtown | Civic Square and original clock tower | Transit interchange | Orientation, shops, public events |
| Beachfront | Curved public pier | Lifeguard / promenade plaza | Photography, beach activities, timed events |
| Residential | Covered neighbourhood market | Community park | Shops, conversations, local deliveries |
| Industrial/Port | Container and logistics yard | Vehicle service depot | Freight deliveries, vehicle services |
| Suburbs | Ridge-top lookout | Local shopping parade | Scenic routes, residential tasks |
| Countryside | Freshwater lake and nature centre | Woodland trailhead | Exploration, cleanup and nature activities |
| Airport/Marina | Original terminal complex | Marina boardwalk | Travel hub, timed deliveries, boat/ferry activities |

All landmark designs must be original. Avoid copying recognisable real or game-world landmarks.

## 6. Water, terrain and coastline

- Open sea borders the east and south edges; the sheltered inlet cuts into the southeast mainland.
- The port occupies the inlet's western bank; the airport/marina occupies the opposite peninsula.
- The northwest countryside transitions into a wooded ridge; the suburbs sit on lower slopes between the ridge and residential city.
- Beachfront gets a broad, walkable shore and a few coves, not one straight strip.
- Add a small river/wetland outlet near the countryside-to-inlet transition only if it improves road/terrain logic; do not add it merely for decoration.
- Use a shallow-water placeholder for early collision tests, then replace with a measured water surface and shoreline transition. Do not spend on complex water shaders before mobile profiling.
- Elevation should affect road gradients and skyline visibility, but keep main arterial grades gentle enough for the current arcade vehicle prototype.

## 7. Streaming and performance planning

- Benchmark 128 m and 256 m chunk sizes; do not lock either based on guesswork.
- Chunk boundaries should follow natural district/road seams where practical, not cut through mission hubs.
- Keep player, active mission objectives and nearby traffic in resident chunks.
- Use low-cost proxy geometry and LOD for distant skyline, trees and airport structures.
- Keep pedestrian and traffic simulation density distance-based.
- Record draw calls, frame time, memory, load spikes and object counts on the target Android device before increasing prop density.
- No third-party map tiles or imported OSM geometry are required for this original layout. If OSM-derived data is later considered, conduct a separate ODbL and attribution review first.

## 8. Migration and regression gates

Completed planning gates:
1. Owner approval of the coastal direction was recorded on 2026-12-02.
2. Coordinate-level coastline, road centrelines, junction nodes, building-clearance sectors and bridge spans are in `docs/WORLD_COORDINATE_PLAN_v1.md`.
3. Existing gameplay coordinates and target placements are inventoried in `docs/WORLD_COORDINATE_MIGRATION_v1.md`.

Implementation gates:
4. Add automated graph connectivity, road/footprint clearance, bounds, junction, duplicate-ID and map/world consistency checks.
5. Preserve save schema and stable IDs; use a save migration only if a persisted field or stable ID must change.
6. Implement in small PRs: shared world data, terrain/coastline, arterial roads/bridges, district local roads/buildings, landmarks, gameplay coordinate migration, map overlay, then streaming.
7. Run CI and browser smoke tests; do not claim Android performance until measured on device.

## 9. Approval boundary

**Owner approval recorded: 2026-12-02.** The user approved this coastal-region direction for implementation planning. This approves the seven-zone geography, mainland-and-inlet concept, district anchor locations, and eight-route arterial concept.

Approval does not mean the live world has already been migrated or that every detailed road vertex is immutable. The coordinate-level centreline, coastline control points, bridge spans and junction IDs are specified in `docs/WORLD_COORDINATE_PLAN_v1.md`. That document is the implementation reference derived from this approved direction.

The current prototype coordinates remain live until the migration PRs are completed. Do not change save identifiers, mission identifiers or controls as part of the geometry migration. No protected GTA map, landmark, mission or visual design is to be copied.

# GTV 6 — Coastal World Coordinate Plan v1

Status: **Derived implementation plan for the owner-approved coastal-region direction. Live game coordinates are not changed by this document.**

This plan translates the approved district anchors and road concepts in `docs/WORLD_MAP_PROPOSAL_v1.md` into stable planning coordinates. The coordinates are original game-design work, not surveyed data or research facts.

## 1. Coordinate and scale rules

- X increases east; Z increases south; Y increases upward.
- 1 world unit = 1 metre.
- Downtown Civic Square is the origin: (0, 0).
- Planning bounds: X = -1,050 to +1,250 m; Z = -950 to +1,200 m.
- All road vertices are centreline points. Road mesh width is applied perpendicular to the centreline.
- Every named shared node must use one exact coordinate in every route that touches it. Do not approximate a junction by drawing two roads close together.
- These are greybox planning coordinates. Terrain elevation and final curve smoothing are separate measured passes.

## 2. District anchors

| ID | Zone | Anchor (X, Z) | Initial footprint planning envelope |
|---|---|---:|---|
| d1 | Downtown | (0, 0) | X -190..+190; Z -170..+180 |
| d2 | Beachfront | (+620, -180) | X +450..+790; Z -360..+40 |
| d3 | Residential | (-470, +130) | X -650..-300; Z -40..+300 |
| d4 | Industrial/Port | (+420, +540) | X +240..+590; Z +350..+700 |
| d5 | Suburbs | (-680, +610) | X -900..-480; Z +390..+850 |
| d6 | Countryside | (-720, -520) | X -980..-430; Z -780..-300 |
| d7 | Airport/Marina | (+930, +760) | X +760..+1,180; Z +520..+1,060 |

Footprint envelopes are planning constraints, not building placement. Keep arterial road corridors and junction visibility clear inside them.

## 3. Stable junction nodes

| Node ID | Coordinate (X, Z) | Function |
|---|---:|---|
| J-DOWNTOWN | (0, 0) | Downtown civic roundabout / arterial hub |
| J-BEACH | (+620, -180) | Beachfront promenade access |
| J-RESIDENTIAL | (-470, +130) | Residential district gate |
| J-PORT | (+420, +540) | Port service-road gate |
| J-SUBURBS | (-680, +610) | Suburban ridge junction |
| J-COUNTRY | (-720, -520) | Countryside trail / rural-road junction |
| J-GATEWAY | (+930, +760) | Airport / marina access roundabout |
| J-NORTH-NECK | (+780, +100) | Inland land-neck junction; no bridge required |
| J-GATEWAY-NORTH | (+900, +380) | Inland A6 gateway approach |
| J-GATEWAY-WEST | (+850, +330) | Coastal bridge A7 landing junction |
| J-PORT-BRIDGE-WEST | (+650, +690) | West end of Port Link bridge |
| J-PORT-BRIDGE-EAST | (+790, +735) | East end of Port Link bridge |

## 3.1 District building placement clearance

The current prototype creates eight collidable building blocks around each district centre. For the first coastal greybox, keep those blocks in the following local-offset sectors so they do not sit in the arterial approach corridors. Offsets are relative to the district anchor, in metres; keep the existing deterministic width/depth variation.

| District | Eight local building offsets (X, Z) |
|---|---|
| Downtown | (-36,-36), (-60,-36), (-84,-36), (-36,-60), (-60,-60), (-84,-60), (-36,-84), (-60,-84) |
| Beachfront | (-36,-36), (0,-36), (36,-36), (-36,-60), (0,-60), (36,-60), (-36,-84), (0,-84) |
| Residential | (36,36), (60,36), (84,36), (36,60), (60,60), (84,60), (36,84), (60,84) |
| Industrial/Port | (-36,36), (-60,36), (-84,36), (-36,60), (-60,60), (-84,60), (-36,84), (-60,84) |
| Suburbs | (-36,36), (0,36), (36,36), (-36,60), (0,60), (36,60), (-36,84), (0,84) |
| Countryside | (-36,-36), (-60,-36), (-84,-36), (-36,-60), (-60,-60), (-84,-60), (-36,-84), (-60,-84) |
| Airport/Marina | (36,36), (60,36), (84,36), (36,60), (60,60), (84,60), (36,84), (60,84) |

A preliminary segment-versus-footprint geometry check using the current prototype building dimensions and a conservative 18 m arterial corridor found **zero road/building overlaps** with these sector placements. This is a planning check, not a substitute for the automated validator and visual pass required during implementation. Local streets must also remain clear of building footprints.

## 4. Arterial road centrelines

Each ordered list is a single continuous road. Consecutive routes connect only at shared named nodes or explicit shared coordinates.

| Road | Class / target width | Ordered centreline (X, Z metres) |
|---|---|---|
| A1 Civic Boulevard | Urban arterial / 18 m | (0,0) → (180,-45) → (380,-115) → (620,-180) |
| A2 West Avenue | Urban arterial / 18 m | (0,0) → (-160,35) → (-320,85) → (-470,130) |
| A3 Port Avenue | Freight arterial / 18 m | (0,0) → (120,125) → (265,315) → (420,540) |
| A4 Hill Road | Suburban arterial / 14 m | (-470,130) → (-525,270) → (-600,430) → (-680,610) |
| A5 Country Route | Rural two-lane / 12 m | (-680,610) → (-810,390) → (-865,120) → (-820,-210) → (-720,-520) |
| A6 Inland Connector | Regional route / 14 m | (-720,-520) → (-470,-660) → (-130,-710) → (220,-650) → (500,-500) → (680,-300) → (760,-80) → (780,100) → (820,160) → (840,260) → (900,380) → (930,560) → (930,760) |
| A7 Coastal Bridge | Coastal arterial / 18 m | (620,-180) → (710,-70) → (780,100) → (850,330) → (880,560) → (930,760) |
| A8 Port Link | Freight bridge / 16 m | (420,540) → (550,620) → (650,690) → (790,735) → (870,750) → (930,760) |

### Shared junction rules

- A1, A2 and A3 meet at J-DOWNTOWN.
- A1 and A7 meet at J-BEACH.
- A2 and A4 meet at J-RESIDENTIAL.
- A4 and A5 meet at J-SUBURBS.
- A5 and A6 meet at J-COUNTRY.
- A3 and A8 meet at J-PORT.
- A6 and A7 share J-NORTH-NECK (780,100) only; they then take separate land and bridge approaches.
- A6, A7 and A8 terminate at J-GATEWAY.
- A8 bridge span runs from J-PORT-BRIDGE-WEST (650,690) to J-PORT-BRIDGE-EAST (790,735). Its alignment must remain visibly distinct from A7.
- A7 bridge span begins at J-NORTH-NECK and ends at J-GATEWAY-WEST.
- A6 is the inland alternative between the countryside and gateway; its north-neck land strip must remain walkable and must not silently reuse either bridge span.

## 5. Coastline and water control points

The coast is a shaped, irregular spline through control points; do not join them as a circular ring. These are initial shoreline controls to guide terrain blockout, not a final triangulated polygon.

### Mainland outer shoreline controls (X, Z)

(-1,050,-650) → (-980,-830) → (-720,-900) → (-350,-920) → (0,-880) → (330,-790) → (560,-650) → (700,-440) → (780,-210) → (810,0) → (790,180) → (840,260) → (740,320) → (650,440) → (560,540) → (650,690) → (450,700) → (250,870) → (-80,960) → (-450,1,030) → (-820,960) → (-1,030,800).

### Sheltered inlet shoreline controls

- Mainland / west bank: (790,180) → (700,300) → (610,430) → (560,540) → (600,660) → (650,690).
- Airport / east bank: (840,260) → (960,340) → (1,090,500) → (1,170,690) → (1,190,900) → (1,100,1,080) → (930,1,120) → (760,1,020) → (700,850) → (700,700) → (760,580) → (850,500).
- The narrow dry north-neck is modelled by the additional shoreline strip [(750,60),(790,75),(830,140),(860,230),(860,285),(830,300),(800,250),(775,180)]; it joins mainland to gateway land and keeps A6 on land.
- Keep the port on the west bank near J-PORT; place the airport and marina on the opposite southeast land mass.
- Beachfront remains on the open eastern coast north of the inlet; give it a broad public beach and a curved pier.
- Sea extends beyond the playable bounds. Do not make the outer playable edge a perfect circle.

## 6. Terrain and grade constraints

- Downtown is the lowest broad urban basin; gentle slopes toward the west and northwest.
- Residential is gently elevated; Suburbs rise toward the ridge.
- Countryside includes upland woodland and a lake basin, with a scenic lower-gradient road.
- Port is low, mostly level reclaimed waterfront ground.
- Airport runway and terminal need a large low-gradient pad; keep the marina on the sheltered side.
- Main arterial target grades: generally <= 6%; short local exceptions must be justified and vehicle-tested.
- Bridge decks need continuous collision surfaces, approach transitions and safe edge barriers; do not leave a visible road gap at either bridge end.

## 7. Implementation and obstruction gates

Before each geometry PR:
1. Build a road graph from the stable node IDs and ordered centreline points.
2. Validate every route endpoint against its intended junction node.
3. Validate graph connectivity with A7 closed and with A8 closed; A6 must keep the gateway reachable from the countryside.
4. Test road corridor polygons against all building footprints, landmark collision volumes, tree collision volumes, shoreline and water polygons.
5. Check road intersections: every crossing must be a named junction; no accidental grade-level crossing.
6. Check bridges have continuous deck collision and connect to dry land.
7. Check bounds, district anchors, map markers, mission markers and spawn points.
8. Preserve district IDs, mission IDs, collectible IDs, NPC IDs and save compatibility.
9. Run CI, browser smoke tests and visual driving review before marking a road segment verified.

## 8. Migration order

1. Add typed world-coordinate and road-node data without moving the current scene.
2. Add automated graph, bounds and road-obstruction validation.
3. Inventory and map every old gameplay coordinate to a new safe destination.
4. Implement the coastline and terrain greybox with a clear dry-land/water boundary.
5. Add arterial centrelines, junctions, A7/A8 bridge decks and collision.
6. Move district footprints, landmarks and local streets.
7. Migrate player/vehicle spawn, NPCs, missions, collectibles and vendor positions.
8. Update the top-down map to use the same road and district data.
9. Add chunk streaming only after the connected world passes browser traversal and performance baselines.

No live gameplay coordinates or save data are changed by this planning document.

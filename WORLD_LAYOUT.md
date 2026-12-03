# GTV 6 World Layout (working draft v0.1)

Status: **Coastal-world foundation and district local-access roads merged to main; CI and Pages deployment successful.** The circular island is replaced by polygonal mainland, gateway landmass and dry north-neck. Eight authored arterial routes, two collidable bridges and ten local access routes are live; the map uses the same shared data. This remains a flat greybox: terrain elevation, curved shoreline smoothing, detailed junctions, traffic tuning, chunk streaming and browser/device traversal are not complete.

## 0. Source authority and provisional mapping

The 100-resource research reference §4.1 defines seven broad world zones: Downtown, Beachfront, Residential, Industrial/Port, Suburbs, Countryside, and Airport/Marina. The preserved baseline GDD separately names Downtown, Residential, Industrial, and Outskirts as broad planned regions.

The seven gameplay labels map one-to-one to the seven research zones. The owner-approved coastal direction is implemented as the first greybox foundation in `src/game/worldLayout.ts`; the detailed planning reference is `docs/WORLD_COORDINATE_PLAN_v1.md`.

| Research zone from reference §4.1 | Current temporary code label | Status |
|---|---|---|
| Downtown | Meridian Core | Provisional |
| Beachfront | Sunline Coast | Provisional |
| Residential | Lanternwick | Provisional |
| Industrial/Port | Ironquay | Provisional |
| Suburbs | Cedar Rise | Provisional |
| Countryside | Willowmere Reserve | Provisional |
| Airport/Marina | Gullwing Gateway | Provisional |

The research describes a connected coastal region, road hierarchy, bridges, and district connections as design direction; it does not provide surveyed coordinates or a detailed road blueprint. Those must not be invented and represented as research facts.

## 1. Coordinate conventions
Right-handed, Y up, 1 unit = 1 metre, X east, Z south, origin at Downtown Civic Square (0,0). Chunk grid aligned to the origin. Chunk size TBD (candidates to benchmark: 128 m and 256 m). The approved district anchors and coordinate-level road/coast plan are in `docs/WORLD_COORDINATE_PLAN_v1.md`.

## 2. Stable IDs
Districts: d1_meridian_core, d2_sunline_coast, d3_lanternwick, d4_ironquay, d5_cedar_rise, d6_willowmere_reserve, d7_gullwing_gateway. Landmarks: lm_<district>_<name>. Chunks: ch_<x>_<z>. Missions refer to these IDs, never to scene object indices.

## 3. Districts and starter landmarks (working names)
| District | Landmark A | Landmark B |
|---|---|---|
| d1 Meridian Core | Central plaza | Signature tower |
| d2 Sunline Coast | Promenade pier | Lighthouse-style beacon (original design) |
| d3 Lanternwick | Market street | Community park |
| d4 Ironquay | Container terminal | Repair depot |
| d5 Cedar Rise | Hilltop viewpoint | Shopping plaza |
| d6 Willowmere Reserve | Nature centre | Lakeside pier |
| d7 Gullwing Gateway | Terminal building | Ferry dock |

## 4. Road hierarchy
- Highways connect major districts.
- Arterial boulevards connect district centres.
- Local roads serve buildings and activities.
- Service roads serve industrial, port and airport areas.
- Pedestrian routes connect plazas, parks and the beachfront.
All segments must join at junctions. No floating roads, accidental dead ends or sidewalks ending inside buildings.

## 5. Implemented coastal connectivity graph
The approved eight-route A1–A8 coastal arterial graph is implemented in `src/game/worldLayout.ts`, along with two collidable bridge spans and ten local access routes. The seven districts are connected. `src/game/roadNetwork.ts`, the 3D blockout and the schematic map consume the shared road data. Automated validation checks road sampling, land/bridge coverage, building clearance and fixed landmark obstacles. Browser driving/walking traversal and elevation review remain outstanding.

## 6. Current implementation notes
- The world currently loads as one scene; district/chunk streaming is not implemented.
- The circular island and old boundary have been replaced by polygonal coastal land, a visible ocean plane, a gateway landmass and a narrow dry north-neck. Static trimesh land colliders and fixed bridge colliders are present.
- The schematic map uses the shared shoreline, district, arterial, local-road, mission and collectible data.
- Player and vehicle spawns, district buildings, selected landmarks, missions, NPCs and collectibles were migrated while preserving stable gameplay IDs and save compatibility.
- The world remains a flat greybox; coastline smoothing, terrain elevation, slopes, final art, detailed interiors and streaming are future work.

## 7. Chunking rules
Stable chunk IDs with neighbour lists and per-chunk asset manifests. Never unload the chunk containing the player or mission-critical objects. Load ahead of movement within a budget. No full-world load at startup. Developer view shows chunk boundaries.

## 8. Greybox completion criteria
All seven districts exist and are connected. Major roads and bridges link the region. Coastline reads clearly from ground and map view. Each district has representative massing and at least two landmarks. The player can cross the blockout without falling through or getting trapped. Chunk loading is verified. Map and world coordinates agree. Placeholder objects and missing art are listed.

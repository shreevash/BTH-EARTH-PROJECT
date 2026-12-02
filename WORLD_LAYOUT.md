# GTV 6 World Layout (working draft v0.1)

Status: **Partial blockout implemented; original coastal-region proposal v1 drafted and awaiting owner review**. The seven district centres, starter buildings, district landmarks, local cross streets, inter-district road graph, shallow ocean plane, shoreline band and an invisible island boundary now exist in the procedural scene. This is still a greybox: the detailed coastline, road-level junctions, bridges, elevations and chunk streaming are not complete. Numbers marked TBD must be decided by measurement.

## 0. Source authority and provisional mapping

The 100-resource research reference §4.1 defines seven broad world zones: Downtown, Beachfront, Residential, Industrial/Port, Suburbs, Countryside, and Airport/Marina. The preserved baseline GDD separately names Downtown, Residential, Industrial, and Outskirts as broad planned regions.

The current seven gameplay labels are a **temporary one-to-one working mapping** to those research zones, not approved final districts. The coordinates, circular island silhouette, landmark positions, road alignments, and map proportions below are inherited prototype placeholders. Do not add new geography, lock coordinates, or treat the current schematic as the final map until a research-led world layout is prepared and approved.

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

## 1. Coordinate conventions (proposal)
Right-handed, Y up, 1 unit = 1 metre, X east, Z south, origin at the home base. Chunk grid aligned to the origin. Chunk size TBD (candidates to benchmark: 128 m and 256 m).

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

## 5. Connectivity graph (approved starter graph; blockout roads implemented)
d1 connects to d2, d3, d4. d2 connects to d1, d7. d3 connects to d1, d5. d4 connects to d1, d7. d5 connects to d3, d6. d6 connects to d5, d7. d7 connects to d2, d4, d6. Every district is reachable from every other district. The current blockout creates a direct road segment for each listed edge. Junction shaping, curved alignments, bridges and the detailed top-down map remain the next deliverables.

## 6. Current implementation notes
- The world currently loads as one scene; no district/chunk streaming is implemented. A schematic top-down map overlay now shows district centres, the starter road graph, discovered districts, the player position and the active delivery marker. It is a navigation aid, not a surveyed or scale-accurate final map.
- The visible island is a circular land mass with a shallow water plane and a sand-coloured shoreline band. The boundary collider prevents the player and test vehicle from leaving the blockout island.
- Inter-district roads follow the stable connectivity graph above; local roads are simple cross streets around each district centre.

## 7. Chunking rules
Stable chunk IDs with neighbour lists and per-chunk asset manifests. Never unload the chunk containing the player or mission-critical objects. Load ahead of movement within a budget. No full-world load at startup. Developer view shows chunk boundaries.

## 8. Greybox completion criteria
All seven districts exist and are connected. Major roads and bridges link the region. Coastline reads clearly from ground and map view. Each district has representative massing and at least two landmarks. The player can cross the blockout without falling through or getting trapped. Chunk loading is verified. Map and world coordinates agree. Placeholder objects and missing art are listed.

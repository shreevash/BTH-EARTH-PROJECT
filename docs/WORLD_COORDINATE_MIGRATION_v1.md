# GTV 6 — Gameplay Coordinate Migration Register v1

Status: **Gameplay coordinate migration implemented on feature branch; CI and browser validation pending.**

This register inventories the existing prototype's gameplay-critical coordinates and assigns new locations within the owner-approved coastal layout. District, mission, collectible and NPC IDs remain unchanged. The save format does not persist player or world-object coordinates, so this migration does not require a save-version bump; progress IDs must remain stable.

## 1. World and district centres

| Stable district ID | Current prototype centre (X,Z) | Approved target anchor (X,Z) |
|---|---:|---:|
| d1_meridian_core | (0,0) | (0,0) |
| d2_sunline_coast | (0,176) | (620,-180) |
| d3_lanternwick | (-140,88) | (-470,130) |
| d4_ironquay | (142,88) | (420,540) |
| d5_cedar_rise | (-145,-94) | (-680,610) |
| d6_willowmere_reserve | (0,-184) | (-720,-520) |
| d7_gullwing_gateway | (148,-100) | (930,760) |

The seven stable IDs and the eight-edge connectivity graph remain unchanged.

## 2. Player and vehicle spawn

| Object | Current (X,Z) | Target (X,Z) | Notes |
|---|---:|---:|---|
| Player body | (14,14) | (38,25) | Downtown public plaza edge; safe start point |
| Compact test vehicle | (22,0) | (54,25) | Marked Downtown parking bay; within interaction range of player spawn |

Both target spawns must be checked against the final collider geometry and each other before enabling the new scene.

## 3. Main delivery mission

| Stable ID / point | Current (X,Z) | Target (X,Z) |
|---|---:|---:|
| mission_welcome_delivery pickup | (-12,0) | (-24,18) |
| mission_welcome_delivery destination | (0,176) | (660,-120) |

Keep the mission ID, pickup/destination interaction radii, reward and status transitions unchanged. The destination sits at the public pier access, not in the water.

## 4. Side missions

| Stable mission ID | Current start → destination | Target start → destination |
|---|---|---|
| mission_willowmere_cleanup | (8,-180) → (-12,-198) | (-700,-500) → (-820,-630) |
| mission_ironquay_schedule | (154,82) → (148,-94) | (450,500) → (955,755) |
| mission_cedar_postcard | (-145,-94) → (0,176) | (-760,700) → (660,-120) |

Preserve each mission's stable ID, labels, reward and active/completed save state.

## 5. Keepsakes / collectibles

| Stable collectible ID | Current (X,Z) | Target (X,Z) |
|---|---:|---:|
| souvenir_meridian | (-22,-22) | (-25,30) |
| souvenir_sunline | (20,154) | (700,-220) |
| souvenir_lanternwick | (-158,70) | (-500,175) |
| souvenir_ironquay | (160,70) | (460,585) |
| souvenir_cedar | (-163,-112) | (-760,700) |
| souvenir_willowmere | (20,-200) | (-620,-480) |
| souvenir_gullwing | (168,-118) | (1,100,900) |

Keep reward amounts, proximity logic and IDs unchanged. Verify every target is on walkable land and reachable from its district's local street network.

## 6. Community NPCs and vendor

| Stable NPC ID | Current (X,Z) | Target (X,Z) |
|---|---:|---:|
| npc_meridian_guide | (9,8) | (12,20) |
| npc_sunline_keeper | (12,164) | (660,-155) |
| npc_lanternwick_vendor | (-128,78) | (-468,181) |
| npc_ironquay_coordinator | (128,78) | (450,520) |
| npc_cedar_host | (-132,-82) | (-730,690) |
| npc_willow_ranger | (12,-170) | (-700,-485) |
| npc_gullwing_host | (130,-88) | (960,750) |

Preserve names, dialogue, role, reward, district ID and one-time conversation progress. The Lanternwick vendor remains the outfit-shop entry point; move its stall to the Residential market block near the vendor.

## 7. Landmark and world-prop migration

| Current prototype object | Current reference | Target placement direction |
|---|---|---|
| Downtown civic fountain / tower | Fountain near (80,-80); tower near (110,-110) after road-clearance fix | Rebuild as an original civic square ensemble around, but not on, the Downtown junction |
| Sunline pier | District centre (0,176), pier extends south | Curved public pier at Beachfront, around (680,-110) |
| Lanternwick market stall | Around (-128,70) | Residential market plaza, near (-470,185) |
| Ironquay freight props | Around (142,88) | Port logistics yard, near (350,500), outside A8 bridge approach |
| Cedar lookout | Around (-145,-94) | Ridge lookout near (-760,730) |
| Willowmere lake / nature centre | Around (0,-184) | Lake basin near (-820,-630), nature centre on its dry eastern edge |
| Gullwing terminal props | Around (148,-100) | Airport terminal near (1,080,820); runway on the low-gradient eastern pad |
| Reserve tree grove | Around X -40..+45, Z -228..-156 | Woodland cluster inside Countryside footprint, away from A5/A6 and local access roads |

These are placement targets for the landmark pass, not exact final mesh pivots. Keep all collision-bearing objects out of road and bridge corridors.

## 8. Map, saves and controls

- The top-down map now uses an aspect-preserving projection for the approved world bounds (X -1,050..+1,250; Z -950..+1,200) and draws the shared coast, north-neck, road and bridge data.
- Render coast, inlet, road centrelines, bridge spans, district labels, player position, mission markers and uncollected keepsakes from shared world data; do not keep the old circular map background or duplicate straight-line road graph.
- The current save stores progress IDs and economy/outfit state, not player/world coordinates. Keep save version 7 and the existing local-storage keys unless implementation discovers a new persisted coordinate field.
- Preserve player movement, jump, camera, touch joystick, vehicle enter/exit, driving input and all existing keyboard/mobile bindings.
- Preserve all district, NPC, mission, collectible and outfit IDs so existing progress remains valid.

## 9. Migration validation

Before merging the coordinate migration:
1. Validate all target coordinates are within bounds and on dry land.
2. Validate road graph connectivity with A7 closed and with A8 closed.
3. Validate each road corridor against building, landmark, tree and collider footprints.
4. Validate every road intersection is a named junction.
5. Validate mission, NPC, collectible, vendor, player and vehicle positions against their intended district.
6. Validate top-down map projection against world coordinates.
7. Run CI and browser traversal; test walking and driving through every district and both bridges.
8. Confirm an existing v7 save retains credits, outfits, discoveries, collectibles, NPC progress and mission progress.

This register is documentation only; runtime coordinates are authored in `src/game/worldLayout.ts` and the associated gameplay data modules.

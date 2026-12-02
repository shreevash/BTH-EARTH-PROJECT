# World research traceability — GTV 6

## Authority

1. `docs/source/GAME_DESIGN.md` is the preserved baseline GDD. It names four broad regions: Downtown, Residential, Industrial and Outskirts.
2. `GTV6_Complete_Research_Reference_100_Resources.md`, section 4.1, describes seven world zones: Downtown, Beachfront, Residential, Industrial/Port, Suburbs, Countryside and Airport/Marina.
3. `WORLD_LAYOUT.md` and the current seven code districts are implementation proposals, not approved geography.

## Temporary code mapping

| Research zone | Current code label | Interpretation |
|---|---|---|
| Downtown | Meridian Core | Downtown placeholder |
| Beachfront | Sunline Coast | Beachfront placeholder |
| Residential | Lanternwick | Residential placeholder |
| Industrial/Port | Ironquay | Industrial/port placeholder |
| Suburbs | Cedar Rise | Suburban placeholder |
| Countryside | Willowmere Reserve | Countryside placeholder |
| Airport/Marina | Gullwing Gateway | Airport/marina placeholder |

The `researchZone` field in `src/game/districts.ts` records this traceability. It does not make the current names or positions final.

## What the research does and does not establish

The research supports a connected coastal region, differentiated zones, road hierarchy, bridges, and world streaming. It does not provide a surveyed map, exact district coordinates, a coastline polygon, road centerlines, bridge locations, elevation data, or block footprints.

Therefore:
- Keep current coordinates, circular island, road graph and landmarks labelled as provisional blockout.
- Do not invent detailed geography and attribute it to the research.
- Do not import real-world map data or OSM-derived geometry without separate ODbL review and attribution planning.
- Before detailed road construction, prepare a complete top-down world proposal with coast, district boundaries, arterial/local/service roads, bridges, transit/airport/marina nodes, terrain/elevation and chunk boundaries. Trace every design decision to a source or mark it explicitly as an original design proposal for owner review.
- Keep the existing player controls, mission/save identifiers and working interactions protected during any map migration.

## Next implementation gate

A map redesign may begin only from a complete source-traceable proposal. The current map is a playable navigation schematic, not the final world map.

# GTV 6 Milestones

Status vocabulary: Planned, Drafted, In progress, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed, Review pending.

| ID | Milestone | Status | Exit gate |
|---|---|---|---|
| M0 | Clean repository reset | Merged | Backup branch preserved at 2c79878. |
| M1 | Browser foundation/deployment | Build-tested, Deployed, User-confirmed page load | Earlier CI deployment runs passed; owner confirmed PC/Android page load only. |
| M2 | Phase 1 design package | Drafted; review/source traceability in progress | GDD/TDD/world layout/register exist; source docs copied to docs/source; design gaps remain. |
| M3 | Fresh controls and playable blockout | In progress | Seven-district blockout, Rapier player, keyboard/touch input, third-person camera and district discovery in first code pass. CI build/deploy passed on 68ffa6a. Manual device tests remain. |
| M4 | Full world greybox and streaming | Planned | Top-down map, intersections, coastline, transport nodes, chunk plan and connected traversal. |
| M5 | Vehicles and garages | Planned | Entry/exit, arcade handling, collision, camera, parking, repair loop. |
| M6 | NPC/traffic/world simulation | Planned | Distance-aware pedestrian and traffic simulation with measured budgets. |
| M7 | Mission/story/progression | Planned | Data-driven missions, first delivery mission, dialogue and save integration. |
| M8 | Shops, activities and economy | Planned | Functional service loops and balanced progression. |
| M9 | Weather, day/night, audio and presentation | Planned | Blockout art progressively replaced by original/licensed assets. |
| M10 | Offline release readiness | Planned | Full content, save migration, regression, browser and device testing. |
| M11 | Online expansion | Deferred | Authoritative server, sessions, persistence and security after offline stability. |

A milestone is not complete because a design file or placeholder exists; it must pass its exit criteria.

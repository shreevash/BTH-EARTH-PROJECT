# GTV 6 Milestones

Status vocabulary: Planned, Drafted, In progress, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed, Review pending.

| ID | Milestone | Status | Exit gate |
|---|---|---|---|
| M0 | Clean repository reset | Merged | Backup branch preserved at 2c79878. |
| M1 | Browser foundation/deployment | Build-tested, Deployed, User-confirmed page load | Owner confirmed PC/Android page load only; this is not gameplay or performance verification. |
| M2 | Phase 1 design package | Drafted; owner review pending | GDD/TDD/world layout/register exist. Source documents are copied under docs/source. Top-down map, detailed mission/activity specs, NPC roles, vehicle targets, UI wireframes and asset pipeline remain incomplete. |
| M3 | Fresh controls and first playable blockout | Implemented; CI build/deploy verification in progress; manual device tests pending | Three.js/R3F/Rapier scene, seven districts, player movement/jump/camera, keyboard and touch controls, district discovery and one compact drivable vehicle prototype. No backup controls code was ported. |
| M4 | Connected island greybox | In progress | District graph roads, local cross streets, shoreline/water plane, island boundary and a schematic interactive top-down map are implemented. Still required: detailed road-level junctions, coastline shaping, bridges, elevation, transport nodes, representative landmarks and chunk streaming. |
| M5 | Vehicle and garage systems | Prototype in progress | One compact vehicle has basic enter/exit and arcade driving. Remaining: robust exit placement tests, collision/handling tuning, multiple vehicle classes, garages, parking, repair and mobile vehicle controls. |
| M6 | NPC/traffic/world simulation | Planned | Distance-aware pedestrian and traffic simulation with measured budgets. |
| M7 | Mission/story/progression | First delivery vertical slice implemented; full system planned | One start-to-delivery mission with reward credits and version-2 local save. Remaining: data-driven mission catalogue, chapters, dialogue, objectives/checkpoints, failure/retry and full campaign persistence. |
| M8 | Shops, activities and economy | Planned | Functional service loops and balanced progression. |
| M9 | Weather, day/night, audio and presentation | Planned | Blockout art progressively replaced by original/licensed assets; graphics settings and ambience. |
| M10 | Offline release readiness | Planned | Full content, save migration, regression, browser and device testing. |
| M11 | Online expansion | Deferred | Authoritative server, sessions, persistence and security after offline stability. |

A milestone is not complete because a design file or placeholder exists; it must pass its exit criteria. CI build success is not a substitute for real PC/Android gameplay tests or measured performance.

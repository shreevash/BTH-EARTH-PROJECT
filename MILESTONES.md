# GTV 6 Milestones

Status vocabulary: Planned, Drafted, In progress, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed, Review pending.

| ID | Milestone | Status | Exit gate |
|---|---|---|---|
| M0 | Clean repository reset | Merged | Backup branch preserved at 2c79878. |
| M1 | Browser foundation/deployment | Build-tested, Deployed, User-confirmed page load | Owner confirmed PC/Android page load only; this is not gameplay or performance verification. |
| M2 | Phase 1 design package | Drafted; owner review pending | GDD/TDD/world layout/register exist. Source documents are copied under docs/source. Research-zone traceability is now recorded; coastal-region map proposal v1 is drafted and awaiting owner review; coordinate-level road geometry, approved top-down map, mission/activity specs, NPC roles, vehicle targets and UI wireframes remain incomplete. |
| M3 | Fresh controls and first playable blockout | Implemented; CI build-tested; manual device tests pending | Three.js/R3F/Rapier scene, seven districts, player movement/jump/camera, keyboard and touch controls, pause-safe map controls, district discovery and one compact drivable vehicle prototype. No backup controls code was ported. |
| M4 | Connected island greybox | In progress | Seven-district graph roads, local cross streets, shoreline/water plane, island boundary, schematic interactive top-down map, starter buildings and landmarks are implemented. Still required: detailed road-level junctions, coastline shaping, bridges, elevation, transport nodes, representative landmarks and chunk streaming. |
| M5 | Vehicle and garage systems | Prototype in progress | One compact vehicle has basic enter/exit and arcade driving. Remaining: robust exit placement tests, collision/handling tuning, multiple vehicle classes, garages, parking, repair and mobile vehicle controls. |
| M6 | NPC/traffic/world simulation | Interactive community conversation prototype implemented; ambient simulation remains in progress | Six community NPCs give a one-time 40-credit welcome reward; the Lanternwick vendor opens the outfit shop. Conversation progress persists in save v6. Ambient pedestrians/traffic remain visual prototypes. Still missing: NPC schedules, richer dialogue trees, collision avoidance, road rules, traffic lights, pooling/LOD and measured budgets. |
| M7 | Mission/story/progression | One main delivery mission plus three data-driven side missions implemented; campaign remains in progress | Side missions have named pickup/destination points, proximity start/complete interactions, visible world markers, credit rewards and save-v7 migration from v2-v6. Existing main delivery, district tour, keepsakes and NPC introductions remain. Remaining: five-chapter story, richer dialogue trees, objective/checkpoint chains, failure/retry, mission journal and full campaign content. |
| M8 | Shops, activities and economy | First market shop implemented; wider economy and activities in progress | Lanternwick vendor opens a working outfit shop with three purchasable outfits, credit deductions, equip/unequip and save-v6 persistence. Equipped outfit changes the player blockout colours. Still required: additional shop categories, garages, vehicle upgrades, races, parking, photography and other activity loops. |
| M9 | Weather, day/night, audio and presentation | Planned | Blockout art progressively replaced by original/licensed assets; graphics settings and ambience. |
| M10 | Offline release readiness | Planned | Full content, save migration, regression, browser and device testing. |
| M11 | Online expansion | Deferred | Authoritative server, sessions, persistence and security after offline stability. |

A milestone is not complete because a design file or placeholder exists; it must pass its exit criteria. CI build success is not a substitute for real PC/Android gameplay tests or measured performance.

# GTV 6 Design Review (source reconciliation and implementation status, 2 Dec 2026)

## 1. Original source documents
Three baseline files were recovered from preserved branch `backup/pre-full-reset-2026-12-02` at commit `2c79878`, and copied unchanged to `docs/source/`:
- `GAME_DESIGN.md`
- `TECH_ARCHITECTURE.md`
- `ASSET_LICENSES.md`

These source copies are available on main. No gameplay source code was copied from the backup.

## 2. Reconciliation
- GDD retains the source's large city/regions, full single-player story, offline-first model, PC/Android browser targets, vehicle systems, traffic/pedestrians, shops/economy, weather/audio, mission framework and saving/settings.
- The current seven district names and exact coordinates are proposals, not locked source decisions.
- Current content direction is teen-suitable and non-graphic. Civic-response/pursuit mechanics, if used, remain abstract and fictional.
- TDD retains React/TypeScript/Vite, Three.js/R3F, Rapier, Zustand, streaming, LODs, mobile quality options, offline persistence and real-device validation.
- Source asset notes mention NippleJS. New controls use custom Pointer Events instead; this is a recorded design divergence for owner review.
- User-approved workflow allows direct-to-main work; backup/archive branches must remain untouched.

## 3. Implementation status
Implemented in the current blockout:
- Three.js renderer and seven-district procedural scene.
- Player movement, jump, camera follow, keyboard/mouse and Android touch controls.
- District discovery with local persistence.
- One compact test car with basic driving and enter/exit.
- Starter inter-district road graph, local cross streets, shoreline band, shallow ocean plane and island boundary.
- One delivery mission from Central Plaza to Sunline Coast with a reward-credit loop and version-2 local save.

Not yet implemented:
- Detailed scale-accurate top-down world map, road-level junctions, bridges, elevation and district streaming. A schematic map overlay is implemented.
- Additional vehicle classes, garages, parking and repair.
- NPCs, pedestrians, traffic and wider world simulation.
- Full mission catalogue, story chapters, dialogue, checkpoints, failure/retry and campaign progression.
- Shops, clothing, economy, other activities, audio, day/night, weather and full graphics settings.
- Robust IndexedDB save slots and online multiplayer.

## 4. Remaining design and verification gaps
- A schematic top-down map is implemented; a scale-accurate world map and detailed district road layout are still required.
- Coastline, bridges, elevation zones, transport nodes and landmark placement need more detailed design.
- NPC/character roles, chapter beats, activity definitions, vehicle handling targets, UI wireframes and asset pipeline remain incomplete.
- Asset provenance and licence/attribution checks are required before external art integration.
- Manual PC and Android gameplay regression has not yet been completed in this session.
- No target-device FPS or memory measurements exist.

## 5. Known baselines
- Android baseline nominated by the owner: Vivo T4x, 8 GB RAM / 128 GB storage. Exact Android version, browser and device variant still need recording.
- PC constraint reported by the owner: 4 GB RAM. CPU, GPU, OS build and browser version remain unknown.
- The PC/Phone quality toggle is only an early pixel-ratio/shadow switch, not a complete settings system.

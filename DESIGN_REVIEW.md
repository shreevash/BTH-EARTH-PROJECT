# GTV 6 Design Review (source reconciliation, 2 Dec 2026)

## Original source documents
Three baseline files were recovered from preserved branch `backup/pre-full-reset-2026-12-02` at commit `2c79878`, and copied unchanged to `docs/source/`:
- `GAME_DESIGN.md`
- `TECH_ARCHITECTURE.md`
- `ASSET_LICENSES.md`

These source copies are now accessible from main. No gameplay source code was copied.

## Reconciliation
- GDD retains the source's large city/regions, full single-player story, offline-first model, PC/Android browser targets, vehicle systems, traffic/pedestrians, shops/economy, weather/audio, mission framework and saving/settings.
- The current seven district names and exact coordinates are proposals, not locked source decisions.
- Current content direction is teen-suitable and non-graphic. Civic-response/pursuit mechanics, if used, remain abstract and fictional.
- TDD retains React/TypeScript/Vite, Three.js/R3F, Rapier, Zustand, streaming, LODs, mobile quality options, offline persistence and real-device validation.
- Source asset notes mention NippleJS. New controls use custom Pointer Events instead; this is a recorded proposed deviation for review.
- User-approved workflow allows direct-to-main work; backup/archive branches must remain untouched.

## Implementation status
Implemented in first code pass: 3D renderer, seven-district blockout, basic roads/buildings/landmarks, player capsule, keyboard/touch controls, third-person camera and local district-discovery save.

Not yet implemented: full chunk streaming, interiors, drivable vehicles, garages, NPCs/traffic, mission/story framework, shops/clothing/economy, environmental simulation, audio, robust versioned save/load, full graphics settings and online multiplayer.

## Remaining Phase 1 gaps
Top-down map, road-level connectivity, coastline/water/elevation/bridges, parking/transport nodes, home base and mission locations, NPC/character roles, chapter beats, activity definitions, vehicle handling targets, UI wireframes, asset pipeline and measured performance budgets.

## Verification
CI build/deploy for the first playable blockout passed on commit 68ffa6a. Manual PC/Android gameplay tests and performance measurements remain outstanding.

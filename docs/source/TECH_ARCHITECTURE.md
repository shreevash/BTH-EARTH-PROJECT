<!-- Preserved copy from backup/pre-full-reset-2026-12-02 at commit 2c79878. -->
# GTV 6 — Technical Architecture

## Browser client
- React + TypeScript + Vite for application shell and UI.
- Three.js / React Three Fiber / Drei for rendering.
- Rapier via @react-three/rapier for physics.
- Zustand for small, explicit client state stores.
- Three.js AnimationMixer for imported character and vehicle animation.

## Game modules
- src/game: bootstrap, game loop and shared contracts.
- src/world: district streaming, world state and environment.
- src/characters: player and NPC presentation/controllers.
- src/vehicles: vehicle state, handling and garage logic.
- src/ai: pedestrian, traffic and police behaviours.
- src/missions: mission state machine and objectives.
- src/physics: shared Rapier world configuration.
- src/ui: HUD, menus and mobile/desktop controls.
- src/audio: spatial audio and music routing.
- src/save: IndexedDB persistence and migrations.

## Performance strategy
- Stream world chunks and unload distant content.
- Use LODs, instancing, texture compression and mesh optimization.
- Cap mobile pixel ratio and shadow quality through a Phone preset.
- Keep PC and Phone presets plus manual settings.
- Profile draw calls, GPU time, CPU time, memory and loading spikes.
- Do not claim target FPS until measured on real hardware.

## Offline-first
- IndexedDB for local progress and settings.
- PWA/service-worker caching for the application shell and approved assets.
- Online sessions and server-authoritative state are deferred until the offline campaign is stable.

## Validation
- TypeScript typecheck and production build.
- Browser smoke tests.
- Desktop and real Android profiling.
- Asset licence and attribution audit before integration.


# GTV 6 Technical Design Document (working draft v0.5)

Status: **Working draft**. The current main branch contains an early playable procedural blockout and a first delivery-mission vertical slice. It is not a complete game.

## 1. Current runtime
- React 19, TypeScript 5.7, Vite 6.
- Three.js 0.170 through React Three Fiber 9.
- Rapier through @react-three/rapier 2.
- Zustand 5 for explicit game/UI state.
- Custom Pointer Events touch controls and keyboard/mouse input.
- Version-4 localStorage save for district discoveries, delivery mission status, credits, keepsake collection and City Explorer challenge completion; migrations from v3, v2 and the original discovery-only array.
- npm lockfile v3 and reproducible `npm ci`.

R3F 9 pairs with React 19; Rapier wrapper 2 supports React 19 and Fiber 9. References: https://github.com/pmndrs/react-three-fiber and https://pmndrs.github.io/react-three-rapier/.

## 2. Implemented module ownership
- `src/game/controls`: input contract and device input.
- `src/game/player`: Rapier player body, movement, jump, facing and camera follow.
- `src/game/vehicles`: one compact blockout vehicle, arcade driving and enter/exit.
- `src/game/world`: seven-district procedural blockout, starter road graph, buildings, landmarks, shoreline and island boundary.
- `src/game/districts.ts`: stable district IDs, coordinates and road connectivity.
- `src/game/missions`: first delivery mission rules and interaction ranges.
- `src/game/save.ts`: version-2 local save and legacy discovery migration.
- `src/game/store.ts`: discovery, vehicle, mission and credits state.
- `src/ui`: HUD and touch controls.

Do not keep per-frame transforms in React state. Use one source of truth for player transform and physics body, one renderer/input layer/controller, reuse scratch vectors, and dispose resources when future chunks unload.

## 3. Planned systems
World chunk streaming, detailed road network, interiors, additional vehicles and garages, full traffic/pedestrian AI, data-driven mission catalogue, five-chapter story/dialogue, shops/economy, clothing, additional activities, audio, day/night/weather, save slots, complete graphics settings and online expansion.

## 4. Dependency adoption gate
For every new package document need, compatibility, maintenance, licence, bundle size, mobile cost and fallback. The original source mentions NippleJS. Current controls use custom Pointer Events instead; this remains a recorded design divergence for owner review.

## 5. Performance and testing
The current PC/Phone toggle only changes pixel ratio and shadow use. It is not a complete quality system. Target direction is 30 FPS on the nominated Vivo T4x (8 GB/128 GB) and the reported 4 GB RAM PC, but this is not measured or guaranteed. Record exact OS/browser/device details before profiling. Track FPS/frame time, draw calls, triangles, agents, memory, chunk times, build size and initial download.

CI runs `npm ci`, typecheck and production build. Focused automated gameplay tests are still to be added. Manual PC/Android regression is separate and must record device/browser/version. No gameplay performance claim is valid without measurement.

## 6. Current limitations
- One compact test vehicle only; no garage.
- One delivery mission vertical slice only; no full story or mission catalogue.
- No NPCs, traffic, shops, interiors, weather, day/night, audio or multiplayer.
- Entire island is loaded as one scene; no chunk streaming.
- Geometry is primitive blockout only.
- Device gameplay and performance testing are outstanding.

## 7. Workflow and status
Work on main as owner-authorized. Preserve backup/archive branches. Distinguish Planned, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged and Deployed. Never report a device test or performance result without evidence.

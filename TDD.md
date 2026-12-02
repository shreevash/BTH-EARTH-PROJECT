# GTV 6 Technical Design Document (working draft v0.3)

Status: **Working draft**. Current main contains an initial procedural blockout runtime; major game systems remain unimplemented.

## Current runtime
- React 19, TypeScript 5.7, Vite 6.
- Three.js 0.170 via React Three Fiber 9.
- Rapier via @react-three/rapier 2.
- Zustand 5.
- Custom Pointer Events controls.
- npm lockfile v3 with `npm ci`.

R3F 9 pairs with React 19; Rapier wrapper 2 supports React 19 and Fiber 9. References: https://github.com/pmndrs/react-three-fiber and https://pmndrs.github.io/react-three-rapier/.

## Module ownership
- `src/game/controls`: input contract and device input.
- `src/game/player`: player controller and camera-follow logic.
- `src/game/world`: district blockout, future streaming.
- `src/game/districts.ts`: stable district IDs/coordinates.
- `src/game/store.ts`: UI/progression state.
- `src/ui`: HUD and touch controls.

Do not keep per-frame transforms in React state. Use one source of truth for player transform and physics body, one renderer/input layer/controller, reuse scratch vectors, and dispose resources when future chunks unload.

## Planned systems
World streaming, interiors, vehicles, traffic, pedestrians, missions, story/dialogue, shops/economy, audio, day/night/weather, robust versioned saves, accessibility and online expansion. Save discoveries currently use localStorage only; move to versioned IndexedDB before campaign-scale data.

## Dependency gate
For every new package document need, compatibility, maintenance, licence, bundle size, mobile cost and fallback. The original source mentions NippleJS; the new control implementation uses custom pointer events instead. This is an intentional design divergence and should stay visible for owner review.

## Performance and testing
The current PC/Phone toggle only changes pixel ratio and shadow use. It is not a complete quality system. Target direction is 30 FPS on the nominated Vivo T4x (8 GB/128 GB) and the reported 4 GB RAM PC, but this is not measured or guaranteed. Record exact OS/browser/device details before profiling. Track FPS/frame time, draw calls, triangles, agents, memory, chunk times, build size and initial download.

CI runs `npm ci`, typecheck and production build. Add focused tests with each system. Manual PC/Android testing is separate and must record device/browser/version. Do not claim FPS or device compatibility without measurement.

## Git and status
Work on main as owner-authorized. Preserve backup/archive branches. Distinguish Planned, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged and Deployed.

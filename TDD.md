# GTV 6 Technical Design Document (working draft v0.1)

Status: **Planned**. Describes intended architecture. Current repository contains only the Vite + React + TypeScript foundation.

## 1. Current verified stack (Milestone 1)
React 19.0.0, React DOM 19.0.0, TypeScript 5.7.2, Vite 6.2.0, @vitejs/plugin-react 4.3.4. Build and deploy through GitHub Actions to GitHub Pages with base path /BTH-EARTH-PROJECT/. Reproducible installs with npm ci and a committed package-lock.json.

## 2. Intended runtime layers
- Application: React shell, menus, settings, loading, save UI.
- World: Three.js scene through React Three Fiber, districts, chunks, roads, props, lighting.
- Simulation: Rapier physics, player, vehicles, traffic, pedestrians, activities.
- Content: GLB models, audio, world data, mission data.
- Persistence: versioned local save in IndexedDB.
- Delivery: Vite build, asset manifests, offline cache later.
- QA: Vitest unit tests, Playwright smoke tests, manual PC and Android records.

## 3. Proposed folder ownership (not yet created)
src/app, src/game/{core,player,camera,physics,vehicles,world,ai,missions,activities,progression,save,audio,performance}, src/ui/{menus,hud,map,controls}, src/content/{world,missions,assets}, src/tests. Folders are created only when the first real file needs them.

## 4. Rules
- Do not store per-frame positions in React state. Use refs and the frame loop.
- One source of truth for player transform and physics body.
- No second renderer, second joystick or second player controller.
- Reuse scratch vectors and materials. Dispose GPU resources when unloading.
- One feature per commit or PR, with typecheck, build and tests run in CI.

## 5. Dependency adoption gate
Before adding any package: state the problem, check it is not already solved, check maintenance, licence, bundle size, mobile cost, overlap and fallback. Licence and maintenance notes from the research documents are starting points and must be re-checked at install time.

| Candidate | Planned decision |
|---|---|
| three, @react-three/fiber, @react-three/drei, @react-three/rapier, @dimforge/rapier3d, nipplejs | Use when the controls milestone starts, after version compatibility check |
| Vitest, Playwright | Use early for deterministic logic and smoke tests |
| Stats.js (dev only) | Use for profiling |
| Dexie or idb (choose one) | Decide at the save-system milestone |
| Yuka, Recast Navigation, Three Pathfinding (choose one navigation approach) | Evaluate with a benchmark |
| three-mesh-bvh, RBush, Zustand | Evaluate when a concrete need appears |
| vite-plugin-pwa and Workbox | Later, after loading is reliable |
| glTF Transform, Meshoptimizer, glTF Validator | Offline asset pipeline tools |
| Ecctrl, NEON BAY, CesiumJS, WaveFunctionCollapse | Reference only |
| Socket.IO, Colyseus | Future online phase |
| PixiJS, extra post-processing | Reject unless profiling proves a need |

## 6. Data models (to be defined in code later)
- World data: district IDs, landmark IDs, chunk IDs, entry and exit points, road connections.
- Mission data: id, chapter, title, category, start location id, ordered objectives, success and fail conditions, checkpoints, rewards, retry rules.
- Save data: schema version, player location, mission state, progression, vehicles, settings, timestamp, integrity data. Validate on load, migrate by version, recover from corrupt saves.

## 7. Protected controls (currently only in branch backup/pre-full-reset-2026-12-02)
Third-person movement, camera follow and drag, camera-relative movement, mobile joystick mapping, jump and grounding, walk, run, sprint and idle animation. They are not on main. Restoring them is a separate milestone: inspect the backup code, port with minimal change, run the regression matrix on PC and Android, and get owner confirmation.

## 8. Performance budget (proposal, not measured)
Target direction: stable 30 FPS on the Android baseline device and a low-memory PC, with scalable quality presets (Low, Medium, High). Metrics to record per test: FPS and frame time, draw calls, triangles, active agents, texture memory estimate, chunk load time, build size, initial download. Chunk size and budgets are decided by measurement, not guessed.

## 9. Test strategy
Typecheck and production build in CI on every push. Vitest for pure logic (save, missions, chunk selection). Playwright smoke tests for load and menus. Manual PC and Android regression matrix for controls, traversal, vehicles, missions and saves. Real-device results are recorded separately from automated results.

## 10. Status vocabulary
Planned, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed. Never collapse these into done.

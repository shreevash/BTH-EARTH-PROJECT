# GTV 6 Technical Design Document (working draft v0.3)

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
src/app, src/game/{core,input,player,camera,physics,vehicles,world,ai,missions,activities,progression,save,audio,performance}, src/ui/{menus,hud,map,controls}, src/content/{world,missions,assets}, src/tests. Folders are created only when the first real file needs them.

## 4. Rules
- Do not store per-frame positions in React state. Use refs and the frame loop.
- One source of truth for player transform and physics body.
- One renderer, one input layer, one player controller.
- Reuse scratch vectors and materials. Dispose GPU resources when unloading.
- One feature per commit, with typecheck, build and tests run in CI.

## 5. Dependency adoption gate
Before adding any package: state the problem, check it is not already solved, check maintenance, licence, bundle size, mobile cost, overlap and fallback. Licence and maintenance notes from the research documents are starting points and must be re-checked at install time.

| Candidate | Planned decision |
|---|---|
| three, @react-three/fiber, @react-three/rapier (Rapier physics runtime) | Planned for the player/world foundation, after package compatibility, peer dependencies, licence and mobile cost are verified at install time. |
| NippleJS | Not planned: a custom Pointer Events joystick is proposed in CONTROLS_DESIGN.md; owner review is pending. |
| @react-three/drei | Only if a specific helper is needed and its cost is justified. |
| Vitest, Playwright | Vitest for pure logic when gameplay code begins; Playwright for browser smoke tests. |
| Stats.js (dev only) | Evaluate for profiling; keep out of production bundles. |
| Dexie or idb (choose one) | Decide at the save-system milestone. |
| Yuka, Recast Navigation, Three Pathfinding (choose one navigation approach) | Evaluate with a benchmark before adoption. |
| three-mesh-bvh, RBush, Zustand | Evaluate only when a concrete need appears. |
| vite-plugin-pwa and Workbox | Later, after loading is reliable and offline requirements are defined. |
| glTF Transform, Meshoptimizer, glTF Validator | Evaluate as offline asset-pipeline tools. |
| Ecctrl, NEON BAY, CesiumJS, WaveFunctionCollapse | Reference only unless a documented need changes the decision. |
| Socket.IO, Colyseus | Future online phase; no online implementation is present. |
| PixiJS, extra post-processing | Do not add unless profiling demonstrates a need. |

## 6. Data models (to be defined in code later)
- World data: district IDs, landmark IDs, chunk IDs, entry and exit points, road connections.
- Mission data: id, chapter, title, category, start location id, ordered objectives, success and fail conditions, checkpoints, rewards, retry rules.
- Save data: schema version, player location, mission state, progression, vehicles, settings, timestamp, integrity data. Validate on load, migrate by version, recover from corrupt saves.

## 7. Controls (fresh development)
Owner decision on 2 Dec 2026: controls are built fresh. No joystick, camera, movement or jump code is ported from the backup branch `backup/pre-full-reset-2026-12-02`. That code may be inspected for reference only. The fresh architecture, PC and Android designs and acceptance tests are in `CONTROLS_DESIGN.md`.

## 8. Performance budget (proposal, not measured)
Target direction: work toward a stable 30 FPS baseline on the target Android device and the low-memory PC; this is a goal, not a measured or guaranteed result.

- Android test device identified by the owner: Vivo T4x, 8 GB RAM / 128 GB storage. Record the exact Android version, browser name/version, device variant and display mode at test time.
- PC constraint previously reported by the owner: 4 GB RAM. Exact CPU, GPU, operating-system build and browser version still need to be recorded.
- Metrics per test: average and 1% low FPS where available, frame-time distribution, draw calls, triangles, active agents, texture-memory estimate, chunk-load time, build size and initial download size.
- Chunk size and numeric runtime budgets must be decided by measurement, not guessed.
- No FPS, compatibility or performance claim is valid until measured on the named devices.

## 9. Test strategy
Typecheck and production build in CI on every push. Vitest for pure logic (input, movement math, save, missions, chunk selection). Playwright smoke tests for load and menus. Manual PC and Android regression matrix for controls, traversal, vehicles, missions and saves. Real-device results are recorded separately from automated results.

## 10. Status vocabulary
Planned, Drafted, Review pending, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed. Never collapse these into done.

## 11. Workflow (owner-confirmed)
Work directly on main. The developer commits and merges its own changes. Before major or destructive changes, verify the backup branch `backup/pre-full-reset-2026-12-02` exists and is untouched; never modify or delete it. Run typecheck, build and tests after each change. Verify GitHub Actions and Pages with evidence. Never claim a deployment or device test passed without evidence. Small, testable milestones.

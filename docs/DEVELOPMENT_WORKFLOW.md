# GTV 6 — Revised Development Workflow

Audit baseline: 2026-12-01
Project target: original open-world browser game for PC and Android.

## 1. Project rules

- Build the offline single-player experience first. Online play is a later milestone.
- Keep the game original: original setting, map, characters, missions, dialogue, interface, audio and branding.
- Target a realistic, high-detail visual style. Do not accept cartoon/toy-style assets as final production art.
- Prefer free tools and assets, but never assume "free download" means commercial-use permission.
- Keep desktop quality and Android performance as parallel requirements.
- Do not make FPS, device compatibility or visual-quality claims until tested on real hardware.

## 2. Selected technology baseline

- React 19 + TypeScript + Vite.
- Three.js + React Three Fiber v9 + Drei.
- Rapier through @react-three/rapier v2; one shared physics world.
- Ecctrl is a candidate controller, not a mandatory dependency, until its movement and vehicle behavior pass prototype tests.
- Recast Navigation JS for pedestrian/NPC navigation when needed.
- Custom road graph and lane-following logic for traffic; navigation meshes are not a traffic simulation.
- Three.js AnimationMixer for imported glTF animation.
- Zustand for UI/application state only; do not trigger React re-renders every frame.
- IndexedDB for local saves; PWA/service-worker caching for approved offline assets.
- Playwright for browser automation and regression tests.
- Colyseus/WebSocket or another server-authoritative system is deferred until the offline campaign is stable.

## 3. Production stages

### Stage 0 — Repository and project governance
- Keep the previous BTH portal preserved on its archive branch.
- Develop GTV 6 on the active project branch.
- Use feature branches and reviewed pull requests for substantial changes.
- Keep README, game design, architecture, repository audit and asset register current.
- Never commit API keys, credentials, private user data or local environment files.

Exit gate: clean project structure, clear ownership of modules, documented decisions.

### Stage 1 — Playable technical vertical slice
- Confirm dependency installation, TypeScript checks and production build.
- Render a simple test environment with a controllable player and camera.
- Test keyboard/mouse and touch input.
- Add collision and physics using the single Rapier world.
- Measure frame time, memory, draw calls and load time.

Exit gate: the same small scene works in desktop and Android browsers without console errors.

### Stage 2 — Vehicle prototype
- Implement one test vehicle with enter/exit interaction, steering, acceleration, braking and camera follow.
- Validate wheel contact, suspension, grip and collision behavior.
- Compare the custom controller with Ecctrl only through measurable tests.
- Add touch and keyboard/controller input paths.

Exit gate: stable, predictable vehicle handling on desktop and Android.

### Stage 3 — World greybox and streaming
- Block out the four planned regions: Downtown, Residential, Industrial and Outskirts.
- Define road graph, district boundaries, spawn points and mission locations.
- Stream nearby chunks, unload distant chunks and load interiors on demand.
- Prioritize mission-critical areas and avoid loading the whole city at once.

Exit gate: continuous traversal across district boundaries without large loading spikes.

### Stage 4 — Realistic asset pipeline
For every candidate asset:
1. Find the original source and inspect its exact licence.
2. Review visual quality, geometry, topology, UVs, PBR maps and scale.
3. Record author, URL, licence, attribution, file size and triangle count.
4. Convert to glTF/GLB where appropriate.
5. Create LODs, compress geometry and textures, and reduce material/draw-call cost.
6. Test the asset in a dedicated Three.js scene on desktop and Android.
7. Approve it only after visual and performance checks pass.

GameFactory-3A and Scenario Skills may assist asset production, but their model/API costs and generated-asset terms must be checked separately. No generated asset is automatically approved.

Exit gate: every production asset has provenance, licence metadata and a successful runtime test.

### Stage 5 — NPC and world simulation
- Add pedestrian navigation using Recast Navigation JS where appropriate.
- Add traffic using a separate road/lane graph and deterministic update system.
- Use distance-based simulation tiers: nearby full behavior, distant simplified behavior, far-away despawn.
- Keep simulation state separate from rendering and UI state.

Exit gate: bounded NPC/traffic counts and stable frame times in a representative district.

### Stage 6 — Missions and progression
- Build a data-driven mission state machine.
- Separate mission objectives, dialogue, rewards, checkpoints and save state from scene rendering.
- Add side activities and progression only after the main mission loop is reliable.
- Write tests for mission transitions, failure/retry and save restoration.

Exit gate: a complete short mission chain can be played, saved and resumed.

### Stage 7 — UI, mobile and offline support
- Desktop: keyboard/mouse and optional controller.
- Android: compact touch joystick, driving controls, interaction controls, minimap and readable HUD.
- Add Phone and PC graphics presets plus manual quality settings.
- Save settings and campaign progress in IndexedDB.
- Cache the application shell and explicitly approved assets for offline use.

Exit gate: a repeatable offline session works after reload, including save recovery.

### Stage 8 — QA, optimization and release candidate
- Run typecheck, production build, unit tests and Playwright smoke tests.
- Test desktop browsers and real Android hardware.
- Profile CPU, GPU, memory, draw calls, texture memory, streaming spikes and input latency.
- Fix crashes, data loss, broken controls and severe performance regressions before adding new content.
- Keep a known-issues list and release checklist.

Exit gate: no critical blockers; performance claims are backed by recorded device tests.

### Stage 9 — Online phase (later)
- Design server-authoritative sessions, identity, persistence and abuse prevention.
- Keep critical game state validated server-side.
- Add online features only after offline gameplay and content pipelines are stable.

## 4. Branch and review workflow

- main: stable, buildable project state.
- feature/<name>: isolated feature work.
- fix/<name>: targeted bug fixes.
- docs/<name>: documentation-only updates.
- archive/<name>: preserved legacy project snapshots.

For each feature:
1. Create a focused issue with acceptance criteria.
2. Create a branch from the latest main.
3. Implement the smallest testable change.
4. Run typecheck, build and relevant tests.
5. Review the diff, licence impact and performance impact.
6. Merge only when checks pass.

## 5. Continuous integration checks

Minimum CI sequence:
- Install dependencies from the lockfile using npm ci.
- Run npm run typecheck.
- Run npm run build.
- Run unit/integration tests when configured.
- Run Playwright smoke tests when browser test infrastructure is ready.
- Fail on TypeScript errors, build errors or critical test regressions.

## 6. Definition of done

A task is not complete merely because code was written. It is complete when:
- Acceptance criteria are met.
- Typecheck/build/tests pass where applicable.
- Browser behavior is verified.
- Android impact is considered and tested for relevant changes.
- No unapproved assets or secrets were introduced.
- Documentation and licence records are updated where needed.

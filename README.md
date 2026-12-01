# GTV 6

> **[▶ PLAY GTV 6 — Open the browser build](https://shreevash.github.io/BTH-EARTH-PROJECT/)**

An original, browser-first open-world action game for PC and Android.

## Project status
Foundation setup. This repository is the active development home for GTV 6. The previous BTH Earth portal has been preserved on the branch `archive/bth-portal-before-gtv6-2026-12-01`.

## Product direction
- Large open world built with streamed districts and loading zones.
- Single-player, offline-first campaign; online features are a later phase.
- PC + Android browser targets.
- Free-to-play.
- Original setting, characters, map, missions, dialogue, art, audio and branding. GTV 6 is not affiliated with or a copy of any existing commercial game.

## Technology
- React 19 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Rapier physics through `@react-three/rapier`
- IndexedDB for local save data; service worker/PWA caching
- Playwright for browser tests

## Local development
```bash
npm install
npm run dev
```

## Quality gates
No asset is accepted until its source, licence, attribution requirements, file size and runtime performance are recorded in `docs/ASSET_LICENSES.md`. The game must be tested on both desktop and a real Android device before performance claims are made.

See `docs/GAME_DESIGN.md` and `docs/TECH_ARCHITECTURE.md`.

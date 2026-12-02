# GTV 6

> **[▶ Play GTV 6](https://shreevash.github.io/BTH-EARTH-PROJECT/)**

An original browser-first open-world action game for PC and Android.

## Current prototype
The clean third-person prototype rebuild uses React 19, TypeScript, Three.js, React Three Fiber, Rapier physics and NippleJS touch controls. It contains a procedural city block, a controllable third-person avatar, keyboard movement, mobile joystick movement and a drag-orbit camera.

## Technology
- React 19 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Rapier physics through `@react-three/rapier`
- NippleJS virtual joystick (MIT)
- Zustand for later client state modules

## Local development
```bash
npm install
npm run dev
```

## Validation
```bash
npm run typecheck
npm run build
```

## Project direction
- Large world with streamed districts and loading zones.
- Single-player, offline-first campaign; online features are a later phase.
- PC + Android browser targets.
- Free-to-play.
- Original characters, setting, map, missions, dialogue, art and branding.

See `docs/REBUILD_PROTOTYPE.md`, `docs/TECH_ARCHITECTURE.md` and `docs/ASSET_LICENSES.md`.

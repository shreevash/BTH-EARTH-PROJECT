# GTV 6 — Fresh Browser-Game Development

GTV 6 is an original browser-first open-world game for PC and Android.

## Current state
The repository now contains an early playable procedural blockout:
- Seven connected district areas and starter roads.
- A capsule player with keyboard/mouse and touch controls.
- A basic third-person camera and jump.
- One compact drivable test vehicle.
- District discovery and a schematic top-down map.
- One first delivery mission with a credits reward and versioned local save.
- A basic compact-car driving loop with touch controls that adapt for driving.

**This is an early blockout, not the complete game.** All world and character visuals are temporary primitive geometry. NPCs, traffic, full story, mission catalogue, shops, interiors, chunk streaming, full graphics settings, audio, weather and online multiplayer are still planned.

## Design documents
- `GDD.md` — game design draft.
- `TDD.md` — technical design draft.
- `WORLD_LAYOUT.md` — world and road layout proposal.
- `ASSET_REGISTER.csv` — asset register template.
- `DESIGN_REVIEW.md` — source reconciliation and remaining gaps.
- `CONTROLS_DESIGN.md` — fresh PC and Android controls.
- `MILESTONES.md` — milestone status.
- `KNOWN_ISSUES.md` — current limitations.
- `docs/source/` — preserved original research/design documents.

## Preserved history
The previous prototype remains on `backup/pre-full-reset-2026-12-02`. It is reference-only; current gameplay systems are being implemented fresh.

## Build
`npm ci`
`npm run typecheck`
`npm run build`

# Changelog

## 2026-12-02

- UI: added a pause-aware schematic world map with district graph, discovered markers, player position and delivery objective marker.
- Controls: clear touch pointers and sprint input on pause/tab blur; hide jump while driving and label the vehicle boost button correctly.
- World: moved blockout buildings away from the local road corridors to reduce road/building overlap.
- Gameplay: added a first delivery mission from Central Plaza to the Sunline Coast pier, with start/delivery interaction, completion reward credits and a mission HUD.
- Save: added version-2 local progress saving for discoveries, mission status and credits, with migration from the earlier discovery-only save format.
- World: replaced radial spoke roads with the approved district connectivity graph, added centre markings, shoreline band, shallow ocean plane and an island boundary collider.
- Player/vehicle: player exits beside the vehicle relative to its current heading instead of always spawning on the world +X side.
- Docs: updated world layout, milestones and known issues to distinguish implemented greybox systems from outstanding work.

- Controls/UI: connected the world map to the live HUD, added the PC `M` shortcut, and made `Escape` close the map and resume safely.
- World: added lightweight ambient pedestrians around all seven districts and moving blockout traffic on the starter road connections. These are visual-only prototypes, not full traffic/NPC AI.
- Gameplay: added seven district keepsakes with visible world/map markers, proximity collection, 75-credit rewards and persistent progress.
- Progression: added the City Explorer challenge; discovering all seven districts awards 500 credits once.
- Save: upgraded to version 4, preserving v3/v2 progress and the original discovery-only save format during migration.
- CI: added a dedicated pull-request workflow for reproducible dependency installation, TypeScript checking and production builds.

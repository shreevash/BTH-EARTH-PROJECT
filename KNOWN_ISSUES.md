# Known issues and current limitations

1. Current main is an early procedural blockout, not a complete game or final visual presentation.
2. Fresh PC and Android controls have not yet passed manual gameplay regression on the owner's devices.
3. Player grounding is tuned for flat ground; slopes, stairs, steps, ramps and complex collision need validation.
4. District discoveries, delivery mission status and credits use a version-2 localStorage save. IndexedDB, save slots, schema migration beyond the v1 discovery migration, and robust recovery are still future work.
5. Only one compact test vehicle exists. Handling, collisions, exit placement, multiple vehicles and garages need further testing and implementation.
6. One delivery mission vertical slice exists. The full mission catalogue, story chapters, dialogue, checkpoints, failure/retry, and campaign progression are not implemented.
7. NPCs, traffic, shops, clothing/economy, weather, day/night, audio and online play are not implemented yet.
8. The world is a single loaded scene. District streaming, interiors and large-world memory management remain future work.
9. The current PC/Phone quality toggle only changes pixel ratio and shadow use; it is not a complete manual graphics settings system.
10. The world uses procedural primitive geometry. Buildings, roads, landmarks, vegetation and vehicle visuals are temporary blockout art.
11. The island boundary and district roads are greybox approximations. A schematic top-down map exists, but it is not scale-accurate. Detailed junctions, bridges, elevation, shoreline shaping and the final world map remain incomplete.
12. Android and low-end PC gameplay performance have not been measured. No FPS or compatibility claim is made.
13. The GitHub repository description still contains old Unity HDRP wording; the available GitHub connection can read but not edit that repository metadata.

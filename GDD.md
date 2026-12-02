# GTV 6 Game Design Document (working draft v0.2)

Status: **Working draft for owner review**. Blockout development may proceed, but names, map coordinates and story content remain provisional.

## Vision and pillars
An original, browser-first third-person open-world action/adventure set in a connected city and surrounding regions. The full campaign is offline-first single-player; online multiplayer is a later expansion. Primary platforms are PC and Android browsers, with console portability considered only in architecture.

Core pillars: believable exploration, responsive on-foot/vehicle controls, full story and side activities, meaningful progression, traffic/pedestrians, and mobile-aware performance options.

## Content boundaries
Teen-suitable and non-graphic. Current gameplay priorities include exploration, driving, racing, deliveries, tourism, collecting, environmental tasks and social activities. No weapons, graphic injury or realistic crime instruction. Any civic-response/pursuit gameplay is fictional and arcade-like, and must not teach real-world evasion or attack tactics. Free-to-play means no paid purchase is required to access the game.

## World
The original baseline divides the world into downtown, residential, industrial and outskirts regions. The current seven-district layout is a proposal:
- Meridian Core — downtown/civic centre.
- Sunline Coast — promenade, pier and marina.
- Lanternwick — residential streets and community spaces.
- Ironquay — industrial, freight and port work spaces.
- Cedar Rise — hillside homes and shopping.
- Willowmere Reserve — countryside, lake and nature paths.
- Gullwing Gateway — airport and ferry connections.

Names and positions remain provisional. See WORLD_LAYOUT.md.

## Story and systems
A newcomer builds a life in a coastal region across five working chapters: Arrival, Connections, Opportunities, Citywide Project and New Horizon. Character names, chapter beats and dialogue still require design.

Planned systems: player movement/camera/interaction/animation; vehicle entry/exit, arcade handling, damage/repair abstraction and garages; traffic/pedestrians; shops, clothing, credits and progression; data-driven missions/dialogue; abstract civic-response states; day/night, weather, ambience/audio; save/load/settings.

## Activities and vehicles
Activities include time trials, circuit races, passenger transfer, delivery, parking, photography, boat tours, collectibles, errands, nature clean-up, driving school, garage challenges and community events. Initial vehicle classes: compact, sedan, sports coupe, utility van, motorcycle and small boat.

Current first objective: discover the seven districts. First mission-framework vertical slice: delivery mission.

## Current implementation boundary
Current runtime is a procedural blockout only, not final art or the completed game. Backlog states: Planned, In progress, Implemented, Tested, Accepted, Deferred.

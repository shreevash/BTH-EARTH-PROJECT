# GTV 6 Game Design Document (working draft v0.1)

Status: **Planned**. Nothing in this document is implemented yet. All names are working names for owner review.

## 1. Vision
An original, browser-first, third-person 3D open-world coastal region for desktop and Android browsers. Offline-first single player. The player explores on foot and by vehicle, takes part in optional activities, and follows an original five-chapter story.

## 2. Design pillars
1. Controls first: movement, camera and touch controls must feel right on PC and Android before content grows.
2. One connected region with seven distinct districts.
3. Short, optional activities that suit phone sessions.
4. Original identity: no copied names, maps, characters, music or assets from other games.
5. Measured performance on low-end PCs and mid-range Android devices.

## 3. Content boundaries
- Teen-suitable and non-violent: driving, exploration, racing, deliveries, tourism, collecting, environmental tasks.
- No weapons or combat systems. No real-world attack tactics or advice on evading real law enforcement.
- Any traffic-patrol idea must stay abstract and arcade-like.

## 4. Platforms
Desktop browsers and Android browsers. Offline-first single player. Online features are a separate, later expansion.

## 5. Core loop
Start or continue a save, spawn at a safe home base, choose free exploration or an activity, travel on foot or by vehicle, interact with places and people, complete an objective, receive progress, save at safe checkpoints, repeat.

## 6. Districts (working names)
| ID | Working name | Role |
|---|---|---|
| d1 | Meridian Core | Downtown: skyline, plaza, transit hub, delivery and race routes |
| d2 | Sunline Coast | Beachfront: promenade, pier, marina approach, scenic drives |
| d3 | Lanternwick | Old town and residential: market street, parks, local errands |
| d4 | Ironquay | Industrial and port: warehouses, container yard, logistics jobs |
| d5 | Cedar Rise | Suburbs and hillside: viewpoints, shopping strip, time trials |
| d6 | Willowmere Reserve | Countryside and nature: lakes, farms, photography, clean-up |
| d7 | Gullwing Gateway | Airport and marina: terminal, ferry dock, passenger and cargo jobs |

Details and connectivity are in WORLD_LAYOUT.md.

## 7. Story outline (original, working)
A newcomer builds a life in a coastal region.
1. Arrival: controls, home base, first vehicle, region layout.
2. Connections: district characters, local businesses, service jobs.
3. Opportunities: more districts, vehicle classes, events, garage.
4. Citywide Project: districts come together around a civic or transport challenge.
5. New Horizon: resolution, then free exploration and post-story activities.
Characters and dialogue are to be written and reviewed before implementation.

## 8. Activities
Time trial, circuit race, passenger transfer, package delivery, parking challenge, photography route, boat tour, collectibles, errands, nature clean-up, landmark exploration, driving school, garage challenge, sightseeing route, community event. Missions are data-driven (see TDD.md). The first vertical slice is one complete delivery mission.

## 9. Vehicles
Initial classes: compact car, sedan, sports coupe, utility van, motorcycle, small boat. Each class has its own data-driven handling profile. Arcade handling, not a driving simulator.

## 10. Progression
Credits, district reputation, vehicle collection, garage capacity, home-base upgrades, exploration completion, mission medals. No real-money purchases. Rewards must not force grinding.

## 11. UI inventory
Main menu, continue and new game, pause, settings (graphics and controls), objective tracker, minimap, full map, interaction prompt, vehicle HUD, result screen, save feedback, loading screen, accessibility options.

## 12. Scope control
- **Vision scope:** everything above.
- **Current release scope:** a placeholder page (Milestone 1). Nothing else exists.
- Backlog states: Planned, In progress, Implemented, Tested, Accepted, Deferred.

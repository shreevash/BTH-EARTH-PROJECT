# GTV 6 Design Review (consistency check, 2 Dec 2026)

Compares GDD.md, TDD.md and WORLD_LAYOUT.md with the original requirements in the master development prompt and the two research documents.

## 1. Phase 1 deliverables (master prompt, Part E)
| Deliverable | Status |
|---|---|
| Game Design Document | Drafted (GDD.md) |
| Technical Design Document | Drafted (TDD.md) |
| World and district map proposal | Partial: district table only, no top-down map |
| Road and landmark connectivity graph | Partial: district level only, no road level |
| Story and chapter outline | Drafted, characters not yet written |
| Mission and activity catalogue | Partial: category list, no per-activity definitions |
| Character and NPC roles | Missing |
| Vehicle class and handling specification | Partial: classes only, no parameters |
| UI wireframe inventory | Partial: screen list, no wireframes |
| Asset pipeline and asset register template | Partial: register header only, pipeline not written |
| Performance budget proposal | Partial: metrics listed; baseline devices are now identified, but browser/OS details and measured budgets remain outstanding |
| Test strategy | Drafted (TDD.md, CONTROLS_DESIGN.md) |
| Research adoption matrix with licence and maintenance evidence | Partial: decisions listed, licence and maintenance are not yet verified at actual installation time |

## 2. Conflicts with the source requirements and their status
1. **Protected controls.** The earlier documents specify preserving the old movement, camera, joystick and jump. The owner later decided on 2 Dec 2026 to build controls fresh. The later owner decision takes precedence. TDD.md and CONTROLS_DESIGN.md therefore specify fresh implementation; the backup code is reference-only.
2. **NippleJS.** The research documents list it as a candidate to keep. CONTROLS_DESIGN.md proposes a custom Pointer Events joystick instead. This is a proposed deviation and remains open for owner review; it is not treated as an approved change to the research decision.
3. **Workflow.** The source documents describe branch, pull request and owner merge. The owner-confirmed workflow is that the developer may work directly on main and perform its own commits/merges where permissions permit. Backup branch preservation and honest status reporting remain mandatory.
4. **Repository description.** GitHub repository metadata still describes a Unity HDRP PC-first project, while main is currently a Vite + React + TypeScript browser foundation. This is a repository-settings item, not a build defect; it remains open because the available repository connector can read metadata but cannot edit the description.
5. **Milestone wording.** MILESTONES.md now distinguishes the drafted design documents from an owner-reviewed/accepted design package.

## 3. Gaps to close before the world-greybox milestone
WORLD_LAYOUT.md lacks a complete top-down map, coastline and water-body layout, elevation zones, bridges, key intersections, parking areas, pedestrian crossings, transport nodes, home base and mission locations, chunk grid boundaries and a map legend. These must be completed before the world greybox is approved.

GDD.md also needs individual mission/activity definitions, named character and NPC roles, story chapter beats, vehicle handling targets and UI wireframes before their respective content systems are treated as implementation-ready.

The asset pipeline and licence/attribution register need concrete source and licence evidence before external assets are integrated. TEST_REPORT.md should be created when the first real automated or device tests are run.

## 4. Known baselines and remaining unknowns
- Android baseline nominated by the owner: Vivo T4x, 8 GB RAM / 128 GB storage. Exact Android version, browser and device variant still need to be recorded.
- PC constraint reported by the owner: 4 GB RAM. CPU, GPU, operating-system build and browser version remain unknown.
- Performance budgets are proposals only. No gameplay FPS or device compatibility has been measured.
- Package versions and React/R3F/Rapier compatibility remain unverified because those game dependencies are not installed yet.

## 5. Proposed defaults awaiting owner approval
Landscape-first Android layout, custom Pointer Events joystick, hold-to-sprint, free third-person camera with the character facing the movement direction. PC walk-key mapping and analog movement response are clarified in CONTROLS_DESIGN.md as proposed defaults, not final owner-approved controls.

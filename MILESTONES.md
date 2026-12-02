# GTV 6 Milestones

Status words: Planned, Drafted, Review pending, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed.

| ID | Milestone | Status | Evidence |
|---|---|---|---|
| M0 | Repository reset (PR #24, approved by owner) | Merged | Backup `backup/pre-full-reset-2026-12-02` at `2c79878`; branch verified present. |
| M1 | Vite + React + TypeScript foundation, GitHub Pages workflow, lockfile, project docs | Build-tested, Deployed, User-confirmed (placeholder page loads) | Runs 46860992305 and 46861303600 passed according to their recorded reports. Owner confirmed the placeholder page loads in PC and Android browsers. This is page-load confirmation only, not gameplay or performance testing. |
| M2 | Phase 1 design package: `GDD.md`, `TDD.md`, `WORLD_LAYOUT.md`, `ASSET_REGISTER.csv` template | Drafted; review pending | Documents are present, but `DESIGN_REVIEW.md` records missing/partial deliverables. No game code is implemented by this milestone. |
| M3 | Fresh player controls: PC keyboard/mouse and Android touch (camera, movement, character rotation, joystick, jump) | Planned; design drafted; owner approval pending | `CONTROLS_DESIGN.md`. No implementation has started. No code is to be ported from the backup branch. |
| M4 | Full-region greybox (master prompt Phase 2) | Planned | Starts only after the design package is reviewed and accepted. |
| M5 | Vehicle loop and interaction framework | Planned | Depends on the approved architecture and the relevant player/world foundations. |

Rule: no milestone starts until its dependencies and acceptance criteria are clear, the preceding required milestone has passed its checks, and the owner has approved the next task.

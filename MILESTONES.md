# GTV 6 Milestones

Status words: Planned, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed.

| ID | Milestone | Status | Evidence |
|---|---|---|---|
| M0 | Repository reset (PR #24, approved by owner) | Merged | Backup `backup/pre-full-reset-2026-12-02` at `2c79878`, untouched |
| M1 | Vite + React + TypeScript foundation, GitHub Pages workflow, lockfile, project docs | Build-tested, Deployed, User-confirmed (website loads) | Deploy runs 46860992305 and 46861303600 success: npm ci, TypeScript check, production build, Pages deploy. Lockfile in 6515cab. PC and Android device tests not separately recorded. |
| M2 | Phase 1 design package (docs only): GDD.md, TDD.md, WORLD_LAYOUT.md, ASSET_REGISTER.csv template | Implemented (documents drafted, awaiting owner review) | No gameplay code. Nothing in these documents is implemented in the game. |
| M3 | Port validated player controller, camera, joystick, jump and animation from the backup branch, with regression checklist | Planned | Needs separate owner approval. Not started. |
| M4 | Full-region greybox (master prompt Phase 2) | Planned | Requires accepted design package (M2) |
| M5 | Vehicle loop and interaction framework | Planned | After M3 and M4 |

Rule: no milestone starts until the previous one has passed its checks and the owner has approved the next task.

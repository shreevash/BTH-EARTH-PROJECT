# GTV 6 Milestones

Status words: Planned, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed.

| ID | Milestone | Status | Evidence |
|---|---|---|---|
| M0 | Repository reset (PR #24, approved by owner) | Merged | Backup `backup/pre-full-reset-2026-12-02` at `2c79878`, untouched |
| M1 | Vite + React + TypeScript foundation, GitHub Pages workflow, lockfile, project docs | Build-tested, Deployed, User-confirmed (website loads) | Latest deploy run 46860992305 on commit 84997fd: install (npm ci), TypeScript check, production build, Pages deploy all success. Lockfile committed by github-actions bot in 6515cab. Not browser-tested by the developer; PC and Android device tests not recorded. |
| M2 | Port validated player controller, camera, joystick, jump and animation from backup into the new structure, with regression checklist | Planned | Starts only after M1 is accepted |
| M3 | Full-region greybox (master prompt Phase 2) | Planned | Requires Phase 1 design package (GDD, TDD, world map) |

Rule: no milestone starts until the previous one has passed its build and deployment checks.

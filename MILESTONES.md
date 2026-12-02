# GTV 6 Milestones

Status words follow the project vocabulary: Planned, Implemented, Build-tested, Automated-tested, Browser-tested, Device-tested, User-confirmed, Merged, Deployed.

| ID | Milestone | Status | Evidence |
|---|---|---|---|
| M0 | Repository reset (PR #24, approved by owner) | Merged | Backup branch `backup/pre-full-reset-2026-12-02` at `2c79878`, untouched |
| M1 | Vite + React + TypeScript foundation, GitHub Pages workflow, project docs | Implemented | Commit and workflow run recorded in CHANGELOG.md once verified |
| M2 | Port validated player controller, camera, joystick, jump and animation from backup into the new structure, with regression checklist | Planned | Waiting for M1 to pass build and deploy checks |
| M3 | Full-region greybox (per the master prompt Phase 2) | Planned | Requires Phase 1 design package (GDD, TDD, world map) |

Rule: no milestone starts until the previous one has passed its build and deployment checks.

# GTV 6 — AI-Assisted Production Workflow

## Purpose

This document defines how GTV 6 work is divided between the Game Director, the technical lead, AI-assisted contributors and GitHub. It is a lightweight production-control system for a small team using AI tools; it does not assume autonomous agents or external services are connected unless their access is verified.

## Roles

- **Game Director (user):** owns product direction, priorities, scope decisions and final gameplay/visual approval.
- **Technical Lead (ChatGPT):** audits the repository, breaks work into reviewable tasks, coordinates implementation, integrates changes and reports verified results.
- **AI contributors:** may implement narrowly scoped tasks only when a real agent/tool is available and explicitly authorized. Each contributor must report files changed, tests run and limitations.
- **QA:** validates acceptance criteria, runs automated checks and records reproducible defects. AI can assist, but device-specific acceptance requires real device testing.

## GitHub is the source of truth

- main is the stable integration branch.
- Work happens on short-lived branches named feature/<area>-<short-task>, fix/<area>-<short-task> or day<number>/<scope>.
- Every task is tracked in a GitHub Issue with scope, acceptance criteria and dependencies.
- Every code change is submitted through a Pull Request.
- No AI contributor may push directly to main.
- Do not let two contributors edit the same files concurrently unless one owns integration.
- Merge only after CI passes and the PR has been reviewed.

## Task contract

Every AI task must contain:

1. Goal and user-visible outcome.
2. Explicit in-scope files or modules.
3. Dependencies and interfaces it must preserve.
4. Acceptance criteria that can be checked.
5. Required tests and commands.
6. Asset/source/licence requirements, if applicable.
7. A report of changed files, test results and known limitations.

Tasks must be small enough to review independently. Avoid vague assignments such as "build the whole city" or "make the graphics AAA".

## Asset and code provenance

- Prefer original work and permissively licensed assets.
- Verify the licence of each individual asset; a free download is not automatically commercially reusable.
- Record source URL, creator, licence, attribution, format, size and optimization/test status in docs/ASSET_LICENSES.md.
- Never commit secrets, API keys, access tokens or private credentials.
- Do not copy protected game maps, characters, missions, logos, dialogue, UI or audio from another title.

## Required validation

For every code PR:

- Install dependencies successfully.
- Run npm run typecheck.
- Run npm run build.
- Add or update focused tests for changed behaviour when a test harness exists.
- State clearly when a test was not run.

For playable milestones:

- Attach a browser build or reproducible test instructions.
- Test keyboard/mouse and touch input where relevant.
- Record browser, device, resolution and observed performance.
- Do not claim Android performance based only on desktop emulation.

## Parallel work and integration

Use independent workstreams only when file ownership and interfaces are clear:

- Gameplay and player controller
- Vehicle simulation
- World and environment
- NPC and traffic simulation
- Missions and progression
- UI and input
- Build, QA and optimization

The technical lead owns shared contracts, integration points and merge order. A workstream is not considered complete merely because code was generated; its acceptance criteria and integration tests must pass.

## Seven-day sprint policy

The seven-day target is a scope-limited playable release candidate, not a promise to deliver a full AAA-scale open world. Prioritize a coherent, polished vertical slice. Defer large-world expansion, extensive campaign content and online multiplayer if they threaten stability.

## Status vocabulary

- **Not started:** no implementation yet.
- **In progress:** work exists but acceptance criteria are not met.
- **In review:** PR opened; not yet approved/merged.
- **Verified:** required checks passed and evidence is recorded.
- **Blocked:** a dependency, permission or technical issue prevents progress.

Never label work "complete" based only on a plan, generated code or an untested commit.

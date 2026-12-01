# GTV 6 — Day 1 Foundation Readiness

## Day 1 objective

Make the existing repository safe and measurable for AI-assisted development. Day 1 is complete only when the baseline has been inspected, CI has run, dependency installation is reproducible and the first development tasks have clear acceptance criteria.

## Repository baseline observed

- Default branch: main
- Application: React 19 + TypeScript + Vite
- 3D stack: Three.js + React Three Fiber + Drei
- Physics: Rapier through @react-three/rapier
- Current app entry: src/main.tsx
- Current game screen: src/App.tsx
- Existing scripts: dev, build, preview, typecheck
- A committed package-lock.json was not present at the time of this audit.
- A GitHub Actions CI workflow was not present at the time of this audit.

## Checklist

- [x] Confirm repository access and default branch.
- [x] Inspect package metadata and application entry points.
- [x] Create an isolated Day 1 feature branch.
- [x] Document AI contribution and GitHub review rules.
- [x] Add a CI workflow for typecheck and production build.
- [ ] Run dependency installation and generate a lockfile.
- [ ] Run TypeScript typecheck locally or in CI and record result.
- [ ] Run production build and record result.
- [ ] Resolve any dependency, type or build errors.
- [ ] Create/confirm the Day 2 playable-character task with acceptance criteria.

## Day 1 acceptance criteria

1. CI workflow is present and triggers on pushes to the Day 1 branch and pull requests to main.
2. Dependency installation completes without errors.
3. npm run typecheck passes.
4. npm run build passes and produces dist/.
5. A lockfile is committed so future installs can use npm ci.
6. Any failure is documented with its actual log; no unverified success claims.

## Important limitation

Adding a workflow file does not mean it has run. The checklist remains open until GitHub Actions reports a successful run and the resulting build is inspected.

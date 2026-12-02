# Known issues

1. **No game on `main` yet.** The reset removed the previous prototype. Player movement, camera, joystick, jump and animation are only in the backup branch until Milestone 2.
2. **No package-lock.json yet.** The workflow uses `npm ci` when a lockfile exists and falls back to `npm install` otherwise. The fallback is a temporary deviation; the lockfile should be generated and committed on the next pass.
3. **Local build was not run.** The development environment used for this milestone cannot reach the npm registry, so TypeScript and Vite builds are verified only by GitHub Actions.
4. **Placeholder page only.** No gameplay, no tests, no save system yet.
5. **Mobile and PC device tests not done.** Only automated checks have been planned for this milestone.

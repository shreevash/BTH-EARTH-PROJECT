# Known issues

1. **No game on `main` yet.** The reset removed the previous prototype. Player movement, camera, joystick, jump and animation exist only in the backup branch until Milestone 2, which needs separate approval.
2. **Local build not run by the developer.** The development environment cannot reach the npm registry. TypeScript and production build results come from GitHub Actions only.
3. **Live page not checked by the developer.** The web fetch tool could not open the GitHub Pages URL. The owner reported that the website loads.
4. **PC and Android device tests not recorded.** Only the owner's report that the website loads is on file.
5. **Placeholder page only.** No gameplay, no automated tests (Vitest/Playwright are not yet added), no save system.
6. **Workflow runs on every push to `main`,** including documentation-only commits, so each docs commit redeploys the site.

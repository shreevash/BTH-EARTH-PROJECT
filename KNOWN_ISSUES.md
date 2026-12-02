# Known issues and current limitations

1. **No playable game runtime on `main` yet.** The current app is only a placeholder page. Player movement, camera, joystick, jump, animation, vehicles, missions and world systems are not implemented on `main`. The fresh-control design is documented in `CONTROLS_DESIGN.md`; backup code is reference-only and must not be ported.
2. **Local build has not been run in the developer environment.** The recorded TypeScript and production-build evidence comes from GitHub Actions. The earlier development environment could not reach the npm registry.
3. **Live-page verification by the developer is unavailable.** The owner has reported that the deployed placeholder page loads.
4. **Device verification is limited to page loading.** The owner confirmed that the placeholder website loads in PC and Android browsers. This does not verify gameplay controls, graphics, frame rate, memory use or performance; those tests cannot be performed until a game runtime exists.
5. **No gameplay test suite exists yet.** Vitest and Playwright have not been added. There is no playable movement, save system or mission flow to test.
6. **Documentation changes trigger deployment.** The current workflow runs on every push to `main`, including documentation-only commits. This is functional but creates unnecessary deployment runs.
7. **Repository metadata is stale.** The GitHub repository description still refers to a Unity HDRP PC-first project, while the current `main` branch is a Vite + React + TypeScript browser foundation. This metadata mismatch does not affect the build, but should be corrected in GitHub repository settings.

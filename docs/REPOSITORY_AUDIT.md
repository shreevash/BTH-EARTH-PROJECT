# GTV 6 — Repository Audit

Audit baseline: 2026-12-01
Target runtime: browser-first, React + TypeScript + Three.js.

This document records the repositories and technical references supplied during GTV 6 planning and the decision about how each may be used. A repository being public or open-source does not grant rights to reuse every asset bundled with it.

## Adopt for the project

| Repository | Intended use | Decision / conditions |
|---|---|---|
| https://github.com/pmndrs/react-three-rapier | Rapier physics integration for React Three Fiber | Core. Use v2 with React 19 and R3F v9. Keep one shared physics world. |
| https://github.com/pmndrs/ecctrl | Character controller and controller experiments | Evaluate in a small isolated prototype first. Do not assume every vehicle feature is production-ready. |
| https://github.com/isaac-mason/recast-navigation-js | Navigation meshes, pathfinding and crowd movement | Add when NPC navigation is needed. It does not replace road/lane traffic logic. |
| https://github.com/zeux/meshoptimizer | Mesh simplification, indexing and compression tools | Core asset-pipeline tool. Preserve required attribution. |
| https://github.com/yoannmoinet/nipplejs | Touch joystick input | Optional. Compare with a small custom touch-control layer before adoption. |

## Production workflow support — not runtime dependencies

| Repository | Intended use | Conditions |
|---|---|---|
| https://github.com/OpenDCAI/GameFactory-3A | Agent workflows for asset generation, evaluation and code-generation tasks | Apache-2.0 framework. Provider models, checkpoints, APIs and generated outputs have separate terms and may incur costs. Use only after local workflow and output rights are verified. |
| https://github.com/scenario-labs/skills | Agent skills for image, 3D, audio and asset production | MIT skills repository. Scenario services/models may have separate pricing and terms. Treat as optional production tooling, not a required runtime dependency. |

## Reference only — do not copy code or bundled assets without a separate review

| Repository / reference | What to study | Why not adopt directly |
|---|---|---|
| https://github.com/nullspawn/gta7-web | Render-loop separation, entity/component presentation, throttled UI state and build/deploy structure | Its own credits describe low-poly vehicle content; that does not meet the project's realistic visual bar. Check the repository licence and every asset licence before reuse. |
| https://github.com/Tomoneczek/lowge | ECS-lite separation, event-driven systems, headless simulation tests and architecture checks | It intentionally targets a lightweight retro/noir presentation, not GTV 6's high-detail art direction. Verify root and asset licences before any reuse. |
| https://github.com/obecerra3/OpenWorldJS | Basic Three.js open-world demo, camera and movement examples | Treat as a learning reference only. Verify licence, dependencies and code quality before considering any code reuse. |
| https://github.com/sufyanwithcode/neon-grid-prototype | Visual/layout inspiration only | Repository was identified as proprietary / all-rights-reserved in the earlier review. Do not copy its code, art or assets. |
| Rapier 3D vehicle-controller documentation supplied in chat | Understand physics concepts and API behavior | Documentation is a learning reference, not an automatic licence to copy sample code or assets. Validate any implementation independently. |

## Not part of the selected browser stack

| Repository | Reason |
|---|---|
| https://github.com/IvanMurzak/Unity-MCP | Unity Editor integration; GTV 6 is not being built in Unity. |
| https://github.com/hi-godot/godot-ai | Godot Editor integration; not applicable to the selected browser runtime. |
| https://github.com/chongdashu/unreal-mcp | Unreal Editor integration; not applicable to the selected browser runtime. |
| https://github.com/TokisanGames/Terrain3D | Godot-specific terrain extension. |
| https://github.com/jrouwe/JoltPhysics | A second physics engine would duplicate the selected Rapier stack. Reconsider only if profiling proves a concrete limitation and a browser-compatible integration is validated. |
| https://github.com/guillaumeblanc/ozz-animation | Native C++ animation toolchain adds integration complexity. Start with glTF animation and Three.js AnimationMixer; reconsider only after profiling. |

## Core platform references

- Three.js: https://threejs.org/
- React Three Fiber: https://github.com/pmndrs/react-three-fiber
- Rapier: https://rapier.rs/
- Vite: https://vite.dev/
- Playwright: https://playwright.dev/

## Licence and provenance rules

1. Record the exact source URL, author, licence and attribution for every third-party dependency and asset.
2. Software repository licences do not automatically cover models, textures, audio, fonts, checkpoints or generated outputs included by that repository.
3. Do not ship assets with unclear rights or incompatible restrictions.
4. Keep a licence/attribution manifest alongside the asset library.
5. Re-check licences and provider terms before commercial release.

## Audit limitations

This is a repository-level planning audit, not a full code-security review or a runtime benchmark of every project. Repositories marked "reference only" have not been approved for code or asset copying. Every adopted dependency must still pass version compatibility, browser build, licence and performance checks.

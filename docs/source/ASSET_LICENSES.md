<!-- Preserved copy from backup/pre-full-reset-2026-12-02 at commit 2c79878. -->
# Asset Register and Licence Gate

Every external asset or source dependency must have its provenance and licence recorded before it is shipped.

## Third-party code used in the prototype

| Component | Source | Licence | Use |
|---|---|---|---|
| React Three Fiber | https://github.com/pmndrs/react-three-fiber | MIT | React renderer for Three.js |
| NippleJS | https://github.com/yoannmoinet/nipplejs | MIT | Mobile virtual joystick input |
| Three.js | https://github.com/mrdoob/three.js | MIT | 3D rendering |
| Rapier | https://github.com/dimforge/rapier.js | Apache-2.0 | Physics |
| Third-person camera reference | https://github.com/SahilK-027/TPP-Orbit-Camera-Controller | MIT | Architecture and control behaviour reference; no model files or source copied |

MIT dependencies must retain their upstream copyright and licence notices in distributed packages. The project uses NippleJS as a dependency rather than copying its source into the game.

## Asset acceptance checklist

For every imported model, texture, audio file or animation, record:
- Exact asset name and source URL
- Creator/author and licence URL
- Attribution text, if required
- Commercial-use and modification permissions
- File format, dimensions, triangle count and file size
- LOD/texture optimization status
- Runtime test status and target platform

Reject assets with unclear rights, incompatible non-commercial restrictions, or missing provenance. Do not redistribute raw asset packs where the licence forbids it.


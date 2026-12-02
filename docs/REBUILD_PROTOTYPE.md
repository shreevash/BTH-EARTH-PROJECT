# GTV 6 — Clean Prototype Rebuild

## Scope
- Replace the old test-yard scene and custom pointer joystick.
- Keep the browser stack: React 19, Three.js, React Three Fiber and Rapier.
- Integrate NippleJS for touch movement.
- Use one camera-relative movement basis for keyboard and joystick.
- Add a procedural city block, collision ground, buildings, plaza, lighting, parked vehicles and street props.
- Preserve the previous BTH portal and repository history.

## Controls
- PC: WASD / arrow keys to move; hold Shift to sprint; drag the mouse to orbit the camera.
- Android: left virtual joystick to move; drag the right side of the screen to orbit the camera.
- Camera yaw rotates continuously; pitch is clamped to prevent camera inversion.

## Validation gate
1. npm dependency installation.
2. TypeScript project check.
3. Vite production build.
4. Verify the built site contains index.html and bundled assets.
5. Manual browser checks on desktop and a real Android device before claiming runtime success.

## Known limitations
- Avatar and city props are procedural prototype geometry, not final production art.
- No vehicle driving, NPC simulation, missions, online mode, or persistent save is part of this controls/world prototype.
- Unity URP is a Unity-specific Scriptable Render Pipeline and cannot be imported into a Three.js browser project. Its scalable quality, lighting, shadow and post-processing principles can inform later Three.js settings, but URP shaders and C# renderer code are not portable.

## External references
- NippleJS MIT: https://github.com/yoannmoinet/nipplejs
- React Three Fiber MIT: https://github.com/pmndrs/react-three-fiber
- Third-person camera reference, MIT: https://github.com/SahilK-027/TPP-Orbit-Camera-Controller
- Unity URP official docs: https://docs.unity.com/en-us/engine/6000.0/manual/render-pipelines/overview

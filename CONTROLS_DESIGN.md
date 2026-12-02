# GTV 6 Controls Design (draft v0.1 for owner review)

Status: **Planned**. No implementation exists. Owner decision (2 Dec 2026): controls are built fresh. No joystick, camera, movement or jump code is ported from the backup branch. The old code may be read for reference only.

## 1. Goals and non-goals
Goals: responsive and predictable controls with the same feel on PC and Android; camera-relative movement; no stuck input; low CPU cost; pure logic that can be unit tested.
Non-goals for Milestone 3: vehicles, animation art, combat, interaction content, swimming, crouch, gamepad, camera collision with world geometry.

## 2. Architecture
Flow: device adapters -> InputState -> controller systems (camera rig, movement, rotation, jump) -> Rapier kinematic character controller -> player transform (single source of truth) -> render. React is used only for touch widgets, menus and settings.

### 2.1 InputState
A plain mutable object outside React state, read once per frame. Fields: move axis x and y (range -1 to 1, clamped to the unit circle), look delta x and y (pixels since last frame), sprint held, jump pressed (edge), interact pressed (edge), pause pressed (edge). Edge flags and look deltas are cleared at the end of each frame.

### 2.2 Adapters
- Keyboard and mouse adapter: reads KeyboardEvent.code (layout independent), pointer lock for mouse look, drag-look fallback.
- Touch adapter: Pointer Events with per-pointer ownership. Custom joystick, look zone and action buttons.
- Both adapters only write InputState. Neither touches the player or camera directly.

### 2.3 Per-frame order
1. Read InputState. 2. Update camera yaw and pitch from look delta. 3. Build the movement basis from camera yaw. 4. Compute target horizontal velocity. 5. Accelerate or decelerate toward it. 6. Run the jump state machine. 7. Apply gravity. 8. Ask the Rapier kinematic character controller for the corrected movement. 9. Apply the translation. 10. Rotate the character. 11. Update camera follow. 12. Clear per-frame input.
The camera yaw is updated before movement so movement always uses the current view direction.

### 2.4 Time step
Delta time is clamped to a maximum of 0.05 s. Because the character is kinematic, no fixed physics step is required for movement. A fixed-step decision for vehicles is deferred to the vehicle milestone.

### 2.5 Proposed module layout (created only when a real file needs it)
src/game/input (inputState, keyboardMouse, touch, settings), src/game/camera (cameraRig), src/game/player (movement, jump, rotation, PlayerController), src/ui/controls (TouchControls, Joystick, ActionButton). Pure logic files must not import three or react so Vitest can test them.

### 2.6 Dependencies for Milestone 3 (versions and compatibility to be verified by CI at install)
three, @react-three/fiber, @react-three/rapier with Rapier, Vitest, Stats.js (dev only). No NippleJS: a small custom Pointer Events joystick gives full control of pointer ownership and avoids a third-party touch layer. Drei only if a helper is clearly needed. Ecctrl and the old backup code are reference only. The owner can overrule the custom joystick choice.

### 2.7 Test scene
Flat ground, 10 degree and 30 degree ramps, 0.2 m and 0.5 m steps, a 1 m wall, a ledge, direction marker cubes. A developer-only overlay shows input values, grounded state, speed, yaw and FPS.

## 3. Starting tunables (initial values to tune on real devices, not requirements)
Walk 1.8 m/s, run 4.5 m/s, sprint 7.0 m/s. Acceleration 25 m/s2, deceleration 30 m/s2. Max turn rate 720 deg/s. Jump height 1.2 m, gravity 24 m/s2. Coyote time 0.10 s, jump buffer 0.12 s. Camera distance 4.5 m, pitch range -35 to +70 degrees. Mouse sensitivity 0.12 deg/px, touch look 0.25 deg/px. Joystick dead zone 0.12, joystick radius 56 px.

## 4. PC keyboard and mouse design
| Action | Input |
|---|---|
| Move | W A S D or arrow keys |\n| Walk | Hold Left Ctrl (proposed default; remappable) |
| Look | Mouse (pointer lock) |
| Sprint | Hold Shift |
| Jump | Space |
| Interact | E |
| Pause | Escape |

Rules:
- Click the canvas to enter pointer lock. Escape releases it and opens pause. If pointer lock is denied, hold the left mouse button and drag to look.
- Keyboard movement defaults to run speed. Hold Left Ctrl for the proposed walk speed; hold Shift for sprint. These bindings should be remappable in settings.
- Opposite keys cancel. Diagonals are normalized so diagonal speed equals straight speed.
- preventDefault on game keys while the canvas has focus so Space and arrows never scroll the page. Ignore keys while typing in a text field.
- On window blur, visibility change or pointer lock loss, clear all keys and look deltas.
- Settings: mouse sensitivity, invert Y.

## 5. Android touch design
Landscape is the primary gameplay orientation for Milestone 3. Portrait support is checked later.
- Left zone (left 45 percent of the screen): joystick. Base appears at the first touch, thumb offset gives direction and analog magnitude. Below the 0.12 dead zone there is no movement; beyond it, speed increases continuously with deflection, reaching run speed at the outer radius. The curve must pass smoothly through the walk-speed range; do not create a sudden speed jump at a 50 percent threshold.
- Right zone (remaining area excluding buttons): drag to look.
- Buttons: Jump (large, bottom right), Sprint (hold, bottom right above or beside Jump), Interact (appears only when a valid target exists), Pause (small, top right).
- Pointer ownership: each pointerId belongs to exactly one control from pointerdown to pointerup. A joystick pointer never rotates the camera. A look pointer never presses buttons. A button press never starts a look drag.
- Page behaviour: touch-action none on the game surface, no text selection, no context menu, no double-tap zoom, no pull-to-refresh while playing.
- Reset all controls on pointercancel, lost pointer capture, visibility change, orientation change and when a menu opens.
- Layout respects safe-area insets. Touch targets are at least 48 CSS px. Controls do not overlap the joystick or look zones.
- Settings: joystick size, control opacity, look sensitivity, invert Y.

## 6. Character rotation
The character turns to face the world movement direction only while there is movement input. Rotation uses the shortest angle with a maximum turn rate. At idle the character keeps its facing. Free camera look never spins the character. Air rotation is allowed at a reduced rate.

## 7. Camera
Orbit camera around a target point at head height. Yaw is unbounded and wrapped, pitch is clamped. Follow smoothing is frame-rate independent. Look input uses raw pixel deltas, not time-scaled. Camera collision with world geometry is deferred to the greybox milestone; Milestone 3 only keeps the camera above the ground plane.

## 8. Acceptance tests
Method: A = automated unit test, E = automated browser test, M = manual device test. Numeric values come from section 3 and may change after tuning; any change must be recorded.

| ID | Test | PC | Android | Pass criteria | Method |
|---|---|---|---|---|---|
| INP-01 | No stuck input after blur, tab switch, pointer cancel, orientation change, menu open | Yes | Yes | All axes and buttons read zero within one frame | E, M |
| INP-02 | Page does not scroll, zoom or select while playing | Yes | Yes | No page movement from Space, arrows, drags or taps | M |
| INP-03 | Opposite keys cancel | Yes | No | A plus D gives zero on that axis | A |
| CAM-01 | Full 360 degree yaw | Yes | Yes | Continuous drag across 180 degrees has no jump or limit | A, M |
| CAM-02 | Pitch clamp | Yes | Yes | Never exceeds configured range, no flip | A, M |
| CAM-03 | Look direction | Yes | Yes | Moving right turns the view right; invert Y works | A, M |
| CAM-04 | Frame-rate independence of look | Yes | Yes | Same pixel delta gives same rotation at 30 and 60 FPS | A |
| CAM-05 | Follow smoothness | Yes | Yes | No visible stutter during movement; frame times recorded | M |
| MOV-01 | Camera-relative directions | Yes | Yes | Forward, back, left, right correct at yaw 0, 90, 180, 270 | A, M |
| MOV-02 | Diagonal speed | Yes | Yes | Within 1 percent of straight speed | A |
| MOV-03 | Speed tiers | Yes | Yes | Walk, run, sprint reach target speed and return on release | A, M |
| MOV-04 | Stopping | Yes | Yes | Stops within the deceleration distance, no drift at rest | A, M |
| MOV-05 | Walls | Yes | Yes | Cannot pass walls, slides along them, no tunnelling at 30 FPS | E, M |
| MOV-06 | Slopes and steps | Yes | Yes | 10 degree ramp and 0.2 m step climbed; 30 degree ramp and 1 m wall blocked | E, M |
| MOV-07 | Frame-rate independent speed | Yes | Yes | Same distance per second at 30 and 60 FPS | A |
| ROT-01 | Faces movement direction | Yes | Yes | Within 5 degrees of movement direction in 0.35 s or less | A |
| ROT-02 | Shortest-angle rotation | Yes | Yes | Uses the shorter angular path (absolute wrapped delta no greater than 180 degrees); remains smooth across the -180/180 degree boundary and never spins the long way around | A |
| ROT-03 | Idle stability | Yes | Yes | No rotation or jitter at idle or while only the camera moves | A, M |
| ROT-04 | Reverse direction | Yes | Yes | 180 degree reversal turns smoothly, no snap | A, M |
| JOY-01 | Eight direction mapping | No | Yes | Up is away from camera, correct after camera rotation | A, M |
| JOY-02 | Dead zone | No | Yes | No movement below 0.12, continuous above | A |
| JOY-03 | Magnitude clamp | No | Yes | Output never exceeds 1 beyond the radius | A |
| JOY-04 | Release | No | Yes | Returns to zero immediately on release, cancel or lost capture | E, M |
| JOY-05 | Multi-touch | No | Yes | Joystick, look drag and Jump work together without interference | M |
| JOY-06 | Touch layout | No | Yes | Targets at least 48 CSS px, safe areas respected, rotation does not break layout | M |
| JMP-01 | Grounded only | Yes | Yes | No mid-air jump outside the coyote window | A |
| JMP-02 | Jump height | Yes | Yes | Apex within 5 percent of target at 30 and 60 FPS | A |
| JMP-03 | Landing and rejump | Yes | Yes | Landing detected, immediate next jump works, holding does not auto-repeat | A, M |
| JMP-04 | Buffer and coyote | Yes | Yes | Press up to 0.12 s before landing jumps; 0.10 s after leaving a ledge still jumps | A |
| JMP-05 | Air control | Yes | Yes | Horizontal control follows design; camera still rotates in the air | M |
| JMP-06 | Head bump | Yes | Yes | Upward velocity stops when hitting a ceiling | E |
| PERF-01 | No per-frame React renders from input | Yes | Yes | Render counter shows no re-render per frame while moving | E, M |
| PERF-02 | Measured performance | Yes | Yes | FPS and frame time recorded on the named PC and Android device; no claim without measurement | M |

Every later change to input, camera, player, physics or UI layout re-runs this matrix.

## 9. Delivery plan after approval
- M3a: dependencies, empty 3D scene, test scene, debug overlay. CI green and deployed.
- M3b: input layer, keyboard and mouse, camera rig, movement, rotation, jump, with Vitest tests.
- M3c: touch controls (joystick, look zone, buttons).
- M3d: acceptance run: automated results plus owner PC and Android checklist, recorded in TEST_REPORT.md.
Each step is its own commit with CI evidence and a deployment check before the next step.

## 10. Risks
Android browser quirks (address bar resizing, orientation, gesture conflicts); WebGL cost on low-end devices; React 19 with R3F and Rapier compatibility; Rapier WASM download size; no pointer lock on touch devices.

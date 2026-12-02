# Validated Controls Archive — v1

This folder is a **frozen backup snapshot**, not the active runtime implementation.

Captured from `main` at commit `4ee8cf3669c3fbbe4bff623b31d0b803de38746f` after the user confirmed the joystick/camera controls and the 1.75x jump-height update.

## Folder contents

- `App.tsx` — pointer-drag camera look input, pointer capture, and mobile touch-zone filtering.
- `PlayerController.tsx` — camera-follow/orbit math, camera-relative movement basis, keyboard input, Rapier grounded raycast, sprint/jump and player-facing behavior.
- `VirtualJoystick.tsx` — NippleJS joystick setup and normalized input mapping.
- `styles.css` — joystick placement, mobile action controls, touch behavior, and HUD layout styles.

## Important

- Do not import these archived files into the live app.
- Do not overwrite active files from this folder automatically.
- If a future controls change breaks movement or camera behavior, compare against this snapshot and selectively restore the relevant logic.
- Active files remain in their existing locations under `src/`.

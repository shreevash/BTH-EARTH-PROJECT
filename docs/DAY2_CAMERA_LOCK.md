# Day 2 — Camera-locked character controls

## Changes
- Visible player model now rotates with the camera yaw, while the Rapier body remains upright and rotation-locked.
- Movement remains camera-relative, so forward movement follows the camera's facing direction.
- Replaced the analog mobile joystick with a hold-to-move button on the left.
- Right-side touch dragging rotates the camera; the left movement control no longer starts camera dragging.
- Desktop WASD/arrow movement and drag-to-look remain available.

## Verification
- Source changes are committed through this pull request.
- Device/browser runtime testing is still required after merge, especially on Android touch screens.

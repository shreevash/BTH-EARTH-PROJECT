import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, type RapierRigidBody, useRapier } from "@react-three/rapier";
import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export type PlayerInput = { x: number; y: number; sprint: boolean; jump: boolean };

function PlayerAvatar({ visualRef, leftLegRef, rightLegRef, leftArmRef, rightArmRef }: {
  visualRef: MutableRefObject<THREE.Group | null>;
  leftLegRef: MutableRefObject<THREE.Group | null>;
  rightLegRef: MutableRefObject<THREE.Group | null>;
  leftArmRef: MutableRefObject<THREE.Group | null>;
  rightArmRef: MutableRefObject<THREE.Group | null>;
}) {
  const skin = new THREE.MeshStandardMaterial({ color: "#b77e59", roughness: 0.82 });
  const jacket = new THREE.MeshStandardMaterial({ color: "#273c4b", roughness: 0.9 });
  const trim = new THREE.MeshStandardMaterial({ color: "#b18a55", roughness: 0.72 });
  const trousers = new THREE.MeshStandardMaterial({ color: "#30343a", roughness: 0.95 });
  const boots = new THREE.MeshStandardMaterial({ color: "#171b20", roughness: 0.88 });
  const hair = new THREE.MeshStandardMaterial({ color: "#201b19", roughness: 1 });
  const eyes = new THREE.MeshStandardMaterial({ color: "#171311", roughness: 0.65 });

  return (
    <group ref={visualRef}>
      <mesh castShadow position={[0, 0.34, 0]} material={jacket}>
        <capsuleGeometry args={[0.28, 0.48, 5, 12]} />
      </mesh>
      <mesh castShadow position={[0, 0.72, 0]} material={skin}>
        <sphereGeometry args={[0.205, 20, 16]} />
      </mesh>
      <mesh castShadow position={[0, 0.83, 0.015]} material={hair}>
        <sphereGeometry args={[0.207, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh key={`eye-${side}`} position={[side * 0.072, 0.755, 0.177]} material={eyes}>
          <sphereGeometry args={[0.018, 10, 8]} />
        </mesh>
      ))}
      <mesh position={[0, 0.705, 0.194]} material={skin}>
        <coneGeometry args={[0.025, 0.07, 8]} />
      </mesh>
      <mesh position={[0, 0.36, 0.276]} material={trim}>
        <boxGeometry args={[0.12, 0.12, 0.025]} />
      </mesh>
      <mesh castShadow position={[0, 0.02, -0.015]} material={trim}>
        <boxGeometry args={[0.42, 0.1, 0.34]} />
      </mesh>

      <group ref={leftLegRef} position={[-0.17, 0.06, 0]}>
        <mesh castShadow position={[0, -0.17, 0]} material={trousers}>
          <capsuleGeometry args={[0.105, 0.36, 4, 8]} />
        </mesh>
        <mesh castShadow position={[0, -0.39, -0.045]} material={boots}>
          <boxGeometry args={[0.19, 0.12, 0.32]} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.17, 0.06, 0]}>
        <mesh castShadow position={[0, -0.17, 0]} material={trousers}>
          <capsuleGeometry args={[0.105, 0.36, 4, 8]} />
        </mesh>
        <mesh castShadow position={[0, -0.39, -0.045]} material={boots}>
          <boxGeometry args={[0.19, 0.12, 0.32]} />
        </mesh>
      </group>
      <group ref={leftArmRef} position={[-0.31, 0.49, 0]}>
        <mesh castShadow position={[0, -0.13, 0]} rotation={[0, 0, 0.13]} material={jacket}>
          <capsuleGeometry args={[0.09, 0.3, 4, 8]} />
        </mesh>
        <mesh castShadow position={[-0.025, -0.31, 0.015]} material={skin}>
          <sphereGeometry args={[0.075, 12, 10]} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.31, 0.49, 0]}>
        <mesh castShadow position={[0, -0.13, 0]} rotation={[0, 0, -0.13]} material={jacket}>
          <capsuleGeometry args={[0.09, 0.3, 4, 8]} />
        </mesh>
        <mesh castShadow position={[0.025, -0.31, 0.015]} material={skin}>
          <sphereGeometry args={[0.075, 12, 10]} />
        </mesh>
      </group>
      <mesh castShadow position={[0, 0.35, -0.15]} material={trim}>
        <boxGeometry args={[0.055, 0.42, 0.035]} />
      </mesh>
    </group>
  );
}

export function PlayerController({ inputRef, yawRef, pitchRef }: {
  inputRef: MutableRefObject<PlayerInput>;
  yawRef: MutableRefObject<number>;
  pitchRef: MutableRefObject<number>;
}) {
  const { world, rapier } = useRapier();
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const jumpLatch = useRef(false);
  const desiredCamera = useRef(new THREE.Vector3());
  const cameraTarget = useRef(new THREE.Vector3());
  const gaitPhase = useRef(0);
  const gaitWeight = useRef(0);

  useEffect(() => {
    const accepted = new Set(["w", "a", "s", "d", "shift", " ", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (accepted.has(key)) {
        event.preventDefault();
        keys.current.add(key);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const clearKeys = () => {
      keys.current.clear();
      inputRef.current.sprint = false;
      inputRef.current.jump = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeys);
    document.addEventListener("visibilitychange", clearKeys);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
      document.removeEventListener("visibilitychange", clearKeys);
    };
  }, [inputRef]);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const pressed = keys.current;
    const forwardInput =
      Number(pressed.has("w") || pressed.has("arrowup")) -
      Number(pressed.has("s") || pressed.has("arrowdown")) +
      inputRef.current.y;
    const rightInput =
      Number(pressed.has("d") || pressed.has("arrowright")) -
      Number(pressed.has("a") || pressed.has("arrowleft")) +
      inputRef.current.x;

    const length = Math.hypot(forwardInput, rightInput);
    const divisor = Math.max(1, length);
    const forward = forwardInput / divisor;
    const right = rightInput / divisor;
    const yaw = yawRef.current;

    // Camera-relative basis: preserve the validated joystick/camera directions.
    const moveX = -Math.sin(yaw) * forward + Math.cos(yaw) * right;
    const moveZ = -Math.cos(yaw) * forward - Math.sin(yaw) * right;
    const velocity = body.linvel();
    const sprinting = pressed.has("shift") || inputRef.current.sprint;
    const speed = sprinting ? 7.1 : 4.8;
    body.setLinvel({ x: moveX * speed, y: velocity.y, z: moveZ * speed }, true);

    const position = body.translation();
    // Check for the actual floor beneath the capsule instead of guessing its world Y.
    const groundRay = new rapier.Ray(
      { x: position.x, y: position.y, z: position.z },
      { x: 0, y: -1, z: 0 }
    );
    const groundHit = world.castRay(groundRay, 0.78, true, undefined, undefined, undefined, body);
    const grounded = groundHit !== null && velocity.y <= 0.12;
    const jumpRequested = pressed.has(" ") || inputRef.current.jump;
    if (jumpRequested && !jumpLatch.current && grounded) {
      // Set a controlled take-off speed; impulse magnitude depends on rigid-body mass.
      body.setLinvel({ x: velocity.x, y: 3.704, z: velocity.z }, true);
      jumpLatch.current = true;
    }
    if (!jumpRequested) jumpLatch.current = false;
    inputRef.current.jump = false;

    const moving = length > 0.08;
    const airborne = !grounded;
    const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
    const targetGaitWeight = grounded && moving
      ? THREE.MathUtils.clamp(horizontalSpeed / (sprinting ? 7.1 : 4.8), 0, 1)
      : 0;
    gaitWeight.current = THREE.MathUtils.damp(gaitWeight.current, targetGaitWeight, 12, delta);
    gaitPhase.current += delta * (sprinting ? 13 : 9) * gaitWeight.current;
    const gait = gaitPhase.current;
    const stride = (sprinting ? 0.78 : 0.52) * gaitWeight.current;

    if (visualRef.current) {
      visualRef.current.rotation.y = Math.PI + yaw;
      const walkBob = Math.abs(Math.sin(gait * 2)) * 0.025 * gaitWeight.current;
      const idleBreath = Math.sin(state.clock.elapsedTime * 2.1) * 0.008;
      visualRef.current.position.y = grounded ? walkBob + idleBreath : 0;
    }

    // Speed-weighted gait eases in/out to reduce foot sliding and abrupt limb snaps.
    const leftLegTarget = grounded ? Math.sin(gait) * stride : -0.22;
    const rightLegTarget = grounded ? Math.sin(gait + Math.PI) * stride : -0.22;
    const leftArmTarget = grounded
      ? Math.sin(gait + Math.PI) * stride * 0.78
      : -0.55;
    const rightArmTarget = grounded
      ? Math.sin(gait) * stride * 0.78
      : -0.55;
    const poseSmooth = 1 - Math.exp(-12 * Math.min(delta, 0.05));
    if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, leftLegTarget, poseSmooth);
    if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rightLegTarget, poseSmooth);
    if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, leftArmTarget, poseSmooth);
    if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rightArmTarget, poseSmooth);

    const targetY = position.y + 0.7;
    const distance = 6.6;
    const pitch = pitchRef.current;
    desiredCamera.current.set(
      position.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      Math.max(0.72, targetY + Math.sin(pitch) * distance),
      position.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    cameraTarget.current.set(position.x, targetY, position.z);

    const smooth = 1 - Math.exp(-9 * Math.min(delta, 0.05));
    state.camera.position.lerp(desiredCamera.current, smooth);
    state.camera.lookAt(cameraTarget.current);
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      position={[0, 1.2, 10]}
      enabledRotations={[false, false, false]}
      linearDamping={0.55}
      angularDamping={1}
      friction={0.8}
      ccd
    >
      <CapsuleCollider args={[0.43, 0.25]} />
      <PlayerAvatar
        visualRef={visualRef}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
      />
    </RigidBody>
  );
}

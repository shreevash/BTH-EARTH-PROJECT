import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export type PlayerInput = { x: number; y: number };

function PlayerAvatar({ visualRef }: { visualRef: MutableRefObject<THREE.Group | null> }) {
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
      {/* Facial features on local +Z make the avatar front visibly distinguishable. */}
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
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 0.17, 0.06, 0]}>
          <mesh castShadow position={[0, -0.17, 0]} material={trousers}>
            <capsuleGeometry args={[0.105, 0.36, 4, 8]} />
          </mesh>
          <mesh castShadow position={[0, -0.39, -0.045]} material={boots}>
            <boxGeometry args={[0.19, 0.12, 0.32]} />
          </mesh>
          <mesh castShadow position={[side * 0.02, 0.34, 0]} rotation={[0, 0, side * -0.13]} material={jacket}>
            <capsuleGeometry args={[0.09, 0.3, 4, 8]} />
          </mesh>
          <mesh castShadow position={[side * 0.025, 0.16, -0.015]} material={skin}>
            <sphereGeometry args={[0.075, 12, 10]} />
          </mesh>
        </group>
      ))}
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
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const desiredCamera = useRef(new THREE.Vector3());
  const cameraTarget = useRef(new THREE.Vector3());
  const movement = useRef(new THREE.Vector2());

  useEffect(() => {
    const accepted = new Set(["w", "a", "s", "d", "shift", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (accepted.has(key)) {
        event.preventDefault();
        keys.current.add(key);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const clearKeys = () => keys.current.clear();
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
  }, []);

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

    // Camera-relative basis from the orbit camera position (sin(yaw), cos(yaw)).
    // Forward points away from the camera; screen-right is (cos(yaw), 0, -sin(yaw)).
    // This keeps joystick LEFT/RIGHT aligned with the visible screen at every camera angle.
    const moveX = -Math.sin(yaw) * forward + Math.cos(yaw) * right;
    const moveZ = -Math.cos(yaw) * forward - Math.sin(yaw) * right;
    movement.current.set(moveX, moveZ);

    const velocity = body.linvel();
    const speed = pressed.has("shift") ? 7.1 : 4.8;
    body.setLinvel({ x: moveX * speed, y: velocity.y, z: moveZ * speed }, true);

    if (visualRef.current) {
      // Camera position is (sin(yaw), cos(yaw)); face directly away from it.
      // The avatar's local +Z therefore rotates to (-sin(yaw), -cos(yaw)).
      visualRef.current.rotation.y = Math.PI + yaw;
      const moving = length > 0.08;
      visualRef.current.position.y = moving ? Math.sin(state.clock.elapsedTime * 10) * 0.025 : 0;
    }

    const position = body.translation();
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
      <PlayerAvatar visualRef={visualRef} />
    </RigidBody>
  );
}

import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export type PlayerInput = { x: number; y: number };

export function PlayerController({ inputRef, yawRef, pitchRef }: {
  inputRef: MutableRefObject<PlayerInput>;
  yawRef: MutableRefObject<number>;
  pitchRef: MutableRefObject<number>;
}) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const keys = useRef(new Set<string>());
  const cameraPosition = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());

  useEffect(() => {
    const validKeys = new Set(["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
    const onDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (validKeys.has(key)) {
        event.preventDefault();
        keys.current.add(key);
      }
    };
    const onUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase());
    const clear = () => keys.current.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const pressed = keys.current;
    const inputForward =
      Number(pressed.has("w") || pressed.has("arrowup")) -
      Number(pressed.has("s") || pressed.has("arrowdown")) +
      inputRef.current.y;
    // Invert the strafe axis to match the camera's actual screen-space right direction.
    const inputRight =
      Number(pressed.has("a") || pressed.has("arrowleft")) -
      Number(pressed.has("d") || pressed.has("arrowright")) -
      inputRef.current.x;

    const magnitude = Math.hypot(inputForward, inputRight);
    const divisor = Math.max(1, magnitude);
    const forward = inputForward / divisor;
    const right = inputRight / divisor;
    const yaw = yawRef.current;

    // Camera forward and right vectors define every movement direction.
    const moveX = Math.sin(yaw) * forward + Math.cos(yaw) * right;
    const moveZ = -Math.cos(yaw) * forward + Math.sin(yaw) * right;
    const velocity = body.linvel();
    const speed = 5.2;
    body.setLinvel({ x: moveX * speed, y: velocity.y, z: moveZ * speed }, true);

    // The character always faces the camera's forward direction, even while standing still.
    if (visualRef.current) visualRef.current.rotation.y = -yaw;

    const position = body.translation();
    const distance = 7.2;
    const pitch = pitchRef.current;
    cameraPosition.current.set(
      position.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      position.y + 1.2 + Math.sin(pitch) * distance,
      position.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    target.current.set(position.x, position.y + 0.75, position.z);

    const smoothing = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    state.camera.position.lerp(cameraPosition.current, smoothing);
    state.camera.lookAt(target.current);
  });

  return <RigidBody
    ref={bodyRef}
    colliders={false}
    position={[0, 1.35, 3]}
    enabledRotations={[false, false, false]}
    linearDamping={0.35}
    friction={0.8}
    ccd>
    <CapsuleCollider args={[0.48, 0.34]} />
    <group ref={visualRef}>
      <mesh castShadow>
        <capsuleGeometry args={[0.34, 0.9, 8, 16]} />
        <meshStandardMaterial color="#d3a16d" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.27, 20, 16]} />
        <meshStandardMaterial color="#c78f68" roughness={0.78} />
      </mesh>
      <mesh castShadow position={[0, 0.42, -0.31]}>
        <boxGeometry args={[0.42, 0.12, 0.08]} />
        <meshStandardMaterial color="#243748" />
      </mesh>
    </group>
  </RigidBody>;
}

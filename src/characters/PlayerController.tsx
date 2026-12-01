import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export type PlayerInput = { forward: number; strafe: number };

export function PlayerController({ inputRef, yawRef, pitchRef }: {
  inputRef: MutableRefObject<PlayerInput>;
  yawRef: MutableRefObject<number>;
  pitchRef: MutableRefObject<number>;
}) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const keysRef = useRef(new Set<string>());
  const desiredCamera = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
        keysRef.current.add(key);
      }
    };
    const up = (event: KeyboardEvent) => keysRef.current.delete(event.key.toLowerCase());
    const clear = () => keysRef.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;
    const keys = keysRef.current;
    const keyboardForward = Number(keys.has("w") || keys.has("arrowup")) - Number(keys.has("s") || keys.has("arrowdown"));
    const keyboardStrafe = Number(keys.has("d") || keys.has("arrowright")) - Number(keys.has("a") || keys.has("arrowleft"));
    const forward = Math.max(-1, Math.min(1, keyboardForward + inputRef.current.forward));
    const strafe = Math.max(-1, Math.min(1, keyboardStrafe + inputRef.current.strafe));
    const length = Math.hypot(forward, strafe) || 1;
    const yaw = yawRef.current;
    const speed = 5.2;
    // Touch-stick horizontal input was arriving mirrored; invert only the strafe axis.
    const x = (Math.sin(yaw) * forward - Math.cos(yaw) * strafe) / length;
    const z = (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) / length;
    const velocity = body.linvel();
    body.setLinvel({ x: x * speed, y: velocity.y, z: z * speed }, true);

    // Keep the physics body upright, but rotate the visible character to face camera-forward.
    if (visualRef.current) visualRef.current.rotation.y = Math.PI - yaw;

    const position = body.translation();
    const distance = 7.2;
    const pitch = pitchRef.current;
    desiredCamera.current.set(
      position.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      position.y + 1.2 + Math.sin(pitch) * distance,
      position.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    lookTarget.current.set(position.x, position.y + 0.75, position.z);
    const smoothing = 1 - Math.exp(-6 * Math.min(delta, 0.05));
    state.camera.position.lerp(desiredCamera.current, smoothing);
    state.camera.lookAt(lookTarget.current);
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      position={[0, 1.35, 3]}
      enabledRotations={[false, false, false]}
      linearDamping={0.35}
      friction={0.8}
      ccd
    >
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
          <meshStandardMaterial color="#243748" roughness={0.8} />
        </mesh>
      </group>
    </RigidBody>
  );
}

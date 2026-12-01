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
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) {
        e.preventDefault(); keys.current.add(k);
      }
    };
    const onUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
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
    const k = keys.current;
    const forward = THREE.MathUtils.clamp(
      Number(k.has("w") || k.has("arrowup")) - Number(k.has("s") || k.has("arrowdown")) + inputRef.current.y, -1, 1
    );
    const strafe = THREE.MathUtils.clamp(
      Number(k.has("d") || k.has("arrowright")) - Number(k.has("a") || k.has("arrowleft")) + inputRef.current.x, -1, 1
    );
    const length = Math.hypot(forward, strafe);
    const f = length > 1 ? forward / length : forward;
    const s = length > 1 ? strafe / length : strafe;
    const yaw = yawRef.current;
    const moveX = Math.sin(yaw) * f + Math.cos(yaw) * s;
    const moveZ = -Math.cos(yaw) * f + Math.sin(yaw) * s;
    const velocity = body.linvel();
    body.setLinvel({ x: moveX * 5.2, y: velocity.y, z: moveZ * 5.2 }, true);

    // Character's local forward is -Z; this rotation makes it face camera-relative travel.
    if (visualRef.current && length > 0.08) {
      const moveAngle = Math.atan2(moveX, -moveZ);
      visualRef.current.rotation.y = -moveAngle;
    }

    const p = body.translation();
    const distance = 7.2;
    const pitch = pitchRef.current;
    cameraPosition.current.set(
      p.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      p.y + 1.2 + Math.sin(pitch) * distance,
      p.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    target.current.set(p.x, p.y + 0.75, p.z);
    const alpha = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    state.camera.position.lerp(cameraPosition.current, alpha);
    state.camera.lookAt(target.current);
  });

  return <RigidBody ref={bodyRef} colliders={false} position={[0,1.35,3]}
    enabledRotations={[false,false,false]} linearDamping={0.35} friction={0.8} ccd>
    <CapsuleCollider args={[0.48,0.34]} />
    <group ref={visualRef}>
      <mesh castShadow><capsuleGeometry args={[0.34,0.9,8,16]} /><meshStandardMaterial color="#d3a16d" roughness={0.72} /></mesh>
      <mesh castShadow position={[0,0.82,0]}><sphereGeometry args={[0.27,20,16]} /><meshStandardMaterial color="#c78f68" roughness={0.78} /></mesh>
      <mesh castShadow position={[0,0.42,-0.31]}><boxGeometry args={[0.42,0.12,0.08]} /><meshStandardMaterial color="#243748" /></mesh>
    </group>
  </RigidBody>;
}

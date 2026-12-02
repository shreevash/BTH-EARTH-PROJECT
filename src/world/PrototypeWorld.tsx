import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useMemo } from "react";
import * as THREE from "three";

function Building({ position, size, color, rows = 3 }: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  rows?: number;
}) {
  const [width, height, depth] = size;
  const columns = Math.max(2, Math.floor(width / 1.7));
  const windowMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#263b48", roughness: 0.36, metalness: 0.18, emissive: "#172832", emissiveIntensity: 0.12
  }), []);
  const wallMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.92 }), [color]);
  const trimMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d4c6ad", roughness: 0.85 }), []);

  return (
    <RigidBody type="fixed" colliders={false} position={position}>
      <CuboidCollider args={[width / 2, height / 2, depth / 2]} position={[0, height / 2, 0]} />
      <mesh castShadow receiveShadow position={[0, height / 2, 0]} material={wallMaterial}>
        <boxGeometry args={[width, height, depth]} />
      </mesh>
      <mesh castShadow position={[0, height + 0.12, 0]} material={trimMaterial}>
        <boxGeometry args={[width + 0.28, 0.24, depth + 0.28]} />
      </mesh>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: columns }, (_, column) => (
          <mesh key={`window-${row}-${column}`} position={[
            -width / 2 + (column + 0.5) * (width / columns),
            1.1 + row * 1.65,
            depth / 2 + 0.012
          ]} material={windowMaterial}>
            <boxGeometry args={[0.66, 0.92, 0.045]} />
          </mesh>
        ))
      )}
      <mesh position={[0, 1.05, depth / 2 + 0.035]} material={trimMaterial}>
        <boxGeometry args={[1.05, 2.05, 0.09]} />
      </mesh>
      <mesh position={[0, 1.05, depth / 2 + 0.09]} material={new THREE.MeshStandardMaterial({ color: "#49382e", roughness: 0.9 })}>
        <boxGeometry args={[0.72, 1.72, 0.045]} />
      </mesh>
    </RigidBody>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const leaves = useMemo(() => new THREE.MeshStandardMaterial({ color: "#456b4d", roughness: 1 }), []);
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4534", roughness: 1 }), []);
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 1.05, 0]} material={bark}>
        <cylinderGeometry args={[0.17, 0.25, 2.1, 7]} />
      </mesh>
      <mesh castShadow position={[0, 2.55, 0]} material={leaves}>
        <icosahedronGeometry args={[1.05, 1]} />
      </mesh>
      <mesh castShadow position={[-0.52, 2.28, 0.12]} material={leaves}>
        <icosahedronGeometry args={[0.68, 1]} />
      </mesh>
      <mesh castShadow position={[0.48, 2.2, -0.1]} material={leaves}>
        <icosahedronGeometry args={[0.72, 1]} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position }: { position: [number, number, number] }) {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#303c40", metalness: 0.72, roughness: 0.38 }), []);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e5c78f", emissive: "#b98b4e", emissiveIntensity: 0.55 }), []);
  return (
    <group position={position}>
      <mesh castShadow position={[0, 2.1, 0]} material={metal}><cylinderGeometry args={[0.055, 0.09, 4.2, 8]} /></mesh>
      <mesh castShadow position={[0, 4.2, 0]} material={metal}><boxGeometry args={[0.7, 0.08, 0.08]} /></mesh>
      <mesh castShadow position={[0.28, 4.08, 0]} material={glow}><boxGeometry args={[0.26, 0.18, 0.24]} /></mesh>
    </group>
  );
}

function ParkedCar({ position, color }: { position: [number, number, number]; color: string }) {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, metalness: 0.48, roughness: 0.38 }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#253a45", metalness: 0.25, roughness: 0.22 }), []);
  const rubber = useMemo(() => new THREE.MeshStandardMaterial({ color: "#171a1c", roughness: 1 }), []);
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.58, 0]} material={paint}><boxGeometry args={[1.9, 0.62, 3.7]} /></mesh>
      <mesh castShadow position={[0, 1.02, -0.18]} material={paint}><boxGeometry args={[1.55, 0.58, 1.75]} /></mesh>
      <mesh position={[0, 1.03, -0.18]} material={glass}><boxGeometry args={[1.58, 0.42, 1.8]} /></mesh>
      {[-1, 1].map((side) => [-1.15, 1.15].map((z) => (
        <mesh key={`${side}-${z}`} castShadow position={[side * 0.96, 0.38, z]} rotation={[0, 0, Math.PI / 2]} material={rubber}>
          <cylinderGeometry args={[0.34, 0.34, 0.16, 14]} />
        </mesh>
      )))}
    </group>
  );
}

function Plaza() {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b6ad9b", roughness: 0.94 }), []);
  const water = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6d9a9c", roughness: 0.22, metalness: 0.16 }), []);
  return (
    <group position={[0, 0.04, -34]}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} material={stone}><circleGeometry args={[10, 40]} /></mesh>
      <mesh position={[0, 0.34, 0]} material={stone}><cylinderGeometry args={[2.2, 2.45, 0.6, 32]} /></mesh>
      <mesh position={[0, 0.66, 0]} material={water}><cylinderGeometry args={[1.82, 1.82, 0.06, 32]} /></mesh>
      <mesh position={[0, 1.02, 0]} material={water}><sphereGeometry args={[0.28, 14, 10]} /></mesh>
      <mesh position={[0, 0.84, 0]}><torusGeometry args={[2.7, 0.08, 8, 36]} /><meshStandardMaterial color="#d8c39b" metalness={0.55} roughness={0.42} /></mesh>
    </group>
  );
}

export function PrototypeWorld() {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ color: "#697a6a", roughness: 1 }), []);
  const road = useMemo(() => new THREE.MeshStandardMaterial({ color: "#343b3d", roughness: 0.96 }), []);
  const pavement = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a69e8e", roughness: 0.95 }), []);
  const line = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8c99f", roughness: 0.9 }), []);

  return (
    <>
      <color attach="background" args={["#9bb6bf"]} />
      <fog attach="fog" args={["#9bb6bf", 55, 155]} />
      <hemisphereLight args={["#dceaf0", "#59664f", 1.35]} />
      <directionalLight position={[-28, 42, 20]} intensity={2.15} castShadow shadow-mapSize-width={1536} shadow-mapSize-height={1536} shadow-camera-far={120} shadow-camera-left={-42} shadow-camera-right={42} shadow-camera-top={42} shadow-camera-bottom={-42} />

      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[75, 0.25, 75]} position={[0, -0.25, 0]} />
        <mesh receiveShadow position={[0, -0.25, 0]} material={ground}><boxGeometry args={[150, 0.5, 150]} /></mesh>
      </RigidBody>

      <mesh receiveShadow position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} material={road}>
        <planeGeometry args={[12, 110]} />
      </mesh>
      {[-7.4, 7.4].map((x) => (
        <mesh key={x} receiveShadow position={[x, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={pavement}>
          <planeGeometry args={[2.8, 110]} />
        </mesh>
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[0, 0.035, 48 - i * 6]} rotation={[-Math.PI / 2, 0, 0]} material={line}>
          <planeGeometry args={[0.16, 2.7]} />
        </mesh>
      ))}

      <Building position={[-13, 0, -7]} size={[8, 8.5, 9]} color="#b9a58b" rows={4} />
      <Building position={[13, 0, -9]} size={[8, 10, 9]} color="#9b9b8d" rows={5} />
      <Building position={[-14, 0, -25]} size={[9, 7.2, 8]} color="#b7b09e" rows={3} />
      <Building position={[14, 0, -26]} size={[9, 8.2, 8]} color="#a98f7c" rows={4} />
      <Building position={[-14, 0, 13]} size={[8, 6.8, 8]} color="#9caa9f" rows={3} />
      <Building position={[14, 0, 13]} size={[8, 7.5, 8]} color="#c1b49c" rows={3} />

      <Tree position={[-8.5, 0, -2]} scale={1.1} />
      <Tree position={[8.5, 0, -1]} scale={0.95} />
      <Tree position={[-8.5, 0, -17]} scale={1.05} />
      <Tree position={[8.5, 0, -19]} scale={1.15} />
      <Tree position={[-8.6, 0, 18]} scale={0.9} />
      <Tree position={[8.6, 0, 18]} scale={1.1} />

      <StreetLamp position={[-7.1, 0, -11]} />
      <StreetLamp position={[7.1, 0, -11]} />
      <StreetLamp position={[-7.1, 0, 8]} />
      <StreetLamp position={[7.1, 0, 8]} />

      <ParkedCar position={[-5.4, 0, 3]} color="#526b78" />
      <ParkedCar position={[5.4, 0, -18]} color="#8a5140" />
      <Plaza />

      <group position={[0, 0, -34]}>
        <mesh position={[0, 2.6, 0]}><torusGeometry args={[3.2, 0.08, 10, 40]} /><meshStandardMaterial color="#e8c27e" emissive="#a67b3c" emissiveIntensity={0.6} /></mesh>
        <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.045, 0.045, 5.2, 8]} /><meshStandardMaterial color="#e8c27e" emissive="#a67b3c" emissiveIntensity={0.4} /></mesh>
      </group>
    </>
  );
}

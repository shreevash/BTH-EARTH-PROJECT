import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { DISTRICTS } from "../districts";
import { AIRPORT_RUNWAY_POSITION, AIRPORT_TERMINAL_POSITION, BEACH_PIER_POSITION, CIVIC_LANDMARK_POSITION, DISTRICT_BUILDING_OFFSETS, GATEWAY_SHORELINE, MAINLAND_SHORELINE, MARKET_STALL_POSITION, NATURE_LAKE_POSITION, NORTH_NECK_SHORELINE, PORT_LANDMARK_POSITION, SUBURB_LOOKOUT_POSITION, DISTRICT_BEACON_OFFSETS, WORLD_BRIDGE_SPANS, WORLD_LOCAL_ROADS, DISTRICT_CROSS_STREET_X_OFFSETS } from "../worldLayout";
import { DELIVERY_MISSION } from "../missions/deliveryMission";
import { DISTRICT_ROAD_PATHS } from "../roadNetwork";
import { useGameStore } from "../store";
import { AmbientLife } from "./AmbientLife";
import { WORLD_COLLECTIBLES } from "../collectibles";
import { CommunityNPCs } from "./CommunityNPCs";
import { SIDE_MISSIONS } from "../missions/sideMissions";

const OFFSETS: [number, number][] = [
  [-36, -36], [36, -36], [-36, 36], [36, 36],
  [-18, -46], [18, -46], [-18, 46], [18, 46],
];

function RoadSegment({ from, to, width = 11, color = "#303b41", marking = false }: {
  from: [number, number]; to: [number, number]; width?: number; color?: string; marking?: boolean;
}) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  return (
    <>
      <mesh
        position={[(from[0] + to[0]) / 2, 0.055, (from[1] + to[1]) / 2]}
        rotation={[0, Math.atan2(dx, dz), 0]}
        receiveShadow
      >
        <boxGeometry args={[width, 0.12, length]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      {marking && (
        <mesh position={[(from[0] + to[0]) / 2, 0.126, (from[1] + to[1]) / 2]}
          rotation={[0, Math.atan2(dx, dz), 0]}>
          <boxGeometry args={[0.22, 0.018, Math.max(0.1, length - 1)]} />
          <meshBasicMaterial color="#d9c99b" />
        </mesh>
      )}
    </>
  );
}

function Building({ x, z, width, depth, height, color }: {
  x: number; z: number; width: number; depth: number; height: number; color: string;
}) {
  return (
    <RigidBody type="fixed" colliders={false} position={[x, height / 2, z]}>
      <CuboidCollider args={[width / 2, height / 2, depth / 2]} />
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      <mesh position={[0, height * 0.28, depth / 2 + 0.012]}>
        <boxGeometry args={[width * 0.72, 0.16, 0.025]} />
        <meshStandardMaterial color="#d6d2c2" emissive="#20282c" />
      </mesh>
    </RigidBody>
  );
}

function DistrictBuildings({ districtId, districtIndex, center }: { districtId: string; districtIndex: number; center: [number, number] }) {
  const offsets = DISTRICT_BUILDING_OFFSETS[districtId] ?? OFFSETS;
  return (
    <>
      {offsets.map(([ox, oz], index) => {
        const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
        const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
        const height = districtIndex === 0
          ? 22 + ((index * 7) % 5) * 9
          : districtIndex === 2 ? 8 + ((index * 3) % 4) * 2 : 10 + ((districtIndex * 2 + index * 5) % 5) * 4;
        const palette = ["#a9a79b", "#8d9a9a", "#b7a58d", "#777f83", "#c1b69f"];
        return (
          <Building
            key={districtIndex + "-" + index}
            x={center[0] + ox}
            z={center[1] + oz}
            width={width}
            depth={depth}
            height={height}
            color={palette[(districtIndex + index) % palette.length]}
          />
        );
      })}
    </>
  );
}


function DistrictFacadeDetails() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const details = useMemo(() => {
    const items: Array<{ position: [number, number, number]; scale: [number, number, number] }> = [];
    DISTRICTS.forEach((district, districtIndex) => {
      const offsets = DISTRICT_BUILDING_OFFSETS[district.id] ?? OFFSETS;
      offsets.forEach(([ox, oz], index) => {
        const width = 13 + ((districtIndex * 3 + index) % 4) * 3;
        const depth = 12 + ((districtIndex + index * 2) % 3) * 3;
        const height = districtIndex === 0
          ? 22 + ((index * 7) % 5) * 9
          : districtIndex === 2 ? 8 + ((index * 3) % 4) * 2 : 10 + ((districtIndex * 2 + index * 5) % 5) * 4;
        const x = district.center[0] + ox;
        const z = district.center[1] + oz + depth / 2 + 0.085;
        const columns = Math.max(2, Math.floor(width / 5));
        const rows = Math.max(1, Math.floor((height - 2.5) / 3.5));
        for (let row = 0; row < rows; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            const spacing = width / (columns + 1);
            items.push({
              position: [x - width / 2 + spacing * (column + 1), 3.1 + row * 3.5, z],
              scale: [1.45, 1.35, 0.09],
            });
          }
        }
        items.push({ position: [x, 1.22, z + 0.012], scale: [1.8, 2.35, 0.12] });
      });
    });
    return items;
  }, []);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#344d56",
    roughness: 0.62,
    metalness: 0.12,
    emissive: "#172a30",
    emissiveIntensity: 0.18,
  }), []);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const object = new THREE.Object3D();
    details.forEach((detail, index) => {
      object.position.set(...detail.position);
      object.scale.set(...detail.scale);
      object.updateMatrix();
      mesh.current!.setMatrixAt(index, object.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [details]);

  return <instancedMesh ref={mesh} args={[geometry, material, details.length]} frustumCulled={false} />;
}


function DistrictStreetDetails() {
  const sidewalks = useRef<THREE.InstancedMesh>(null);
  const lampPosts = useRef<THREE.InstancedMesh>(null);
  const lampHeads = useRef<THREE.InstancedMesh>(null);
  const layout = useMemo(() => {
    const paths: Array<{ position: [number, number, number]; scale: [number, number, number]; rotationY: number }> = [];
    const posts: Array<[number, number, number]> = [];
    const heads: Array<[number, number, number]> = [];
    DISTRICTS.forEach((district) => {
      const [x, z] = district.center;
      paths.push(
        { position: [x, 0.075, z - 5.8], scale: [2.4, 0.15, 108], rotationY: Math.PI / 2 },
        { position: [x, 0.075, z + 5.8], scale: [2.4, 0.15, 108], rotationY: Math.PI / 2 },
        { position: [x - 5.8, 0.075, z], scale: [2.4, 0.15, 108], rotationY: 0 },
        { position: [x + 5.8, 0.075, z], scale: [2.4, 0.15, 108], rotationY: 0 },
      );
      const lampPositions: Array<[number, number, number]> = [
        [x - 44, 0, z - 7], [x + 44, 0, z + 7],
        [x - 7, 0, z - 44], [x + 7, 0, z + 44],
      ];
      lampPositions.forEach(([lx, , lz]) => {
        posts.push([lx, 2.55, lz]);
        heads.push([lx, 5.15, lz]);
      });
    });
    return { paths, posts, heads };
  }, []);
  const boxGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const sidewalkMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a7a398", roughness: 0.96 }), []);
  const postMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#39464a", metalness: 0.58, roughness: 0.48 }), []);
  const headMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d5c69f", emissive: "#9c8050", emissiveIntensity: 0.12, roughness: 0.65 }), []);

  useLayoutEffect(() => {
    const object = new THREE.Object3D();
    if (sidewalks.current) {
      layout.paths.forEach((item, index) => {
        object.position.set(...item.position);
        object.scale.set(...item.scale);
        object.rotation.set(0, item.rotationY, 0);
        object.updateMatrix();
        sidewalks.current!.setMatrixAt(index, object.matrix);
      });
      sidewalks.current.instanceMatrix.needsUpdate = true;
    }
    object.rotation.set(0, 0, 0);
    object.scale.set(1, 1, 1);
    if (lampPosts.current) {
      layout.posts.forEach((position, index) => {
        object.position.set(...position);
        object.scale.set(0.16, 5.1, 0.16);
        object.updateMatrix();
        lampPosts.current!.setMatrixAt(index, object.matrix);
      });
      lampPosts.current.instanceMatrix.needsUpdate = true;
    }
    if (lampHeads.current) {
      layout.heads.forEach((position, index) => {
        object.position.set(...position);
        object.scale.set(0.78, 0.34, 0.58);
        object.updateMatrix();
        lampHeads.current!.setMatrixAt(index, object.matrix);
      });
      lampHeads.current.instanceMatrix.needsUpdate = true;
    }
  }, [layout]);

  return (
    <>
      <instancedMesh ref={sidewalks} args={[boxGeometry, sidewalkMaterial, layout.paths.length]} receiveShadow />
      <instancedMesh ref={lampPosts} args={[boxGeometry, postMaterial, layout.posts.length]} />
      <instancedMesh ref={lampHeads} args={[boxGeometry, headMaterial, layout.heads.length]} />
    </>
  );
}


function DistrictLandmarks() {
  const benchSeats = useRef<THREE.InstancedMesh>(null);
  const benchBacks = useRef<THREE.InstancedMesh>(null);
  const benchLegs = useRef<THREE.InstancedMesh>(null);
  const treeTrunks = useRef<THREE.InstancedMesh>(null);
  const treeCanopies = useRef<THREE.InstancedMesh>(null);
  const layout = useMemo(() => {
    const seats: Array<[number, number, number]> = [];
    const backs: Array<[number, number, number]> = [];
    const legs: Array<[number, number, number]> = [];
    const trunks: Array<[number, number, number]> = [];
    const canopies: Array<[number, number, number]> = [];
    DISTRICTS.forEach((district, index) => {
      const [x, z] = district.center;
      const benchSpots: Array<[number, number]> = [
        [x - 20, z + 20], [x + 20, z - 20],
      ];
      benchSpots.forEach(([bx, bz]) => {
        seats.push([bx, 0.62, bz]);
        backs.push([bx, 1.12, bz - 0.48]);
        legs.push([bx - 0.72, 0.3, bz], [bx + 0.72, 0.3, bz]);
      });
      const treeSpots: Array<[number, number]> = index === 1
        ? [[x - 25, z - 24], [x + 27, z - 26]]
        : index === 2 || index === 4 || index === 5
          ? [[x - 25, z + 24], [x + 26, z + 25], [x - 28, z - 25]]
          : [[x - 26, z + 25]];
      treeSpots.forEach(([tx, tz]) => {
        trunks.push([tx, 2.3, tz]);
        canopies.push([tx, 5.1, tz]);
      });
    });
    return { seats, backs, legs, trunks, canopies };
  }, []);
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const trunkGeometry = useMemo(() => new THREE.CylinderGeometry(0.2, 0.3, 1, 6), []);
  const canopyGeometry = useMemo(() => new THREE.SphereGeometry(1, 7, 5), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#74583f", roughness: 0.94 }), []);
  const seatMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a6849", roughness: 0.9 }), []);
  const legMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3d4948", metalness: 0.3, roughness: 0.7 }), []);
  const leafMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#527c55", roughness: 1 }), []);

  useLayoutEffect(() => {
    const object = new THREE.Object3D();
    const apply = (ref: RefObject<THREE.InstancedMesh | null>, positions: Array<[number, number, number]>, scale: [number, number, number]) => {
      if (!ref.current) return;
      positions.forEach((position, index) => {
        object.position.set(...position);
        object.scale.set(...scale);
        object.rotation.set(0, 0, 0);
        object.updateMatrix();
        ref.current!.setMatrixAt(index, object.matrix);
      });
      ref.current.instanceMatrix.needsUpdate = true;
    };
    apply(benchSeats, layout.seats, [2.0, 0.16, 0.62]);
    apply(benchBacks, layout.backs, [2.0, 0.92, 0.16]);
    apply(benchLegs, layout.legs, [0.14, 0.62, 0.14]);
    apply(treeTrunks, layout.trunks, [1, 4.6, 1]);
    apply(treeCanopies, layout.canopies, [3.0, 3.4, 3.0]);
  }, [layout]);

  return (
    <>
      <instancedMesh ref={benchSeats} args={[box, seatMaterial, layout.seats.length]} />
      <instancedMesh ref={benchBacks} args={[box, seatMaterial, layout.backs.length]} />
      <instancedMesh ref={benchLegs} args={[box, legMaterial, layout.legs.length]} />
      <instancedMesh ref={treeTrunks} args={[trunkGeometry, wood, layout.trunks.length]} />
      <instancedMesh ref={treeCanopies} args={[canopyGeometry, leafMaterial, layout.canopies.length]} />
      <group position={[CIVIC_LANDMARK_POSITION[0], 0, CIVIC_LANDMARK_POSITION[1]]}>
        <mesh position={[0, 0.18, 28]}>
          <cylinderGeometry args={[8.5, 9.2, 0.36, 20]} />
          <meshStandardMaterial color="#b8b5a8" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.4, 28]}>
          <cylinderGeometry args={[6.8, 6.8, 0.12, 20]} />
          <meshStandardMaterial color="#6e9c9b" roughness={0.25} metalness={0.12} />
        </mesh>
        <mesh position={[0, 1.35, 28]}>
          <cylinderGeometry args={[0.7, 1.0, 1.8, 8]} />
          <meshStandardMaterial color="#c2ad83" roughness={0.72} />
        </mesh>
      </group>
      <group position={[BEACH_PIER_POSITION[0], 0, BEACH_PIER_POSITION[1] - 43]}>
        <mesh position={[0, 0.13, 43]}>
          <boxGeometry args={[34, 0.26, 18]} />
          <meshStandardMaterial color="#94734f" roughness={0.94} />
        </mesh>
        {[-15, 15].map((x) => [-5, 5].map((z) => (
          <mesh key={x + ":" + z} position={[x, 1.15, 43 + z]}>
            <cylinderGeometry args={[0.18, 0.22, 2.1, 6]} />
            <meshStandardMaterial color="#6b5943" roughness={0.95} />
          </mesh>
        )))}
        {[-15, 15].map((x) => (
          <mesh key={x} position={[x, 2.15, 43]}>
            <boxGeometry args={[0.2, 0.16, 18]} />
            <meshStandardMaterial color="#6b5943" roughness={0.95} />
          </mesh>
        ))}
      </group>
      <group position={[PORT_LANDMARK_POSITION[0], 0, PORT_LANDMARK_POSITION[1]]}>
        {[-20, 0, 20].map((x, index) => (
          <mesh key={x} position={[x, 2.1 + (index % 2) * 2.5, 24]}>
            <boxGeometry args={[13, 4.2, 8]} />
            <meshStandardMaterial color={index === 1 ? "#8b6852" : "#657c80"} roughness={0.86} metalness={0.12} />
          </mesh>
        ))}
        <mesh position={[0, 8, 24]}>
          <boxGeometry args={[54, 0.8, 1.2]} />
          <meshStandardMaterial color="#59666a" metalness={0.48} roughness={0.62} />
        </mesh>
        {[-25, 25].map((x) => (
          <mesh key={x} position={[x, 4, 24]}>
            <boxGeometry args={[0.8, 8, 1.2]} />
            <meshStandardMaterial color="#59666a" metalness={0.48} roughness={0.62} />
          </mesh>
        ))}
      </group>
      <group position={[SUBURB_LOOKOUT_POSITION[0], 0, SUBURB_LOOKOUT_POSITION[1]]}>
        <mesh position={[0, 0.45, 22]}>
          <boxGeometry args={[28, 0.9, 22]} />
          <meshStandardMaterial color="#927657" roughness={0.9} />
        </mesh>
        {[-12, 12].map((x) => [-8, 8].map((z) => (
          <mesh key={x + ":" + z} position={[x, 1.7, 22 + z]}>
            <cylinderGeometry args={[0.16, 0.2, 2.5, 6]} />
            <meshStandardMaterial color="#65513e" roughness={0.95} />
          </mesh>
        )))}
      </group>
      <group position={[NATURE_LAKE_POSITION[0], 0, NATURE_LAKE_POSITION[1]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 20]}>
          <circleGeometry args={[13, 28]} />
          <meshStandardMaterial color="#477f83" roughness={0.24} metalness={0.08} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 20]}>
          <ringGeometry args={[13, 15.5, 28]} />
          <meshStandardMaterial color="#b2a27b" roughness={0.98} />
        </mesh>
      </group>
      <group position={[AIRPORT_TERMINAL_POSITION[0], 0, AIRPORT_TERMINAL_POSITION[1] - 20]}>
        <mesh position={[0, 4.4, 20]}>
          <boxGeometry args={[30, 0.5, 18]} />
          <meshStandardMaterial color="#aeb9bb" roughness={0.75} metalness={0.12} />
        </mesh>
        {[-13, 13].map((x) => [-7, 7].map((z) => (
          <mesh key={x + ":" + z} position={[x, 2.2, 20 + z]}>
            <boxGeometry args={[0.5, 4.4, 0.5]} />
            <meshStandardMaterial color="#7d898d" metalness={0.2} roughness={0.75} />
          </mesh>
        )))}
      </group>
    </>
  );
}

function Beacon({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[2.1, 2.8, 0.36, 16]} />
        <meshStandardMaterial color="#26373a" roughness={0.65} />
      </mesh>
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.19, 0.28, 4.2, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.32} />
      </mesh>
      <mesh position={[0, 4.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.15, 8, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
}

function MissionMarker({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[2.8, 3.8, 28]} />
        <meshBasicMaterial color={color} side={2} />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 4, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[0, 4.25, 0]}>
        <octahedronGeometry args={[0.65, 0]} />
        <meshStandardMaterial color="#f5e2b6" emissive={color} emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

function CollectibleMarker({ position }: { position: [number, number] }) {
  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[1.3, 2.1, 20]} />
        <meshBasicMaterial color="#f0c477" transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 1.45, 0]} rotation={[0, Math.PI / 4, Math.PI / 4]} castShadow>
        <octahedronGeometry args={[0.82, 0]} />
        <meshStandardMaterial color="#e8c27c" emissive="#9c7138" emissiveIntensity={0.48} metalness={0.28} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.12, 0.28, 0.55, 8]} />
        <meshStandardMaterial color="#6f654f" roughness={0.9} />
      </mesh>
    </group>
  );
}

function NatureTrees() {
  const trees: [number, number, number][] = [];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      trees.push([-900 + col * 15 + (row % 2) * 5, -700 + row * 15, 0.8 + ((row + col) % 3) * 0.15]);
    }
  }
  return (
    <group>
      {trees.map(([x, z, scale], index) => (
        <group key={index} position={[x, 0, z]} scale={scale}>
          <mesh position={[0, 2, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.48, 4, 7]} />
            <meshStandardMaterial color="#77634f" roughness={1} />
          </mesh>
          <mesh position={[0, 4.4, 0]} castShadow>
            <coneGeometry args={[2.4, 5, 7]} />
            <meshStandardMaterial color="#4b7553" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}


function MarketStall() {
  return (
    <group position={[MARKET_STALL_POSITION[0], 0, MARKET_STALL_POSITION[1]]}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <boxGeometry args={[5.8, 1.25, 2.2]} />
        <meshStandardMaterial color="#79583e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.42, 0]} castShadow>
        <boxGeometry args={[6.4, 0.16, 2.7]} />
        <meshStandardMaterial color="#c4a274" roughness={0.86} />
      </mesh>
      {[-2.65, 2.65].map((x) => [-1.05, 1.05].map((z) => (
        <mesh key={x + ":" + z} position={[x, 2.25, z]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 1.65, 6]} />
          <meshStandardMaterial color="#5e4938" roughness={1} />
        </mesh>
      )))}
      <mesh position={[0, 3.12, 0]} castShadow>
        <boxGeometry args={[6.8, 0.22, 3]} />
        <meshStandardMaterial color="#9a6848" roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.28, 1.53]}>
        <boxGeometry args={[2.8, 0.58, 0.08]} />
        <meshStandardMaterial color="#e4c58e" roughness={0.85} />
      </mesh>
    </group>
  );
}

function CoastalLandmass({ points, color }: { points: [number, number][]; color: string }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], -points[0][1]);
    points.slice(1).forEach(([x, z]) => shape.lineTo(x, -z));
    shape.closePath();
    const result = new THREE.ShapeGeometry(shape, 2);
    result.rotateX(-Math.PI / 2);
    return result;
  }, [points]);
  return (
    <RigidBody type="fixed" colliders="trimesh">
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial color={color} roughness={0.98} side={THREE.DoubleSide} />
      </mesh>
    </RigidBody>
  );
}

function BridgeSegment({ from, to, width }: { from: [number, number]; to: [number, number]; width: number }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const midX = (from[0] + to[0]) / 2;
  const midZ = (from[1] + to[1]) / 2;
  const postCount = Math.max(2, Math.floor(length / 18));
  return (
    <RigidBody type="fixed" colliders={false} position={[midX, 0.02, midZ]} rotation={[0, yaw, 0]}>
      <CuboidCollider args={[width / 2, 0.06, length / 2]} friction={0.9} />
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[width, 0.08, length]} />
        <meshStandardMaterial color="#4b5558" roughness={0.88} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (width / 2 - 0.28), 0.72, 0]}>
          <mesh>
            <boxGeometry args={[0.32, 1.25, length]} />
            <meshStandardMaterial color="#6e7778" metalness={0.42} roughness={0.64} />
          </mesh>
          {Array.from({ length: postCount + 1 }, (_, index) => (
            <mesh key={index} position={[0, -0.28, -length / 2 + index * (length / postCount)]}>
              <boxGeometry args={[0.42, 1.55, 0.42]} />
              <meshStandardMaterial color="#596568" metalness={0.35} roughness={0.68} />
            </mesh>
          ))}
        </group>
      ))}
    </RigidBody>
  );
}

export function BlockoutWorld() {
  const deliveryMissionStatus = useGameStore((state) => state.deliveryMissionStatus);
  const collectedCollectibles = useGameStore((state) => state.collectedCollectibles);
  const activeSideMissionId = useGameStore((state) => state.activeSideMissionId);
  const completedSideMissionIds = useGameStore((state) => state.completedSideMissionIds);
  return (
    <group>
      <color attach="background" args={["#8eb1b8"]} />
      <fog attach="fog" args={["#a7bec0", 650, 2100]} />
      <ambientLight intensity={0.72} />
      <hemisphereLight args={["#d7e9ee", "#53634f", 0.72]} />
      <directionalLight position={[-90, 130, 70]} intensity={1.7} castShadow
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-280} shadow-camera-right={280}
        shadow-camera-top={280} shadow-camera-bottom={-280} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[100, -0.55, 120]}>
        <planeGeometry args={[3600, 3600]} />
        <meshStandardMaterial color="#2c7986" roughness={0.32} metalness={0.05} />
      </mesh>
      <CoastalLandmass points={MAINLAND_SHORELINE} color="#829276" />
      <CoastalLandmass points={NORTH_NECK_SHORELINE} color="#829276" />
      <CoastalLandmass points={GATEWAY_SHORELINE} color="#89977b" />

      {DISTRICTS.map((district) => (
        <mesh key={"district-ring-" + district.id} rotation={[-Math.PI / 2, 0, 0]}
          position={[district.center[0], 0.012, district.center[1]]}>
          <ringGeometry args={[49, 51, 56]} />
          <meshBasicMaterial color={district.color} transparent opacity={0.8} />
        </mesh>
      ))}

      {DISTRICT_ROAD_PATHS.map((route) => route.points.slice(1).map((point, index) => (
        <RoadSegment
          key={"road-" + route.id + "-" + index}
          from={route.points[index]} to={point} width={route.width} color="#303c40" marking
        />
      )))}
      {WORLD_BRIDGE_SPANS.map((span) => span.points.slice(1).map((point, index) => (
        <BridgeSegment key={span.id + "-" + index} from={span.points[index]} to={point} width={span.width} />
      )))}
      {WORLD_LOCAL_ROADS.map((route) => route.points.slice(1).map((point, index) => (
        <RoadSegment
          key={route.id + "-" + index}
          from={route.points[index]} to={point} width={route.width} color="#465257"
        />
      )))}

      {WORLD_COLLECTIBLES.filter((item) => !collectedCollectibles.includes(item.id)).map((item) => (
        <CollectibleMarker key={item.id} position={item.position} />
      ))}

      {deliveryMissionStatus === "available" && (
        <MissionMarker position={[DELIVERY_MISSION.pickup[0], 0, DELIVERY_MISSION.pickup[1]]} color="#e6b978" />
      )}
      {deliveryMissionStatus === "active" && (
        <MissionMarker position={[DELIVERY_MISSION.destination[0], 0, DELIVERY_MISSION.destination[1]]} color="#73c8cf" />
      )}
      {(activeSideMissionId ? SIDE_MISSIONS.filter((mission) => mission.id === activeSideMissionId) : SIDE_MISSIONS.filter((mission) => !completedSideMissionIds.includes(mission.id))).map((mission) => {
        const active = activeSideMissionId === mission.id;
        const marker = active ? mission.destination : mission.start;
        return <MissionMarker key={mission.id} position={[marker[0], 0, marker[1]]} color={active ? "#79c9d2" : mission.color} />;
      })}

      {DISTRICTS.map((district, index) => (
        <group key={district.id}>
          <RoadSegment from={[district.center[0] - 54, district.center[1]]} to={[district.center[0] + 54, district.center[1]]} width={8} />
          <RoadSegment
            from={[district.center[0] + (DISTRICT_CROSS_STREET_X_OFFSETS[district.id] ?? 0), district.center[1] - 54]}
            to={[district.center[0] + (DISTRICT_CROSS_STREET_X_OFFSETS[district.id] ?? 0), district.center[1] + 54]}
            width={8}
          />
          <DistrictBuildings districtId={district.id} districtIndex={index} center={district.center} />
          <Beacon position={[
            district.center[0] + (DISTRICT_BEACON_OFFSETS[district.id]?.[0] ?? 0),
            0,
            district.center[1] + (DISTRICT_BEACON_OFFSETS[district.id]?.[1] ?? 0),
          ]} color={district.color} />
        </group>
      ))}
      <DistrictFacadeDetails />
      <DistrictStreetDetails />
      <DistrictLandmarks />

      <NatureTrees />
      <CommunityNPCs />
      <MarketStall />
      <AmbientLife />
      <group position={[CIVIC_LANDMARK_POSITION[0] + 30, 0, CIVIC_LANDMARK_POSITION[1] - 30]}>
        <mesh position={[0, 6, 0]} castShadow>
          <cylinderGeometry args={[8, 10, 12, 8]} />
          <meshStandardMaterial color="#b69a72" roughness={0.8} />
        </mesh>
        <mesh position={[0, 12.4, 0]}>
          <coneGeometry args={[7, 2, 8]} />
          <meshStandardMaterial color="#d2bb8d" />
        </mesh>
      </group>
      <mesh position={[AIRPORT_RUNWAY_POSITION[0], 0.04, AIRPORT_RUNWAY_POSITION[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 180]} />
        <meshStandardMaterial color="#414b50" roughness={0.95} />
      </mesh>
      <mesh position={[AIRPORT_RUNWAY_POSITION[0], 0.07, AIRPORT_RUNWAY_POSITION[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 180]} />
        <meshBasicMaterial color="#d8d3bd" />
      </mesh>
    </group>
  );
}

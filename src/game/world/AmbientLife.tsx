import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { DISTRICTS } from "../districts";
import { DISTRICT_ROAD_PATHS } from "../roadNetwork";

interface PedestrianProps {
  center: [number, number];
  phase: number;
  lane: number;
  color: string;
}

function Pedestrian({ center, phase, lane, color }: PedestrianProps) {
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    // Walk along the existing sidewalk instead of looping across the road.
    const progress = (clock.elapsedTime * 0.035 + phase) % 2;
    const alpha = progress <= 1 ? progress : 2 - progress;
    const direction = progress <= 1 ? 1 : -1;
    group.position.set(center[0] - 42 + alpha * 84, 0, center[1] + lane);
    group.rotation.y = direction > 0 ? Math.PI / 2 : -Math.PI / 2;
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 0.58, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.62, 3, 7]} />
        <meshStandardMaterial color={color} roughness={0.94} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <sphereGeometry args={[0.18, 8, 7]} />
        <meshStandardMaterial color="#b88766" roughness={0.92} />
      </mesh>
    </group>
  );
}

interface TrafficCarProps {
  path: [number, number][];
  phase: number;
  color: string;
}

function TrafficCar({ path, phase, color }: TrafficCarProps) {
  const ref = useRef<Group>(null);
  const segments = path.slice(1).map((point, index) => {
    const from = path[index];
    const dx = point[0] - from[0];
    const dz = point[1] - from[1];
    return { from, dx, dz, length: Math.hypot(dx, dz) };
  });
  const totalLength = segments.reduce((sum, segment) => sum + segment.length, 0);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group || totalLength <= 0) return;
    const travel = (clock.elapsedTime * 0.025 + phase) % 2;
    const alpha = travel <= 1 ? travel : 2 - travel;
    const direction = travel <= 1 ? 1 : -1;
    let remaining = alpha * totalLength;
    let selected = segments[segments.length - 1];
    let segmentAlpha = 1;
    for (const segment of segments) {
      if (remaining <= segment.length) {
        selected = segment;
        segmentAlpha = segment.length > 0 ? remaining / segment.length : 0;
        break;
      }
      remaining -= segment.length;
    }
    group.position.set(
      selected.from[0] + selected.dx * segmentAlpha,
      0.42,
      selected.from[1] + selected.dz * segmentAlpha,
    );
    group.rotation.y = Math.atan2(selected.dx * direction, selected.dz * direction);
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <boxGeometry args={[1.8, 0.48, 3.5]} />
        <meshStandardMaterial color={color} roughness={0.72} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.56, -0.18]} castShadow>
        <boxGeometry args={[1.42, 0.55, 1.72]} />
        <meshStandardMaterial color="#71868a" roughness={0.35} metalness={0.12} />
      </mesh>
      {[-1, 1].map((side) => [-1.05, 1.05].map((z) => (
        <mesh key={side + ":" + z} position={[side * 0.91, -0.02, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.29, 0.29, 0.16, 8]} />
          <meshStandardMaterial color="#20272a" roughness={0.98} />
        </mesh>
      )))}
      <mesh position={[-0.58, 0.19, -1.77]}>
        <boxGeometry args={[0.24, 0.12, 0.04]} />
        <meshStandardMaterial color="#f1d8a0" emissive="#b99c5d" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0.58, 0.19, -1.77]}>
        <boxGeometry args={[0.24, 0.12, 0.04]} />
        <meshStandardMaterial color="#f1d8a0" emissive="#b99c5d" emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
}

const PEDESTRIAN_COLORS = ["#9c6f56", "#566f83", "#a38a62", "#687b63", "#8b657c", "#c1b9a7"];
const TRAFFIC_COLORS = ["#b76f4c", "#647d85", "#c1b27e", "#596d5c", "#8b6c83", "#a5a9a5"];

export function AmbientLife() {
  const routes = DISTRICT_ROAD_PATHS;

  return (
    <group>
      {DISTRICTS.flatMap((district, districtIndex) =>
        [0, 1].map((personIndex) => (
          <Pedestrian
            key={district.id + "-ped-" + personIndex}
            center={district.center}
            phase={districtIndex * 1.7 + personIndex * Math.PI}
            lane={personIndex === 0 ? -5.8 : 5.8}
            color={PEDESTRIAN_COLORS[(districtIndex + personIndex) % PEDESTRIAN_COLORS.length]}
          />
        )),
      )}
      {routes.map((route, index) => (
        <TrafficCar
          key={"traffic-" + index}
          path={route.points}
          phase={index * 0.23}
          color={TRAFFIC_COLORS[index % TRAFFIC_COLORS.length]}
        />
      ))}
    </group>
  );
}

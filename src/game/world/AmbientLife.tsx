import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { DISTRICT_PEDESTRIAN_PATHS } from "../worldLayout";
import { DISTRICT_ROAD_PATHS } from "../roadNetwork";

interface PedestrianProps {
  path: [[number, number], [number, number]];
  phase: number;
  lane: number;
  color: string;
}

function Pedestrian({ path, phase, color }: PedestrianProps) {
  const [start, end] = path;
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const ref = useRef<Group>(null);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    // Walk along the existing sidewalk instead of looping across the road.
    const progress = (clock.elapsedTime * 0.035 + phase) % 2;
    const alpha = progress <= 1 ? progress : 2 - progress;
    const direction = progress <= 1 ? 1 : -1;
    group.position.set(start[0] + dx * alpha, 0, start[1] + dz * alpha);
    group.rotation.y = Math.atan2(dx * direction, dz * direction);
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

  useFrame(({ clock }, frameDelta) => {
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
    const targetYaw = Math.atan2(selected.dx * direction, selected.dz * direction);
    const yawDelta = Math.atan2(Math.sin(targetYaw - group.rotation.y), Math.cos(targetYaw - group.rotation.y));
    group.rotation.y += yawDelta * (1 - Math.exp(-8 * Math.min(frameDelta, 0.05)));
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
      {DISTRICT_PEDESTRIAN_PATHS.flatMap((route, routeIndex) =>
        [0, 1].map((personIndex) => (
          <Pedestrian
            key={route.id + "-ped-" + personIndex}
            path={route.points}
            phase={routeIndex * 1.7 + personIndex * Math.PI}
            color={PEDESTRIAN_COLORS[(routeIndex + personIndex) % PEDESTRIAN_COLORS.length]}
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

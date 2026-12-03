import { CuboidCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import { Vector3 } from "three";
import type { GameInput } from "../controls/input";
import type { VehiclePose } from "./vehicleTypes";
import { useGameStore } from "../store";
import { DELIVERY_MISSION, getDeliveryMissionInteraction } from "../missions/deliveryMission";
import { VEHICLE_SPAWN, VEHICLE_SPAWN_DIRECTION } from "../worldLayout";

const VEHICLE_SPAWN_YAW = Math.atan2(-VEHICLE_SPAWN_DIRECTION[0], -VEHICLE_SPAWN_DIRECTION[1]);


interface VehicleControllerProps {
  inputRef: MutableRefObject<GameInput>;
  cameraYawRef: MutableRefObject<number>;
  cameraPitchRef: MutableRefObject<number>;
  poseRef: MutableRefObject<VehiclePose>;
  paused: boolean;
}

export function VehicleController({
  inputRef, cameraYawRef, cameraPitchRef, poseRef, paused,
}: VehicleControllerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const camera = useThree((state) => state.camera);
  const vehicleYaw = useRef(VEHICLE_SPAWN_YAW);
  const wasDriving = useRef(false);
  const telemetryElapsed = useRef(0);
  const lastSpeedKmh = useRef(-1);
  const automaticGear = useRef(1);
  const forward = useRef(new Vector3());
  const desiredCamera = useRef(new Vector3());
  const lookTarget = useRef(new Vector3());

  useFrame((_, frameDelta) => {
    const body = bodyRef.current;
    if (!body || paused) return;
    const delta = Math.min(frameDelta, 0.05);
    const position = body.translation();
    const velocity = body.linvel();
    const store = useGameStore.getState();
    if (position.y < -2) {
      body.setTranslation({ x: VEHICLE_SPAWN[0], y: 0.72, z: VEHICLE_SPAWN[1] }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      vehicleYaw.current = VEHICLE_SPAWN_YAW;
      body.setRotation({
        x: 0,
        y: Math.sin(VEHICLE_SPAWN_YAW / 2),
        z: 0,
        w: Math.cos(VEHICLE_SPAWN_YAW / 2),
      }, true);
      poseRef.current = { x: VEHICLE_SPAWN[0], z: VEHICLE_SPAWN[1], yaw: VEHICLE_SPAWN_YAW };
      cameraYawRef.current = 0;
      store.setVehicleSpeed(0);
      store.setVehicleGear("D1");
      automaticGear.current = 1;
      lastSpeedKmh.current = 0;
      if (store.isDriving) store.setDriving(false);
      return;
    }
    poseRef.current = { x: position.x, z: position.z, yaw: vehicleYaw.current };
    const driving = store.isDriving;
    if (driving) {
      store.setPlayerPosition(position.x, position.z);
      const missionAction = getDeliveryMissionInteraction(store.deliveryMissionStatus, position.x, position.z);
      if (store.nearbyMissionAction !== missionAction) store.setNearbyMissionAction(missionAction);
      if (inputRef.current.interactPressed && missionAction === "start") {
        store.setDeliveryMissionStatus("active");
        inputRef.current.interactPressed = false;
      } else if (inputRef.current.interactPressed && missionAction === "complete") {
        store.setDeliveryMissionStatus("completed");
        store.addCredits(DELIVERY_MISSION.rewardCredits);
        inputRef.current.interactPressed = false;
      }
    }
    if (driving && !wasDriving.current) {
      vehicleYaw.current = poseRef.current.yaw;
      cameraYawRef.current = 0;
      wasDriving.current = true;
    }
    if (!driving) {
      wasDriving.current = false;
      automaticGear.current = 1;
      store.setVehicleGear("D1");
      if (lastSpeedKmh.current !== 0) {
        store.setVehicleSpeed(0);
        lastSpeedKmh.current = 0;
      }
      return;
    }

    const input = inputRef.current;
    const projectedSpeed = velocity.x * -Math.sin(vehicleYaw.current) + velocity.z * -Math.cos(vehicleYaw.current);
    const steeringAuthority = Math.min(1, Math.abs(projectedSpeed) / 3.5);
    const steeringRate = 1.2 / (1 + Math.abs(projectedSpeed) * 0.035);
    vehicleYaw.current -= input.moveX * delta * steeringRate * steeringAuthority * (projectedSpeed < -0.2 ? -1 : 1);

    forward.current.set(-Math.sin(vehicleYaw.current), 0, -Math.cos(vehicleYaw.current));
    // 2.5x speed tuning: 135 km/h standard top speed, up to 198 km/h with boost.
    const targetSpeed = input.brake
      ? 0
      : input.moveY > 0
        ? (input.sprint ? 55 : 37.5) * Math.min(1, input.moveY)
        : input.moveY < 0
          ? -15 * Math.abs(input.moveY)
          : 0;
    const response = input.brake ? 16 : Math.abs(input.moveY) > 0.01 ? 6.5 : 2.8;
    const blend = 1 - Math.exp(-response * delta);
    const currentSpeed = velocity.x * forward.current.x + velocity.z * forward.current.z;
    const speed = currentSpeed + (targetSpeed - currentSpeed) * blend;

    body.setLinvel({
      x: forward.current.x * speed,
      y: velocity.y,
      z: forward.current.z * speed,
    }, true);
    body.setRotation({
      x: 0,
      y: Math.sin(vehicleYaw.current / 2),
      z: 0,
      w: Math.cos(vehicleYaw.current / 2),
    }, true);

    telemetryElapsed.current += delta;
    const speedKmh = Math.round(Math.hypot(velocity.x, velocity.z) * 3.6);
    // Six-speed automatic gearbox with hysteresis to prevent rapid gear hunting.
    if (projectedSpeed < -0.5) {
      store.setVehicleGear("R");
    } else {
      const upshiftAt = [22, 45, 72, 101, 128];
      const downshiftAt = [14, 36, 61, 89, 115];
      while (automaticGear.current < 6 && speedKmh >= upshiftAt[automaticGear.current - 1]) automaticGear.current += 1;
      while (automaticGear.current > 1 && speedKmh < downshiftAt[automaticGear.current - 2]) automaticGear.current -= 1;
      store.setVehicleGear(`D${automaticGear.current}`);
    }
    if (telemetryElapsed.current >= 0.12 && Math.abs(speedKmh - lastSpeedKmh.current) >= 1) {
      store.setVehicleSpeed(speedKmh);
      lastSpeedKmh.current = speedKmh;
      telemetryElapsed.current = 0;
    }

    poseRef.current = { x: position.x, z: position.z, yaw: vehicleYaw.current };

    // Keep the chase camera behind the car while preserving player-controlled orbit offset.
    const cameraYaw = vehicleYaw.current + cameraYawRef.current;
    const pitch = cameraPitchRef.current;
    desiredCamera.current.set(
      position.x + Math.sin(cameraYaw) * 10 * Math.cos(pitch),
      position.y + 3 + Math.sin(pitch) * 10,
      position.z + Math.cos(cameraYaw) * 10 * Math.cos(pitch),
    );
    camera.position.lerp(desiredCamera.current, 1 - Math.exp(-5.5 * delta));
    lookTarget.current.set(position.x, position.y + 0.8, position.z);
    camera.lookAt(lookTarget.current);
  });

  return (
    <RigidBody ref={bodyRef} type="dynamic" colliders={false} position={[VEHICLE_SPAWN[0], 0.72, VEHICLE_SPAWN[1]]}
      rotation={[0, VEHICLE_SPAWN_YAW, 0]}
      enabledRotations={[false, true, false]} linearDamping={1.1} angularDamping={8}
      ccd canSleep={false}>
      <CuboidCollider args={[1.08, 0.38, 2.0]} friction={0.8} restitution={0.02} />
      <group>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.05, 0.56, 3.75]} />
          <meshStandardMaterial color="#b87945" roughness={0.66} />
        </mesh>
        <mesh position={[0, 0.48, -0.12]} castShadow>
          <boxGeometry args={[1.58, 0.64, 1.78]} />
          <meshStandardMaterial color="#53656a" roughness={0.42} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.5, -1.03]}>
          <boxGeometry args={[1.45, 0.42, 0.04]} />
          <meshStandardMaterial color="#a9c4c8" roughness={0.28} />
        </mesh>
        {[-1, 1].map((side) => [-1.18, 1.18].map((z) => (
          <mesh key={side + "-" + z} position={[side * 1.06, -0.2, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.39, 0.39, 0.2, 12]} />
            <meshStandardMaterial color="#20272a" roughness={0.96} />
          </mesh>
        )))}
        <mesh position={[-0.62, 0.17, -1.9]}>
          <boxGeometry args={[0.35, 0.14, 0.05]} />
          <meshStandardMaterial color="#e8d7a6" emissive="#b99c5d" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0.62, 0.17, -1.9]}>
          <boxGeometry args={[0.35, 0.14, 0.05]} />
          <meshStandardMaterial color="#e8d7a6" emissive="#b99c5d" emissiveIntensity={0.3} />
        </mesh>
      </group>
    </RigidBody>
  );
}

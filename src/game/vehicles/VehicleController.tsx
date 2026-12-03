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
    const currentSpeed = velocity.x * forward.current.x + velocity.z * forward.current.z;
    const currentSpeedKmh = Math.abs(currentSpeed) * 3.6;
    const reverseRequested = input.reverse;
    const direction = reverseRequested ? -1 : 1;

    // Six real drive ranges: each gear changes both acceleration and its speed ceiling.
    const gearSpeedCaps = [7.0, 12.0, 18.0, 25.0, 32.0, 37.5];
    const gearAcceleration = [3.0, 2.6, 2.25, 1.9, 1.6, 1.35];
    const upshiftAt = [22, 40, 62, 88, 114];
    const downshiftAt = [15, 32, 52, 76, 101];

    if (reverseRequested) {
      automaticGear.current = 1;
      store.setVehicleGear("R");
    } else {
      while (automaticGear.current < 6 && currentSpeedKmh >= upshiftAt[automaticGear.current - 1]) automaticGear.current += 1;
      while (automaticGear.current > 1 && currentSpeedKmh < downshiftAt[automaticGear.current - 2]) automaticGear.current -= 1;
      store.setVehicleGear(`D${automaticGear.current}`);
    }

    let speed = currentSpeed;
    if (input.brake) {
      const brakingStep = 12.5 * delta;
      speed = Math.abs(speed) <= brakingStep ? 0 : speed - Math.sign(speed) * brakingStep;
    } else if (reverseRequested || input.moveY > 0.01) {
      const throttle = reverseRequested ? 1 : Math.min(1, input.moveY);
      // A direction change first brakes the car; it cannot instantly snap through zero.
      if (Math.abs(speed) > 0.35 && Math.sign(speed) !== direction) {
        speed -= Math.sign(speed) * Math.min(Math.abs(speed), 5.5 * delta);
      } else {
        const gearIndex = reverseRequested ? 0 : automaticGear.current - 1;
        const speedCap = reverseRequested ? 8.0 : gearSpeedCaps[gearIndex] * (input.sprint ? 55 / 37.5 : 1);
        const acceleration = (reverseRequested ? 3.8 : gearAcceleration[gearIndex]) * throttle;
        speed += direction * acceleration * delta;
        if (Math.abs(speed) > speedCap) speed = direction * speedCap;
      }
    } else {
      const rollingDrag = 1.15 * delta;
      speed = Math.abs(speed) <= rollingDrag ? 0 : speed - Math.sign(speed) * rollingDrag;
    }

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
remove old display-only gearbox    if (telemetryElapsed.current >= 0.12 && Math.abs(speedKmh - lastSpeedKmh.current) >= 1) {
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

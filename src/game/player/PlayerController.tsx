import { CapsuleCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import { Group, Vector3 } from "three";
import { DISTRICTS } from "../districts";
import { PLAYER_SPAWN } from "../worldLayout";

import type { GameInput } from "../controls/input";
import type { VehiclePose } from "../vehicles/vehicleTypes";
import { useGameStore } from "../store";
import { DELIVERY_MISSION, getDeliveryMissionInteraction } from "../missions/deliveryMission";
import { WORLD_COLLECTIBLES, getNearbyCollectibleId } from "../collectibles";
import { COMMUNITY_NPCS, getNearbyNpcId } from "../communityNpcs";
import { DEFAULT_OUTFIT_ID, SHOP_OUTFITS } from "../shop";
import { getNearbySideMissionAction } from "../missions/sideMissions";

interface PlayerControllerProps {
  inputRef: MutableRefObject<GameInput>;
  yawRef: MutableRefObject<number>;
  pitchRef: MutableRefObject<number>;
  vehiclePoseRef: MutableRefObject<VehiclePose>;
  paused: boolean;
}

function shortestAngleDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

export function PlayerController({ inputRef, yawRef, pitchRef, vehiclePoseRef, paused }: PlayerControllerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<Group>(null);
  const wasDriving = useRef(false);
  const camera = useThree((state) => state.camera);
  const equippedOutfitId = useGameStore((state) => state.equippedOutfitId);
  const equippedOutfit = SHOP_OUTFITS.find((outfit) => outfit.id === equippedOutfitId);
  const desiredCamera = useRef(new Vector3());
  const lookTarget = useRef(new Vector3());
  const forward = useRef(new Vector3());
  const right = useRef(new Vector3());
  const movement = useRef(new Vector3());

  useFrame((_, frameDelta) => {
    const body = bodyRef.current;
    if (!body || paused) return;
    const store = useGameStore.getState();
    const input = inputRef.current;

    if (store.isDriving) {
      if (!wasDriving.current) {
        body.setEnabled(false);
        if (visualRef.current) visualRef.current.visible = false;
        wasDriving.current = true;
      }
      if (input.interactPressed) {
        store.setDriving(false);
        input.interactPressed = false;
      }
      return;
    }

    if (wasDriving.current) {
      body.setEnabled(true);
      // Convert the vehicle-relative camera orbit back to the on-foot world yaw.
      yawRef.current = vehiclePoseRef.current.yaw + yawRef.current;
      const exitOffset = 2.4;
      const exitX = Math.cos(vehiclePoseRef.current.yaw) * exitOffset;
      const exitZ = -Math.sin(vehiclePoseRef.current.yaw) * exitOffset;
      body.setTranslation({
        x: vehiclePoseRef.current.x + exitX,
        y: 0.9,
        z: vehiclePoseRef.current.z + exitZ,
      }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      if (visualRef.current) visualRef.current.visible = true;
      wasDriving.current = false;
    }

    const delta = Math.min(frameDelta, 0.05);
    const position = body.translation();
    const velocity = body.linvel();
    if (position.y < -2) {
      body.setTranslation({ x: PLAYER_SPAWN[0], y: 0.9, z: PLAYER_SPAWN[1] }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      store.setPlayerPosition(PLAYER_SPAWN[0], PLAYER_SPAWN[1]);
      return;
    }
    store.setPlayerPosition(position.x, position.z);

    forward.current.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    right.current.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
    movement.current.copy(forward.current).multiplyScalar(input.moveY).addScaledVector(right.current, input.moveX);
    const magnitude = Math.min(1, movement.current.length());
    if (magnitude > 0.001) movement.current.normalize();

    const speed = input.walk ? 1.8 : input.sprint ? 7 : 4.5;
    const blend = 1 - Math.exp(-14 * delta);
    const targetX = movement.current.x * speed * magnitude;
    const targetZ = movement.current.z * speed * magnitude;
    body.setLinvel({
      x: velocity.x + (targetX - velocity.x) * blend,
      y: velocity.y,
      z: velocity.z + (targetZ - velocity.z) * blend,
    }, true);

    if (input.jumpPressed) {
      if (position.y <= 0.94 && velocity.y <= 0.25) {
        body.setLinvel({ x: velocity.x, y: 6.6, z: velocity.z }, true);
      }
      input.jumpPressed = false;
    }

    let closestId = DISTRICTS[0].id;
    let closestDistance = Number.POSITIVE_INFINITY;
    let nearbyId: string | null = null;
    for (const district of DISTRICTS) {
      const distance = Math.hypot(position.x - district.center[0], position.z - district.center[1]);
      if (distance < closestDistance) { closestDistance = distance; closestId = district.id; }
      if (distance < 15) nearbyId = district.id;
    }
    if (store.currentDistrict !== closestId) store.setCurrentDistrict(closestId);
    if (store.nearbyDistrict !== nearbyId) store.setNearbyDistrict(nearbyId);

    const vehicleDistance = Math.hypot(position.x - vehiclePoseRef.current.x, position.z - vehiclePoseRef.current.z);
    const nearVehicle = vehicleDistance < 5;
    if (store.nearbyVehicle !== nearVehicle) store.setNearbyVehicle(nearVehicle);

    const missionAction = getDeliveryMissionInteraction(store.deliveryMissionStatus, position.x, position.z);
    if (store.nearbyMissionAction !== missionAction) store.setNearbyMissionAction(missionAction);
    const collectibleId = getNearbyCollectibleId(position.x, position.z, store.collectedCollectibles);
    if (store.nearbyCollectibleId !== collectibleId) store.setNearbyCollectible(collectibleId);
    const npcId = getNearbyNpcId(position.x, position.z);
    const sideMissionAction = getNearbySideMissionAction(store.activeSideMissionId, store.completedSideMissionIds, position.x, position.z);
    if (JSON.stringify(store.nearbySideMissionAction) !== JSON.stringify(sideMissionAction)) store.setNearbySideMissionAction(sideMissionAction);
    if (store.nearbyNpcId !== npcId) store.setNearbyNpc(npcId);

    if (input.interactPressed) {
      if (nearVehicle) {
        store.setDriving(true);
      } else if (missionAction === "start") {
        store.setDeliveryMissionStatus("active");
      } else if (missionAction === "complete") {
        store.setDeliveryMissionStatus("completed");
        store.addCredits(DELIVERY_MISSION.rewardCredits);
      } else if (collectibleId) {
        const collectible = WORLD_COLLECTIBLES.find((item) => item.id === collectibleId);
        if (collectible) store.collectCollectible(collectible.id, collectible.rewardCredits);
      } else if (sideMissionAction) {
        if (sideMissionAction.action === "start") store.startSideMission(sideMissionAction.missionId);
        else store.completeSideMission(sideMissionAction.missionId);
      } else if (npcId) {
        if (npcId === "npc_lanternwick_vendor") {
          store.openMarketShop();
        } else {
          const npc = COMMUNITY_NPCS.find((item) => item.id === npcId);
          if (npc) store.talkToNpc(npc.id, npc.greeting, npc.rewardCredits);
        }
      } else if (nearbyId) {
        store.discoverDistrict(nearbyId);
      }
      input.interactPressed = false;
    }

    if (visualRef.current && magnitude > 0.08) {
      const targetAngle = Math.atan2(-movement.current.x, -movement.current.z);
      const turn = shortestAngleDelta(visualRef.current.rotation.y, targetAngle);
      visualRef.current.rotation.y += turn * (1 - Math.exp(-12 * delta));
    }

    const yaw = yawRef.current;
    const pitch = pitchRef.current;
    desiredCamera.current.set(
      position.x + Math.sin(yaw) * 8.5 * Math.cos(pitch),
      position.y + 2.3 + Math.sin(pitch) * 8.5,
      position.z + Math.cos(yaw) * 8.5 * Math.cos(pitch),
    );
    camera.position.lerp(desiredCamera.current, 1 - Math.exp(-7 * delta));
    lookTarget.current.set(position.x, position.y + 0.85, position.z);
    camera.lookAt(lookTarget.current);
  });

  return (
    <RigidBody ref={bodyRef} type="dynamic" colliders={false} position={[PLAYER_SPAWN[0], 0.9, PLAYER_SPAWN[1]]}
      enabledRotations={[false, false, false]} linearDamping={3.5} angularDamping={8}
      ccd canSleep={false}>
      <CapsuleCollider args={[0.45, 0.34]} friction={0.75} restitution={0} />
      <group ref={visualRef}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <capsuleGeometry args={[0.34, 0.72, 6, 12]} />
          <meshStandardMaterial color={equippedOutfit?.color ?? "#d6a76e"} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.23, 12, 10]} />
          <meshStandardMaterial color="#b9835d" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.25, 0.34]}>
          <boxGeometry args={[0.38, 0.2, 0.06]} />
          <meshStandardMaterial color={equippedOutfit?.accent ?? (equippedOutfitId === DEFAULT_OUTFIT_ID ? "#26383a" : "#e4c58e")} roughness={0.9} />
        </mesh>
      </group>
    </RigidBody>
  );
}

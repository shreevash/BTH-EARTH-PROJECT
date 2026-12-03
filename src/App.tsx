import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { BlockoutWorld } from "./game/world/BlockoutWorld";
import { PlayerController } from "./game/player/PlayerController";
import { VehicleController } from "./game/vehicles/VehicleController";
import type { VehiclePose } from "./game/vehicles/vehicleTypes";
import { createGameInput, clearGameInput, type GameInput } from "./game/controls/input";
import { DISTRICTS } from "./game/districts";
import { VEHICLE_SPAWN } from "./game/worldLayout";
import { useGameStore } from "./game/store";
import { TouchControls } from "./ui/TouchControls";
import { DELIVERY_MISSION } from "./game/missions/deliveryMission";
import { loadGameSave, writeGameSave } from "./game/save";
import { WorldMap } from "./ui/WorldMap";
import { WORLD_COLLECTIBLES } from "./game/collectibles";
import { COMMUNITY_NPCS } from "./game/communityNpcs";
import { MarketShop } from "./ui/MarketShop";
import { SIDE_MISSIONS } from "./game/missions/sideMissions";
import { MissionJournal } from "./ui/MissionJournal";

export default function App() {
  const inputRef = useRef<GameInput>(createGameInput());
  const keysRef = useRef(new Set<string>());
  const yawRef = useRef(0);
  const pitchRef = useRef(0.24);
  const vehiclePoseRef = useRef<VehiclePose>({ x: VEHICLE_SPAWN[0], z: VEHICLE_SPAWN[1], yaw: 0 });
  const mousePointer = useRef<number | null>(null);
  const lastMouse = useRef({ x: 0, y: 0 });
  const [quality, setQuality] = useState<"PHONE" | "PC">(
    () => typeof window !== "undefined" && (window.innerWidth < 760 || window.matchMedia("(pointer: coarse)").matches) ? "PHONE" : "PC",
  );
  const [paused, setPaused] = useState(false);
  const shopOpen = useGameStore((state) => state.shopOpen);
  const ownedOutfitIds = useGameStore((state) => state.ownedOutfitIds);
  const equippedOutfitId = useGameStore((state) => state.equippedOutfitId);
  const pausedRef = useRef(false);
  const [saveReady, setSaveReady] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  pausedRef.current = paused || shopOpen || journalOpen;
  const journalOpenRef = useRef(false);
  journalOpenRef.current = journalOpen;
  const mapOpenRef = useRef(false);
  mapOpenRef.current = mapOpen;
  const currentDistrictId = useGameStore((state) => state.currentDistrict);
  const nearbyDistrictId = useGameStore((state) => state.nearbyDistrict);
  const discoveredDistricts = useGameStore((state) => state.discoveredDistricts);
  const nearbyVehicle = useGameStore((state) => state.nearbyVehicle);
  const isDriving = useGameStore((state) => state.isDriving);
  const vehicleSpeedKmh = useGameStore((state) => state.vehicleSpeedKmh);
  const vehicleGear = useGameStore((state) => state.vehicleGear);
  const nearbyMissionAction = useGameStore((state) => state.nearbyMissionAction);
  const deliveryMissionStatus = useGameStore((state) => state.deliveryMissionStatus);
  const activeSideMissionId = useGameStore((state) => state.activeSideMissionId);
  const completedSideMissionIds = useGameStore((state) => state.completedSideMissionIds);
  const nearbySideMissionAction = useGameStore((state) => state.nearbySideMissionAction);
  const credits = useGameStore((state) => state.credits);
  const nearbyCollectibleId = useGameStore((state) => state.nearbyCollectibleId);
  const collectedCollectibles = useGameStore((state) => state.collectedCollectibles);
  const cityTourCompleted = useGameStore((state) => state.cityTourCompleted);
  const nearbyNpcId = useGameStore((state) => state.nearbyNpcId);
  const talkedToNpcIds = useGameStore((state) => state.talkedToNpcIds);
  const lastNpcGreeting = useGameStore((state) => state.lastNpcGreeting);
  const currentDistrict = DISTRICTS.find((district) => district.id === currentDistrictId) ?? DISTRICTS[0];
  const nearbyDistrict = DISTRICTS.find((district) => district.id === nearbyDistrictId);
  const nearbyCollectible = WORLD_COLLECTIBLES.find((item) => item.id === nearbyCollectibleId);
  const nearbyNpc = COMMUNITY_NPCS.find((item) => item.id === nearbyNpcId);
  const activeSideMission = SIDE_MISSIONS.find((mission) => mission.id === activeSideMissionId);
  const nextSideMission = activeSideMission ?? SIDE_MISSIONS.find((mission) => !completedSideMissionIds.includes(mission.id));
  const nearbySideMission = nearbySideMissionAction ? SIDE_MISSIONS.find((mission) => mission.id === nearbySideMissionAction.missionId) : undefined;
  const canDiscover = Boolean(nearbyDistrict && !discoveredDistricts.includes(nearbyDistrict.id));
  const actionLabel = nearbyMissionAction === "start" ? "START" : nearbyMissionAction === "complete" ? "DELIVER" : nearbySideMissionAction ? (nearbySideMissionAction.action === "start" ? "ACCEPT" : "COMPLETE") : isDriving ? "EXIT" : nearbyVehicle ? "DRIVE" : nearbyCollectible ? "COLLECT" : nearbyNpc ? (nearbyNpc.id === "npc_lanternwick_vendor" ? "SHOP" : "TALK") : canDiscover ? "EXPLORE" : null;

  useEffect(() => {
    const save = loadGameSave(DISTRICTS.map((district) => district.id), WORLD_COLLECTIBLES.map((item) => item.id), COMMUNITY_NPCS.map((npc) => npc.id));
    useGameStore.getState().loadGameProgress(save);
    setSaveReady(true);
  }, []);

  useEffect(() => {
    if (!saveReady) return;
    writeGameSave({
      version: 7,
      discoveredDistricts,
      deliveryMissionStatus,
      credits,
      collectedCollectibles,
      cityTourCompleted,
      talkedToNpcIds,
      ownedOutfitIds,
      equippedOutfitId,
      activeSideMissionId,
      completedSideMissionIds,
    });
  }, [saveReady, discoveredDistricts, deliveryMissionStatus, credits, collectedCollectibles, cityTourCompleted, talkedToNpcIds, ownedOutfitIds, equippedOutfitId, activeSideMissionId, completedSideMissionIds]);

  useEffect(() => {
    const input = inputRef.current;
    const keys = keysRef.current;
    const refreshMovement = () => {
      const driving = useGameStore.getState().isDriving;
      const backward = keys.has("KeyS") || keys.has("ArrowDown");
      input.moveX = Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"));
      input.moveY = Number(keys.has("KeyW") || keys.has("ArrowUp")) - Number(!driving && backward);
      input.reverse = driving && backward;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const code = event.code;
      if (useGameStore.getState().shopOpen && code === "Escape" && !event.repeat) {
        clearGameInput(input); keys.clear(); mousePointer.current = null;
        useGameStore.getState().closeMarketShop();
        return;
      }
      if (journalOpenRef.current && code === "Escape" && !event.repeat) {
        clearGameInput(input); keys.clear(); mousePointer.current = null;
        setJournalOpen(false); setPaused(false);
        return;
      }
      if (mapOpenRef.current && code === "Escape" && !event.repeat) {
        clearGameInput(input); keys.clear(); mousePointer.current = null;
        setMapOpen(false); setPaused(false);
        return;
      }
      if (code === "KeyJ" && !event.repeat && !mapOpenRef.current && !shopOpen) {
        clearGameInput(input); keys.clear(); mousePointer.current = null;
        setPaused(true); setJournalOpen(true);
        return;
      }
      if ((pausedRef.current || mapOpenRef.current) && code !== "Escape") return;
      if (code === "KeyM" && !event.repeat && !pausedRef.current) {
        clearGameInput(input); keys.clear(); mousePointer.current = null;
        setPaused(true); setMapOpen(true);
        return;
      }
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) event.preventDefault();
      keys.add(code);
      refreshMovement();
      if (code === "ShiftLeft" || code === "ShiftRight") input.sprint = true;
      if (code === "ControlLeft" || code === "ControlRight") input.walk = true;
      if (code === "Space" && useGameStore.getState().isDriving) input.brake = true;
      else if (code === "Space" && !event.repeat) input.jumpPressed = true;
      if (code === "KeyE" && !event.repeat) input.interactPressed = true;
      if (code === "Escape" && !event.repeat) {
        clearGameInput(input);
        keys.clear();
        if (mapOpen) {
          setMapOpen(false);
          setPaused(false);
        } else {
          setPaused((value) => !value);
        }
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.code);
      refreshMovement();
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") input.sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
      if (event.code === "Space") input.brake = false;
      if (event.code === "ControlLeft" || event.code === "ControlRight") input.walk = keys.has("ControlLeft") || keys.has("ControlRight");
    };
    const onBlur = () => { clearGameInput(input); keys.clear(); };
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onBlur);
    };
  }, [mapOpen, shopOpen]);

  const applyLook = (dx: number, dy: number) => {
    yawRef.current -= dx * 0.006;
    pitchRef.current = Math.max(-0.3, Math.min(1.0, pitchRef.current + dy * 0.004));
  };
  const onMouseDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused || journalOpen || mapOpen || shopOpen || event.pointerType !== "mouse" || event.button !== 0) return;
    if ((event.target as HTMLElement).closest("[data-ui]")) return;
    mousePointer.current = event.pointerId;
    lastMouse.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onMouseMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused || journalOpen || mapOpen || shopOpen) return;
    if (mousePointer.current !== event.pointerId) return;
    applyLook(event.clientX - lastMouse.current.x, event.clientY - lastMouse.current.y);
    lastMouse.current = { x: event.clientX, y: event.clientY };
  };
  const onMouseEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mousePointer.current === event.pointerId) mousePointer.current = null;
  };
  const setMove = useCallback((x: number, y: number) => {
    inputRef.current.moveX = x;
    inputRef.current.moveY = y;
  }, []);
  const setSprint = useCallback((pressed: boolean) => {
    inputRef.current.sprint = pressed;
  }, []);
  const setBrake = useCallback((pressed: boolean) => {
    inputRef.current.brake = pressed;
  }, []);
  const setSteer = useCallback((x: number) => {
    inputRef.current.moveX = x;
  }, []);
  const setAccelerate = useCallback((pressed: boolean) => {
    inputRef.current.moveY = pressed ? 1 : 0;
  }, []);
  const setReverse = useCallback((pressed: boolean) => {
    inputRef.current.reverse = pressed;
  }, []);
  const requestAction = () => { inputRef.current.interactPressed = true; };
  const togglePause = () => {
    clearGameInput(inputRef.current);
    keysRef.current.clear();
    mousePointer.current = null;
    setPaused((value) => !value);
  };
  const resetSave = () => useGameStore.getState().resetGameProgress();
  const openJournal = () => {
    clearGameInput(inputRef.current);
    keysRef.current.clear();
    mousePointer.current = null;
    setPaused(true);
    setJournalOpen(true);
  };
  const closeJournal = () => {
    clearGameInput(inputRef.current);
    keysRef.current.clear();
    mousePointer.current = null;
    setJournalOpen(false);
    setPaused(false);
  };
  const openMap = () => {
    clearGameInput(inputRef.current);
    keysRef.current.clear();
    mousePointer.current = null;
    setPaused(true);
    setMapOpen(true);
  };
  const closeMap = () => {
    clearGameInput(inputRef.current);
    keysRef.current.clear();
    mousePointer.current = null;
    setMapOpen(false);
    setPaused(false);
  };
  const missionTitle = deliveryMissionStatus === "completed" ? "A Welcome Delivery" : DELIVERY_MISSION.title;
  const missionDescription = deliveryMissionStatus === "completed"
    ? `Delivery complete · +${DELIVERY_MISSION.rewardCredits} credits earned.`
    : deliveryMissionStatus === "active"
      ? "Deliver the parcel to the Sunline Coast pier."
      : nearbyMissionAction === "start"
        ? "Press E or tap START to accept the delivery."
        : "Find the gold marker near Central Plaza to begin.";

  return (
    <main className="game-shell">
      <section className="world-view" aria-label="GTV 6 open-world blockout"
        onPointerDown={onMouseDown} onPointerMove={onMouseMove} onPointerUp={onMouseEnd}
        onPointerCancel={onMouseEnd} onLostPointerCapture={onMouseEnd}>
        <Canvas shadows={quality === "PC"} dpr={quality === "PHONE" ? [0.8, 1] : [1, 1.35]}
          camera={{ position: [0, 4, 9], fov: 58, near: 0.1, far: 2800 }}
          gl={{ antialias: quality === "PC", powerPreference: "high-performance" }}>
          <Physics gravity={[0, -18, 0]} timeStep="vary" paused={paused || mapOpen || shopOpen || journalOpen}>
            <BlockoutWorld />
            <VehicleController inputRef={inputRef} cameraYawRef={yawRef} cameraPitchRef={pitchRef} poseRef={vehiclePoseRef} paused={paused || mapOpen || shopOpen || journalOpen} />
            <PlayerController inputRef={inputRef} yawRef={yawRef} pitchRef={pitchRef}
              vehiclePoseRef={vehiclePoseRef} paused={paused || mapOpen || shopOpen || journalOpen} />
          </Physics>
        </Canvas>

        <header className="top-hud" data-ui>
          <div className="brand">
            <div className="brand-title">GTV <span>6</span></div>
            <div className="brand-subtitle">OPEN WORLD · COASTAL GREYBOX</div>
          </div>
          <div className="district-card">
            <span className="eyebrow">{isDriving ? "VEHICLE MODE" : "CURRENT DISTRICT"}</span>
            <strong>{isDriving ? "Compact Test Car" : currentDistrict.name}</strong>
            <small>{isDriving ? "W accelerate · S reverse · A/D steer · Space brake · E exit" : currentDistrict.type}</small>
            {isDriving && <small className="vehicle-speed">SPEED · {vehicleSpeedKmh} KM/H <span className="vehicle-gear">GEAR · {vehicleGear}</span></small>}
            <small>Credits: {credits}</small>
          <small>Outfit: {equippedOutfitId === "outfit_default" ? "Everyday Traveller" : equippedOutfitId.replace("outfit_", "").replace("_", " ")}</small>
          </div>
        </header>

        <div className="objective-card" data-ui>
          <span className="eyebrow">REGION EXPLORATION</span>
          <strong>Discover the seven districts</strong>
          <div className="progress-track"><span style={{ width: (discoveredDistricts.length / DISTRICTS.length * 100) + "%" }} /></div>
          <small>{discoveredDistricts.length} / {DISTRICTS.length} districts discovered</small>
          <small>{collectedCollectibles.length} / {WORLD_COLLECTIBLES.length} keepsakes collected</small>
          <small>{talkedToNpcIds.length} / {COMMUNITY_NPCS.length} neighbours met</small>
          <small>{cityTourCompleted ? "Citywide tour complete · +500 credits" : "Visit all 7 districts · City tour reward: 500 credits"}</small>
          <small>Progress saved locally</small>
        </div>

        {lastNpcGreeting && (
          <div className="npc-dialogue" data-ui role="status">
            <strong>Neighbourhood conversation</strong>
            <p>{lastNpcGreeting}</p>
            <button onClick={() => useGameStore.getState().clearNpcGreeting()}>CLOSE</button>
          </div>
        )}

        {shopOpen && <MarketShop />}

        {nextSideMission && (
          <div className="mission-card side-mission-card" data-ui>
            <span className="eyebrow">{activeSideMission ? "SIDE MISSION · IN PROGRESS" : "SIDE MISSION · AVAILABLE"}</span>
            <strong>{nextSideMission.title}</strong>
            <small>{activeSideMission ? nextSideMission.objective : nextSideMission.description}</small>
            <small>Reward: {nextSideMission.rewardCredits} credits · {completedSideMissionIds.length}/{SIDE_MISSIONS.length} side missions complete</small>
          </div>
        )}

        <div className="mission-card" data-ui>
          <span className="eyebrow">{deliveryMissionStatus === "completed" ? "MISSION COMPLETE" : deliveryMissionStatus === "active" ? "ACTIVE MISSION" : "FIRST STORY TASK"}</span>
          <strong>{missionTitle}</strong>
          <small>{missionDescription}</small>
        </div>

        <div className="district-list" data-ui>
          {DISTRICTS.map((district, index) => {
            const found = discoveredDistricts.includes(district.id);
            return (
              <div className={found ? "district-row found" : "district-row"} key={district.id}>
                <i style={{ background: found ? district.color : "#56656b" }} />
                <span>{index + 1}. {district.name}</span>
                <b>{found ? "✓" : "·"}</b>
              </div>
            );
          })}
        </div>

        {(nearbyDistrict && canDiscover) || nearbyVehicle || isDriving || nearbyMissionAction || nearbyCollectible || nearbyNpc || nearbySideMissionAction ? (
          <div className="discover-prompt" data-ui>
            <strong>{nearbyMissionAction === "start" ? "Delivery parcel" : nearbyMissionAction === "complete" ? "Delivery destination" : nearbySideMission ? nearbySideMission.title + " · " + (nearbySideMissionAction?.action === "start" ? nearbySideMission.startLabel : nearbySideMission.destinationLabel) : nearbyCollectible ? nearbyCollectible.name : nearbyNpc ? `${nearbyNpc.name} · ${nearbyNpc.role}` : isDriving ? "Compact Test Car" : nearbyVehicle ? "Parked compact car" : nearbyDistrict?.landmark}</strong>
            <span>{nearbyMissionAction === "start" ? "Press E or tap START" : nearbyMissionAction === "complete" ? "Press E or tap DELIVER" : nearbySideMission ? "Press E or tap " + (nearbySideMissionAction?.action === "start" ? "ACCEPT" : "COMPLETE") + " · " + nearbySideMission.rewardCredits + " credits reward" : nearbyCollectible ? "Press E or tap COLLECT · +75 credits" : nearbyNpc ? (nearbyNpc.id === "npc_lanternwick_vendor" ? "Press E or tap SHOP · Browse outfits" : `Press E or tap TALK · +${talkedToNpcIds.includes(nearbyNpc.id) ? 0 : nearbyNpc.rewardCredits} credits`) : isDriving ? "Press E or tap EXIT to leave vehicle" : nearbyVehicle ? "Press E or tap DRIVE to enter" : "Press E or tap EXPLORE"}</span>
          </div>
        ) : null}

        <div className="bottom-hint" data-ui>
          <span className="pc-hint">{isDriving ? "W ACCELERATE · S REVERSE · A/D STEER · SPACE BRAKE · SHIFT BOOST · E EXIT · DRAG LOOK" : "WASD MOVE · CTRL WALK · SHIFT RUN · SPACE JUMP · E ACTION · DRAG LOOK"}</span>
          <span className="phone-hint">{isDriving ? "LEFT/RIGHT STEER · GAS · BRAKE · REV · BOOST · EXIT · DRAG LOOK" : "JOYSTICK MOVE · RIGHT SIDE LOOK · ACTION BUTTON"}</span>
        </div>

        <button className="map-button" data-ui onClick={openMap}>MAP</button>
        <button className="journal-button" data-ui onClick={openJournal}>JOURNAL</button>
        <button className="quality-button" data-ui onClick={() => setQuality((value) => value === "PC" ? "PHONE" : "PC")}>
          {quality === "PC" ? "PC QUALITY" : "PHONE QUALITY"} · CHANGE
        </button>

        <TouchControls onMove={setMove} onLook={applyLook}
          onJump={() => { inputRef.current.jumpPressed = true; }}
          onSprint={setSprint}
          onBrake={setBrake}
          onSteer={setSteer}
          onAccelerate={setAccelerate}
          onReverse={setReverse}
          onAction={requestAction} actionLabel={actionLabel} onPause={togglePause}
          paused={paused || mapOpen || shopOpen || journalOpen} isDriving={isDriving} />

        {paused && (
          <div className="pause-overlay" data-ui>
            <div className="pause-panel">
              <span className="eyebrow">GTV 6 · COASTAL GREYBOX</span>
              <h2>Paused</h2>
              <p>Explore the blockout region, discover districts and try the compact test car. Progress is saved in this browser.</p>
              <button onClick={togglePause}>RESUME</button>
              <button className="secondary-button" onClick={resetSave}>RESET EXPLORATION</button>
            </div>
          </div>
        )}
        {mapOpen && <WorldMap onClose={closeMap} />}
        {journalOpen && <MissionJournal onClose={closeJournal} />}
        <div className="build-tag" data-ui>PROTOTYPE GEOMETRY <i /> NOT FINAL ART</div>
      </section>
    </main>
  );
}

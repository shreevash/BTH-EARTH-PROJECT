import { Canvas } from "@react-three/fiber";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";
import { Suspense, useRef, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import { PlayerController, type PlayerInput } from "./characters/PlayerController";

function WorldStage({ inputRef, yawRef, pitchRef }: {
  inputRef: MutableRefObject<PlayerInput>;
  yawRef: MutableRefObject<number>;
  pitchRef: MutableRefObject<number>;
}) {
  return <>
    <color attach="background" args={["#91a8b6"]} />
    <fog attach="fog" args={["#91a8b6", 32, 105]} />
    <ambientLight intensity={0.85} />
    <directionalLight position={[-12, 22, 10]} intensity={2.1} castShadow />
    <Physics gravity={[0, -9.81, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <mesh receiveShadow position={[0, -0.25, 0]}>
          <boxGeometry args={[100, 0.5, 100]} />
          <meshStandardMaterial color="#536c62" roughness={0.96} />
        </mesh>
        <CuboidCollider args={[50, 0.25, 50]} />
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid" position={[-5, 1.5, -9]}>
        <mesh castShadow receiveShadow><boxGeometry args={[5, 3, 2]} /><meshStandardMaterial color="#9b8875" /></mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid" position={[5, 1.1, -13]}>
        <mesh castShadow receiveShadow><boxGeometry args={[3, 2.2, 3]} /><meshStandardMaterial color="#777f83" /></mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders="cuboid" position={[9, 1.8, 2]}>
        <mesh castShadow receiveShadow><boxGeometry args={[2.5, 3.6, 2.5]} /><meshStandardMaterial color="#a18b70" /></mesh>
      </RigidBody>
      <PlayerController inputRef={inputRef} yawRef={yawRef} pitchRef={pitchRef} />
    </Physics>
    <gridHelper args={[100, 50, "#b8c9bd", "#71887b"]} position={[0, 0.012, 0]} />
  </>;
}

export default function App() {
  const inputRef = useRef<PlayerInput>({ x: 0, y: 0 });
  const yawRef = useRef(0);
  const pitchRef = useRef(0.28);
  const cameraPointer = useRef<number | null>(null);
  const lastPoint = useRef({ x: 0, y: 0 });
  const stickPointer = useRef<number | null>(null);

  const cameraDown = (e: ReactPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest(".touch-controls")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    cameraPointer.current = e.pointerId;
    lastPoint.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const cameraMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (cameraPointer.current !== e.pointerId) return;
    const dx = e.clientX - lastPoint.current.x;
    const dy = e.clientY - lastPoint.current.y;
    lastPoint.current = { x: e.clientX, y: e.clientY };
    yawRef.current -= dx * 0.006;
    pitchRef.current = Math.max(-0.35, Math.min(1.4, pitchRef.current + dy * 0.003));
  };

  const cameraUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (cameraPointer.current === e.pointerId) cameraPointer.current = null;
  };

  const updateStick = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const radius = rect.width * 0.34;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    const x = (dx * scale) / radius;
    const y = -(dy * scale) / radius;
    inputRef.current.x = x;
    inputRef.current.y = y;
    const knob = e.currentTarget.querySelector(".joystick-knob") as HTMLElement | null;
    if (knob) knob.style.transform = `translate(${x * 30}px, ${-y * 30}px)`;
  };

  const releaseStick = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (stickPointer.current !== e.pointerId) return;
    stickPointer.current = null;
    inputRef.current.x = 0;
    inputRef.current.y = 0;
    const knob = e.currentTarget.querySelector(".joystick-knob") as HTMLElement | null;
    if (knob) knob.style.transform = "translate(0px, 0px)";
  };

  const stickDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (stickPointer.current !== null) return;
    stickPointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStick(e);
  };

  const stickMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (stickPointer.current === e.pointerId) updateStick(e);
  };

  return <main className="game-shell">
    <section className="world-view" aria-label="GTV 6 playable prototype"
      onPointerDown={cameraDown}
      onPointerMove={cameraMove}
      onPointerUp={cameraUp}
      onPointerCancel={cameraUp}
      onLostPointerCapture={cameraUp}>
      <Canvas shadows camera={{ position: [0, 4, 8], fov: 58 }} dpr={[1, 1.35]}>
        <Suspense fallback={null}>
          <WorldStage inputRef={inputRef} yawRef={yawRef} pitchRef={pitchRef} />
        </Suspense>
      </Canvas>
      <div className="game-hud">
        <div className="hud-brand"><strong>GTV <span>6</span></strong><small>PLAYER CONTROL TEST</small></div>
        <div className="hud-help">WASD / ARROWS · DRAG TO LOOK</div>
      </div>
      <div className="touch-controls">
        <div className="joystick-base" role="group" aria-label="Movement joystick"
          onPointerDown={stickDown}
          onPointerMove={stickMove}
          onPointerUp={releaseStick}
          onPointerCancel={releaseStick}
          onLostPointerCapture={releaseStick}>
          <div className="joystick-knob" />
        </div>
        <div className="touch-hint">LEFT JOYSTICK · RIGHT SIDE DRAG TO LOOK</div>
      </div>
      <div className="build-tag">PLAYABLE PROTOTYPE · CAMERA-LOCK CONTROLS</div>
    </section>
  </main>;
}

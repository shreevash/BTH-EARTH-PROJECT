import { Canvas } from "@react-three/fiber";
import { Physics, RigidBody, CuboidCollider, CapsuleCollider, type RapierRigidBody } from "@react-three/rapier";
import { Suspense, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { PlayerController, type PlayerInput } from "./characters/PlayerController";

const initialInput: PlayerInput = { forward: 0, strafe: 0 };

function WorldStage({ inputRef, yawRef, pitchRef }: {
  inputRef: React.MutableRefObject<PlayerInput>;
  yawRef: React.MutableRefObject<number>;
  pitchRef: React.MutableRefObject<number>;
}) {
  return (
    <>
      <color attach="background" args={["#91a8b6"]} />
      <fog attach="fog" args={["#91a8b6", 32, 105]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[-12, 22, 10]} intensity={2.1} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <mesh receiveShadow position={[0, -0.25, 0]}>
            <boxGeometry args={[100, 0.5, 100]} />
            <meshStandardMaterial color="#536c62" roughness={0.96} />
          </mesh>
          <CuboidCollider args={[50, 0.25, 50]} />
        </RigidBody>
        <RigidBody type="fixed" colliders="cuboid" position={[-5, 1.5, -9]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5, 3, 2]} />
            <meshStandardMaterial color="#9b8875" roughness={0.9} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" colliders="cuboid" position={[5, 1.1, -13]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3, 2.2, 3]} />
            <meshStandardMaterial color="#777f83" roughness={0.88} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" colliders="cuboid" position={[9, 1.8, 2]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.5, 3.6, 2.5]} />
            <meshStandardMaterial color="#a18b70" roughness={0.92} />
          </mesh>
        </RigidBody>
        <PlayerController inputRef={inputRef} yawRef={yawRef} pitchRef={pitchRef} />
      </Physics>
      <gridHelper args={[100, 50, "#b8c9bd", "#71887b"]} position={[0, 0.012, 0]} />
    </>
  );
}

export default function App() {
  const inputRef = useRef<PlayerInput>({ ...initialInput });
  const yawRef = useRef(0);
  const pitchRef = useRef(0.28);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest(".touch-controls")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = { active: true, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    dragRef.current.x = event.clientX;
    dragRef.current.y = event.clientY;
    yawRef.current -= dx * 0.006;
    pitchRef.current = Math.max(0.12, Math.min(0.72, pitchRef.current + dy * 0.003));
  };
  const stopDrag = () => { dragRef.current.active = false; };

  const setDirection = (key: "forward" | "strafe", value: number) => {
    inputRef.current[key] = value;
  };

  return (
    <main className="game-shell">
      <section
        className="world-view"
        aria-label="GTV 6 playable third-person prototype"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={stopDrag}
      >
        <Canvas shadows camera={{ position: [0, 4, 8], fov: 58 }} dpr={[1, 1.35]}>
          <Suspense fallback={null}>
            <WorldStage inputRef={inputRef} yawRef={yawRef} pitchRef={pitchRef} />
          </Suspense>
        </Canvas>
        <div className="game-hud">
          <div className="hud-brand"><strong>GTV <span>6</span></strong><small>DAY 2 · PLAYER TEST</small></div>
          <div className="hud-help">WASD / ARROWS · DRAG TO LOOK</div>
        </div>
        <div className="touch-controls" aria-label="Touch movement controls">
          <div className="dpad">
            <button className="move-up" aria-label="Move forward" onPointerDown={() => setDirection("forward", 1)} onPointerUp={() => setDirection("forward", 0)} onPointerLeave={() => setDirection("forward", 0)} onPointerCancel={() => setDirection("forward", 0)}>▲</button>
            <button className="move-left" aria-label="Move left" onPointerDown={() => setDirection("strafe", -1)} onPointerUp={() => setDirection("strafe", 0)} onPointerLeave={() => setDirection("strafe", 0)} onPointerCancel={() => setDirection("strafe", 0)}>◀</button>
            <button className="move-down" aria-label="Move backward" onPointerDown={() => setDirection("forward", -1)} onPointerUp={() => setDirection("forward", 0)} onPointerLeave={() => setDirection("forward", 0)} onPointerCancel={() => setDirection("forward", 0)}>▼</button>
            <button className="move-right" aria-label="Move right" onPointerDown={() => setDirection("strafe", 1)} onPointerUp={() => setDirection("strafe", 0)} onPointerLeave={() => setDirection("strafe", 0)} onPointerCancel={() => setDirection("strafe", 0)}>▶</button>
          </div>
          <div className="touch-hint">DRAG SCREEN TO ROTATE CAMERA</div>
        </div>
        <div className="build-tag">PLAYABLE PROTOTYPE · 0.2.0</div>
      </section>
    </main>
  );
}

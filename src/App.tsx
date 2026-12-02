import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Suspense, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { PlayerController, type PlayerInput } from "./characters/PlayerController";
import { PrototypeWorld } from "./world/PrototypeWorld";
import { VirtualJoystick } from "./ui/VirtualJoystick";

export default function App() {
  const inputRef = useRef<PlayerInput>({ x: 0, y: 0 });
  const yawRef = useRef(0);
  const pitchRef = useRef(0.24);
  const lookPointer = useRef<number | null>(null);
  const lastLook = useRef({ x: 0, y: 0 });

  const onLookStart = (event: ReactPointerEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest(".joystick-zone") || target.closest(".hud-ui")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.pointerType !== "mouse" && event.clientX < window.innerWidth * 0.38) return;
    lookPointer.current = event.pointerId;
    lastLook.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onLookMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (lookPointer.current !== event.pointerId) return;
    const dx = event.clientX - lastLook.current.x;
    const dy = event.clientY - lastLook.current.y;
    lastLook.current = { x: event.clientX, y: event.clientY };
    yawRef.current -= dx * (event.pointerType === "mouse" ? 0.006 : 0.008);
    pitchRef.current = Math.max(-0.34, Math.min(1.22, pitchRef.current + dy * 0.004));
  };

  const onLookEnd = (event: ReactPointerEvent<HTMLElement>) => {
    if (lookPointer.current === event.pointerId) lookPointer.current = null;
  };

  return (
    <main className="game-shell">
      <section
        className="world-view"
        aria-label="GTV 6 third-person city prototype"
        onPointerDown={onLookStart}
        onPointerMove={onLookMove}
        onPointerUp={onLookEnd}
        onPointerCancel={onLookEnd}
        onLostPointerCapture={onLookEnd}
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 4, 8], fov: 58, near: 0.1, far: 220 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <PrototypeWorld />
              <PlayerController inputRef={inputRef} yawRef={yawRef} pitchRef={pitchRef} />
            </Physics>
          </Suspense>
        </Canvas>

        <header className="game-hud hud-ui">
          <div className="brand-lockup">
            <div className="brand-name">GTV <span>6</span></div>
            <div className="brand-subtitle">OPEN CITY · PROTOTYPE BUILD</div>
          </div>
          <div className="objective-pill"><i /> REACH THE PLAZA</div>
        </header>

        <div className="control-hint hud-ui">
          <span className="desktop-hint">WASD MOVE <b>·</b> DRAG LOOK</span>
          <span className="mobile-hint">LEFT JOYSTICK MOVE <b>·</b> RIGHT SIDE DRAG LOOK</span>
        </div>

        <VirtualJoystick inputRef={inputRef} />

        <div className="build-watermark hud-ui">GTV 6 <span>·</span> ORIGINAL GAME PROTOTYPE</div>
      </section>
    </main>
  );
}

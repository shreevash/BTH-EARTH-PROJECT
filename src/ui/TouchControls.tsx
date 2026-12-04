import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

interface TouchControlsProps {
  onMove: (x: number, y: number) => void;
  onLook: (dx: number, dy: number) => void;
  onJump: () => void;
  onSprint: (pressed: boolean) => void;
  onBrake: (pressed: boolean) => void;
  onSteer: (x: number) => void;
  onAccelerate: (pressed: boolean) => void;
  onReverse: (pressed: boolean) => void;
  onAction: () => void;
  actionLabel: string | null;
  onPause: () => void;
  paused: boolean;
  isDriving: boolean;
}

export function TouchControls({
  onMove, onLook, onJump, onSprint, onBrake, onSteer, onAccelerate, onReverse,
  onAction, actionLabel, onPause, paused, isDriving,
}: TouchControlsProps) {
  const joystickPointer = useRef<number | null>(null);
  const joystickCenter = useRef({ x: 0, y: 0 });
  const steeringPointer = useRef<number | null>(null);
  const lookPointers = useRef(new Map<number, { x: number; y: number }>());
  const [steeringVisual, setSteeringVisual] = useState(0);

  useEffect(() => {
    const resetPointers = () => {
      joystickPointer.current = null;
      steeringPointer.current = null;
      lookPointers.current.clear();
      onMove(0, 0);
      onSteer(0);
      onAccelerate(false);
      onReverse(false);
      onSprint(false);
      onBrake(false);
      setSteeringVisual(0);
    };
    if (paused) resetPointers();
    window.addEventListener("blur", resetPointers);
    document.addEventListener("visibilitychange", resetPointers);
    return () => {
      window.removeEventListener("blur", resetPointers);
      document.removeEventListener("visibilitychange", resetPointers);
    };
  }, [paused, onMove, onSteer, onAccelerate, onReverse, onSprint, onBrake]);

  const updateJoystick = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused) return;
    const dx = event.clientX - joystickCenter.current.x;
    const dy = event.clientY - joystickCenter.current.y;
    const radius = Math.max(34, event.currentTarget.clientWidth * 0.36);
    const rawX = dx / radius;
    const rawY = -dy / radius;
    const rawMagnitude = Math.min(1, Math.hypot(rawX, rawY));
    const deadZone = 0.12;
    const magnitude = rawMagnitude <= deadZone ? 0 : (rawMagnitude - deadZone) / (1 - deadZone);
    const scale = rawMagnitude > 0 ? magnitude / rawMagnitude : 0;
    onMove(Math.max(-1, Math.min(1, rawX * scale)), Math.max(-1, Math.min(1, rawY * scale)));
  };
  const onJoystickDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused) return;
    if (joystickPointer.current !== null) return;
    event.preventDefault(); event.stopPropagation();
    joystickPointer.current = event.pointerId;
    const rect = event.currentTarget.getBoundingClientRect();
    joystickCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    event.currentTarget.setPointerCapture(event.pointerId);
    updateJoystick(event);
  };
  const onJoystickMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused || joystickPointer.current !== event.pointerId) return;
    event.preventDefault(); updateJoystick(event);
  };
  const onJoystickEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (joystickPointer.current !== event.pointerId) return;
    joystickPointer.current = null; onMove(0, 0);
  };
  const updateSteering = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const normalized = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.42)));
    onSteer(normalized);
    setSteeringVisual(normalized);
  };
  const onSteeringDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused || steeringPointer.current !== null) return;
    event.preventDefault(); event.stopPropagation();
    steeringPointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateSteering(event);
  };
  const onSteeringMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused || steeringPointer.current !== event.pointerId) return;
    event.preventDefault(); updateSteering(event);
  };
  const onSteeringEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (steeringPointer.current !== event.pointerId) return;
    steeringPointer.current = null;
    onSteer(0);
    setSteeringVisual(0);
  };
  const onLookDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused) return;
    event.preventDefault(); event.stopPropagation();
    lookPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onLookMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (paused) return;
    const previous = lookPointers.current.get(event.pointerId);
    if (!previous) return;
    event.preventDefault();
    onLook(event.clientX - previous.x, event.clientY - previous.y);
    lookPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };
  const onLookEnd = (event: ReactPointerEvent<HTMLDivElement>) => lookPointers.current.delete(event.pointerId);

  return (
    <div className="touch-layer" data-ui>
      <div className="look-zone" aria-label="Drag to rotate camera"
        onPointerDown={onLookDown} onPointerMove={onLookMove} onPointerUp={onLookEnd}
        onPointerCancel={onLookEnd} onLostPointerCapture={onLookEnd}
        style={{ pointerEvents: paused ? "none" : "auto" }} />
      {!isDriving && (
        <div className="joystick" aria-label="Movement joystick"
          onPointerDown={onJoystickDown} onPointerMove={onJoystickMove} onPointerUp={onJoystickEnd}
          onPointerCancel={onJoystickEnd} onLostPointerCapture={onJoystickEnd}
          style={{ pointerEvents: paused ? "none" : "auto" }}>
          <span className="joystick-ring" /><span className="joystick-center" />
        </div>
      )}
      {isDriving ? (
        <>
          <div className="drive-steering-pad" aria-label="Vehicle steering controls" style={{ pointerEvents: paused ? "none" : "auto" }}>
            <button className="drive-steer-button" aria-label="Steer left" disabled={paused}
              onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); onSteer(-1); }}
              onPointerUp={() => onSteer(0)} onPointerCancel={() => onSteer(0)}
              onLostPointerCapture={() => onSteer(0)}>◀</button>
            <button className="drive-steer-button" aria-label="Steer right" disabled={paused}
              onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); onSteer(1); }}
              onPointerUp={() => onSteer(0)} onPointerCancel={() => onSteer(0)}
              onLostPointerCapture={() => onSteer(0)}>▶</button>
          </div>
          <button className="touch-button drive-reverse" aria-label="Hold to reverse" disabled={paused}
            onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); onReverse(true); }}
            onPointerUp={() => onReverse(false)} onPointerCancel={() => onReverse(false)}
            onLostPointerCapture={() => onReverse(false)}>REV</button>
          <div className="drive-right-controls" style={{ pointerEvents: paused ? "none" : "auto" }}>
            <div className="drive-utility-row">
              <button className="touch-button sprint-button drive-boost" disabled={paused}
                onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); onSprint(true); }}
                onPointerUp={() => onSprint(false)} onPointerCancel={() => onSprint(false)}
                onLostPointerCapture={() => onSprint(false)}>BOOST</button>
              {actionLabel && <button className="touch-button discover-button drive-exit" disabled={paused}
                onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); onAction(); }}>{actionLabel}</button>}
            </div>
            <div className="drive-pedal-row">
              <button className="touch-button brake-button drive-pedal" disabled={paused}
                onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); onBrake(true); }}
                onPointerUp={() => onBrake(false)} onPointerCancel={() => onBrake(false)}
                onLostPointerCapture={() => onBrake(false)}>BRAKE</button>
              <button className="touch-button accelerator-button drive-pedal drive-gas" disabled={paused}
                onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); onAccelerate(true); }}
                onPointerUp={() => onAccelerate(false)} onPointerCancel={() => onAccelerate(false)}
                onLostPointerCapture={() => onAccelerate(false)}>GAS</button>
            </div>
          </div>
        </>
      ) : (
        <div className="touch-actions">
          {actionLabel && <button className="touch-button discover-button" disabled={paused} onPointerDown={(event) => {
            if (paused) return;
            event.preventDefault(); event.stopPropagation(); onAction();
          }}>{actionLabel}</button>}
          <button className="touch-button sprint-button" disabled={paused} onPointerDown={(event) => {
            if (paused) return;
            event.preventDefault(); event.stopPropagation(); onSprint(true);
          }} onPointerUp={() => onSprint(false)} onPointerCancel={() => onSprint(false)}
            onLostPointerCapture={() => onSprint(false)}>RUN</button>
          <button className="touch-button jump-button" disabled={paused} onPointerDown={(event) => {
            if (paused) return;
            event.preventDefault(); event.stopPropagation(); onJump();
          }}>JUMP</button>
        </div>
      )}
      <button className="pause-button" aria-label="Pause" onClick={onPause}>Ⅱ</button>
    </div>
  );
}

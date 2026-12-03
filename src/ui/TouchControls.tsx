import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

interface TouchControlsProps {
  onMove: (x: number, y: number) => void;
  onLook: (dx: number, dy: number) => void;
  onJump: () => void;
  onSprint: (pressed: boolean) => void;
  onBrake: (pressed: boolean) => void;
  onAction: () => void;
  actionLabel: string | null;
  onPause: () => void;
  paused: boolean;
  isDriving: boolean;
}

export function TouchControls({ onMove, onLook, onJump, onSprint, onBrake, onAction, actionLabel, onPause, paused, isDriving }: TouchControlsProps) {
  const joystickPointer = useRef<number | null>(null);
  const joystickCenter = useRef({ x: 0, y: 0 });
  const lookPointers = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const resetPointers = () => {
      joystickPointer.current = null;
      lookPointers.current.clear();
      onMove(0, 0);
      onSprint(false);
      onBrake(false);
    };
    if (paused) resetPointers();
    window.addEventListener("blur", resetPointers);
    document.addEventListener("visibilitychange", resetPointers);
    return () => {
      window.removeEventListener("blur", resetPointers);
      document.removeEventListener("visibilitychange", resetPointers);
    };
  }, [paused, onMove, onSprint, onBrake]);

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
    if (paused) return;
    if (joystickPointer.current !== event.pointerId) return;
    event.preventDefault(); updateJoystick(event);
  };
  const onJoystickEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (joystickPointer.current !== event.pointerId) return;
    joystickPointer.current = null; onMove(0, 0);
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
        onPointerCancel={onLookEnd} onLostPointerCapture={onLookEnd} style={{ pointerEvents: paused ? "none" : "auto" }} />
      <div className="joystick" aria-label="Movement joystick"
        onPointerDown={onJoystickDown} onPointerMove={onJoystickMove} onPointerUp={onJoystickEnd}
        onPointerCancel={onJoystickEnd} onLostPointerCapture={onJoystickEnd} style={{ pointerEvents: paused ? "none" : "auto" }}>
        <span className="joystick-ring" /><span className="joystick-center" />
      </div>
      <div className="touch-actions">
        {actionLabel && <button className="touch-button discover-button" disabled={paused} onPointerDown={(event) => {
          if (paused) return;
          event.preventDefault(); event.stopPropagation(); onAction();
        }}>{actionLabel}</button>}
        <button className="touch-button sprint-button" disabled={paused} onPointerDown={(event) => {
          if (paused) return;
          event.preventDefault(); event.stopPropagation(); onSprint(true);
        }} onPointerUp={() => onSprint(false)} onPointerCancel={() => onSprint(false)}
          onLostPointerCapture={() => onSprint(false)}>{isDriving ? "BOOST" : "RUN"}</button>
        {isDriving && <button className="touch-button brake-button" disabled={paused} onPointerDown={(event) => {
          if (paused) return;
          event.preventDefault(); event.stopPropagation(); onBrake(true);
        }} onPointerUp={() => onBrake(false)} onPointerCancel={() => onBrake(false)}
          onLostPointerCapture={() => onBrake(false)}>BRAKE</button>}
        {!isDriving && <button className="touch-button jump-button" disabled={paused} onPointerDown={(event) => {
          if (paused) return;
          event.preventDefault(); event.stopPropagation(); onJump();
        }}>JUMP</button>}
      </div>
      <button className="pause-button" aria-label="Pause" onClick={onPause}>Ⅱ</button>
    </div>
  );
}

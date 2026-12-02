import { create } from "nipplejs";
import { useEffect, useRef, type MutableRefObject } from "react";
import type { PlayerInput } from "../../../characters/PlayerController";

export function VirtualJoystick({ inputRef }: { inputRef: MutableRefObject<PlayerInput> }) {
  const zoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone) return;

    const joystick = create({
      zone,
      mode: "static",
      position: { left: "50%", top: "50%" },
      size: 112,
      threshold: 0.08,
      color: { front: "rgba(236, 202, 145, 0.96)", back: "rgba(19, 34, 40, 0.58)" },
      fadeTime: 80,
      restOpacity: 0.72,
      restJoystick: true,
      multitouch: false,
      shape: "circle"
    });

    const handleMove = (event: { data: { vector: { x: number; y: number } } }) => {
      inputRef.current.x = Math.max(-1, Math.min(1, event.data.vector.x));
      inputRef.current.y = Math.max(-1, Math.min(1, event.data.vector.y));
    };
    const handleEnd = () => {
      inputRef.current.x = 0;
      inputRef.current.y = 0;
    };

    joystick.on("move", handleMove);
    joystick.on("end", handleEnd);

    return () => {
      joystick.off("move", handleMove);
      joystick.off("end", handleEnd);
      joystick.destroy();
      handleEnd();
    };
  }, [inputRef]);

  return <div ref={zoneRef} className="joystick-zone hud-ui" aria-label="Movement joystick" />;
}

/**
 * Game controller support (anything the browser reports with the "standard"
 * layout: Xbox, PlayStation, Switch Pro, most others). Read through the
 * Gamepad API, which is local to the page: no permission prompt, nothing
 * sent anywhere.
 *
 *   left stick    walk / drive (push it right over to run)
 *   right stick   look around
 *   A / ✕         jump            X / □   interact
 *   B / ○         grab or throw   Y / △   get in or out of the rover
 *   LB / L1       helmet lamp     RT / R2 laser (hold)
 *
 * It feeds the same input bus as the keyboard and touch controls
 * (input.ts), so the rest of the game doesn't know or care. The stick only
 * writes while it's off-centre, then lets go, so it never fights the
 * on-screen joystick.
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { emitAction, held, look, stick, type Action } from "./input";

const DEAD_ZONE = 0.18;
const BUTTONS: [number, Action][] = [
  [0, "jump"],
  [2, "interact"],
  [1, "throw"],
  [3, "ride"],
  [4, "flashlight"],
];

/** Stick value with the dead zone removed and the rest rescaled to 0..1. */
function axis(value: number | undefined): number {
  const v = value ?? 0;
  return Math.abs(v) < DEAD_ZONE ? 0 : (v - Math.sign(v) * DEAD_ZONE) / (1 - DEAD_ZONE);
}

export default function GamepadInput() {
  const wasDown = useRef<boolean[]>([]);
  const steering = useRef(false);
  const firing = useRef(false);

  useFrame(() => {
    const pads = typeof navigator.getGamepads === "function" ? navigator.getGamepads() : [];
    let pad: Gamepad | null = null;
    for (const p of pads) {
      if (p && p.connected && p.mapping === "standard") {
        pad = p;
        break;
      }
    }

    if (!pad) {
      if (steering.current) {
        stick.x = 0;
        stick.y = 0;
        steering.current = false;
      }
      if (firing.current) {
        held.laser = false;
        firing.current = false;
      }
      look.x = 0;
      look.y = 0;
      return;
    }

    const lx = axis(pad.axes[0]);
    const ly = axis(pad.axes[1]);
    if (lx !== 0 || ly !== 0) {
      stick.x = lx;
      stick.y = -ly; // stick up = forward
      steering.current = true;
    } else if (steering.current) {
      stick.x = 0;
      stick.y = 0;
      steering.current = false;
    }

    look.x = axis(pad.axes[2]);
    look.y = axis(pad.axes[3]);

    const trigger = (pad.buttons[7]?.value ?? 0) > 0.4;
    if (trigger !== firing.current) {
      held.laser = trigger;
      firing.current = trigger;
    }

    for (const [index, action] of BUTTONS) {
      const down = pad.buttons[index]?.pressed ?? false;
      if (down && !wasDown.current[index]) emitAction(action);
      wasDown.current[index] = down;
    }
  });

  return null;
}

/**
 * Forwards keyboard presses into the shared input bus (input.ts), so every
 * game object listens in one place regardless of keyboard vs touch.
 */
import { useEffect } from "react";
import { useKeyboardControls } from "@react-three/drei";
import { Controls } from "./controls";
import { emitAction, held, type Action } from "./input";

const PRESS_ACTIONS: Action[] = ["jump", "interact", "throw", "flashlight", "ride"];

export default function KeyboardBridge() {
  const [subscribe] = useKeyboardControls<Controls>();

  useEffect(() => {
    const unsubs = PRESS_ACTIONS.map((action) =>
      subscribe(
        (state) => state[action],
        (pressed) => pressed && emitAction(action)
      )
    );
    unsubs.push(
      subscribe(
        (state) => state.laser,
        (pressed) => {
          held.laser = pressed;
        }
      )
    );
    return () => unsubs.forEach((u) => u());
  }, [subscribe]);

  return null;
}

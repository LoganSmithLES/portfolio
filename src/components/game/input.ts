/**
 * One input layer for keyboard and touch.
 *
 * - Movement: the keyboard is read through drei's KeyboardControls; the
 *   on-screen joystick writes an analogue vector into `stick`. The player
 *   and rover simply add the two together.
 * - One-shot actions (jump, interact, ...): both the keyboard bridge and the
 *   touch buttons call `emitAction`, and game objects listen with
 *   `onAction`. Held actions (the laser) use `held`.
 *
 * Plain module state (no React) because it's read every physics frame.
 */
export type Action = "jump" | "interact" | "throw" | "flashlight" | "ride";

/** Analogue stick from the touch joystick: x = right, y = forward, each -1..1. */
export const stick = { x: 0, y: 0 };

/** Camera turn rate from a game controller's right stick: x = right, y = down, each -1..1. */
export const look = { x: 0, y: 0 };

/** Actions that matter while held down (not just on press). */
export const held = { laser: false };

const listeners = new Map<Action, Set<() => void>>();

export function emitAction(action: Action) {
  listeners.get(action)?.forEach((fn) => fn());
}

/** Subscribe to an action; returns an unsubscribe function (use in useEffect). */
export function onAction(action: Action, fn: () => void): () => void {
  if (!listeners.has(action)) listeners.set(action, new Set());
  listeners.get(action)!.add(fn);
  return () => listeners.get(action)?.delete(fn);
}

/**
 * Keyboard layout for the mission. `code` values are physical key positions,
 * so WASD works the same on QWERTY, AZERTY and Dvorak keyboards.
 */
export const Controls = {
  forward: "forward",
  backward: "backward",
  left: "left",
  right: "right",
  run: "run",
  jump: "jump",
  interact: "interact",
  throw: "throw",
  flashlight: "flashlight",
  laser: "laser",
  ride: "ride",
} as const;

export type Controls = (typeof Controls)[keyof typeof Controls];

export const keyboardMap = [
  { name: Controls.forward, keys: ["ArrowUp", "KeyW"] },
  { name: Controls.backward, keys: ["ArrowDown", "KeyS"] },
  { name: Controls.left, keys: ["ArrowLeft", "KeyA"] },
  { name: Controls.right, keys: ["ArrowRight", "KeyD"] },
  { name: Controls.run, keys: ["ShiftLeft", "ShiftRight"] },
  { name: Controls.jump, keys: ["Space"] },
  { name: Controls.interact, keys: ["KeyE"] },
  { name: Controls.throw, keys: ["KeyF"] },
  { name: Controls.flashlight, keys: ["KeyL"] },
  { name: Controls.laser, keys: ["KeyQ"] },
  { name: Controls.ride, keys: ["KeyR"] },
];

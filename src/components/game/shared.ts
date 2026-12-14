/**
 * Mutable, per-frame state shared between game objects (not React state,
 * because it changes 60 times a second and nothing needs to re-render).
 */
import * as THREE from "three";
import { advance } from "@react-three/fiber";
import { MOON_RADIUS } from "./planet";

/** The way the camera faces when you land (compass bearing 315° in layout.ts). */
export const INITIAL_HEADING = new THREE.Vector3(-1, 0, -1).normalize();

export const world = {
  /** Where the camera should look: the astronaut, or the rover while driving. */
  focus: new THREE.Vector3(0, MOON_RADIUS + 1.2, 0),
  /** Local "up" at the focus (away from the moon's centre). */
  up: new THREE.Vector3(0, 1, 0),
  /** Camera heading along the ground (unit, tangent to the surface) — W walks this way. */
  heading: INITIAL_HEADING.clone(),
  /** Horizontal speed of whatever is being controlled, 0..1 — drives animation. */
  speed: 0,
  /** Set by the rover when you get out; the player teleports here next frame. */
  exitTo: null as THREE.Vector3 | null,
  /** Rover position and nose direction (the camera swings behind it while driving). */
  roverPosition: new THREE.Vector3(),
  roverForward: new THREE.Vector3(0, 0, 1),
  /** Unit vector towards the sun; it slowly circles the moon (a day lasts 20 minutes). */
  sunDir: new THREE.Vector3(0, 1, 0),
  /** Metres travelled over the surface this visit, on foot and by rover. */
  odometer: 0,
};

// Development only (stripped from production builds): inspect the live state
// from the browser console as window.__moon, and step frames by hand with
// window.__advance(performance.now()) when the tab isn't animating.
if (import.meta.env.DEV) Object.assign(window, { __moon: world, __advance: advance });

/** Put everything back for the next visit to /mission. */
export function resetWorld() {
  world.focus.set(0, MOON_RADIUS + 1.2, 0);
  world.up.set(0, 1, 0);
  world.heading.copy(INITIAL_HEADING);
  world.speed = 0;
  world.exitTo = null;
  world.odometer = 0;
}

/**
 * Spawn requests for effects. Anything in the game can call spawnDust /
 * spawnSparks / spawnPrint; Particles.tsx and Tracks.tsx drain these queues
 * each frame. The queues are capped so a runaway emitter can't grow memory.
 *
 * Positions are world coordinates; the renderers work out local "up" from
 * the moon's centre, so effects behave the same anywhere on the sphere.
 */
import * as THREE from "three";

export interface Burst {
  x: number;
  y: number;
  z: number;
  count: number;
  speed: number;
  up: number;
  color?: THREE.Color;
}

export interface Print {
  kind: "boot" | "tyre";
  position: THREE.Vector3;
  normal: THREE.Vector3;
  forward: THREE.Vector3;
}

export const dustQueue: Burst[] = [];
export const sparkQueue: Burst[] = [];
export const printQueue: Print[] = [];

const MAX_QUEUED = 64;

/** Grey puffs that rise a little and settle (footsteps, landings, wheels, impacts). */
export function spawnDust(x: number, y: number, z: number, count = 4, speed = 0.6, up = 0.5) {
  if (dustQueue.length < MAX_QUEUED) dustQueue.push({ x, y, z, count, speed, up });
}

/** Glowing additive sparks (pickups, hoop scores, laser hits). */
export function spawnSparks(x: number, y: number, z: number, count = 24, color = "#6fd6f0", speed = 2.4) {
  if (sparkQueue.length < MAX_QUEUED) {
    sparkQueue.push({ x, y, z, count, speed, up: speed * 0.8, color: new THREE.Color(color) });
  }
}

/** A bootprint or tyre-track mark pressed into the ground (vectors are copied). */
export function spawnPrint(position: THREE.Vector3, normal: THREE.Vector3, forward: THREE.Vector3, kind: Print["kind"]) {
  if (printQueue.length < MAX_QUEUED) {
    printQueue.push({ kind, position: position.clone(), normal: normal.clone(), forward: forward.clone() });
  }
}

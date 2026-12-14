/**
 * Gravity towards the centre of the moon, instead of "down" the Y axis.
 *
 * Rapier's built-in gravity is a single fixed vector, so it's switched off
 * (<Physics gravity={[0, 0, 0]}>) and this applies the pull ourselves just
 * before every physics step: each awake dynamic body gets an impulse of
 * mass × g × dt pointing at the origin. Sleeping bodies are skipped (an
 * impulse would otherwise pile up on them until they woke), and they wake
 * normally when something bumps them.
 */
import { useBeforePhysicsStep } from "@react-three/rapier";
import { GRAVITY } from "./planet";

export const PHYSICS_STEP = 1 / 60;

export default function SphericalGravity() {
  useBeforePhysicsStep((physics) => {
    physics.forEachRigidBody((body) => {
      if (!body.isDynamic() || body.isSleeping() || !body.isEnabled()) return;
      const t = body.translation();
      const len = Math.hypot(t.x, t.y, t.z);
      if (len < 1e-3) return;
      const k = (-GRAVITY * body.mass() * PHYSICS_STEP) / len;
      body.applyImpulse({ x: t.x * k, y: t.y * k, z: t.z * k }, false);
    });
  });
  return null;
}

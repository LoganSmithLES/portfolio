/**
 * The astronaut: a dynamic capsule rigid body with arcade-style control, on
 * a round moon.
 *
 * - "Up" is wherever the moon's centre isn't: every frame the capsule is
 *   turned so its axis points away from the centre, and movement happens in
 *   the plane tangent to the surface. Gravity comes from SphericalGravity.
 * - Movement is camera-relative (W = the camera's heading along the ground)
 *   and blends keyboard with the touch joystick. Velocity eases towards the
 *   target so starts and stops feel weighty rather than instant. Shift (or
 *   pushing the joystick all the way out) runs: a lap of the moon in a
 *   straight line is about 290 m, so ~40 s running or ~70 s walking.
 * - The body turns smoothly to face the camera heading; strafing and backing
 *   up slide rather than spin the character around.
 * - A short raycast towards the centre decides whether we're standing on
 *   something (only then can you jump); landing hard kicks up a ring of dust,
 *   and every step leaves a bootprint in the regolith (Tracks.tsx).
 * - While driving the rover, the body is disabled and hidden, and the camera
 *   follows the rover instead (see Rover.tsx).
 */
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, useRapier, type RapierRigidBody } from "@react-three/rapier";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { Controls } from "./controls";
import AstronautMesh from "./AstronautMesh";
import { onAction, stick } from "./input";
import { world } from "./shared";
import { spawnDust, spawnPrint } from "./particleQueue";
import { MOON_RADIUS, surfacePoint } from "./planet";
import { LANDING_SITE } from "./layout";
import { useAppStore } from "../../state/store";

const MOVE_SPEED = 4.2;
const RUN_SPEED = 7.4;
/** Joystick deflection (0..1) past which a touch player runs. */
const RUN_STICK = 0.92;
const JUMP_SPEED = 4.6;
const TURN_RATE = 12;
const ACCEL = 9;
const STEP_INTERVAL = 0.28;
const FOOT = 0.9; // capsule centre to sole

// Scratch objects reused every frame (there's only ever one player).
const pos = new THREE.Vector3();
const up = new THREE.Vector3();
const fwd = new THREE.Vector3();
const right = new THREE.Vector3();
const move = new THREE.Vector3();
const vel = new THREE.Vector3();
const radial = new THREE.Vector3();
const tangential = new THREE.Vector3();
const facing = new THREE.Vector3(0, 0, 1);
const side = new THREE.Vector3();
const basis = new THREE.Matrix4();
const rotation = new THREE.Quaternion();
const turn = new THREE.Quaternion();
const foot = new THREE.Vector3();
const footNormal = new THREE.Vector3();
const prevPos = new THREE.Vector3();

/**
 * Development-only: /mission?spawn=x,z starts the astronaut at that map
 * position, handy for checking prop placement. import.meta.env.DEV is false
 * in production builds, so this whole branch is stripped from the live site.
 */
function startPosition(): [number, number, number] {
  let at = LANDING_SITE;
  if (import.meta.env.DEV) {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(new URLSearchParams(window.location.search).get("spawn") ?? "");
    if (m) at = [Number(m[1]), Number(m[2])];
  }
  return surfacePoint(at, 1.4).toArray();
}

/** Turn `v` about `axis` (both unit) so it points towards `target`, by at most `fraction` of the gap. */
function turnTowards(v: THREE.Vector3, target: THREE.Vector3, axis: THREE.Vector3, fraction: number) {
  const angle = Math.atan2(side.crossVectors(v, target).dot(axis), v.dot(target));
  v.applyQuaternion(turn.setFromAxisAngle(axis, angle * fraction));
}

export default function Player() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const jumpRequested = useRef(false);
  const speedRef = useRef(0);
  const wasGrounded = useRef(true);
  const lastRadialSpeed = useRef(0);
  const stepTimer = useRef(0);
  const stepSide = useRef(1);
  // Helmet lamp: switches itself on at nightfall and off at sunrise; L overrides until the next change.
  const [flashlightOn, setFlashlightOn] = useState(false);
  const isNight = useRef<boolean | null>(null);
  const [start] = useState(startPosition);
  const driving = useAppStore((s) => s.driving);

  const { world: physics, rapier } = useRapier();
  const [, getKeys] = useKeyboardControls<Controls>();

  useEffect(() => onAction("jump", () => (jumpRequested.current = true)), []);
  useEffect(() => onAction("flashlight", () => setFlashlightOn((on) => !on)), []);

  // Leave the simulation entirely while seated in the rover.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (driving) body.setEnabled(false);
  }, [driving]);

  useFrame((_, rawDelta) => {
    const body = bodyRef.current;
    if (!body) return;
    const delta = Math.min(rawDelta, 0.05);

    // Getting out of the rover: reappear beside it.
    if (world.exitTo) {
      body.setTranslation(world.exitTo, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setEnabled(true);
      world.exitTo = null;
    }
    if (driving) return;

    const t = body.translation();
    pos.set(t.x, t.y, t.z);
    const r = pos.length();

    // Somehow below the ground or flung into space: back to the landing site.
    if (r < MOON_RADIUS - 8 || r > MOON_RADIUS + 150) {
      const [x, y, z] = surfacePoint(LANDING_SITE, 1.4).toArray();
      body.setTranslation({ x, y, z }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    up.copy(pos).divideScalar(r);
    const night = world.sunDir.dot(up) < -0.05;
    if (night !== isNight.current) {
      isNight.current = night;
      setFlashlightOn(night);
    }
    if (prevPos.lengthSq() > 0) world.odometer += Math.min(1, prevPos.distanceTo(pos));
    prevPos.copy(pos);
    world.focus.copy(pos);
    world.up.copy(up);

    const hit = physics.castRayAndGetNormal(
      new rapier.Ray({ x: pos.x + up.x * 0.05, y: pos.y + up.y * 0.05, z: pos.z + up.z * 0.05 }, { x: -up.x, y: -up.y, z: -up.z }),
      FOOT + 0.15,
      true,
      rapier.QueryFilterFlags.EXCLUDE_SENSORS,
      undefined,
      undefined,
      body
    );
    const grounded = hit !== null;

    // The camera rig keeps world.heading tangent to the surface; re-flatten
    // it here because we've moved a little since it was computed.
    fwd.copy(world.heading).addScaledVector(up, -world.heading.dot(up)).normalize();
    right.crossVectors(fwd, up);

    // Keyboard + joystick, combined and clamped to unit length.
    const keys = getKeys();
    move.set(0, 0, 0);
    if (keys.forward) move.add(fwd);
    if (keys.backward) move.sub(fwd);
    if (keys.right) move.add(right);
    if (keys.left) move.sub(right);
    move.addScaledVector(fwd, stick.y).addScaledVector(right, stick.x);
    if (move.lengthSq() > 1) move.normalize();
    const running = keys.run || Math.hypot(stick.x, stick.y) > RUN_STICK;
    const topSpeed = running ? RUN_SPEED : MOVE_SPEED;

    // Split velocity into "along the ground" (we steer it) and "up/down" (gravity's).
    const v = body.linvel();
    vel.set(v.x, v.y, v.z);
    const radialSpeed = vel.dot(up);
    radial.copy(up).multiplyScalar(radialSpeed);
    tangential.copy(vel).sub(radial).lerp(move.multiplyScalar(topSpeed), Math.min(1, delta * ACCEL));

    if (jumpRequested.current) {
      jumpRequested.current = false;
      if (grounded) {
        radial.copy(up).multiplyScalar(JUMP_SPEED);
        spawnDust(pos.x - up.x * 0.85, pos.y - up.y * 0.85, pos.z - up.z * 0.85, 6, 0.8, 0.3);
      }
    }
    vel.copy(tangential).add(radial);
    body.setLinvel({ x: vel.x, y: vel.y, z: vel.z }, true);

    // Stand upright on the sphere and turn to face the camera heading.
    facing.addScaledVector(up, -facing.dot(up));
    if (facing.lengthSq() < 1e-6) facing.copy(fwd);
    facing.normalize();
    turnTowards(facing, fwd, up, Math.min(1, delta * TURN_RATE));
    side.crossVectors(up, facing).normalize();
    basis.makeBasis(side, up, facing);
    rotation.setFromRotationMatrix(basis);
    body.setRotation(rotation, true);

    // 0..1 while walking, up to ~1.8 at a full run (the walk cycle uses the extra).
    const speed = THREE.MathUtils.clamp(tangential.length() / MOVE_SPEED, 0, RUN_SPEED / MOVE_SPEED);
    speedRef.current = speed;
    world.speed = Math.min(1, speed);

    // Dust and bootprints every step; a ring of dust when landing a big jump.
    stepTimer.current += delta;
    if (grounded && speed > 0.25 && stepTimer.current > STEP_INTERVAL / Math.max(1, speed * 0.85)) {
      stepTimer.current = 0;
      stepSide.current *= -1;
      const toi = hit.timeOfImpact;
      foot.copy(pos).addScaledVector(up, 0.05 - toi).addScaledVector(side, 0.14 * stepSide.current);
      footNormal.set(hit.normal.x, hit.normal.y, hit.normal.z);
      spawnPrint(foot, footNormal, facing, "boot");
      spawnDust(foot.x, foot.y, foot.z, 3, 0.5, 0.45);
    }
    if (grounded && !wasGrounded.current && lastRadialSpeed.current < -2.5) {
      spawnDust(pos.x - up.x * 0.85, pos.y - up.y * 0.85, pos.z - up.z * 0.85, 16, 1.6, 0.35);
    }
    wasGrounded.current = grounded;
    lastRadialSpeed.current = radialSpeed;
  });

  return (
    <RigidBody
      ref={bodyRef}
      position={start}
      colliders={false}
      mass={1}
      lockRotations
      friction={0.1}
      linearDamping={0.5}
      userData={{ tag: "player" }}
    >
      <CapsuleCollider args={[0.5, 0.4]} />
      <group position={[0, 0.05, 0]} visible={!driving}>
        <AstronautMesh speedRef={speedRef} flashlightOn={flashlightOn && !driving} />
      </group>
    </RigidBody>
  );
}

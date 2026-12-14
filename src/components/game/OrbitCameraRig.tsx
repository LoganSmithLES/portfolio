/**
 * Third-person orbit camera that follows world.focus (the astronaut, or the
 * rover while driving) around a round moon.
 *
 * On a sphere there's no single "up", so the rig carries its own heading — a
 * direction along the ground — and every frame rotates it by however much
 * local up has changed (parallel transport). Walk in a straight line and
 * the camera stays behind you all the way round the moon; it never flips
 * over at the poles. Dragging turns the heading about local up.
 *
 * Drag to orbit, scroll or pinch to zoom. Each pointer is tracked by id, so on
 * a phone a finger on the joystick never rotates the camera, and two fingers
 * on the scene pinch-zoom instead of fighting each other. While driving, the
 * camera eases round behind the rover unless you've just dragged it.
 */
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { world } from "./shared";
import { look } from "./input";
import { surfaceRadius } from "./planet";
import { useAppStore } from "../../state/store";

const MIN_DISTANCE = 3.5;
const MAX_DISTANCE = 14;
const MIN_PITCH = 0.08;
const MAX_PITCH = 1.3;
const CHASE_RATE = 1.6;

// Scratch objects reused every frame (there's only one camera rig).
const up = new THREE.Vector3();
const prevUp = new THREE.Vector3(0, 1, 0);
const transport = new THREE.Quaternion();
const yawTurn = new THREE.Quaternion();
const desired = new THREE.Vector3();
const lookTarget = new THREE.Vector3();
const roverFlat = new THREE.Vector3();
const cross = new THREE.Vector3();
const dir = new THREE.Vector3();

export default function OrbitCameraRig() {
  const { camera, gl } = useThree();
  const driving = useAppStore((s) => s.driving);
  const pitch = useRef(0.32);
  // Portrait phones get a wider shot so the astronaut isn't filling the screen.
  const distance = useRef(window.innerWidth < window.innerHeight ? 10 : 7);
  const pendingYaw = useRef(0);
  const lastDrag = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    const dom = gl.domElement;
    const active = pointers.current;
    prevUp.copy(world.up);

    const spread = () => {
      const [a, b] = [...active.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onDown = (e: PointerEvent) => {
      active.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (active.size === 2) pinchStart.current = { dist: spread(), zoom: distance.current };
    };
    const onUp = (e: PointerEvent) => {
      active.delete(e.pointerId);
      if (active.size < 2) pinchStart.current = null;
    };
    const onMove = (e: PointerEvent) => {
      const prev = active.get(e.pointerId);
      if (!prev) return; // this pointer didn't start on the scene (e.g. the joystick)
      active.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinchStart.current && active.size === 2) {
        const ratio = pinchStart.current.dist / Math.max(1, spread());
        distance.current = THREE.MathUtils.clamp(pinchStart.current.zoom * ratio, MIN_DISTANCE, MAX_DISTANCE);
        return;
      }
      pendingYaw.current -= (e.clientX - prev.x) * 0.006;
      pitch.current = THREE.MathUtils.clamp(pitch.current - (e.clientY - prev.y) * 0.005, MIN_PITCH, MAX_PITCH);
      lastDrag.current = performance.now();
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      distance.current = THREE.MathUtils.clamp(distance.current + e.deltaY * 0.01, MIN_DISTANCE, MAX_DISTANCE);
    };

    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("pointermove", onMove);
    dom.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointermove", onMove);
      dom.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const f = world.focus;
    const heading = world.heading;
    up.copy(f).normalize();

    // Carry the heading along as local up changes, then keep it on the ground plane.
    transport.setFromUnitVectors(prevUp, up);
    heading.applyQuaternion(transport);
    prevUp.copy(up);

    // A controller's right stick turns and tilts the view at a steady rate.
    if (look.x !== 0 || look.y !== 0) {
      pendingYaw.current -= look.x * 2.4 * delta;
      pitch.current = THREE.MathUtils.clamp(pitch.current + look.y * 1.4 * delta, MIN_PITCH, MAX_PITCH);
      lastDrag.current = performance.now();
    }

    if (pendingYaw.current !== 0) {
      heading.applyQuaternion(yawTurn.setFromAxisAngle(up, pendingYaw.current));
      pendingYaw.current = 0;
    }

    // Driving: swing round behind the rover's nose (unless the player is looking around).
    if (driving && world.speed > 0.15 && performance.now() - lastDrag.current > 1500) {
      roverFlat.copy(world.roverForward).addScaledVector(up, -world.roverForward.dot(up));
      if (roverFlat.lengthSq() > 1e-4) {
        roverFlat.normalize();
        const angle = Math.atan2(cross.crossVectors(heading, roverFlat).dot(up), heading.dot(roverFlat));
        heading.applyQuaternion(yawTurn.setFromAxisAngle(up, angle * Math.min(1, delta * CHASE_RATE)));
      }
    }

    heading.addScaledVector(up, -heading.dot(up));
    if (heading.lengthSq() < 1e-6) heading.set(1, 0, 0).addScaledVector(up, -up.x);
    heading.normalize();

    // Pull back a little while driving so the whole rover is in frame.
    const r = distance.current + (driving ? 2.5 : 0);
    const p = pitch.current;
    desired
      .copy(f)
      .addScaledVector(up, 1.2 + r * Math.sin(p))
      .addScaledVector(heading, -r * Math.cos(p));

    // Never let the camera dip under a hill or crater rim behind the player.
    dir.copy(desired).normalize();
    const floor = surfaceRadius(dir) + 0.8;
    if (desired.length() < floor) desired.copy(dir).multiplyScalar(floor);

    camera.position.lerp(desired, 1 - Math.pow(0.001, delta));
    camera.up.copy(up);
    lookTarget.copy(f).addScaledVector(up, 0.9);
    camera.lookAt(lookTarget);
  });

  return null;
}

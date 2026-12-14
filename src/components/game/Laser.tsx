/**
 * Helmet laser (hold Q, or the LASER button on touch screens).
 *
 * Each frame it fires a physics raycast from the helmet in the direction the
 * camera faces (flattened a bit, so it reaches across the ground instead of
 * hitting your feet). Sensors are ignored. If the ray hits a dynamic body —
 * a moon rock, or the rover — it receives a small impulse at the hit point,
 * so you can sweep rocks around with it. Sparks fly where it lands.
 */
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRapier } from "@react-three/rapier";
import * as THREE from "three";
import { held } from "./input";
import { world } from "./shared";
import { spawnSparks } from "./particleQueue";
import { startLaserHum, stopLaserHum } from "./sfx";
import { useAppStore } from "../../state/store";

const RANGE = 34;
const PUSH = 0.07;
const HELMET_HEIGHT = 0.68;

// Scratch objects reused every frame (there's only one laser).
const tmp = {
  dir: new THREE.Vector3(),
  flat: new THREE.Vector3(),
  origin: new THREE.Vector3(),
  end: new THREE.Vector3(),
  mid: new THREE.Vector3(),
  yAxis: new THREE.Vector3(0, 1, 0),
};
const up = world.up;

export default function Laser() {
  const beam = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);
  const dot = useRef<THREE.Mesh>(null);
  const sparkTimer = useRef(0);
  const humming = useRef(false);
  const { camera } = useThree();
  const { world: physics, rapier } = useRapier();
  const driving = useAppStore((s) => s.driving);

  useFrame((_, raw) => {
    const g = beam.current;
    if (!g) return;
    const active = held.laser && !driving;

    if (active !== humming.current) {
      humming.current = active;
      if (active) startLaserHum();
      else stopLaserHum();
    }
    g.visible = active;
    if (dot.current) dot.current.visible = active;
    if (glow.current) glow.current.intensity = active ? 6 : 0;
    if (!active) return;

    // Aim: camera direction, with the downward pitch (relative to local up) softened.
    camera.getWorldDirection(tmp.dir);
    const vertical = tmp.dir.dot(up);
    tmp.flat.copy(tmp.dir).addScaledVector(up, -vertical).normalize();
    tmp.dir.copy(tmp.flat).addScaledVector(up, vertical * 0.35).normalize();
    tmp.origin.copy(world.focus).addScaledVector(tmp.flat, 0.5).addScaledVector(up, HELMET_HEIGHT);

    const hit = physics.castRay(
      new rapier.Ray(tmp.origin, tmp.dir),
      RANGE,
      true,
      rapier.QueryFilterFlags.EXCLUDE_SENSORS
    );
    const length = hit ? hit.timeOfImpact : RANGE;
    tmp.end.copy(tmp.origin).addScaledVector(tmp.dir, length);

    if (hit) {
      const body = hit.collider.parent();
      if (body && body.isDynamic()) {
        body.applyImpulseAtPoint(
          { x: tmp.dir.x * PUSH + up.x * 0.02, y: tmp.dir.y * PUSH + up.y * 0.02, z: tmp.dir.z * PUSH + up.z * 0.02 },
          tmp.end,
          true
        );
      }
      sparkTimer.current += raw;
      if (sparkTimer.current > 0.04) {
        sparkTimer.current = 0;
        spawnSparks(tmp.end.x, tmp.end.y, tmp.end.z, 4, "#ff5a76", 1.4);
      }
    }

    // Stretch a unit-height cylinder between origin and end.
    tmp.mid.copy(tmp.origin).add(tmp.end).multiplyScalar(0.5);
    g.position.copy(tmp.mid);
    g.quaternion.setFromUnitVectors(tmp.yAxis, tmp.dir);
    g.scale.set(1, length, 1);
    if (dot.current) dot.current.position.copy(tmp.end);
    if (glow.current) glow.current.position.copy(tmp.end);
  });

  return (
    <>
      <group ref={beam} visible={false}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.018, 1, 6]} />
          <meshBasicMaterial color="#ffd0d8" toneMapped={false} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.07, 0.07, 1, 8]} />
          <meshBasicMaterial color="#ff3d63" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={dot} visible={false}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshBasicMaterial color="#ff8aa0" toneMapped={false} />
      </mesh>
      <pointLight ref={glow} color="#ff4d6d" intensity={0} distance={5} />
    </>
  );
}

/**
 * Rocks strewn across the whole moon.
 *
 * - Pebbles: hundreds of small stones, one InstancedMesh (a single draw call)
 *   with no physics — pure set dressing so the ground never looks empty.
 * - Boulders: a couple of dozen big ones, also drawn instanced, but each
 *   with a ball collider (all on one fixed rigid body) so you and the rover
 *   bump into them.
 * Positions come from a seeded random generator, so every visit gets the
 * same moon, and they keep clear of props and the paths around them.
 */
import { useLayoutEffect, useMemo, useRef } from "react";
import { BallCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { MOON_RADIUS, mapToDir, seededRandom, surfaceRadius } from "./planet";
import { KEEP_CLEAR } from "./layout";

interface Stone {
  matrix: THREE.Matrix4;
  position: THREE.Vector3;
  radius: number;
}

function scatter(count: number, seed: number, minSize: number, maxSize: number, clearance: number, sink: number): Stone[] {
  const rand = seededRandom(seed);
  const keepClear = KEEP_CLEAR.map(({ at, radius }) => ({ dir: mapToDir(at[0], at[1]), radius }));
  const stones: Stone[] = [];
  const dir = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();
  const spin = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  let attempts = 0;
  while (stones.length < count && attempts++ < count * 8) {
    dir.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
    const lenSq = dir.lengthSq();
    if (lenSq < 0.01 || lenSq > 1) continue;
    dir.normalize();
    const size = minSize + Math.pow(rand(), 2.2) * (maxSize - minSize);
    const clear = keepClear.every((k) => Math.acos(THREE.MathUtils.clamp(dir.dot(k.dir), -1, 1)) * MOON_RADIUS > k.radius + clearance + size);
    if (!clear) continue;
    const position = dir.clone().multiplyScalar(surfaceRadius(dir) - size * sink);
    q.setFromUnitVectors(up, dir);
    axis.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    spin.setFromAxisAngle(axis, rand() * Math.PI * 2);
    q.multiply(spin);
    const scale = new THREE.Vector3(size * (0.8 + rand() * 0.5), size * (0.55 + rand() * 0.35), size * (0.8 + rand() * 0.5));
    stones.push({ matrix: new THREE.Matrix4().compose(position, q, scale), position, radius: size * 0.75 });
  }
  return stones;
}

function StoneMesh({ stones, color, detail, shadows }: { stones: Stone[]; color: string; detail: number; shadows: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    stones.forEach((s, i) => m.setMatrixAt(i, s.matrix));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [stones]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, stones.length]} castShadow={shadows} receiveShadow>
      <dodecahedronGeometry args={[1, detail]} />
      <meshStandardMaterial color={color} roughness={1} flatShading />
    </instancedMesh>
  );
}

export default function Scatter({ quality }: { quality: "low" | "high" }) {
  const pebbles = useMemo(() => scatter(quality === "high" ? 700 : 320, 4242, 0.06, 0.35, 0.5, 0.35), [quality]);
  const boulders = useMemo(() => scatter(26, 1972, 0.7, 1.6, 2.5, 0.4), []);

  return (
    <>
      <StoneMesh stones={pebbles} color="#8b857d" detail={0} shadows={false} />
      <StoneMesh stones={boulders} color="#7d776f" detail={1} shadows={quality === "high"} />
      <RigidBody type="fixed" colliders={false}>
        {boulders.map((b, i) => (
          <BallCollider key={i} args={[b.radius]} position={b.position.toArray()} />
        ))}
      </RigidBody>
    </>
  );
}

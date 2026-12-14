/**
 * Particle effects renderer.
 *
 * Two fixed-size pools drawn as single InstancedMeshes (one draw call each,
 * however many particles are alive):
 *   - dust: grey puffs that rise a little and settle in low gravity;
 *   - sparks: glowing additive particles.
 * Spawn requests come from particleQueue.ts. When a pool is full the oldest
 * particle is recycled, so effects never grow memory unboundedly.
 *
 * "Up" and gravity are radial (away from / towards the moon's centre), so a
 * puff of dust on the far side settles onto the far side.
 */
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dustQueue, sparkQueue, type Burst } from "./particleQueue";

interface Particle {
  life: number;
  maxLife: number;
  size: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
}

const dummy = new THREE.Object3D();
// Scratch: the local frame at a burst (up + two directions along the ground).
const localUp = new THREE.Vector3();
const t1 = new THREE.Vector3();
const t2 = new THREE.Vector3();
const pull = new THREE.Vector3();
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const X_AXIS = new THREE.Vector3(1, 0, 0);

function ParticlePool({
  queue,
  max,
  gravity,
  drag,
  lifetime,
  size,
  additive,
  baseColor,
}: {
  queue: Burst[];
  max: number;
  gravity: number;
  drag: number;
  lifetime: [number, number];
  size: [number, number];
  additive: boolean;
  baseColor: string;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const cursor = useRef(0);
  const particles = useRef<Particle[]>([]);
  const defaultColor = useMemo(() => new THREE.Color(baseColor), [baseColor]);

  // Allocate the pool and the per-instance colour buffer before the first
  // frame (so the shader compiles with instance colours), parked off-screen.
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    particles.current = Array.from({ length: max }, () => ({
      life: 0,
      maxLife: 0,
      size: 0,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    }));
    dummy.position.set(0, -999, 0);
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < max; i++) {
      m.setColorAt(i, defaultColor);
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceColor!.needsUpdate = true;
    m.instanceMatrix.needsUpdate = true;
  }, [max, defaultColor]);

  useFrame((_, rawDelta) => {
    const m = mesh.current;
    const pool = particles.current;
    if (!m || pool.length === 0) return;
    const delta = Math.min(rawDelta, 0.05);

    // Turn queued bursts into live particles.
    while (queue.length) {
      const b = queue.shift()!;
      localUp.set(b.x, b.y, b.z).normalize();
      t1.crossVectors(localUp, Math.abs(localUp.y) < 0.9 ? Y_AXIS : X_AXIS).normalize();
      t2.crossVectors(localUp, t1);
      for (let i = 0; i < b.count; i++) {
        const p = pool[cursor.current];
        const angle = Math.random() * Math.PI * 2;
        const spread = b.speed * (0.4 + Math.random() * 0.6);
        p.pos
          .set(b.x, b.y, b.z)
          .addScaledVector(t1, (Math.random() - 0.5) * 0.2)
          .addScaledVector(t2, (Math.random() - 0.5) * 0.2);
        p.vel
          .copy(t1)
          .multiplyScalar(Math.cos(angle) * spread)
          .addScaledVector(t2, Math.sin(angle) * spread)
          .addScaledVector(localUp, b.up * (0.5 + Math.random()));
        p.maxLife = lifetime[0] + Math.random() * (lifetime[1] - lifetime[0]);
        p.life = p.maxLife;
        p.size = size[0] + Math.random() * (size[1] - size[0]);
        m.setColorAt(cursor.current, b.color ?? defaultColor);
        cursor.current = (cursor.current + 1) % max;
      }
      m.instanceColor!.needsUpdate = true;
    }

    for (let i = 0; i < max; i++) {
      const p = pool[i];
      if (p.life > 0) {
        p.life -= delta;
        p.vel.addScaledVector(pull.copy(p.pos).normalize(), -gravity * delta);
        p.vel.multiplyScalar(1 - drag * delta);
        p.pos.addScaledVector(p.vel, delta);
        const t = Math.max(0, p.life / p.maxLife);
        dummy.position.copy(p.pos);
        dummy.scale.setScalar(p.size * (additive ? t : 0.4 + t * 0.6));
      } else {
        dummy.position.set(0, -999, 0);
        dummy.scale.setScalar(0);
      }
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, max]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={additive ? 0.95 : 0.4}
        depthWrite={false}
        blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

export default function Particles({ quality }: { quality: "low" | "high" }) {
  return (
    <>
      <ParticlePool
        queue={dustQueue}
        max={quality === "high" ? 220 : 90}
        gravity={0.9}
        drag={1.2}
        lifetime={[0.6, 1.3]}
        size={[0.05, 0.14]}
        additive={false}
        baseColor="#c9c5bb"
      />
      <ParticlePool
        queue={sparkQueue}
        max={quality === "high" ? 260 : 110}
        gravity={1.6}
        drag={0.6}
        lifetime={[0.5, 1.2]}
        size={[0.03, 0.08]}
        additive
        baseColor="#6fd6f0"
      />
    </>
  );
}

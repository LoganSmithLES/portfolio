/**
 * The hoop mini-game. A sensor disc inside the ring counts anything tagged
 * "rock" (thrown rocks, the golf ball) — never the player jumping through.
 * A short debounce stops one rock bouncing back through from double-scoring.
 * Scoring flashes the ring, bursts gold sparks and plays a chime.
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderCollider, RigidBody, type IntersectionEnterPayload } from "@react-three/rapier";
import * as THREE from "three";
import { useAppStore } from "../../state/store";
import { HOOP } from "./layout";
import SurfaceAnchor, { useAnchor } from "./SurfaceAnchor";
import { spawnSparks } from "./particleQueue";
import { playScore } from "./sfx";
import { bodyTag } from "./proximity";

export default function TargetRing() {
  const anchor = useAnchor(HOOP, 200);
  const registerHit = useAppStore((s) => s.registerTargetHit);
  const ringGroup = useRef<THREE.Group>(null);
  const ringMat = useRef<THREE.MeshStandardMaterial>(null);
  const lastHitAt = useRef(0);
  const flash = useRef(0);

  const handleEnter = (payload: IntersectionEnterPayload) => {
    if (bodyTag(payload.other) !== "rock") return;
    const now = performance.now();
    if (now - lastHitAt.current < 500) return;
    lastHitAt.current = now;
    registerHit();
    playScore();
    flash.current = 1;
    const p = anchor.toWorld([0, 2.1, 0]);
    spawnSparks(p.x, p.y, p.z, 50, "#ffcf6a", 3);
  };

  useFrame((state, delta) => {
    if (ringGroup.current) ringGroup.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    flash.current = Math.max(0, flash.current - delta * 1.5);
    if (ringMat.current) ringMat.current.emissiveIntensity = 0.6 + flash.current * 4;
  });

  return (
    <SurfaceAnchor anchor={anchor}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[1, 0.09]} position={[0, 1, 0]} />
      </RigidBody>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 2, 8]} />
        <meshStandardMaterial color="#5a5f6b" roughness={0.6} />
      </mesh>

      <group ref={ringGroup} position={[0, 2.1, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.55, 0.06, 8, 24]} />
          <meshStandardMaterial ref={ringMat} color="#ef3e4a" emissive="#ef3e4a" emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
        <RigidBody type="fixed" colliders={false} sensor>
          <CylinderCollider args={[0.15, 0.42]} onIntersectionEnter={handleEnter} />
        </RigidBody>
      </group>
    </SurfaceAnchor>
  );
}

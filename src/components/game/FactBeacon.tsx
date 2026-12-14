/**
 * Data-module beacon: a pulsing crystal on a base with a tall light beam.
 * On a planet this small the horizon is only ~20 m away, so the 24 m beams
 * are what let you spot beacons from round the curve (the HUD's navigation
 * globe helps too). Walk (or drive) up and press E to recover the
 * transmission it holds — the facts come from content/profile.ts.
 */
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RigidBody, CylinderCollider } from "@react-three/rapier";
import * as THREE from "three";
import { useAppStore } from "../../state/store";
import type { MapXZ } from "./layout";
import SurfaceAnchor, { useAnchor } from "./SurfaceAnchor";
import { KEY, useProximity } from "./proximity";
import Prompt from "./Prompt";
import { spawnSparks } from "./particleQueue";
import { playPickup } from "./sfx";

const BEAM_HEIGHT = 24;

export default function FactBeacon({ id, at, index }: { id: string; at: MapXZ; index: number }) {
  const anchor = useAnchor(at);
  const crystal = useRef<THREE.Mesh>(null);
  const collected = useAppStore((s) => s.collected.has(id));
  const collect = useAppStore((s) => s.collect);

  const { inRange, sensorProps } = useProximity("interact", () => {
    if (collected) return;
    collect(id);
    playPickup();
    const p = anchor.toWorld([0, 1.1, 0]);
    spawnSparks(p.x, p.y, p.z, 40, "#7aa2ff", 2.6);
  });

  useFrame((state) => {
    const c = crystal.current;
    if (!c) return;
    const t = state.clock.elapsedTime;
    c.rotation.y = t * 0.6;
    c.position.y = 1.1 + Math.sin(t * 1.5 + index) * 0.08;
    c.scale.setScalar(1 + Math.sin(t * 3) * 0.06);
  });

  const color = collected ? "#4a5468" : "#7aa2ff";

  return (
    <SurfaceAnchor anchor={anchor}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.35, 0.45, 0.3, 8]} />
        <meshStandardMaterial color="#5a5f6b" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh ref={crystal} position={[0, 1.1, 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={collected ? 0.3 : 1.6} roughness={0.25} toneMapped={false} />
      </mesh>
      <mesh position={[0, BEAM_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.03, 0.03, BEAM_HEIGHT, 6, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={collected ? 0.08 : 0.45} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      <RigidBody type="fixed" colliders={false} sensor>
        <CylinderCollider args={[1, 1.3]} position={[0, 1, 0]} {...sensorProps} />
      </RigidBody>

      {inRange && !collected && <Prompt position={[0, 2.1, 0]} text={`${KEY.interact} Recover data module`} />}
    </SurfaceAnchor>
  );
}

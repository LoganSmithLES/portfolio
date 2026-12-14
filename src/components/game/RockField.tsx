/**
 * Loose moon rocks you can pick up (F), carry, and throw (F again) — try
 * the hoop. While held, a rock is pinned in front of the camera every frame
 * (a dynamic body we override, rather than switching body types). Hard
 * landings kick up dust. Rocks are tagged "rock" so the hoop counts them.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, type CollisionEnterPayload, type RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { surfacePoint } from "./planet";
import { ROCKS } from "./layout";
import { onAction } from "./input";
import { world } from "./shared";
import { spawnDust } from "./particleQueue";
import { useAppStore } from "../../state/store";

const PICKUP_RANGE = 2.4;
const HOLD_DISTANCE = 1.6;
const THROW_SPEED = 11;

// Scratch vectors (one rock field).
const dir = new THREE.Vector3();
const holdPos = new THREE.Vector3();
const impactUp = new THREE.Vector3();

export default function RockField() {
  const bodies = useRef<(RapierRigidBody | null)[]>([]);
  const heldIndex = useRef<number | null>(null);
  const { camera } = useThree();

  // Slightly different size/shape per rock, fixed per index.
  const rocks = useMemo(
    () =>
      ROCKS.map((at, i) => ({
        position: surfacePoint(at, 0.6).toArray(),
        scale: 0.8 + ((i * 37) % 10) / 20,
        detail: i % 3 === 0 ? 1 : 0,
      })),
    []
  );

  useEffect(
    () =>
      onAction("throw", () => {
        if (useAppStore.getState().driving) return;

        if (heldIndex.current !== null) {
          const body = bodies.current[heldIndex.current];
          if (body) {
            camera.getWorldDirection(dir);
            // Along the view, plus a little lift away from the ground.
            dir.multiplyScalar(THROW_SPEED).addScaledVector(world.up, 2);
            body.setLinvel({ x: dir.x, y: dir.y, z: dir.z }, true);
          }
          heldIndex.current = null;
          return;
        }

        let nearest = -1;
        let nearestDist = PICKUP_RANGE;
        bodies.current.forEach((body, i) => {
          if (!body) return;
          const p = body.translation();
          const d = Math.hypot(p.x - world.focus.x, p.y - world.focus.y, p.z - world.focus.z);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = i;
          }
        });
        if (nearest >= 0) heldIndex.current = nearest;
      }),
    [camera]
  );

  useFrame(() => {
    if (heldIndex.current === null) return;
    const body = bodies.current[heldIndex.current];
    if (!body) return;
    camera.getWorldDirection(dir);
    holdPos.copy(camera.position).addScaledVector(dir, HOLD_DISTANCE);
    body.setTranslation(holdPos, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  });

  const onImpact = (i: number) => (payload: CollisionEnterPayload) => {
    if (heldIndex.current === i) return;
    const v = payload.target.rigidBody?.linvel();
    if (!v || Math.hypot(v.x, v.y, v.z) < 3.5) return;
    const p = payload.target.rigidBody!.translation();
    impactUp.set(p.x, p.y, p.z).normalize();
    spawnDust(p.x - impactUp.x * 0.2, p.y - impactUp.y * 0.2, p.z - impactUp.z * 0.2, 8, 1.1, 0.5);
  };

  return (
    <>
      {rocks.map((rock, i) => (
        <RigidBody
          key={i}
          ref={(el) => {
            bodies.current[i] = el;
          }}
          position={rock.position}
          colliders="ball"
          restitution={0.3}
          friction={0.8}
          mass={0.4}
          userData={{ tag: "rock" }}
          onCollisionEnter={onImpact(i)}
        >
          <mesh castShadow receiveShadow scale={rock.scale}>
            <icosahedronGeometry args={[0.28, rock.detail]} />
            <meshStandardMaterial color="#8f887f" roughness={1} flatShading />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}

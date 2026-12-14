/**
 * Drivable lunar rover (a low-poly homage to Apollo's Lunar Roving Vehicle).
 *
 * Physics: a dynamic rigid body with a chassis box plus four ball colliders
 * at the wheels, so it genuinely rolls over the terrain and shoves rocks.
 * Handling is arcade rather than simulation — while the wheels touch the
 * ground we steer the velocity directly:
 *   - forward speed eases towards throttle × max speed,
 *   - sideways speed is damped hard ("tyre grip"), so it doesn't skate,
 *   - yaw rate scales with speed (no turning on the spot; reverse inverts).
 * If it tips past ~55° from local up (away from the moon's centre) a
 * corrective torque rolls it back onto its wheels. All of this is done in
 * the rover's own frame, so it works the same anywhere on the sphere —
 * drive straight and you'll lap the moon in about half a minute.
 *
 * At night the headlamps and the dust they light up are the only way to see,
 * so the lamps switch on whenever someone's driving. The rear wheels leave
 * tyre tracks (Tracks.tsx).
 *
 * Controls: R to get in/out, W/S throttle, A/D steer (or the touch stick).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { BallCollider, CuboidCollider, RigidBody, useRapier, type RapierRigidBody } from "@react-three/rapier";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { Controls } from "./controls";
import { onAction, stick } from "./input";
import { world } from "./shared";
import { spawnDust, spawnPrint } from "./particleQueue";
import { playClunk } from "./sfx";
import { KEY } from "./proximity";
import Prompt from "./Prompt";
import { MOON_RADIUS, makeAnchor } from "./planet";
import { ROVER } from "./layout";
import { useAppStore } from "../../state/store";

const MAX_SPEED = 10;
const ACCEL = 2.2;
const GRIP = 7;
const TURN_RATE = 1.7;
const WHEEL_R = 0.34;
const WHEELS: [number, number][] = [
  [0.95, 1.0],
  [-0.95, 1.0],
  [0.95, -1.0],
  [-0.95, -1.0],
];

const clamp = THREE.MathUtils.clamp;

function Wheel({ spinRef, steerRef }: { spinRef: (g: THREE.Group | null) => void; steerRef?: (g: THREE.Group | null) => void }) {
  return (
    <group ref={steerRef}>
      <group ref={spinRef}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.22, 16]} />
          <meshStandardMaterial color="#b8ab8a" roughness={0.9} metalness={0.3} />
        </mesh>
        {/* hub + chevron treads so you can see the wheel turning */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.24, 10]} />
          <meshStandardMaterial color="#5c6370" metalness={0.6} roughness={0.4} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <group key={i} rotation={[(i / 8) * Math.PI * 2, 0, 0]}>
            <mesh position={[0, WHEEL_R, 0]}>
              <boxGeometry args={[0.24, 0.03, 0.07]} />
              <meshStandardMaterial color="#7d745f" roughness={1} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function SeatedAstronaut() {
  return (
    <group position={[-0.35, 0.72, -0.05]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.24, 0.3, 4, 8]} />
        <meshStandardMaterial color="#eef1f5" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#f4f6f9" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.45, 0.11]}>
        <sphereGeometry args={[0.14, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color="#6fd6f0" roughness={0.15} metalness={0.4} />
      </mesh>
      {/* arms reaching for the hand controller */}
      <mesh position={[0.18, 0.05, 0.25]} rotation={[1.1, 0, -0.3]} castShadow>
        <capsuleGeometry args={[0.07, 0.3, 4, 8]} />
        <meshStandardMaterial color="#eef1f5" />
      </mesh>
    </group>
  );
}

export default function Rover() {
  const body = useRef<RapierRigidBody>(null);
  const spin = useRef<(THREE.Group | null)[]>([]);
  const steer = useRef<(THREE.Group | null)[]>([]);
  const lampTargets = useRef<(THREE.Object3D | null)[]>([]);
  const lamps = useRef<(THREE.SpotLight | null)[]>([]);
  const wheelAngle = useRef(0);
  const steerAngle = useRef(0);
  const dustTimer = useRef(0);
  const trackDistance = useRef(0);
  const nearbyRef = useRef(false);
  const [nearby, setNearby] = useState(false);

  const driving = useAppStore((s) => s.driving);
  const setDriving = useAppStore((s) => s.setDriving);
  const drivingRef = useRef(driving);
  useEffect(() => {
    drivingRef.current = driving;
  }, [driving]);

  const { world: physics, rapier } = useRapier();
  const [, getKeys] = useKeyboardControls<Controls>();

  // Parked beside the landing site, standing upright on the sphere.
  const spawn = useMemo(() => {
    const anchor = makeAnchor(ROVER, 40);
    return {
      position: anchor.toWorld([0, 0.7, 0]).toArray(),
      rotation: new THREE.Euler().setFromQuaternion(anchor.quaternion).toArray().slice(0, 3) as [number, number, number],
      quaternion: anchor.quaternion.clone(),
    };
  }, []);

  // Scratch objects reused every frame (no garbage per frame).
  const tmp = useMemo(
    () => ({
      q: new THREE.Quaternion(),
      forward: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      planetUp: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      av: new THREE.Vector3(),
      v: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      pos: new THREE.Vector3(),
      prev: new THREE.Vector3(),
    }),
    []
  );

  // Point each headlamp at its target (a child object a few metres ahead).
  useEffect(() => {
    lamps.current.forEach((lamp, i) => {
      const target = lampTargets.current[i];
      if (lamp && target) lamp.target = target;
    });
  }, []);

  useEffect(
    () =>
      onAction("ride", () => {
        const b = body.current;
        if (!b) return;
        if (drivingRef.current) {
          // Step out on the driver's side, a little above the ground.
          const t = b.translation();
          const r = b.rotation();
          tmp.q.set(r.x, r.y, r.z, r.w);
          const side = new THREE.Vector3(1.9, 0, 0).applyQuaternion(tmp.q);
          const exit = new THREE.Vector3(t.x, t.y, t.z).add(side);
          world.exitTo = exit.addScaledVector(exit.clone().normalize(), 1.3);
          setDriving(false);
          playClunk();
        } else if (nearbyRef.current) {
          setDriving(true);
          playClunk();
        }
      }),
    [setDriving, tmp]
  );

  useFrame((_, raw) => {
    const b = body.current;
    if (!b) return;
    const delta = Math.min(raw, 0.05);
    const t = b.translation();
    world.roverPosition.set(t.x, t.y, t.z);
    tmp.pos.set(t.x, t.y, t.z);
    const radius = tmp.pos.length();
    tmp.planetUp.copy(tmp.pos).divideScalar(radius || 1);

    // Fell through the ground or launched into orbit: tow it back to its parking spot.
    if (radius < MOON_RADIUS - 8 || radius > MOON_RADIUS + 150) {
      const [x, y, z] = spawn.position;
      b.setTranslation({ x, y, z }, true);
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setAngvel({ x: 0, y: 0, z: 0 }, true);
      b.setRotation(spawn.quaternion, true);
    }

    if (!drivingRef.current) {
      const near = world.focus.distanceTo(world.roverPosition) < 3.4;
      if (near !== nearbyRef.current) {
        nearbyRef.current = near;
        setNearby(near);
      }
    }

    const r = b.rotation();
    tmp.q.set(r.x, r.y, r.z, r.w);
    tmp.forward.set(0, 0, 1).applyQuaternion(tmp.q);
    tmp.right.set(1, 0, 0).applyQuaternion(tmp.q);
    tmp.up.set(0, 1, 0).applyQuaternion(tmp.q);

    const grounded =
      physics.castRay(
        new rapier.Ray({ x: t.x, y: t.y, z: t.z }, { x: -tmp.up.x, y: -tmp.up.y, z: -tmp.up.z }),
        WHEEL_R + 0.35,
        true,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        b
      ) !== null;

    let throttle = 0;
    let steerInput = 0;
    if (drivingRef.current) {
      const k = getKeys();
      throttle = clamp((k.forward ? 1 : 0) - (k.backward ? 1 : 0) + stick.y, -1, 1);
      steerInput = clamp((k.right ? 1 : 0) - (k.left ? 1 : 0) + stick.x, -1, 1);
    }

    const lv = b.linvel();
    tmp.vel.set(lv.x, lv.y, lv.z);
    let fwd = tmp.vel.dot(tmp.forward);

    if (grounded) {
      const lat = tmp.vel.dot(tmp.right);
      // Everything that isn't forward/sideways (mostly gravity) is kept as-is.
      tmp.v.copy(tmp.vel).addScaledVector(tmp.forward, -fwd).addScaledVector(tmp.right, -lat);
      const target = throttle * MAX_SPEED * (throttle < 0 ? 0.5 : 1);
      fwd += (target - fwd) * Math.min(1, delta * (throttle === 0 ? 1.6 : ACCEL));
      const newLat = lat * (1 - Math.min(1, delta * GRIP));
      tmp.v.addScaledVector(tmp.forward, fwd).addScaledVector(tmp.right, newLat);
      b.setLinvel({ x: tmp.v.x, y: tmp.v.y, z: tmp.v.z }, true);

      // Replace only the spin about the rover's own up axis (the steering).
      const av = b.angvel();
      tmp.av.set(av.x, av.y, av.z);
      const yawRate = -steerInput * TURN_RATE * clamp(fwd / 3, -1, 1);
      tmp.av.addScaledVector(tmp.up, yawRate - tmp.av.dot(tmp.up));
      b.setAngvel({ x: tmp.av.x, y: tmp.av.y, z: tmp.av.z }, true);
    }

    // Self-righting when tipped well past the point of no return.
    if (tmp.up.dot(tmp.planetUp) < 0.55) {
      const axis = tmp.v.crossVectors(tmp.up, tmp.planetUp);
      b.applyTorqueImpulse({ x: axis.x * delta * 6, y: axis.y * delta * 6, z: axis.z * delta * 6 }, true);
    }

    world.roverForward.copy(tmp.forward);
    if (drivingRef.current) {
      world.focus.copy(tmp.pos).addScaledVector(tmp.planetUp, 0.4);
      world.up.copy(tmp.planetUp);
      world.speed = Math.min(1, Math.abs(fwd) / MAX_SPEED);
      if (tmp.prev.lengthSq() > 0) world.odometer += Math.min(2, tmp.prev.distanceTo(tmp.pos));
      tmp.prev.copy(tmp.pos);
    } else {
      tmp.prev.set(0, 0, 0);
    }

    // Headlamps on while someone's at the wheel.
    lamps.current.forEach((lamp) => lamp && (lamp.intensity = drivingRef.current ? 30 : 0));

    // Wheel spin and front-wheel steering, purely visual.
    wheelAngle.current += (fwd * delta) / WHEEL_R;
    steerAngle.current += (-steerInput * 0.45 - steerAngle.current) * Math.min(1, delta * 8);
    spin.current.forEach((g) => g && (g.rotation.x = wheelAngle.current));
    steer.current.forEach((g) => g && (g.rotation.y = steerAngle.current));

    // Rooster tails of dust from the rear wheels.
    dustTimer.current += delta;
    if (grounded && Math.abs(fwd) > 1.5 && dustTimer.current > 0.07) {
      dustTimer.current = 0;
      for (const [wx, wz] of WHEELS.slice(2)) {
        tmp.v.set(wx, -WHEEL_R + 0.05, wz).applyQuaternion(tmp.q);
        spawnDust(t.x + tmp.v.x, t.y + tmp.v.y, t.z + tmp.v.z, 2, 0.7 + Math.abs(fwd) * 0.08, 0.7);
      }
    }

    // Tyre tracks: a short segment under each rear wheel every 0.4 m.
    trackDistance.current += Math.abs(fwd) * delta;
    if (grounded && trackDistance.current > 0.4) {
      trackDistance.current = 0;
      for (const [wx, wz] of WHEELS.slice(2)) {
        tmp.v.set(wx, -WHEEL_R + 0.03, wz).applyQuaternion(tmp.q).add(tmp.pos);
        spawnPrint(tmp.v, tmp.up, tmp.forward, "tyre");
      }
    }
  });

  return (
    <RigidBody
      ref={body}
      position={spawn.position}
      rotation={spawn.rotation}
      colliders={false}
      friction={0.3}
      linearDamping={0.25}
      angularDamping={2.5}
      userData={{ tag: "rover" }}
    >
      <CuboidCollider args={[0.78, 0.12, 1.25]} position={[0, 0.32, 0]} />
      {WHEELS.map(([wx, wz]) => (
        <BallCollider key={`${wx}${wz}`} args={[WHEEL_R]} position={[wx, 0, wz]} friction={0.4} />
      ))}

      {/* chassis */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.1, 2.4]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.55} roughness={0.45} />
      </mesh>
      {/* gold fenders */}
      {WHEELS.map(([wx, wz]) => (
        <mesh key={`f${wx}${wz}`} position={[wx, WHEEL_R + 0.12, wz]} castShadow>
          <boxGeometry args={[0.3, 0.04, 0.78]} />
          <meshStandardMaterial color="#c9a96e" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* seats */}
      {[-0.35, 0.35].map((sx) => (
        <group key={sx} position={[sx, 0.42, -0.1]}>
          <mesh castShadow>
            <boxGeometry args={[0.5, 0.06, 0.5]} />
            <meshStandardMaterial color="#8ea0b5" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.28, -0.24]} rotation={[-0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.5, 0.5, 0.05]} />
            <meshStandardMaterial color="#8ea0b5" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* control console with the T-handle hand controller */}
      <mesh position={[0, 0.62, 0.5]} castShadow>
        <boxGeometry args={[0.36, 0.24, 0.14]} />
        <meshStandardMaterial color="#3a4150" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.82, 0.48]}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 6]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.6} />
      </mesh>
      {/* high-gain "umbrella" antenna */}
      <mesh position={[0.6, 0.95, 0.85]}>
        <cylinderGeometry args={[0.025, 0.025, 1.2, 6]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.6} />
      </mesh>
      <mesh position={[0.6, 1.6, 0.85]} rotation={[0.3, 0, -0.2]} castShadow>
        <cylinderGeometry args={[0.48, 0.03, 0.18, 16, 1, true]} />
        <meshStandardMaterial color="#eef0f3" metalness={0.3} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      {/* TV camera on the nose */}
      <mesh position={[-0.45, 0.62, 1.05]} castShadow>
        <boxGeometry args={[0.18, 0.16, 0.26]} />
        <meshStandardMaterial color="#c9a96e" metalness={0.6} roughness={0.35} />
      </mesh>
      {/* headlamps (an addition — the real LRV only ever drove in daylight) */}
      {[-0.5, 0.5].map((lx) => (
        <mesh key={lx} position={[lx, 0.45, 1.24]}>
          <boxGeometry args={[0.16, 0.08, 0.04]} />
          <meshStandardMaterial color="#fff6e0" emissive="#fff6e0" emissiveIntensity={driving ? 2 : 0.1} toneMapped={false} />
        </mesh>
      ))}
      {/* one shared beam for both lamps keeps the light count (and GPU cost) down */}
      <spotLight
        ref={(l) => {
          lamps.current[0] = l;
        }}
        position={[0, 0.5, 1.3]}
        angle={0.65}
        penumbra={0.5}
        distance={24}
        intensity={0}
        color="#fff1d6"
      />
      <object3D
        ref={(o) => {
          lampTargets.current[0] = o;
        }}
        position={[0, -0.4, 7]}
      />


      {WHEELS.map(([wx, wz], i) => (
        <group key={`w${wx}${wz}`} position={[wx, 0, wz]}>
          <Wheel
            spinRef={(g) => {
              spin.current[i] = g;
            }}
            steerRef={
              i < 2
                ? (g) => {
                    steer.current[i] = g;
                  }
                : undefined
            }
          />
        </group>
      ))}

      {driving && <SeatedAstronaut />}
      {nearby && !driving && <Prompt position={[0, 2.2, 0]} text={`${KEY.ride} Drive the rover`} />}
    </RigidBody>
  );
}

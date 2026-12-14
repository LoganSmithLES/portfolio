/**
 * Hidden references scattered over the moon — two of them on the far side,
 * where Earth never rises. Each is built from primitive shapes (homages, not
 * copied assets), has a solid collider, shimmers faintly gold until found,
 * and shows a card from content/easterEggs.ts when you press E next to it.
 */
import { useMemo, type ReactNode } from "react";
import { BallCollider, CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { EGGS, APOLLO_YAW } from "./layout";
import SurfaceAnchor, { useAnchor } from "./SurfaceAnchor";
import { KEY, useProximity } from "./proximity";
import Prompt from "./Prompt";
import { spawnSparks } from "./particleQueue";
import { playDiscovery } from "./sfx";
import { useAppStore } from "../../state/store";

function Discoverable({
  id,
  yaw = 0,
  radius = 2,
  promptY = 2.4,
  children,
}: {
  id: keyof typeof EGGS;
  yaw?: number;
  radius?: number;
  promptY?: number;
  children: ReactNode;
}) {
  const anchor = useAnchor(EGGS[id], yaw);
  const found = useAppStore((s) => s.eggsFound.has(id));
  const findEgg = useAppStore((s) => s.findEgg);
  const { inRange, sensorProps } = useProximity("interact", () => {
    if (!found) {
      playDiscovery();
      const p = anchor.toWorld([0, 1.6, 0]);
      spawnSparks(p.x, p.y, p.z, 36, "#d9b876", 2.2);
    }
    findEgg(id);
  });

  return (
    <SurfaceAnchor anchor={anchor}>
      {children}
      <RigidBody type="fixed" colliders={false} sensor>
        <CylinderCollider args={[1.4, radius]} position={[0, 1.4, 0]} {...sensorProps} />
      </RigidBody>
      {!found && <Sparkles count={10} scale={[1.8, 2.4, 1.8]} position={[0, 1.4, 0]} size={3} speed={0.35} color="#d9b876" opacity={0.75} />}
      {inRange && <Prompt position={[0, promptY, 0]} text={`${KEY.interact} ${found ? "Read again" : "Inspect"}`} />}
    </SurfaceAnchor>
  );
}

/** Builds a canvas texture once (chequerboards, the robot's face). */
function useCanvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) draw(ctx);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (repeat) {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(...repeat);
    }
    return tex;
    // The drawing is static; build exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Monolith() {
  // 1 : 4 : 9 — thickness : width : height.
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[0.6, 1.35, 0.15]} position={[0, 1.35, 0]} />
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 2.7, 0.3]} />
        <meshStandardMaterial color="#050506" roughness={0.12} metalness={0.7} />
      </mesh>
    </RigidBody>
  );
}

function CheckeredRocket() {
  const checks = useCanvasTexture(
    64,
    64,
    (ctx) => {
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          ctx.fillStyle = (i + j) % 2 ? "#f2f2f2" : "#c8102e";
          ctx.fillRect(i * 32, j * 32, 32, 32);
        }
    },
    [4, 6]
  );

  return (
    <RigidBody type="fixed" colliders={false}>
      <CylinderCollider args={[3.2, 0.9]} position={[0, 3.6, 0]} />
      <mesh position={[0, 3.6, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.95, 5.6, 24]} />
        <meshStandardMaterial map={checks} roughness={0.5} />
      </mesh>
      <mesh position={[0, 7.4, 0]} castShadow>
        <coneGeometry args={[0.85, 2.0, 24]} />
        <meshStandardMaterial map={checks} roughness={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0, 1.2, 1.25]} castShadow>
              <boxGeometry args={[0.08, 2.0, 0.9]} />
              <meshStandardMaterial color="#c8102e" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.25, 1.45]}>
              <cylinderGeometry args={[0.12, 0.18, 0.5, 8]} />
              <meshStandardMaterial color="#d8d8d8" />
            </mesh>
          </group>
        );
      })}
    </RigidBody>
  );
}

function MeliesCapsule() {
  // Nose-down at a jaunty angle, as if it just hit the Man in the Moon's eye.
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[0.7, 0.9, 0.7]} position={[0, 0.8, 0]} />
      <group position={[0, 0.9, 0]} rotation={[0.65, 0.4, 0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.65, 0.65, 1.8, 20]} />
          <meshStandardMaterial color="#b08d57" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, -1.45, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[0.65, 1.1, 20]} />
          <meshStandardMaterial color="#9d7b48" metalness={0.7} roughness={0.35} />
        </mesh>
        {[-0.6, 0, 0.6].map((h) => (
          <mesh key={h} position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.67, 0.035, 6, 24]} />
            <meshStandardMaterial color="#e4d4a8" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        {/* porthole */}
        <mesh position={[0, 0.2, 0.64]}>
          <circleGeometry args={[0.18, 16]} />
          <meshStandardMaterial color="#1c2a3a" metalness={0.8} roughness={0.1} />
        </mesh>
      </group>
      {/* the impact crater rim */}
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[1.5, 0.18, 6, 24]} />
        <meshStandardMaterial color="#8d8880" roughness={1} />
      </mesh>
    </RigidBody>
  );
}

function CheeseWedge() {
  const holes: [number, number, number][] = [
    [0.25, 0.32, 0.18],
    [0.45, 0.18, 0.33],
    [0.18, 0.12, 0.42],
  ];
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[0.45, 0.25, 0.45]} position={[0.3, 0.25, 0.3]} />
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.85, 0.5, 24, 1, false, 0, Math.PI / 3]} />
        <meshStandardMaterial color="#f2c94c" roughness={0.7} />
      </mesh>
      {holes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial color="#b88f22" roughness={0.9} />
        </mesh>
      ))}
    </RigidBody>
  );
}

function FriendlyRobot() {
  const face = useCanvasTexture(128, 96, (ctx) => {
    ctx.fillStyle = "#101418";
    ctx.fillRect(0, 0, 128, 96);
    ctx.fillStyle = "#ffd447";
    ctx.beginPath();
    ctx.arc(64, 48, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#101418";
    ctx.beginPath();
    ctx.arc(50, 40, 5, 0, Math.PI * 2);
    ctx.arc(78, 40, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#101418";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 50, 20, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  });

  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[0.4, 1.1, 0.35]} position={[0, 1.1, 0]} />
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 1.2, 8]} />
        <meshStandardMaterial color="#9aa1ac" metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[0.8, 0.7, 0.55]} />
        <meshStandardMaterial color="#e8eaee" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.55, 0.28]}>
        <planeGeometry args={[0.42, 0.32]} />
        <meshStandardMaterial map={face} emissive="#ffffff" emissiveMap={face} emissiveIntensity={0.6} toneMapped={false} />
      </mesh>
    </RigidBody>
  );
}

function GolfTee() {
  return (
    <>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.4, 6]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.5} />
      </mesh>
      <mesh position={[0.18, 1.25, 0]}>
        <boxGeometry args={[0.36, 0.22, 0.01]} />
        <meshStandardMaterial color="#c8102e" />
      </mesh>
      {/* A real physics ball: knock it about with the laser or the rover. It counts in the hoop. */}
      <RigidBody colliders={false} position={[0.5, 0.3, 0.3]} restitution={0.6} friction={0.4} userData={{ tag: "rock" }}>
        <BallCollider args={[0.08]} />
        <mesh castShadow>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      </RigidBody>
    </>
  );
}

function Plaque() {
  return (
    <group position={[0, 0.75, 0]} rotation={[-0.15, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.46, 0.3, 0.02]} />
        <meshStandardMaterial color="#c7ccd4" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[0.38, 0.22]} />
        <meshStandardMaterial color="#8d939c" metalness={0.8} roughness={0.35} />
      </mesh>
    </group>
  );
}

/**
 * A glass prism splitting a beam of white light into a spectrum — a nod to
 * the cover of The Dark Side of the Moon. It glows, so it's easy to find in
 * the far side's night.
 */
function Prism() {
  const spectrum = ["#ff3b3b", "#ff9a2e", "#ffe14a", "#4fd36b", "#3b8cff", "#8a5cff"];
  return (
    <RigidBody type="fixed" colliders={false}>
      <CylinderCollider args={[0.55, 0.75]} position={[0, 0.55, 0]} />
      {/* the prism: a three-sided cylinder lying on its side */}
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.9, 3]} />
        <meshStandardMaterial color="#d8ecff" transparent opacity={0.42} roughness={0.05} metalness={0.1} emissive="#9fc6ff" emissiveIntensity={0.25} />
      </mesh>
      {/* incoming white beam */}
      <mesh position={[-1.7, 0.55, 0]} rotation={[0, 0, -Math.PI / 2 + 0.28]}>
        <boxGeometry args={[0.035, 2.2, 0.035]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      {/* outgoing spectrum, fanning out */}
      {spectrum.map((c, i) => (
        <mesh key={c} position={[1.75, 0.72 - i * 0.03, 0]} rotation={[0, 0, -Math.PI / 2 - 0.06 - i * 0.045]}>
          <boxGeometry args={[0.05, 2.4, 0.03]} />
          <meshBasicMaterial color={c} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </RigidBody>
  );
}

/** Chang'e 4's little rover, Yutu-2: gold body, two solar wings, camera mast, six wheels. */
function Yutu() {
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[0.55, 0.45, 0.7]} position={[0, 0.45, 0]} />
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.8, 0.4, 1.1]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.85, 0.74, 0]} rotation={[0, 0, s * -0.25]} castShadow>
          <boxGeometry args={[0.9, 0.03, 0.9]} />
          <meshStandardMaterial color="#1e2a4a" metalness={0.5} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 1.05, 0.4]}>
        <cylinderGeometry args={[0.03, 0.03, 0.7, 6]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.42, 0.4]} castShadow>
        <boxGeometry args={[0.32, 0.14, 0.14]} />
        <meshStandardMaterial color="#e8eaee" />
      </mesh>
      {[-0.45, 0, 0.45].flatMap((wz) =>
        [-0.46, 0.46].map((wx) => (
          <mesh key={`${wx}${wz}`} position={[wx, 0.15, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.1, 12]} />
            <meshStandardMaterial color="#9aa1ac" metalness={0.4} roughness={0.6} />
          </mesh>
        ))
      )}
    </RigidBody>
  );
}

export default function EasterEggs() {
  return (
    <>
      {/* Tycho homage: dead centre of the bright-rayed crater. */}
      <Discoverable id="monolith" promptY={3.2}>
        <Monolith />
      </Discoverable>
      <Discoverable id="tintin" radius={2.6} promptY={3}>
        <CheckeredRocket />
      </Discoverable>
      <Discoverable id="melies" radius={2.4}>
        <MeliesCapsule />
      </Discoverable>
      <Discoverable id="cheese" radius={1.6} promptY={1.6}>
        <CheeseWedge />
      </Discoverable>
      <Discoverable id="gerty">
        <FriendlyRobot />
      </Discoverable>
      <Discoverable id="golf" radius={1.6}>
        <GolfTee />
      </Discoverable>
      <Discoverable id="plaque" yaw={APOLLO_YAW} radius={1.3} promptY={1.7}>
        <Plaque />
      </Discoverable>
      <Discoverable id="prism" yaw={30} radius={2.4} promptY={2}>
        <Prism />
      </Discoverable>
      <Discoverable id="yutu" yaw={-60} radius={2} promptY={2.2}>
        <Yutu />
      </Discoverable>
    </>
  );
}

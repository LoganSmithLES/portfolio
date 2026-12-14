/**
 * Tranquility Base homage: a low-poly Apollo Lunar Module (gold descent
 * stage, four legs with footpads, ascent cabin, ladder) and the US flag.
 *
 * The flag is drawn once onto a small canvas (13 stripes + canton with a
 * grid of stars) and hung from a horizontal rod — like the real one, which
 * looked "waving" in photos only because of that rod, since there's no wind.
 * The plaque on the ladder is one of the easter eggs (see EasterEggs.tsx).
 */
import { useMemo } from "react";
import * as THREE from "three";
import { RigidBody } from "@react-three/rapier";
import { APOLLO_SITE, APOLLO_YAW } from "./layout";
import SurfaceAnchor, { useAnchor } from "./SurfaceAnchor";

function useFlagTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 130;
    canvas.height = 100;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.CanvasTexture(canvas);

    const stripeHeight = canvas.height / 13;
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#b22234" : "#ffffff";
      ctx.fillRect(0, i * stripeHeight, canvas.width, stripeHeight);
    }

    const cantonWidth = canvas.width * 0.4;
    const cantonHeight = stripeHeight * 7;
    ctx.fillStyle = "#3c3b6e";
    ctx.fillRect(0, 0, cantonWidth, cantonHeight);

    ctx.fillStyle = "#ffffff";
    const rows = 6;
    const cols = 5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) * (cantonWidth / cols);
        const y = (r + 0.5) * (cantonHeight / rows);
        ctx.beginPath();
        ctx.arc(x, y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);
}

function FlagAndPole({ position }: { position: [number, number, number] }) {
  const flagTexture = useFlagTexture();

  return (
    <group position={position}>
      {/* pole */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.025, 2.2, 8]} />
        <meshStandardMaterial color="#c7ccd4" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* horizontal rod (the flag hangs rigidly, per the real deployment) */}
      <mesh position={[0.32, 2.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.66, 8]} />
        <meshStandardMaterial color="#c7ccd4" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* flag cloth */}
      <mesh position={[0.32, 1.85, 0]} castShadow>
        <planeGeometry args={[0.64, 0.42]} />
        <meshStandardMaterial map={flagTexture} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
    </group>
  );
}

function LunarLander({ position }: { position: [number, number, number] }) {
  const legAngles = [45, 135, 225, 315].map((deg) => (deg * Math.PI) / 180);

  return (
    <RigidBody type="fixed" colliders="cuboid" position={position}>
      <group>
        {/* descent stage */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.95, 0.95, 0.7, 8]} />
          <meshStandardMaterial color="#b9902f" metalness={0.5} roughness={0.55} />
        </mesh>

        {/* legs + footpads */}
        {legAngles.map((angle) => {
          const dx = Math.cos(angle);
          const dz = Math.sin(angle);
          return (
            <group key={angle}>
              <mesh
                position={[dx * 1.15, 0.28, dz * 1.15]}
                rotation={[dz * 0.55, 0, -dx * 0.55]}
                castShadow
              >
                <cylinderGeometry args={[0.035, 0.035, 0.9, 6]} />
                <meshStandardMaterial color="#d8dde4" metalness={0.4} roughness={0.5} />
              </mesh>
              <mesh position={[dx * 1.7, 0.03, dz * 1.7]} castShadow>
                <cylinderGeometry args={[0.22, 0.22, 0.06, 10]} />
                <meshStandardMaterial color="#9aa1ac" metalness={0.3} roughness={0.6} />
              </mesh>
            </group>
          );
        })}

        {/* ascent stage cabin */}
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[0.85, 0.75, 0.85]} />
          <meshStandardMaterial color="#eef1f5" metalness={0.15} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.5, 0.4, 8]} />
          <meshStandardMaterial color="#d8dde4" metalness={0.2} roughness={0.6} />
        </mesh>

        {/* windows */}
        <mesh position={[0.3, 1.25, 0.43]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.16, 0.14, 0.02]} />
          <meshStandardMaterial color="#0a1420" metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[-0.3, 1.25, 0.43]}>
          <boxGeometry args={[0.16, 0.14, 0.02]} />
          <meshStandardMaterial color="#0a1420" metalness={0.6} roughness={0.2} />
        </mesh>

        {/* ladder on the +Z leg */}
        {[0.2, 0.35, 0.5, 0.65].map((h) => (
          <mesh key={h} position={[0.15, h, 1.05]} castShadow>
            <boxGeometry args={[0.25, 0.02, 0.03]} />
            <meshStandardMaterial color="#aab0ba" metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </RigidBody>
  );
}

export default function ApolloSite() {
  // Turned so the ladder (+Z) and flag face the landing site, where you start.
  // The plaque on the ladder is placed separately as an easter egg (layout.ts).
  const anchor = useAnchor(APOLLO_SITE, APOLLO_YAW);

  return (
    <SurfaceAnchor anchor={anchor}>
      <LunarLander position={[0, 0, 0]} />
      <FlagAndPole position={[1.6, anchor.groundY(1.6, 1.2), 1.2]} />
    </SurfaceAnchor>
  );
}

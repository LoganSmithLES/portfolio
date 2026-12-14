/**
 * The whole moon: the spherified-cube mesh from planet.ts with a matching
 * triangle-mesh collider, so what you see is exactly what you walk on, all
 * the way round.
 *
 * Surface detail comes from a CC0 Poly Haven texture (desaturated to look
 * like regolith) plus its normal map, tiled every ~5 m; vertex colours add
 * the large-scale light highlands, dark maria and Tycho's rays. Low-quality
 * mode uses fewer triangles for phones.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { RigidBody, TrimeshCollider } from "@react-three/rapier";
import { buildMoonGeometry } from "./planet";
import { useSafeTexture } from "./useSafeTexture";

export default function MoonGround({ quality }: { quality: "low" | "high" }) {
  const segments = quality === "high" ? 56 : 36;
  const colorMap = useSafeTexture("textures/regolith_color.jpg", { repeat: 14 });
  const normalMap = useSafeTexture("textures/regolith_normal.jpg", { repeat: 14, color: false });

  const { geometry, positions, indices } = useMemo(() => buildMoonGeometry(segments), [segments]);
  const normalScale = useMemo(() => new THREE.Vector2(0.9, 0.9), []);

  return (
    <RigidBody type="fixed" colliders={false} friction={1} restitution={0}>
      <TrimeshCollider args={[positions, indices]} />
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          // Re-create the material when maps arrive so the shader picks them up.
          key={`${colorMap ? 1 : 0}${normalMap ? 1 : 0}`}
          vertexColors
          color={colorMap ? "#ece8e0" : "#a29c96"}
          map={colorMap}
          normalMap={normalMap}
          normalScale={normalScale}
          roughness={1}
          metalness={0}
        />
      </mesh>
    </RigidBody>
  );
}

/**
 * Everything above the horizon, plus the lighting — on a moon you can walk
 * all the way round.
 *
 * - Day and night: the sun slowly circles the moon (one lunar "day" is 20
 *   minutes here instead of 29.5 Earth days), so the terminator sweeps across
 *   the surface. You land in the long shadows of early morning, like Apollo
 *   crews did (low sun made craters easier to judge). At night the helmet
 *   lamp (L) and the rover's headlamps matter.
 * - Earth hangs in a fixed spot above the near side, like the real one
 *   (the Moon is tidally locked). Walk to the far side and it sets behind
 *   the horizon. Its phase is computed from the real sun direction, so when
 *   it's night where you stand, Earth is nearly full and its "earthshine"
 *   faintly lights the ground.
 * - Milky Way (NASA SVS Deep Star Maps) and drei's <Stars> are centred on the
 *   camera so they behave as an infinitely distant sky.
 * - The sun's light is dimmed for things near the player while the sun is
 *   below *their* horizon — the cheap stand-in for the moon's own shadow.
 */
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useSafeTexture } from "./useSafeTexture";
import { INITIAL_HEADING, world } from "./shared";

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const DAY_SECONDS = 20 * 60;
/** Sun starts 25° above the horizon at the landing site, low and to the right of the view. */
const SUN_START = (25 * Math.PI) / 180;
const SUN_HORIZONTAL = new THREE.Vector3()
  .crossVectors(INITIAL_HEADING, Y_AXIS)
  .multiplyScalar(0.9)
  .addScaledVector(INITIAL_HEADING, -0.35)
  .normalize();

/** Earth: 14° above the landing site's horizon (as seen from the centre), straight ahead. */
export const EARTH_DIR = new THREE.Vector3().copy(INITIAL_HEADING).multiplyScalar(Math.cos(0.244)).addScaledVector(Y_AXIS, Math.sin(0.244)).normalize();
const EARTH_DISTANCE = 150;
const EARTH_RADIUS = 12;

// Scratch objects reused every frame.
const localUp = new THREE.Vector3();
const t1 = new THREE.Vector3();
const t2 = new THREE.Vector3();

export function sunDirectionAt(seconds: number, out: THREE.Vector3) {
  const phase = SUN_START + (seconds / DAY_SECONDS) * Math.PI * 2;
  return out.copy(SUN_HORIZONTAL).multiplyScalar(Math.cos(phase)).addScaledVector(Y_AXIS, Math.sin(phase));
}

function Lighting({ shadows }: { shadows: boolean }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const earthshine = useRef<THREE.DirectionalLight>(null);

  useFrame((state) => {
    sunDirectionAt(state.clock.elapsedTime, world.sunDir);
    localUp.copy(world.focus).normalize();
    const s = sun.current;
    if (s) {
      s.position.copy(world.focus).addScaledVector(world.sunDir, 60);
      s.target.position.copy(world.focus);
      s.target.updateMatrixWorld();
      s.intensity = 2.7 * THREE.MathUtils.smoothstep(world.sunDir.dot(localUp), -0.1, 0.08);
    }
    const e = earthshine.current;
    if (e) {
      e.position.copy(world.focus).addScaledVector(EARTH_DIR, 60);
      e.target.position.copy(world.focus);
      e.target.updateMatrixWorld();
      // Earthshine is strongest when Earth is "full", i.e. the sun is behind the moon from Earth's view.
      const fullness = (1 - world.sunDir.dot(EARTH_DIR)) / 2;
      e.intensity = 0.55 * fullness * THREE.MathUtils.smoothstep(EARTH_DIR.dot(localUp), -0.15, 0.2);
    }
  });

  return (
    <>
      <directionalLight
        ref={sun}
        intensity={2.7}
        color="#fff8ee"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
      />
      <directionalLight ref={earthshine} intensity={0} color="#9db8ff" />
      <ambientLight intensity={0.3} color="#8fa5c8" />
    </>
  );
}

/** Earth with a real phase: a tiny shader lights the Blue Marble from the moving sun direction. */
function Earth() {
  const map = useSafeTexture("textures/earth_2k.jpg");
  const earth = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({ map: { value: null as THREE.Texture | null }, hasMap: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) } }),
    []
  );

  useFrame((_, delta) => {
    if (earth.current) earth.current.rotation.y += delta * 0.01;
    uniforms.sunDir.value.copy(world.sunDir);
    uniforms.map.value = map;
    uniforms.hasMap.value = map ? 1 : 0;
  });

  const position = useMemo(() => EARTH_DIR.clone().multiplyScalar(EARTH_DISTANCE), []);

  return (
    <group position={position} rotation={[0.35, 0, 0.2]}>
      <mesh ref={earth}>
        <sphereGeometry args={[EARTH_RADIUS, 48, 48]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={/* glsl */ `
            varying vec2 vUv;
            varying vec3 vNormalW;
            void main() {
              vUv = uv;
              vNormalW = normalize(mat3(modelMatrix) * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={/* glsl */ `
            uniform sampler2D map;
            uniform float hasMap;
            uniform vec3 sunDir;
            varying vec2 vUv;
            varying vec3 vNormalW;
            void main() {
              vec3 base = hasMap > 0.5 ? texture2D(map, vUv).rgb : vec3(0.12, 0.25, 0.45);
              float light = smoothstep(-0.08, 0.3, dot(normalize(vNormalW), sunDir));
              gl_FragColor = vec4(base * (0.025 + 1.15 * light), 1.0);
              #include <colorspace_fragment>
            }
          `}
        />
      </mesh>
      {/* atmosphere glow */}
      <mesh scale={1.06}>
        <sphereGeometry args={[EARTH_RADIUS, 32, 32]} />
        <meshBasicMaterial color="#6fb6ff" transparent opacity={0.14} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

/** The sun: a white disc with a soft additive halo, far out along the sun direction. */
function SunDisc() {
  const group = useRef<THREE.Group>(null);
  const halo = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,248,230,1)");
      g.addColorStop(0.18, "rgba(255,240,210,0.55)");
      g.addColorStop(1, "rgba(255,240,210,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame(() => group.current?.position.copy(world.sunDir).multiplyScalar(240));

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[4, 16, 16]} />
        <meshBasicMaterial color="#fff6e4" fog={false} toneMapped={false} />
      </mesh>
      <sprite scale={70}>
        <spriteMaterial map={halo} transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} toneMapped={false} />
      </sprite>
    </group>
  );
}

/** Milky Way + stars, centred on the camera every frame so they act as an infinitely distant sky. */
function SkyDome({ quality }: { quality: "low" | "high" }) {
  const map = useSafeTexture("textures/milkyway_1k.jpg");
  const group = useRef<THREE.Group>(null);
  const { camera } = useThree();
  useFrame(() => group.current?.position.copy(camera.position));

  return (
    <group ref={group}>
      {map && (
        <mesh rotation={[0.6, 0, 0.9]} renderOrder={-1}>
          <sphereGeometry args={[320, 32, 32]} />
          <meshBasicMaterial map={map} color="#8a8f9e" side={THREE.BackSide} depthWrite={false} fog={false} />
        </mesh>
      )}
      <Stars radius={220} depth={60} count={quality === "high" ? 5000 : 2200} factor={4.5} saturation={0} fade speed={0.3} />
    </group>
  );
}

/** One reusable streak; every few seconds it flies across a random patch of the local sky. */
function ShootingStar() {
  const mesh = useRef<THREE.Mesh>(null);
  const streak = useRef({ wait: 3, life: 0, from: new THREE.Vector3(), dir: new THREE.Vector3() });
  const { camera } = useThree();

  useFrame((_, delta) => {
    const m = mesh.current;
    const state = streak.current;
    if (!m) return;
    if (state.life > 0) {
      state.life -= delta;
      const t = 1 - state.life / 0.8;
      m.position.copy(camera.position).add(state.from).addScaledVector(state.dir, t * 60);
      (m.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.9;
      m.visible = state.life > 0;
      return;
    }
    state.wait -= delta;
    if (state.wait <= 0) {
      localUp.copy(world.focus).normalize();
      t1.crossVectors(localUp, Math.abs(localUp.y) < 0.9 ? Y_AXIS : new THREE.Vector3(1, 0, 0)).normalize();
      t2.crossVectors(localUp, t1);
      const a = Math.random() * Math.PI * 2;
      const across = new THREE.Vector3().addScaledVector(t1, Math.cos(a)).addScaledVector(t2, Math.sin(a));
      state.from.copy(across).multiplyScalar(80).addScaledVector(localUp, 45 + Math.random() * 25);
      state.dir
        .copy(across)
        .negate()
        .addScaledVector(t1, Math.random() - 0.5)
        .addScaledVector(t2, Math.random() - 0.5)
        .addScaledVector(localUp, -0.35)
        .normalize();
      m.quaternion.setFromUnitVectors(Y_AXIS, state.dir);
      state.life = 0.8;
      state.wait = 5 + Math.random() * 9;
      m.visible = true;
    }
  });

  return (
    <mesh ref={mesh} visible={false}>
      <cylinderGeometry args={[0.04, 0.0, 9, 6]} />
      <meshBasicMaterial color="#e8f4ff" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
    </mesh>
  );
}

/** Fine dust drifting around the player, kept upright relative to the local ground. */
function DriftingDust({ quality }: { quality: "low" | "high" }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.position.copy(world.focus);
    g.quaternion.setFromUnitVectors(Y_AXIS, localUp.copy(world.focus).normalize());
  });
  return (
    <group ref={group}>
      <Sparkles count={quality === "high" ? 160 : 70} scale={[36, 8, 36]} size={1.6} speed={0.12} opacity={0.3} color="#c9d4e6" position={[0, 2, 0]} />
    </group>
  );
}

export default function SkyAndStars({ quality }: { quality: "low" | "high" }) {
  return (
    <>
      <color attach="background" args={["#020204"]} />
      <fog attach="fog" args={["#020204", 60, 200]} />
      <SkyDome quality={quality} />
      <Earth />
      <SunDisc />
      <ShootingStar />
      <DriftingDust quality={quality} />
      <Lighting shadows={quality === "high"} />
    </>
  );
}

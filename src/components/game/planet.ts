/**
 * The Moon as a small planet you can walk all the way round.
 *
 * It's a sphere of radius MOON_RADIUS centred on the world origin, so "up"
 * anywhere is just the direction away from the centre, and gravity
 * (SphericalGravity.tsx) pulls every body towards the centre. Walk or drive
 * in a straight line and you come back to where you started.
 *
 * surfaceRadius(dir) is the single source of truth for the ground: the
 * visible mesh, the physics collider and the placement of every prop all
 * use it, so nothing floats or sinks. Relief is:
 *   - gentle 3D value noise, flattened inside the dark "maria" (the real
 *     Moon's maria are smooth lava plains — the landing site sits in one,
 *     like Apollo 11 did in the Sea of Tranquillity);
 *   - craters with raised rims; "Tycho" also throws bright rays of ejecta.
 * albedoAt(dir) paints the matching light/dark pattern into vertex colours.
 */
import * as THREE from "three";
import { KEEP_CLEAR, EGGS, LANDING_SITE, polar, type MapXZ } from "./layout";

export const MOON_RADIUS = 46;
/** m/s² towards the centre — ~2.5× the real Moon's 1.62, so jumps stay floaty but controllable. */
export const GRAVITY = 4;
export const CIRCUMFERENCE = 2 * Math.PI * MOON_RADIUS;

const Y_AXIS = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------------------
// Map coordinates → directions on the sphere
// ---------------------------------------------------------------------------

/**
 * Azimuthal equidistant projection centred on the landing site (the +Y
 * pole): a point d metres from the landing site ends up d metres away along
 * the surface, in the same compass direction.
 */
export function mapToDir(x: number, z: number, out = new THREE.Vector3()): THREE.Vector3 {
  const d = Math.hypot(x, z);
  if (d < 1e-6) return out.set(0, 1, 0);
  const theta = Math.min(d / MOON_RADIUS, Math.PI - 1e-4);
  const s = Math.sin(theta);
  return out.set((x / d) * s, Math.cos(theta), (z / d) * s);
}

/** Angle (radians) between two unit vectors, robust near 0 and π. */
function angleBetween(a: THREE.Vector3, b: THREE.Vector3) {
  return Math.acos(THREE.MathUtils.clamp(a.dot(b), -1, 1));
}

// ---------------------------------------------------------------------------
// Noise (deterministic, no dependencies)
// ---------------------------------------------------------------------------

function hash3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Trilinear value noise in 0..1. */
function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const zf = smooth(z - zi);
  const c000 = hash3(xi, yi, zi);
  const c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi);
  const c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1);
  const c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1);
  const c111 = hash3(xi + 1, yi + 1, zi + 1);
  return lerp(
    lerp(lerp(c000, c100, xf), lerp(c010, c110, xf), yf),
    lerp(lerp(c001, c101, xf), lerp(c011, c111, xf), yf),
    zf
  );
}

/** Small seeded PRNG (mulberry32) so the "random" craters are identical on every visit. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Maria and craters
// ---------------------------------------------------------------------------

interface Mare {
  dir: THREE.Vector3;
  /** Angular radius in radians. */
  radius: number;
}

// Big dark plains: one under the landing site, a few more on the near side,
// and hardly any on the far side — just like the real Moon.
const MARIA: Mare[] = [
  { at: LANDING_SITE, r: 24 },
  { at: polar(80, 52), r: 20 },
  { at: polar(300, 66), r: 17 },
  { at: polar(190, 48), r: 14 },
  { at: polar(130, 120), r: 9 },
].map(({ at, r }) => ({ dir: mapToDir(at[0], at[1]), radius: r / MOON_RADIUS }));

interface Crater {
  dir: THREE.Vector3;
  /** Rim radius in metres. */
  radius: number;
  depth: number;
  /** Cosine of the angle beyond which the crater has no effect (cheap early-out). */
  cosReach: number;
  /** Bright ejecta rays (Tycho only). */
  rays?: { t1: THREE.Vector3; t2: THREE.Vector3; seed: number };
}

const RIM_HEIGHT = 0.3; // as a fraction of depth
const REACH = 1.8; // rims fade out by 1.8 radii

function makeCrater(dir: THREE.Vector3, radius: number, depth: number, rays = false): Crater {
  const reach = rays ? 6 : REACH;
  const crater: Crater = { dir, radius, depth, cosReach: Math.cos((reach * radius) / MOON_RADIUS) };
  if (rays) {
    const t1 = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.9 ? Y_AXIS : new THREE.Vector3(1, 0, 0)).normalize();
    crater.rays = { t1, t2: new THREE.Vector3().crossVectors(dir, t1), seed: 7.3 };
  }
  return crater;
}

function buildCraters(): Crater[] {
  const craters: Crater[] = [
    makeCrater(mapToDir(...EGGS.monolith), 8, 1.6, true), // "Tycho" — the monolith's home
    makeCrater(mapToDir(...polar(75, 13)), 4.5, 0.7),
    makeCrater(mapToDir(...polar(285, 22)), 5, 0.8),
    makeCrater(mapToDir(...polar(160, 20)), 3.5, 0.5),
  ];

  // Scatter more over the whole globe, keeping clear of props and of each other.
  const keepClear = KEEP_CLEAR.map(({ at, radius }) => ({ dir: mapToDir(at[0], at[1]), radius }));
  const rand = seededRandom(1969);
  const dir = new THREE.Vector3();
  let attempts = 0;
  while (craters.length < 42 && attempts++ < 600) {
    dir.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
    if (dir.lengthSq() < 0.01 || dir.lengthSq() > 1) continue;
    dir.normalize();
    const radius = 2.5 + rand() * rand() * 7;
    const depth = radius * (0.12 + rand() * 0.08);
    const clearOf = (other: THREE.Vector3, otherRadius: number) =>
      angleBetween(dir, other) * MOON_RADIUS > radius * REACH + otherRadius;
    if (!keepClear.every((k) => clearOf(k.dir, k.radius))) continue;
    if (!craters.every((c) => clearOf(c.dir, c.radius * 0.8))) continue;
    craters.push(makeCrater(dir.clone(), radius, depth));
  }
  return craters;
}

const CRATERS = buildCraters();

/** Crater cross-section: −1 at the centre, a raised rim at r = 1, fading to 0 by r = REACH. */
function craterProfile(r: number): number {
  if (r < 1) return r * r - 1 + RIM_HEIGHT * smooth(THREE.MathUtils.clamp((r - 0.75) / 0.25, 0, 1));
  if (r < REACH) return RIM_HEIGHT * (1 - smooth((r - 1) / (REACH - 1)));
  return 0;
}

function mareAmount(dir: THREE.Vector3): number {
  let m = 0;
  for (const mare of MARIA) {
    const a = angleBetween(dir, mare.dir);
    if (a < mare.radius) m = Math.max(m, smooth(1 - a / mare.radius) * 1.4);
  }
  return Math.min(1, m);
}

// ---------------------------------------------------------------------------
// The surface
// ---------------------------------------------------------------------------

/** Height above/below MOON_RADIUS (metres) for a unit direction. */
export function surfaceHeight(dir: THREE.Vector3): number {
  const px = dir.x * MOON_RADIUS;
  const py = dir.y * MOON_RADIUS;
  const pz = dir.z * MOON_RADIUS;
  const rolling =
    noise3(px * 0.05, py * 0.05, pz * 0.05) * 1.4 +
    noise3(px * 0.12, py * 0.12, pz * 0.12) * 0.5 +
    noise3(px * 0.35, py * 0.35, pz * 0.35) * 0.15 -
    1.0;
  let h = rolling * (1 - 0.65 * mareAmount(dir));

  for (const c of CRATERS) {
    const cos = dir.dot(c.dir);
    if (cos < c.cosReach) continue;
    const r = (Math.acos(Math.min(1, cos)) * MOON_RADIUS) / c.radius;
    if (r < REACH) h += craterProfile(r) * c.depth;
  }
  return h;
}

export function surfaceRadius(dir: THREE.Vector3): number {
  return MOON_RADIUS + surfaceHeight(dir);
}

/**
 * Surface brightness 0..1 for vertex colours: bright highlands, dark maria,
 * darker crater floors, bright rims, and Tycho's ray system.
 */
export function albedoAt(dir: THREE.Vector3): number {
  let a = lerp(0.92, 0.6, mareAmount(dir));
  a += (noise3(dir.x * 9, dir.y * 9, dir.z * 9) - 0.5) * 0.08;
  for (const c of CRATERS) {
    const cos = dir.dot(c.dir);
    if (cos < c.cosReach) continue;
    const r = (Math.acos(Math.min(1, cos)) * MOON_RADIUS) / c.radius;
    if (r < 0.8) a -= 0.05 * (1 - r / 0.8);
    else if (r < 1.3) a += 0.07 * (1 - Math.abs(r - 1.05) / 0.25);
    if (c.rays && r > 0.9) {
      const phi = Math.atan2(dir.dot(c.rays.t2), dir.dot(c.rays.t1));
      const streak = noise3(Math.cos(phi) * 5, Math.sin(phi) * 5, c.rays.seed);
      a += THREE.MathUtils.smoothstep(streak, 0.6, 0.85) * (1 - THREE.MathUtils.smoothstep(r, 1.2, 6)) * 0.35;
    }
  }
  return THREE.MathUtils.clamp(a, 0.35, 1.15);
}

// ---------------------------------------------------------------------------
// Mesh
// ---------------------------------------------------------------------------

/**
 * A "spherified cube": six subdivided faces pushed out onto the sphere. Each
 * face gets its own 0..1 UVs, so a tiling ground texture covers the whole
 * globe without the pinching a latitude/longitude sphere has at its poles.
 * tan() spacing keeps the triangles close to even in size.
 *
 * Normals are computed from the height function itself (not from triangle
 * neighbours), so there are no lighting seams where the cube faces meet.
 */
export function buildMoonGeometry(segments: number) {
  const faces: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
    // [face normal, u axis, v axis] with u × v = normal so triangles face outwards
    [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)],
    [new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)],
    [new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1)],
    [new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)],
    [new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)],
    [new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)],
  ];
  const n = segments;
  const perFace = (n + 1) * (n + 1);
  const positions = new Float32Array(6 * perFace * 3);
  const normals = new Float32Array(6 * perFace * 3);
  const colors = new Float32Array(6 * perFace * 3);
  const uvs = new Float32Array(6 * perFace * 2);
  const indices = new Uint32Array(6 * n * n * 6);

  const dir = new THREE.Vector3();
  const t1 = new THREE.Vector3();
  const t2 = new THREE.Vector3();
  const d1 = new THREE.Vector3();
  const d2 = new THREE.Vector3();
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const X_AXIS = new THREE.Vector3(1, 0, 0);
  const EPS = 0.004;

  let v = 0;
  let k = 0;
  faces.forEach(([normal, u, w], f) => {
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        const a = Math.tan(((i / n) * 2 - 1) * (Math.PI / 4));
        const b = Math.tan(((j / n) * 2 - 1) * (Math.PI / 4));
        dir.copy(normal).addScaledVector(u, a).addScaledVector(w, b).normalize();
        p0.copy(dir).multiplyScalar(surfaceRadius(dir));

        // Normal from two nearby points on the actual surface.
        t1.crossVectors(dir, Math.abs(dir.y) < 0.9 ? Y_AXIS : X_AXIS).normalize();
        t2.crossVectors(dir, t1);
        d1.copy(dir).addScaledVector(t1, EPS).normalize();
        d2.copy(dir).addScaledVector(t2, EPS).normalize();
        p1.copy(d1).multiplyScalar(surfaceRadius(d1)).sub(p0);
        p2.copy(d2).multiplyScalar(surfaceRadius(d2)).sub(p0);
        p1.cross(p2).normalize();
        if (p1.dot(dir) < 0) p1.negate();

        const albedo = albedoAt(dir);
        positions.set([p0.x, p0.y, p0.z], v * 3);
        normals.set([p1.x, p1.y, p1.z], v * 3);
        // Highlands slightly warm, maria slightly cool — the real Moon's subtle colour.
        colors.set([albedo * 1.0, albedo * 0.985, albedo * 0.965], v * 3);
        uvs.set([i / n, j / n], v * 2);
        v++;
      }
    }
    const base = f * perFace;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const a = base + j * (n + 1) + i;
        const b = a + 1;
        const c = a + (n + 1);
        const d = c + 1;
        indices.set([a, b, d, a, d, c], k);
        k += 6;
      }
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeBoundingSphere();
  return { geometry, positions, indices };
}

// ---------------------------------------------------------------------------
// Placing things on the surface
// ---------------------------------------------------------------------------

/**
 * A local frame on the surface: origin on the ground, +Y pointing away from
 * the moon's centre. Props are built in this frame exactly as they would be
 * on flat ground, then wrapped in <SurfaceAnchor> (see SurfaceAnchor.tsx).
 */
export interface Anchor {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  up: THREE.Vector3;
  /** World position of a point given in the anchor's local frame. */
  toWorld: (local: [number, number, number], out?: THREE.Vector3) => THREE.Vector3;
  /** Local height of the ground at local (dx, dz) — for things that spread out, like scattered records. */
  groundY: (dx: number, dz: number) => number;
}

export function makeAnchor([x, z]: MapXZ, yawDeg = 0): Anchor {
  const up = mapToDir(x, z);
  const position = up.clone().multiplyScalar(surfaceRadius(up));
  const quaternion = new THREE.Quaternion()
    .setFromUnitVectors(Y_AXIS, up)
    .multiply(new THREE.Quaternion().setFromAxisAngle(Y_AXIS, (yawDeg * Math.PI) / 180));
  const inverse = quaternion.clone().invert();

  const toWorld = (local: [number, number, number], out = new THREE.Vector3()) =>
    out.set(...local).applyQuaternion(quaternion).add(position);

  const groundY = (dx: number, dz: number) => {
    const p = toWorld([dx, 0, dz]);
    const dir = p.clone().normalize();
    const ground = dir.multiplyScalar(surfaceRadius(dir));
    return ground.sub(position).applyQuaternion(inverse).y;
  };

  return { position, quaternion, up, toWorld, groundY };
}

/** A point `lift` metres above the ground at map (x, z). */
export function surfacePoint([x, z]: MapXZ, lift = 0, out = new THREE.Vector3()): THREE.Vector3 {
  mapToDir(x, z, out);
  return out.multiplyScalar(surfaceRadius(out) + lift);
}

/** Great-circle distance in metres between two points given as vectors from the moon's centre. */
export function surfaceDistance(a: THREE.Vector3, b: THREE.Vector3): number {
  return Math.acos(THREE.MathUtils.clamp(a.dot(b) / (a.length() * b.length()), -1, 1)) * MOON_RADIUS;
}

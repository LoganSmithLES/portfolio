/**
 * Where everything sits on the moon.
 *
 * Positions are "map" coordinates in metres from the landing site, written
 * as a compass bearing + distance with polar(). planet.ts wraps them onto
 * the sphere so that the distance from the landing site is preserved (an
 * azimuthal equidistant projection — the same trick as the UN emblem map).
 * Half-way round the moon is π × 46 ≈ 144 m, so anything at ~130-144 m is on
 * the far side, where Earth never rises.
 *
 * This file is plain data (no Three.js) so the HUD's navigation globe and
 * the crater generator can both read it.
 */

export type MapXZ = [number, number];

/** Bearing in degrees clockwise from "north" (−Z, the way the camera first faces) + distance in metres. */
export function polar(bearingDeg: number, distance: number): MapXZ {
  const b = (bearingDeg * Math.PI) / 180;
  return [Math.sin(b) * distance, -Math.cos(b) * distance];
}

// The camera starts looking along bearing 315°, so things meant to be seen
// at once (rover, lander, Earth) sit roughly ahead.
export const LANDING_SITE: MapXZ = [0, 0];
export const ROVER: MapXZ = polar(300, 5);
export const RECORD_PLAYER: MapXZ = polar(250, 9);
export const APOLLO_SITE: MapXZ = polar(340, 11);
/** Turns the lander so its ladder faces back towards the landing site (bearing 160° from it). */
export const APOLLO_YAW = 20;
export const HOOP: MapXZ = polar(25, 16);

/** Offset a map position by (dx, dz) metres in a frame turned by yawDeg (as SurfaceAnchor does). */
function offset([x, z]: MapXZ, yawDeg: number, dx: number, dz: number): MapXZ {
  const a = (yawDeg * Math.PI) / 180;
  return [x + dx * Math.cos(a) + dz * Math.sin(a), z - dx * Math.sin(a) + dz * Math.cos(a)];
}

/** One beacon per transmission in profile.ts, in order — spread round the whole globe. */
export const BEACONS: MapXZ[] = [
  polar(290, 9),
  polar(60, 26),
  polar(140, 34),
  polar(215, 30),
  polar(320, 44),
  polar(20, 62),
  polar(175, 78),
  polar(260, 96),
  polar(90, 122),
];

export const EGGS: Record<string, MapXZ> = {
  gerty: polar(200, 16),
  golf: polar(32, 18.5),
  monolith: polar(240, 52), // dead centre of "Tycho" (planet.ts)
  melies: polar(330, 70),
  tintin: polar(45, 88),
  cheese: polar(150, 104),
  prism: polar(10, 136), // far side
  yutu: polar(205, 128), // far side
  plaque: offset(APOLLO_SITE, APOLLO_YAW, 0.15, 1.3), // on the lander's ladder
};

/** Loose rocks you can pick up — clustered near the hoop so there's ammunition handy. */
export const ROCKS: MapXZ[] = [
  polar(10, 6),
  polar(40, 8),
  polar(70, 6),
  polar(15, 11),
  polar(50, 13),
  polar(100, 9),
  polar(330, 6),
  polar(160, 7),
  polar(5, 20),
  polar(40, 22),
];

/** Spots that must stay flat-ish: random craters and boulders keep clear of these. */
export const KEEP_CLEAR: { at: MapXZ; radius: number }[] = [
  { at: LANDING_SITE, radius: 6 },
  { at: ROVER, radius: 4 },
  { at: RECORD_PLAYER, radius: 4 },
  { at: APOLLO_SITE, radius: 6 },
  { at: HOOP, radius: 4 },
  ...BEACONS.map((at) => ({ at, radius: 3 })),
  ...Object.entries(EGGS)
    .filter(([id]) => id !== "monolith" && id !== "plaque") // the monolith lives *in* its crater; the plaque is on the lander
    .map(([, at]) => ({ at, radius: 4 })),
];

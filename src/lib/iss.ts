/**
 * Where the International Space Station is, without asking anyone.
 *
 * Most ISS trackers call an API every few seconds, which tells that API who
 * is looking. This one ships the station's orbital elements with the site
 * (content/iss.json, a standard two-line element set from CelesTrak,
 * refreshed when the site is rebuilt) and flies the orbit forward in the
 * visitor's browser:
 *
 *  - mean anomaly advances with the mean motion, plus the drag term the
 *    element set carries (the station sinks a little and speeds up);
 *  - Earth's equatorial bulge (J2) swings the orbit plane westward about 5°
 *    a day and turns the orbit within its plane;
 *  - Kepler's equation gives the place on the ellipse, and Greenwich
 *    sidereal time turns "where in space" into "over where on Earth".
 *
 * It leaves out SGP4's short-period wobbles, which are a few kilometres:
 * invisible on a world map. The real limit is age. The station is reboosted
 * every few weeks, after which old elements drift, so the tracker says how
 * old its elements are and bows out when they're stale (see MAX_AGE_DAYS).
 */

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const MU = 398_600.4418; // km³/s², Earth's gravitational parameter
const RE = 6_378.137; // km, equatorial radius (WGS-84)
const J2 = 1.082_626_68e-3;
const FLATTENING = 1 / 298.257_223_563;

/** Past this the position is no longer honest enough to show. */
export const MAX_AGE_DAYS = 45;

export interface Orbit {
  epochMs: number;
  /** radians */
  inclination: number;
  raan: number;
  argPerigee: number;
  meanAnomaly: number;
  eccentricity: number;
  /** revolutions per day, and half its rate of change (rev/day²) */
  meanMotion: number;
  nDotHalf: number;
}

/** Standard TLE line checksum: digits add their value, minus signs add 1, modulo 10. */
export function tleChecksumOk(line: string): boolean {
  if (line.length < 69) return false;
  let sum = 0;
  for (const ch of line.slice(0, 68)) sum += ch === "-" ? 1 : /\d/.test(ch) ? Number(ch) : 0;
  return sum % 10 === Number(line[68]);
}

export function parseTle(line1: string, line2: string): Orbit | null {
  if (!tleChecksumOk(line1) || !tleChecksumOk(line2) || line1[0] !== "1" || line2[0] !== "2") return null;
  const yy = Number(line1.slice(18, 20));
  const dayOfYear = Number(line1.slice(20, 32));
  const year = yy < 57 ? 2000 + yy : 1900 + yy;
  const orbit: Orbit = {
    epochMs: Date.UTC(year, 0, 1) + (dayOfYear - 1) * 86_400_000,
    nDotHalf: Number(line1.slice(33, 43)),
    inclination: Number(line2.slice(8, 16)) * DEG,
    raan: Number(line2.slice(17, 25)) * DEG,
    eccentricity: Number(`0.${line2.slice(26, 33).trim()}`),
    argPerigee: Number(line2.slice(34, 42)) * DEG,
    meanAnomaly: Number(line2.slice(43, 51)) * DEG,
    meanMotion: Number(line2.slice(52, 63)),
  };
  return Object.values(orbit).every(Number.isFinite) ? orbit : null;
}

export interface GroundPoint {
  /** degrees, north positive / east positive */
  lat: number;
  lon: number;
  altitudeKm: number;
  speedKmS: number;
}

/** Greenwich mean sidereal time, radians. */
function gmst(ms: number): number {
  const d = ms / 86_400_000 + 2_440_587.5 - 2_451_545.0;
  return ((((280.460_618_37 + 360.985_647_366_29 * d) % 360) + 360) % 360) * DEG;
}

export function groundPoint(o: Orbit, ms: number): GroundPoint {
  const days = (ms - o.epochMs) / 86_400_000;
  const seconds = days * 86_400;

  const revPerDay = o.meanMotion + 2 * o.nDotHalf * days;
  const n = (revPerDay * TAU) / 86_400; // rad/s
  const a = Math.cbrt(MU / (n * n));
  const e = o.eccentricity;
  const p = a * (1 - e * e);
  const cosI = Math.cos(o.inclination);

  // J2: the plane regresses, the perigee turns.
  const k = 1.5 * J2 * (RE / p) ** 2 * n;
  const raan = o.raan - k * cosI * seconds;
  const argPerigee = o.argPerigee + 0.5 * k * (5 * cosI * cosI - 1) * seconds;

  const M = o.meanAnomaly + TAU * (o.meanMotion * days + o.nDotHalf * days * days);
  let E = M;
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
  const r = a * (1 - e * Math.cos(E));
  const u = argPerigee + nu;

  // Inertial position, then turn with the Earth.
  const x = r * (Math.cos(raan) * Math.cos(u) - Math.sin(raan) * Math.sin(u) * cosI);
  const y = r * (Math.sin(raan) * Math.cos(u) + Math.cos(raan) * Math.sin(u) * cosI);
  const z = r * Math.sin(u) * Math.sin(o.inclination);
  const theta = gmst(ms);
  const xe = x * Math.cos(theta) + y * Math.sin(theta);
  const ye = -x * Math.sin(theta) + y * Math.cos(theta);

  // Geodetic latitude on the WGS-84 ellipsoid (a few fixed-point passes).
  const e2 = FLATTENING * (2 - FLATTENING);
  const rho = Math.hypot(xe, ye);
  let lat = Math.atan2(z, rho);
  let N = RE;
  for (let i = 0; i < 4; i++) {
    N = RE / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
    lat = Math.atan2(z + N * e2 * Math.sin(lat), rho);
  }

  return {
    lat: lat / DEG,
    lon: Math.atan2(ye, xe) / DEG,
    altitudeKm: rho / Math.cos(lat) - N,
    speedKmS: Math.sqrt(MU * (2 / r - 1 / a)),
  };
}

/** The point on Earth where the Sun is overhead, for the day/night line. */
export function subsolarPoint(ms: number): { lat: number; lon: number } {
  const d = ms / 86_400_000 + 2_440_587.5 - 2_451_545.0;
  const g = (357.529 + 0.985_600_28 * d) * DEG;
  const lambda = (280.459 + 0.985_647_36 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * DEG;
  const obliquity = (23.439 - 0.000_000_36 * d) * DEG;
  const ra = Math.atan2(Math.cos(obliquity) * Math.sin(lambda), Math.cos(lambda));
  const dec = Math.asin(Math.sin(obliquity) * Math.sin(lambda));
  const lon = ((((ra - gmst(ms)) / DEG + 540) % 360) + 360) % 360 - 180;
  return { lat: dec / DEG, lon };
}

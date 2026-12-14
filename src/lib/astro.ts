/**
 * Small-scale celestial mechanics for the live trackers. Everything here is
 * worked out in the visitor's browser from the clock: nothing is fetched,
 * so the "no third-party requests" promise holds.
 *
 * Sources (credited on the privacy & credits page):
 *  - Moon and Sun: the low-precision series printed in The Astronomical
 *    Almanac (US Naval Observatory / HM Nautical Almanac Office), with the
 *    phase-angle relation from Jean Meeus, "Astronomical Algorithms".
 *    Good to about 0.3° in position and 0.3% in distance.
 *  - Earth and Mars: E. M. Standish's "Keplerian Elements for Approximate
 *    Positions of the Major Planets" (JPL), valid 1800-2050, solved with
 *    Kepler's equation.
 *  - Voyager 1 and 2: position and velocity at one instant from NASA JPL's
 *    Horizons system (queried 12 Nov 2026), carried forward in a straight
 *    line. Out there the Sun bends their paths by about 0.01% in five
 *    years, so a straight line is plenty.
 *
 * Checked against Horizons on 12 Nov 2026: Earth-Mars light time within
 * 1 s, Voyager 1 light time within 0.2 s, Moon illumination within 0.5%.
 */

const DEG = Math.PI / 180;
export const AU_KM = 149_597_870.7;
export const C_KM_S = 299_792.458;
export const LIGHT_DAY_KM = C_KM_S * 86_400;

export type Vec3 = [number, number, number];

const julianDay = (ms: number) => ms / 86_400_000 + 2_440_587.5;
const centuries = (ms: number) => (julianDay(ms) - 2_451_545.0) / 36_525;
const norm360 = (deg: number) => ((deg % 360) + 360) % 360;
const length = (v: Vec3) => Math.hypot(v[0], v[1], v[2]);
const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// ---------------------------------------------------------------------------
// The Moon
// ---------------------------------------------------------------------------

export interface MoonNow {
  /** Fraction of the disc that is lit, 0..1. */
  illuminated: number;
  waxing: boolean;
  /** Days since new moon. */
  ageDays: number;
  /** Centre-to-centre distance from Earth, km. */
  distanceKm: number;
  phase: string;
}

export function moonNow(ms: number): MoonNow {
  const T = centuries(ms);
  const s = (a: number, b: number) => Math.sin((a + b * T) * DEG);
  const c = (a: number, b: number) => Math.cos((a + b * T) * DEG);

  const lon =
    218.32 + 481_267.881 * T + 6.29 * s(135.0, 477_198.87) - 1.27 * s(259.3, -413_335.36) + 0.66 * s(235.7, 890_534.22) +
    0.21 * s(269.9, 954_397.74) - 0.19 * s(357.5, 35_999.05) - 0.11 * s(186.5, 966_404.03);
  const lat = 5.13 * s(93.3, 483_202.02) + 0.28 * s(228.2, 960_400.89) - 0.28 * s(318.3, 6_003.15) - 0.17 * s(217.6, -407_332.21);
  const parallax = 0.9508 + 0.0518 * c(135.0, 477_198.87) + 0.0095 * c(259.3, -413_335.36) + 0.0078 * c(235.7, 890_534.22) + 0.0028 * c(269.9, 954_397.74);
  const distanceKm = 6_378.14 / Math.sin(parallax * DEG);

  const g = (357.528 + 35_999.05 * T) * DEG;
  const sunLon = 280.46 + 36_000.771 * T + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);

  const ahead = norm360(lon - sunLon); // how far the Moon is east of the Sun
  const elongation = Math.acos(Math.cos(lat * DEG) * Math.cos(ahead * DEG));
  const phaseAngle = Math.PI - elongation - 0.1468 * DEG * Math.sin(elongation);
  const illuminated = (1 + Math.cos(phaseAngle)) / 2;

  // Name by where it is in the cycle; the four "exact" phases get a ±7° window (about half a day).
  const near = (target: number) => Math.abs(((ahead - target + 540) % 360) - 180) < 7;
  const phase = near(0)
    ? "New moon"
    : near(90)
      ? "First quarter"
      : near(180)
        ? "Full moon"
        : near(270)
          ? "Last quarter"
          : ahead < 90
            ? "Waxing crescent"
            : ahead < 180
              ? "Waxing gibbous"
              : ahead < 270
                ? "Waning gibbous"
                : "Waning crescent";

  return { illuminated, waxing: ahead < 180, ageDays: (ahead / 360) * 29.530_588_853, distanceKm, phase };
}

// ---------------------------------------------------------------------------
// Planets (heliocentric, ecliptic of J2000, in km)
// ---------------------------------------------------------------------------

/** Each element as [value at J2000, change per century]. Angles in degrees, a in au. */
interface Elements {
  a: [number, number];
  e: [number, number];
  i: [number, number];
  L: [number, number];
  peri: [number, number];
  node: [number, number];
}

const EARTH: Elements = {
  a: [1.000_002_61, 0.000_005_62],
  e: [0.016_711_23, -0.000_043_92],
  i: [-0.000_015_31, -0.012_946_68],
  L: [100.464_571_66, 35_999.372_449_81],
  peri: [102.937_681_93, 0.323_273_64],
  node: [0, 0],
};

const MARS: Elements = {
  a: [1.523_710_34, 0.000_018_47],
  e: [0.093_394_1, 0.000_078_82],
  i: [1.849_691_42, -0.008_131_31],
  L: [-4.553_432_05, 19_140.302_684_99],
  peri: [-23.943_629_59, 0.444_410_88],
  node: [49.559_538_91, -0.292_573_43],
};

function heliocentric(el: Elements, ms: number): Vec3 {
  const T = centuries(ms);
  const at = ([v, rate]: [number, number]) => v + rate * T;
  const a = at(el.a);
  const e = at(el.e);
  const I = at(el.i) * DEG;
  const node = at(el.node) * DEG;
  const w = (at(el.peri) - at(el.node)) * DEG;
  const M = (((norm360(at(el.L) - at(el.peri)) + 180) % 360) - 180) * DEG;

  // Kepler's equation, M = E - e sin E, by Newton's method.
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));

  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cn = Math.cos(node), sn = Math.sin(node), ci = Math.cos(I), si = Math.sin(I);
  return [
    ((cw * cn - sw * sn * ci) * xp + (-sw * cn - cw * sn * ci) * yp) * AU_KM,
    ((cw * sn + sw * cn * ci) * xp + (-sw * sn + cw * cn * ci) * yp) * AU_KM,
    (sw * si * xp + cw * si * yp) * AU_KM,
  ];
}

export const earthPosition = (ms: number) => heliocentric(EARTH, ms);

export function marsNow(ms: number) {
  const distanceKm = length(minus(heliocentric(MARS, ms), earthPosition(ms)));
  return { distanceKm, lightSeconds: distanceKm / C_KM_S };
}

// ---------------------------------------------------------------------------
// The Voyagers
// ---------------------------------------------------------------------------

/** 2026-11-12 00:00 TDB (JD 2461356.5), the instant of the Horizons state vectors below. */
const VOYAGER_EPOCH_MS = Date.UTC(2026, 10, 12) - 69_184;

interface Probe {
  name: string;
  launched: string;
  /** km, heliocentric, ecliptic of J2000 */
  r: Vec3;
  /** km/s */
  v: Vec3;
}

export const VOYAGER_1: Probe = {
  name: "Voyager 1",
  launched: "1977-09-05",
  r: [-4.819_030_293_920_814e9, -2.051_806_126_945_474e10, 1.484_515_344_620_016e10],
  v: [-2.069_505_241_372_62, -13.611_340_047_883_78, 9.831_546_329_377_662],
};

export const VOYAGER_2: Probe = {
  name: "Voyager 2",
  launched: "1977-08-20",
  r: [5.982_753_060_329_8e9, -1.581_113_580_848_351e10, -1.346_048_977_162_865e10],
  v: [4.203_384_913_946_326, -9.340_182_545_425_765, -11.316_150_143_812_47],
};

function probePosition(p: Probe, ms: number): Vec3 {
  const dt = (ms - VOYAGER_EPOCH_MS) / 1000;
  return [p.r[0] + p.v[0] * dt, p.r[1] + p.v[1] * dt, p.r[2] + p.v[2] * dt];
}

export function probeNow(p: Probe, ms: number) {
  const pos = probePosition(p, ms);
  const fromEarthKm = length(minus(pos, earthPosition(ms)));
  return {
    fromEarthKm,
    fromSunAu: length(pos) / AU_KM,
    lightSeconds: fromEarthKm / C_KM_S,
    speedKmS: length(p.v),
  };
}

/**
 * When Voyager 1 is exactly one light-day (24 h at the speed of light) from
 * Earth. The distance only crosses that line once (around 19 Nov 2026), so
 * a bisection between two instants either side of it finds the moment.
 */
export function voyagerLightDayMs(): number {
  const gap = (ms: number) => probeNow(VOYAGER_1, ms).fromEarthKm - LIGHT_DAY_KM;
  let lo = Date.UTC(2026, 9, 1);
  let hi = Date.UTC(2027, 0, 15);
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (gap(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---------------------------------------------------------------------------
// Clocks
// ---------------------------------------------------------------------------

/** One Martian day, in seconds. */
export const SOL_SECONDS = 88_775.244;

export const ROVERS = [
  { name: "Curiosity", landed: Date.UTC(2012, 7, 6, 5, 17, 57) },
  { name: "Perseverance", landed: Date.UTC(2021, 1, 18, 20, 55, 0) },
];

export const solsSince = (landedMs: number, ms: number) => (ms - landedMs) / 1000 / SOL_SECONDS;

/**
 * Apollo 17's lunar module left the Moon at 22:54:37 UTC on 14 Dec 1972,
 * and nobody has stood there since.
 * UPDATE THIS (or retire the counter) when a crew next lands.
 */
export const LAST_ON_THE_MOON_MS = Date.UTC(1972, 11, 14, 22, 54, 37);

/** Calendar-accurate years + days, then h/m/s, between two instants (UTC). */
export function elapsedParts(fromMs: number, toMs: number) {
  const from = new Date(fromMs);
  let years = new Date(toMs).getUTCFullYear() - from.getUTCFullYear();
  const anniversary = (y: number) => Date.UTC(from.getUTCFullYear() + y, from.getUTCMonth(), from.getUTCDate(), from.getUTCHours(), from.getUTCMinutes(), from.getUTCSeconds());
  if (anniversary(years) > toMs) years -= 1;
  let rest = Math.floor((toMs - anniversary(years)) / 1000);
  const days = Math.floor(rest / 86_400);
  rest -= days * 86_400;
  const hours = Math.floor(rest / 3600);
  rest -= hours * 3600;
  return { years, days, hours, minutes: Math.floor(rest / 60), seconds: rest % 60 };
}

/** 86_399 → "23 h 59 m 59 s"; drops leading zero units. */
export function duration(totalSeconds: number, showSeconds = true): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(s / 86_400);
  const h = Math.floor((s % 86_400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const parts: string[] = [];
  if (d) parts.push(`${d} d`);
  if (d || h) parts.push(`${h} h`);
  parts.push(`${String(m).padStart(d || h ? 2 : 1, "0")} m`);
  if (showSeconds) parts.push(`${String(s % 60).padStart(2, "0")} s`);
  return parts.join(" ");
}

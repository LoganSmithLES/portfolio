/**
 * The International Space Station, live on a world map: where it is now,
 * the ground it flew over in the last half hour (solid) and where it's
 * going for the next orbit (dashed), with the night side of the Earth
 * shaded. The position is propagated in the browser from orbital elements
 * shipped with the site (lib/iss.ts, content/iss.json); no API is called.
 *
 * Drawn with d3-geo on Natural Earth land in the Equal Earth projection,
 * the same as the travel map. When the shipped elements are too old to be
 * honest (the station gets reboosted), the marker is withheld and the page
 * says so.
 */
import { useMemo } from "react";
import { geoCircle, geoContains, geoEqualEarth, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import landTopology from "world-atlas/land-110m.json";
import tle from "../../content/iss.json";
import { groundPoint, MAX_AGE_DAYS, parseTle, subsolarPoint } from "../../lib/iss";
import { useNow } from "./LiveTrackers";

const W = 960;
const H = 470;
const MINUTE = 60_000;

const coordinate = (value: number, pos: string, neg: string) => `${Math.abs(value).toFixed(1)}° ${value >= 0 ? pos : neg}`;

export default function IssMap() {
  const now = useNow(1000);
  const orbit = useMemo(() => parseTle(tle.line1, tle.line2), []);

  const base = useMemo(() => {
    const projection = geoEqualEarth().fitExtent(
      [
        [6, 6],
        [W - 6, H - 6],
      ],
      { type: "Sphere" }
    );
    const path = geoPath(projection);
    const topology = landTopology as unknown as Topology;
    const land = feature(topology, topology.objects.land as GeometryCollection) as FeatureCollection<Geometry>;
    return { projection, path, land, landPath: path(land) ?? "", gridPath: path(geoGraticule10()) ?? "", sphere: path({ type: "Sphere" }) ?? "" };
  }, []);

  // The tracks and the day/night line move slowly: redraw them every 20 s, not every tick.
  const slow = Math.floor(now / 20_000) * 20_000;
  const drawn = useMemo(() => {
    if (!orbit) return null;
    const line = (fromMin: number, toMin: number) => {
      const coordinates: [number, number][] = [];
      for (let m = fromMin; m <= toMin; m += 0.5) {
        const p = groundPoint(orbit, slow + m * MINUTE);
        coordinates.push([p.lon, p.lat]);
      }
      return base.path({ type: "LineString", coordinates }) ?? "";
    };
    const sun = subsolarPoint(slow);
    const night = geoCircle().center([sun.lon + 180, -sun.lat]).radius(90)();
    const [sx, sy] = base.projection([sun.lon, sun.lat]) ?? [0, 0];
    return { past: line(-30, 0.4), ahead: line(0, 93), night: base.path(night) ?? "", sun: { x: sx, y: sy } };
  }, [orbit, slow, base]);

  if (!orbit || !drawn) {
    return <p className="serif text-[1.2rem] italic text-ink-3">The station's orbital elements didn't load, so there's no position to show.</p>;
  }

  const ageDays = (now - orbit.epochMs) / 86_400_000;
  const stale = ageDays > MAX_AGE_DAYS;
  const here = groundPoint(orbit, now);
  const [x, y] = base.projection([here.lon, here.lat]) ?? [0, 0];
  const overLand = geoContains(base.land, [here.lon, here.lat]);
  const epoch = new Date(orbit.epochMs).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="World map showing where the International Space Station is right now">
        <defs>
          <pattern id="iss-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="var(--color-ink-3)" strokeWidth="0.7" opacity="0.55" />
          </pattern>
          <clipPath id="iss-sphere">
            <path d={base.sphere} />
          </clipPath>
        </defs>
        {/* the globe, lit; night is laid over it darker, whichever theme is on */}
        <path d={base.sphere} fill="var(--color-ink)" opacity="0.07" />
        <path d={base.gridPath} fill="none" stroke="var(--color-rule-2)" strokeWidth="0.5" strokeDasharray="2 4" />
        <path d={base.landPath} fill="url(#iss-hatch)" stroke="var(--color-ink-2)" strokeWidth="0.8" />
        <path d={drawn.night} fill="#000" opacity="0.42" clipPath="url(#iss-sphere)" />
        <path d={base.sphere} fill="none" stroke="var(--color-rule-2)" strokeWidth="1" />

        {/* the Sun's overhead point */}
        <g transform={`translate(${drawn.sun.x.toFixed(1)} ${drawn.sun.y.toFixed(1)})`} aria-hidden="true">
          <circle r="5" fill="none" stroke="var(--color-amber)" strokeWidth="1.2" />
          <path d="M0 -10V-7M0 7V10M-10 0H-7M7 0H10M-7.1 -7.1L-5 -5M5 5L7.1 7.1M-7.1 7.1L-5 5M5 -5L7.1 -7.1" stroke="var(--color-amber)" strokeWidth="1.1" />
        </g>

        {!stale && (
          <>
            <path d={drawn.ahead} fill="none" stroke="var(--color-red)" strokeWidth="1" strokeDasharray="5 5" opacity="0.75" />
            <path d={drawn.past} fill="none" stroke="var(--color-red)" strokeWidth="1.6" />
            <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <circle r="15" fill="none" stroke="var(--color-red)" strokeWidth="1" className="animate-pulse-soft" />
              <circle r="4.5" fill="var(--color-red)" />
              <path d="M-11 0H-6M6 0H11M0 -11V-6M0 6V11" stroke="var(--color-red)" strokeWidth="1.4" />
              <text
                x={x > W - 90 ? -20 : 20}
                y="-12"
                textAnchor={x > W - 90 ? "end" : "start"}
                className="font-mono"
                fontSize="13"
                fill="var(--color-ink)"
                stroke="var(--color-bg)"
                strokeWidth="4"
                paintOrder="stroke"
              >
                ISS
              </text>
            </g>
          </>
        )}
      </svg>

      <figcaption className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-[1.4fr_1fr]">
        {stale ? (
          <p className="serif text-[1.25rem] italic leading-snug text-ink-2">
            The orbital elements shipped with this page are {Math.round(ageDays)} days old. The station has been reboosted since, so
            showing a position would be a guess. They refresh the next time the site is rebuilt.
          </p>
        ) : (
          <p className="text-[clamp(1.15rem,1.9vw,1.5rem)] leading-snug text-ink">
            Right now the station is over {overLand ? "land" : "the ocean"}, at{" "}
            <span className="font-mono text-[0.86em] tabular-nums">
              {coordinate(here.lat, "N", "S")}, {coordinate(here.lon, "E", "W")}
            </span>
            , about {Math.round(here.altitudeKm / 5) * 5} km up, doing{" "}
            <span className="tabular-nums">{(Math.round((here.speedKmS * 3600) / 100) * 100).toLocaleString("en-GB")}</span> km/h.
          </p>
        )}
        <p className="text-[13.5px] leading-relaxed text-ink-3">
          Solid line: the last half hour. Dashed: the next orbit. Shaded: night. The ring with rays is where the Sun is
          overhead. Orbit from elements dated {epoch} ({ageDays < 1 ? "under a day" : `${Math.floor(ageDays)} days`} old), flown forward in your
          browser.
        </p>
      </figcaption>
    </figure>
  );
}

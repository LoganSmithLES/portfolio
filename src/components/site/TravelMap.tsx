/**
 * Travel map: places visited, drawn with d3-geo on Natural Earth land data:
 * hatched land, a dashed graticule, crosshair pins that drop in one after
 * another when the map scrolls into view, a north arrow, and a callout for
 * the pin you point at.
 *
 * Privacy: only travel destinations — never hometowns or where I live.
 * The view is framed on the North Atlantic (every pin is in North America
 * or Western Europe), and labels appear on hover/focus because the
 * Benelux pins sit too close together to label all at once.
 */
import { useMemo, useState } from "react";
import { geoEqualEarth, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import landTopology from "world-atlas/land-110m.json";
import { journey } from "../../content/profile";
import { motion } from "framer-motion";
import { Reveal, Section, SectionHeading } from "./ui";

const WIDTH = 960;
const HEIGHT = 440;

const coord = (value: number, pos: string, neg: string) => `${Math.abs(value).toFixed(1)}°${value >= 0 ? pos : neg}`;

export default function TravelMap() {
  const [active, setActive] = useState<string | null>(null);

  const { landPath, gridPath, points } = useMemo(() => {
    const projection = geoEqualEarth().fitExtent(
      [
        [30, 30],
        [WIDTH - 30, HEIGHT - 30],
      ],
      { type: "MultiPoint", coordinates: [[-112, 16], [26, 60]] }
    );
    const path = geoPath(projection);
    const topology = landTopology as unknown as Topology;
    const land = feature(topology, topology.objects.land as GeometryCollection) as FeatureCollection<Geometry>;

    return {
      landPath: path(land) ?? "",
      gridPath: path(geoGraticule10()) ?? "",
      points: journey.visited.map((place) => {
        const [x, y] = projection([place.lon, place.lat]) ?? [0, 0];
        return { ...place, x, y };
      }),
    };
  }, []);

  const activePoint = points.find((p) => p.id === active);
  // Callout goes up and to whichever side has room.
  const flip = activePoint ? activePoint.x > WIDTH - 260 : false;
  const label = activePoint ? `${activePoint.place.toUpperCase()}  ${coord(activePoint.lat, "N", "S")} ${coord(activePoint.lon, "E", "W")}` : "";
  const labelWidth = label.length * 7.4 + 20;

  const hover = (id: string) => ({
    onMouseEnter: () => setActive(id),
    onMouseLeave: () => setActive((a) => (a === id ? null : a)),
    onFocus: () => setActive(id),
    onBlur: () => setActive((a) => (a === id ? null : a)),
  });

  return (
    <Section id="travel-map">
      <SectionHeading title="Travel map" kicker={`${points.length} places so far. Point at a pin to see where.`} />
      <Reveal>
        <div>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full" role="img" aria-label="Map of places visited">
            <defs>
              <clipPath id="mapClip">
                <rect width={WIDTH} height={HEIGHT} />
              </clipPath>
              <pattern id="map-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="var(--color-ink-3)" strokeWidth="0.7" opacity="0.55" />
              </pattern>
            </defs>
            <g clipPath="url(#mapClip)">
              <path d={gridPath} fill="none" stroke="var(--color-rule-2)" strokeWidth="0.6" strokeDasharray="2 4" />
              <path d={landPath} fill="url(#map-hatch)" stroke="var(--color-ink-2)" strokeWidth="0.9" />
            </g>

            {/* north arrow */}
            <g transform={`translate(${WIDTH - 54} 64)`} aria-hidden="true">
              <circle r="20" fill="var(--color-bg)" stroke="var(--color-ink-2)" strokeWidth="0.8" />
              <path d="M0 -26L6 6L0 1L-6 6Z" fill="var(--color-ink)" />
              <text y="-31" textAnchor="middle" className="font-mono" fontSize="11" fill="var(--color-ink)">
                N
              </text>
            </g>

            {points.map((p, i) => {
              const on = active === p.id;
              return (
                <motion.g
                  key={p.id}
                  // Mouse only: keyboard and screen-reader users get the list of places under the map, which drives the same callout.
                  {...hover(p.id)}
                  className="cursor-pointer"
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.12, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
                  <circle cx={p.x} cy={p.y} r={on ? 8 : 5} fill="var(--color-bg)" stroke="var(--color-red)" strokeWidth={on ? 1.6 : 1.2} />
                  <path
                    d={`M${p.x - (on ? 13 : 9)} ${p.y}H${p.x + (on ? 13 : 9)}M${p.x} ${p.y - (on ? 13 : 9)}V${p.y + (on ? 13 : 9)}`}
                    stroke="var(--color-red)"
                    strokeWidth="0.8"
                  />
                </motion.g>
              );
            })}

            {activePoint && (
              <g className="pointer-events-none">
                <path
                  d={`M${activePoint.x} ${activePoint.y}l${flip ? -22 : 22} -30h${flip ? -16 : 16}`}
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth="0.9"
                />
                <rect
                  x={flip ? activePoint.x - 38 - labelWidth : activePoint.x + 38}
                  y={activePoint.y - 44}
                  width={labelWidth}
                  height="28"
                  fill="var(--color-bg)"
                  stroke="var(--color-ink)"
                  strokeWidth="0.9"
                />
                <text
                  x={flip ? activePoint.x - 38 - labelWidth + 10 : activePoint.x + 48}
                  y={activePoint.y - 25.5}
                  className="font-mono"
                  fontSize="12"
                  fill="var(--color-ink)"
                  style={{ whiteSpace: "pre" }}
                >
                  {label}
                </text>
              </g>
            )}
          </svg>

          <ol className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {points.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  {...hover(p.id)}
                  className={`text-[1.05rem] transition-colors ${active === p.id ? "text-red" : "text-ink-2 hover:text-ink"}`}
                >
                  {p.place}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </Section>
  );
}

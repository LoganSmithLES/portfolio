/**
 * Navigation globe for the HUD — on a moon this small the horizon is only
 * ~20 m away, so you need instruments.
 *
 * An orthographic view of the moon from directly above the player, turned so
 * the camera's heading points up the screen:
 *   - the lit and dark halves (the day/night terminator, drawn like a moon
 *     phase from the live sun direction);
 *   - dots for beacons and easter eggs (hollow once found), the rover and
 *     the landing site; anything round the back of the moon shows as a tick
 *     on the rim pointing the way;
 *   - range rings at 24 m and 48 m.
 * Below it: sun elevation, odometer and distance back to the landing site.
 *
 * It redraws every animation frame by writing straight to the SVG elements
 * (no React re-render), and also raises one-off toasts: first nightfall,
 * reaching the far side, and each lap back home (counted, so a run of
 * laps reads Lap 1, Lap 2, ...).
 */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { world } from "./shared";
import { mapToDir, MOON_RADIUS, surfaceDistance } from "./planet";
import { BEACONS, EGGS } from "./layout";
import { transmissions } from "../../content/profile";
import { useAppStore } from "../../state/store";
import { isTouchDevice } from "../../lib/device";

type Poi = { id: string; kind: "beacon" | "egg" | "rover" | "home"; dir: THREE.Vector3 };

const GLOBE_R = 46; // globe radius in SVG units
const HOME = new THREE.Vector3(0, 1, 0);

// Scratch vectors (one globe).
const up = new THREE.Vector3();
const fwd = new THREE.Vector3();
const right = new THREE.Vector3();

export default function NavGlobe({ compact }: { compact: boolean }) {
  const pois = useMemo<Poi[]>(
    () => [
      { id: "home", kind: "home", dir: HOME.clone() },
      { id: "rover", kind: "rover", dir: new THREE.Vector3() },
      ...transmissions.map((t, i) => ({ id: t.id, kind: "beacon" as const, dir: mapToDir(...BEACONS[i % BEACONS.length]) })),
      ...Object.entries(EGGS).map(([id, at]) => ({ id, kind: "egg" as const, dir: mapToDir(...at) })),
    ],
    []
  );
  const dots = useRef<(SVGGElement | null)[]>([]);
  const lit = useRef<SVGPathElement>(null);
  const sunText = useRef<HTMLSpanElement>(null);
  const odoText = useRef<HTMLSpanElement>(null);
  const homeText = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const flags = { night: false, farSide: false, farSideToast: false, laps: 0 };
    const touch = isTouchDevice();

    const draw = () => {
      raf = requestAnimationFrame(draw);
      up.copy(world.focus).normalize();
      fwd.copy(world.heading);
      right.crossVectors(fwd, up);
      const { collected, eggsFound, pushToast } = useAppStore.getState();

      // Points of interest: front hemisphere → position on the disc; back → a tick on the rim.
      pois.forEach((poi, i) => {
        const g = dots.current[i];
        if (!g) return;
        if (poi.kind === "rover") poi.dir.copy(world.roverPosition).normalize();
        const x = poi.dir.dot(right);
        const y = -poi.dir.dot(fwd);
        const depth = poi.dir.dot(up);
        const found = poi.kind === "beacon" ? collected.has(poi.id) : poi.kind === "egg" ? eggsFound.has(poi.id) : false;
        if (depth >= 0) {
          g.setAttribute("transform", `translate(${(x * GLOBE_R).toFixed(1)} ${(y * GLOBE_R).toFixed(1)})`);
          g.dataset.side = "front";
        } else {
          const len = Math.hypot(x, y) || 1;
          g.setAttribute("transform", `translate(${((x / len) * (GLOBE_R + 5)).toFixed(1)} ${((y / len) * (GLOBE_R + 5)).toFixed(1)})`);
          g.dataset.side = "back";
        }
        g.dataset.found = found ? "1" : "0";
      });

      // Day side: limb semicircle + terminator half-ellipse, rotated towards the sun.
      const sx = world.sunDir.dot(right);
      const sy = -world.sunDir.dot(fwd);
      const sz = world.sunDir.dot(up);
      const angle = (Math.atan2(sy, sx) * 180) / Math.PI;
      const rx = Math.abs(sz) * GLOBE_R;
      const sweep = sz >= 0 ? 1 : 0;
      lit.current?.setAttribute(
        "d",
        `M0 ${-GLOBE_R} A${GLOBE_R} ${GLOBE_R} 0 0 1 0 ${GLOBE_R} A${rx.toFixed(2)} ${GLOBE_R} 0 0 ${sweep} 0 ${-GLOBE_R}Z`
      );
      lit.current?.setAttribute("transform", `rotate(${angle.toFixed(1)})`);

      const elevation = (Math.asin(THREE.MathUtils.clamp(sz, -1, 1)) * 180) / Math.PI;
      const fromHome = surfaceDistance(world.focus, HOME);
      if (sunText.current) sunText.current.textContent = `${elevation >= 0 ? "+" : "−"}${Math.abs(elevation).toFixed(0)}°`;
      if (odoText.current) odoText.current.textContent = `${world.odometer.toFixed(0)} m`;
      if (homeText.current) homeText.current.textContent = `${fromHome.toFixed(0)} m`;

      // One-off milestones.
      if (!flags.night && elevation < -3 && useAppStore.getState().sceneReady) {
        flags.night = true;
        pushToast(touch ? "Lunar night — helmet lamp on (LIGHT toggles it)" : "Lunar night — helmet lamp on (L toggles it)");
      }
      // A lap = get most of the way round, then back within 8 m of the landing site.
      if (!flags.farSide && fromHome > MOON_RADIUS * Math.PI * 0.8) {
        flags.farSide = true;
        if (!flags.farSideToast) {
          flags.farSideToast = true;
          pushToast("Far side reached — Earth has set behind you");
        }
      }
      if (flags.farSide && fromHome < 8) {
        flags.farSide = false;
        flags.laps += 1;
        const odo = `${world.odometer.toFixed(0)} m on the odometer`;
        pushToast(flags.laps === 1 ? `Round trip complete — ${odo}` : `Lap ${flags.laps} complete — ${odo}`);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [pois]);

  const size = compact ? 96 : 132;

  return (
    <div className="hud-box pointer-events-none p-2.5 sm:p-3">
      <div className="label mb-2 flex items-center justify-between gap-3 text-[10px] text-ink-3">
        <span>Nav</span>
        <span className="text-ink-2">Heading ↑</span>
      </div>
      <svg width={size} height={size} viewBox="-56 -56 112 112" className="block" aria-hidden="true">
        <circle r={GLOBE_R} fill="#0b0c0e" stroke="var(--color-rule-2)" />
        <path ref={lit} fill="#3a3c40" />
        <circle r={GLOBE_R * Math.sin(24 / MOON_RADIUS)} fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeDasharray="2 3" />
        <circle r={GLOBE_R * Math.sin(48 / MOON_RADIUS)} fill="none" stroke="#ffffff" strokeOpacity="0.1" strokeDasharray="2 3" />
        <line x1={-GLOBE_R} x2={GLOBE_R} y1="0" y2="0" stroke="#ffffff" strokeOpacity="0.08" />
        <line y1={-GLOBE_R} y2={GLOBE_R} x1="0" x2="0" stroke="#ffffff" strokeOpacity="0.08" />
        {pois.map((poi, i) => (
          <g
            key={poi.id}
            ref={(el) => {
              dots.current[i] = el;
            }}
            className={`nav-poi nav-${poi.kind}`}
          >
            {poi.kind === "home" ? (
              <path d="M-3 0H3M0 -3V3" stroke="var(--color-ink)" strokeWidth="1.4" />
            ) : poi.kind === "rover" ? (
              <rect x="-2.5" y="-2.5" width="5" height="5" fill="var(--color-amber)" />
            ) : (
              <circle r="2.4" />
            )}
          </g>
        ))}
        {/* you */}
        <path d="M0 -5 L3.6 4 L0 2 L-3.6 4Z" fill="var(--color-red)" />
      </svg>
      <dl className="mt-2 grid grid-cols-[auto_auto] gap-x-3 font-mono text-[10px] leading-[1.6] text-ink-3">
        <dt>SUN EL</dt>
        <dd className="text-right text-ink">
          <span ref={sunText}>—</span>
        </dd>
        <dt>ODO</dt>
        <dd className="text-right text-ink">
          <span ref={odoText}>0 m</span>
        </dd>
        <dt>BASE</dt>
        <dd className="text-right text-ink">
          <span ref={homeText}>0 m</span>
        </dd>
      </dl>
    </div>
  );
}

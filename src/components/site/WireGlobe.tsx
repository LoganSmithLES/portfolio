/**
 * Wireframe of the mission's moon, turning slowly, with a red marker for
 * the astronaut walking round the equator — a picture of "walk in a
 * straight line and you come back where you started". Dimensioned like a
 * drawing (diameter and circumference come from the game's own constant).
 *
 * Meridians are ellipses whose width is R·|sin(longitude)|, updated by
 * writing attributes directly each frame (no React re-render), and only
 * while the globe is on screen. With reduced motion it's drawn once, still.
 */
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/device";

// Matches MOON_RADIUS in components/game/planet.ts. Not imported, so the
// site bundle doesn't pull in the game code.
const MOON_RADIUS_M = 46;
const R = 96;
const MERIDIANS = 6;
const PARALLELS = [-60, -30, 30, 60];

export default function WireGlobe({ label = "The mission's moon. Walk straight and you end up home." }: { label?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const meridians = useRef<(SVGEllipseElement | null)[]>([]);
  const walker = useRef<SVGRectElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    let raf = 0;
    let phase = 0.4;
    let last = performance.now();

    const draw = () => {
      meridians.current.forEach((m, k) => {
        m?.setAttribute("rx", (R * Math.abs(Math.sin(phase + (k * Math.PI) / MERIDIANS))).toFixed(2));
      });
      // The walker goes round a little faster than the globe turns.
      const a = phase * 2.2;
      const front = Math.cos(a) > 0;
      const w = walker.current;
      if (w) {
        w.setAttribute("x", (R * Math.sin(a) - 3.5).toFixed(2));
        w.setAttribute("fill", front ? "var(--color-red)" : "none");
        w.setAttribute("opacity", front ? "1" : "0.5");
      }
    };
    draw();
    if (prefersReducedMotion()) return;

    const tick = (now: number) => {
      phase += Math.min(0.05, (now - last) / 1000) * 0.25;
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const diameter = MOON_RADIUS_M * 2;
  const circumference = Math.round(2 * Math.PI * MOON_RADIUS_M);

  return (
    <figure>
      <svg ref={svg} viewBox="-150 -132 300 280" className="mx-auto block h-auto w-full max-w-[340px]" role="img" aria-label={`Wireframe of the ${diameter} m moon from the moon mission, turning, with an astronaut walking round the equator`}>
        <defs>
          <marker id="globe-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1.5L10 5L0 8.5z" fill="var(--color-ink-2)" />
          </marker>
        </defs>

        <circle r={R} fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="1.3" />
        {PARALLELS.map((lat) => {
          const y = R * Math.sin((lat * Math.PI) / 180);
          const half = R * Math.cos((lat * Math.PI) / 180);
          return <line key={lat} x1={-half} x2={half} y1={y} y2={y} stroke="var(--color-ink-3)" strokeWidth="0.7" />;
        })}
        {Array.from({ length: MERIDIANS }, (_, k) => (
          <ellipse
            key={k}
            ref={(e) => {
              meridians.current[k] = e;
            }}
            rx="0"
            ry={R}
            fill="none"
            stroke="var(--color-ink-3)"
            strokeWidth="0.7"
          />
        ))}
        {/* equator = the walk */}
        <line x1={-R} x2={R} y1="0" y2="0" stroke="var(--color-red)" strokeWidth="0.8" className="centreline" />
        <rect ref={walker} x="-3.5" y="-3.5" width="7" height="7" stroke="var(--color-red)" strokeWidth="1.2" fill="var(--color-red)" />
        {/* axis */}
        <line x1="0" x2="0" y1={-R - 18} y2={R + 10} stroke="var(--color-ink-2)" strokeWidth="0.6" className="centreline" />

        {/* diameter dimension */}
        <line x1={-R} x2={-R} y1="8" y2={R + 30} stroke="var(--color-ink-3)" strokeWidth="0.5" />
        <line x1={R} x2={R} y1="8" y2={R + 30} stroke="var(--color-ink-3)" strokeWidth="0.5" />
        <line x1={-R} x2={R} y1={R + 24} y2={R + 24} stroke="var(--color-ink-2)" strokeWidth="0.7" markerStart="url(#globe-arrow)" markerEnd="url(#globe-arrow)" />
        <text y={R + 20} textAnchor="middle" className="font-mono" fontSize="10" fill="var(--color-ink)" stroke="var(--color-bg)" strokeWidth="4" paintOrder="stroke">
          Ø {diameter} m
        </text>

        {/* circumference callout */}
        <path d={`M${R * 0.72} ${-R * 0.69}l26 -26h34`} fill="none" stroke="var(--color-ink-3)" strokeWidth="0.7" />
        <text x={R * 0.72 + 62} y={-R * 0.69 - 30} textAnchor="end" className="font-mono" fontSize="9" fill="var(--color-ink-2)">
          C = {circumference} m
        </text>
      </svg>
      <figcaption className="serif mt-3 text-center text-[15px] italic text-ink-3">{label}</figcaption>
    </figure>
  );
}

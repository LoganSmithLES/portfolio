/**
 * Small animated drawings used around the site: a two-link arm nodding at
 * shoulder and elbow, a pixel astronaut with a two-frame walk, and a little
 * turning moon. All decoration (aria-hidden), all CSS-animated, and all
 * still for visitors who ask for reduced motion (see index.css).
 */
import type { CSSProperties } from "react";

/** Two-link arm, nodding at shoulder and elbow out of phase. */
export function ArmGlyph({ className = "h-[92px] w-[120px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 92" className={className} fill="none" aria-hidden="true">
      <path d="M8 82H112" stroke="currentColor" strokeWidth="1.6" />
      <rect x="20" y="74" width="20" height="8" fill="var(--color-bg)" stroke="currentColor" strokeWidth="1.6" />
      <g className="nod-a" style={{ transformOrigin: "30px 74px" }}>
        <rect x="25" y="34" width="10" height="45" rx="5" fill="var(--color-bg)" stroke="currentColor" strokeWidth="1.6" />
        <g className="nod-b" style={{ transformOrigin: "30px 39px" }}>
          <rect x="25" y="34.5" width="50" height="9" rx="4.5" fill="var(--color-bg)" stroke="currentColor" strokeWidth="1.6" />
          <path d="M75 34v-4h8M75 44v4h8" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="30" cy="39" r="2.6" fill="var(--color-red)" />
        </g>
        <circle cx="30" cy="74" r="2.6" fill="var(--color-red)" />
      </g>
    </svg>
  );
}

// A 10×12 pixel astronaut, two walk frames (R = visor).
const SPRITE_BODY = [
  "...XXXX...",
  "..X....X..",
  ".X.RRRR.X.",
  ".X.RRRR.X.",
  "..X....X..",
  "...XXXX...",
  "..XXXXXX..",
  ".X.XXXX.X.",
  ".X.XXXX.X.",
  "...XXXX...",
];
const SPRITE_LEGS = [
  ["..X....X..", ".X......X."],
  ["...X..X...", "...X..X..."],
];

function pixels(rows: string[], top: number) {
  return rows.flatMap((row, y) =>
    [...row].flatMap((c, x) =>
      c === "." ? [] : [<rect key={`${x}-${y + top}`} x={x * 6} y={(y + top) * 6} width="6" height="6" fill={c === "R" ? "var(--color-red)" : "currentColor"} />]
    )
  );
}

/** Pixel astronaut, walking on the spot (feet at the bottom edge of the box). */
export function Astronaut({ className = "h-[72px] w-[60px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 72" className={className} aria-hidden="true">
      {pixels(SPRITE_BODY, 0)}
      <g className="sprite-a">{pixels(SPRITE_LEGS[0], SPRITE_BODY.length)}</g>
      <g className="sprite-b">{pixels(SPRITE_LEGS[1], SPRITE_BODY.length)}</g>
    </svg>
  );
}

/** A small turning moon (NASA's LRO colour map sliding behind a circle; the 21 KB small copy, since it's on every page). */
export function MoonGlyph({ className = "h-[72px] w-[72px]" }: { className?: string }) {
  return (
    <span
      className={`moon-surface inline-block shrink-0 rounded-full ${className}`}
      style={{ "--moon": `url(${import.meta.env.BASE_URL}textures/moon_small.jpg)` } as CSSProperties}
      aria-hidden="true"
    />
  );
}

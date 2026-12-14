/**
 * Draws a project's system diagram (data in content/diagrams.ts) as a
 * schematic: dashed boundaries for each computer, boxes for components,
 * orthogonal wires that draw themselves in when scrolled into view, then
 * marching dashes on the live ones to show data moving. The sculpture's
 * diagram also gets its LED strip, with the three visitors' colours sliding
 * along it.
 *
 * On phones the sheet keeps its size and scrolls sideways rather than
 * shrinking the lettering to nothing.
 */
import { motion } from "framer-motion";
import type { Diagram, DiagramNode } from "../../content/diagrams";

const W = 560;
const H = 300;
const LED_PITCH = 8;
const LED_COLOURS = ["var(--color-red)", "var(--color-blue)", "var(--color-amber)"];
const TONE = { red: "var(--color-red)", blue: "var(--color-blue)" };
const VIEW = { once: true, margin: "-40px" };

const d = (points: [number, number][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");

function Node({ node, index }: { node: DiagramNode; index: number }) {
  const cx = node.x + node.w / 2;
  const cy = node.y + node.h / 2;
  const stroke = node.tone ? TONE[node.tone] : "var(--color-ink)";
  return (
    <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ duration: 0.4, delay: 0.1 + index * 0.07 }}>
      <rect x={node.x} y={node.y} width={node.w} height={node.h} fill="var(--color-bg)" stroke={stroke} strokeWidth="1.2" />
      {node.tone && <rect x={node.x} y={node.y} width="5" height="5" fill={stroke} />}
      <text
        x={cx}
        y={node.sub ? cy - 2 : cy + 3.5}
        textAnchor="middle"
        className="font-mono"
        fontSize="10"
        letterSpacing="0.08em"
        fill="var(--color-ink)"
      >
        {node.title.toUpperCase()}
      </text>
      {node.sub && (
        <text x={cx} y={cy + 11} textAnchor="middle" fontSize="9" fill="var(--color-ink-3)">
          {node.sub}
        </text>
      )}
    </motion.g>
  );
}

export default function SystemDiagram({ id, diagram, title }: { id: string; diagram: Diagram; title: string }) {
  const arrow = `dg-arrow-${id}`;
  const leds = diagram.leds;
  const ledWidth = leds ? leds.count * LED_PITCH : 0;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[520px]" role="img" aria-label={`System diagram: ${title}`}>
        <defs>
          <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 1.5L10 5L0 8.5z" fill="var(--color-ink-2)" />
          </marker>
          {leds && (
            <clipPath id={`dg-leds-${id}`}>
              <rect x={leds.x} y={leds.y} width={ledWidth} height="8" />
            </clipPath>
          )}
        </defs>

        {/* computer boundaries; the label breaks the dashed edge like a legend */}
        {diagram.groups.map((g) => (
          <g key={g.label}>
            <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="none" stroke="var(--color-rule-2)" strokeDasharray="5 3" />
            <text
              x={g.x + 8}
              y={g.y + 3}
              className="font-mono"
              fontSize="8.5"
              letterSpacing="0.1em"
              fill="var(--color-ink-3)"
              stroke="var(--color-bg)"
              strokeWidth="5"
              paintOrder="stroke"
            >
              {g.label.toUpperCase()}
            </text>
          </g>
        ))}

        {/* wires: drawn in once, then the live ones carry marching dashes */}
        {diagram.wires.map((w, i) => {
          const path = d(w.points);
          const markers = { markerEnd: `url(#${arrow})`, markerStart: w.both ? `url(#${arrow})` : undefined };
          return (
            <g key={i}>
              {w.dashed ? (
                <motion.path
                  d={path}
                  fill="none"
                  stroke="var(--color-ink-2)"
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                  {...markers}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={VIEW}
                  transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                />
              ) : (
                <motion.path
                  d={path}
                  fill="none"
                  stroke="var(--color-ink-2)"
                  strokeWidth="0.9"
                  {...markers}
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={VIEW}
                  transition={{ duration: 0.7, delay: 0.3 + i * 0.12, ease: "easeInOut" }}
                />
              )}
              {w.live && (
                <motion.path
                  d={path}
                  fill="none"
                  stroke={TONE[w.live]}
                  strokeWidth="1.6"
                  className="wire-live"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={VIEW}
                  transition={{ duration: 0.4, delay: 1.1 + i * 0.12 }}
                />
              )}
              {w.label && w.labelAt && (
                <text
                  x={w.labelAt[0]}
                  y={w.labelAt[1] + 3}
                  textAnchor="middle"
                  className="font-mono"
                  fontSize="8.5"
                  fill="var(--color-ink-2)"
                  stroke="var(--color-bg)"
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {w.label}
                </text>
              )}
            </g>
          );
        })}

        {diagram.nodes.map((n, i) => (
          <Node key={n.id} node={n} index={i} />
        ))}

        {leds && (
          <g>
            <rect x={leds.x - 4} y={leds.y - 4} width={ledWidth + 6} height="14" fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="1" />
            <g clipPath={`url(#dg-leds-${id})`}>
              <g className="led-chase" style={{ ["--chase" as string]: `${-ledWidth}px` }}>
                {Array.from({ length: leds.count * 2 }, (_, i) => (
                  <rect
                    key={i}
                    x={leds.x + i * LED_PITCH}
                    y={leds.y}
                    width={LED_PITCH - 2}
                    height="6"
                    fill={LED_COLOURS[Math.floor(((i % leds.count) / leds.count) * 3)]}
                  />
                ))}
              </g>
            </g>
            <text x={leds.x} y={leds.y + 26} className="font-mono" fontSize="8.5" letterSpacing="0.1em" fill="var(--color-ink-3)">
              {leds.label.toUpperCase()}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

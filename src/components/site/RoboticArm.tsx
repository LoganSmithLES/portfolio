/**
 * Interactive 3-DOF planar robot arm for the hero, drawn as a live
 * engineering drawing.
 *
 * The gripper chases the pointer using FABRIK inverse kinematics (Forward
 * And Backward Reaching IK: iteratively drag the chain to the target, then
 * back to the fixed base). Press to close the gripper: if the payload is
 * close you pick it up, release to drop it, and it falls under simple
 * gravity with a bounce. With no pointer around, the arm idles through a
 * slow figure-of-eight.
 *
 * Drawing conventions on show: outlined links with a dash-dot centreline,
 * centre marks on the joints, angle dimensions measured from the extension
 * of the previous link, a radius dimension for the reach envelope, hatched
 * ground, a datum flag, and a crosshair with coordinates (mm from the base).
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { prefersReducedMotion } from "../../lib/device";

const W = 420;
const H = 360;
const BASE = { x: 210, y: 318 };
const LENGTHS = [118, 96, 62];
const REACH = LENGTHS.reduce((a, b) => a + b, 0);
const FLOOR = 330;
const BOX = 18;
const LINK_WIDTH = [22, 17, 13];
const ARC_R = [32, 25, 20];
const TRAIL = 48;

type Vec = { x: number; y: number };

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const deg = (rad: number) => Math.round((rad * 180) / Math.PI);
/** Point at maths angle `phi` (anticlockwise from +x, y up) and radius r from c, in SVG coordinates. */
const polar = (c: Vec, r: number, phi: number): Vec => ({ x: c.x + r * Math.cos(phi), y: c.y - r * Math.sin(phi) });

/** SVG arc of radius r about c, from angle `from` turning by `delta` (maths convention). */
function arc(c: Vec, r: number, from: number, delta: number) {
  const a = polar(c, r, from);
  const b = polar(c, r, from + delta);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}A${r} ${r} 0 ${Math.abs(delta) > Math.PI ? 1 : 0} ${delta > 0 ? 0 : 1} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

/** One FABRIK solve. Mutates and returns the joint list. */
function solveFabrik(joints: Vec[], target: Vec): Vec[] {
  const t = { ...target };
  // Out of reach: clamp the target onto the reachable circle.
  const d = dist(BASE, t);
  if (d > REACH - 0.5) {
    t.x = BASE.x + ((t.x - BASE.x) / d) * (REACH - 0.5);
    t.y = BASE.y + ((t.y - BASE.y) / d) * (REACH - 0.5);
  }
  for (let iter = 0; iter < 12; iter++) {
    // Backward pass: pin the tip to the target, walk towards the base.
    joints[3] = { ...t };
    for (let i = 2; i >= 0; i--) {
      const r = dist(joints[i + 1], joints[i]) || 1e-6;
      const k = LENGTHS[i] / r;
      joints[i] = { x: joints[i + 1].x + (joints[i].x - joints[i + 1].x) * k, y: joints[i + 1].y + (joints[i].y - joints[i + 1].y) * k };
    }
    // Forward pass: pin the base back in place, walk out to the tip.
    joints[0] = { ...BASE };
    for (let i = 0; i < 3; i++) {
      const r = dist(joints[i + 1], joints[i]) || 1e-6;
      const k = LENGTHS[i] / r;
      joints[i + 1] = { x: joints[i].x + (joints[i + 1].x - joints[i].x) * k, y: joints[i].y + (joints[i + 1].y - joints[i].y) * k };
    }
    if (dist(joints[3], t) < 0.5) break;
  }
  return joints;
}

const INITIAL_JOINTS: Vec[] = [
  { ...BASE },
  { x: BASE.x, y: BASE.y - LENGTHS[0] },
  { x: BASE.x, y: BASE.y - LENGTHS[0] - LENGTHS[1] },
  { x: BASE.x + LENGTHS[2], y: BASE.y - LENGTHS[0] - LENGTHS[1] },
];

/** An immutable snapshot of the simulation, published once per frame for rendering. */
interface Pose {
  joints: Vec[];
  box: { x: number; y: number; held: boolean };
  gripping: boolean;
  target: Vec | null;
  trail: Vec[];
}

/** Angle readout padded to a fixed width so the caption doesn't jitter. */
const angle = (rad: number) => `${deg(rad) >= 0 ? "+" : "−"}${String(Math.abs(deg(rad))).padStart(3, "0")}°`;

export default function RoboticArm() {
  const svgRef = useRef<SVGSVGElement>(null);
  // Live simulation state: only touched inside the animation loop and event handlers.
  const pointer = useRef<Vec | null>(null);
  const gripping = useRef(false);
  const joints = useRef<Vec[]>(INITIAL_JOINTS.map((p) => ({ ...p })));
  const tip = useRef<Vec>({ ...INITIAL_JOINTS[3] });
  const trail = useRef<Vec[]>([]);
  const box = useRef({ x: 330, y: FLOOR - BOX / 2, vy: 0, held: false });
  const [pose, setPose] = useState<Pose>(() => ({
    joints: INITIAL_JOINTS,
    box: { x: 330, y: FLOOR - BOX / 2, held: false },
    gripping: false,
    target: null,
    trail: [],
  }));
  const [visible, setVisible] = useState(true);

  // Only animate while on screen, to save battery.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Where the gripper wants to be: the pointer, or an idle figure-of-eight.
      let goal = pointer.current;
      if (!goal) {
        if (reduced) {
          goal = tip.current;
        } else {
          const s = now / 1000;
          goal = { x: BASE.x + Math.sin(s * 0.6) * 120, y: 150 + Math.sin(s * 1.2) * 45 };
        }
      }
      // Ease towards the goal so motion looks like a real servo, not a teleport.
      const ease = 1 - Math.pow(0.0015, dt);
      tip.current = { x: tip.current.x + (goal.x - tip.current.x) * ease, y: tip.current.y + (goal.y - tip.current.y) * ease };
      solveFabrik(joints.current, tip.current);

      const j = joints.current;
      const end = j[3];
      const t = trail.current;
      if (t.length === 0 || dist(t[t.length - 1], end) > 3) {
        t.push({ ...end });
        if (t.length > TRAIL) t.shift();
      }

      // Payload physics: carried between the jaws when held, otherwise fall and bounce.
      const b = box.current;
      if (b.held) {
        const len = dist(j[2], end) || 1;
        b.x = end.x + ((end.x - j[2].x) / len) * (BOX / 2 + 3);
        b.y = end.y + ((end.y - j[2].y) / len) * (BOX / 2 + 3);
        b.vy = 0;
      } else if (b.y < FLOOR - BOX / 2 || b.vy !== 0) {
        b.vy += 900 * dt;
        b.y += b.vy * dt;
        if (b.y >= FLOOR - BOX / 2) {
          b.y = FLOOR - BOX / 2;
          b.vy = Math.abs(b.vy) > 60 ? -b.vy * 0.35 : 0;
        }
      }
      b.x = Math.min(W - BOX, Math.max(BOX, b.x));

      setPose({
        joints: j.map((p) => ({ ...p })),
        box: { x: b.x, y: b.y, held: b.held },
        gripping: gripping.current,
        target: pointer.current ? { ...pointer.current } : null,
        trail: t.slice(),
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  const toSvg = (e: ReactPointerEvent): Vec | null => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    // Keep the jaws above the ground.
    return { x: p.x, y: Math.min(p.y, FLOOR - 20) };
  };

  const grab = () => {
    gripping.current = true;
    const end = joints.current[3];
    const b = box.current;
    if (Math.hypot(end.x - b.x, end.y - b.y) < 46) b.held = true;
  };
  const onDown = (e: ReactPointerEvent) => {
    pointer.current = toSvg(e);
    grab();
  };
  const onUp = () => {
    gripping.current = false;
    box.current.held = false;
  };

  const j = pose.joints;
  // Absolute link angles, then joint angles relative to the previous link.
  const phi = [0, 1, 2].map((i) => Math.atan2(j[i].y - j[i + 1].y, j[i + 1].x - j[i].x));
  const theta = [phi[0], wrap(phi[1] - phi[0]), wrap(phi[2] - phi[1])];
  const from = [0, phi[0], phi[1]];
  const b = pose.box;
  const jaw = pose.gripping ? (b.held ? BOX / 2 + 1.5 : 3) : 12;
  const reachEnd = polar(BASE, REACH, (118 * Math.PI) / 180);
  const reachMid = polar(BASE, REACH * 0.62, (118 * Math.PI) / 180);
  const target = pose.target;

  return (
    <figure className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full touch-pan-y select-none"
        // Keyboard: Tab to it, arrow keys steer the gripper, Space grabs or drops, Escape lets go.
        tabIndex={0}
        role="application"
        aria-roledescription="robot arm"
        aria-label="Interactive robot arm drawn as an engineering drawing. It follows your pointer using inverse kinematics; press to grab the cube. With a keyboard, the arrow keys move the gripper and Space grabs or drops the cube."
        onKeyDown={(e) => {
          const step = e.shiftKey ? 30 : 12;
          const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
          if (move) {
            e.preventDefault();
            const from = pointer.current ?? tip.current;
            pointer.current = {
              x: Math.min(W - 10, Math.max(10, from.x + move[0])),
              y: Math.min(FLOOR - 20, Math.max(10, from.y + move[1])),
            };
          } else if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!pointer.current) pointer.current = { ...tip.current };
            if (gripping.current) onUp();
            else grab();
          } else if (e.key === "Escape") {
            pointer.current = null;
            onUp();
          }
        }}
        onBlur={() => {
          pointer.current = null;
          onUp();
        }}
        onPointerMove={(e) => (pointer.current = toSvg(e))}
        onPointerLeave={() => {
          pointer.current = null;
          onUp();
        }}
        onPointerDown={onDown}
        onPointerUp={onUp}
      >
        <defs>
          <pattern id="arm-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="var(--color-rule)" strokeWidth="0.5" />
          </pattern>
          <pattern id="arm-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="var(--color-ink-3)" strokeWidth="0.8" />
          </pattern>
          <marker id="arm-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1.5L10 5L0 8.5z" fill="var(--color-ink-2)" />
          </marker>
        </defs>

        <rect width={W} height={FLOOR} fill="url(#arm-grid)" opacity="0.7" />

        {/* reach envelope + radius dimension */}
        <circle cx={BASE.x} cy={BASE.y} r={REACH} fill="none" stroke="var(--color-ink-3)" strokeWidth="0.8" strokeDasharray="2 5" />
        <line x1={BASE.x} y1={BASE.y} x2={reachEnd.x} y2={reachEnd.y} stroke="var(--color-ink-2)" strokeWidth="0.6" markerEnd="url(#arm-arrow)" />
        <text x={reachMid.x - 8} y={reachMid.y} textAnchor="end" className="font-mono" fontSize="9" fill="var(--color-ink-2)">
          R{REACH}
        </text>

        {/* ground, datum A */}
        <rect x="0" y={FLOOR} width={W} height="12" fill="url(#arm-hatch)" />
        <line x1="0" y1={FLOOR} x2={W} y2={FLOOR} stroke="var(--color-ink)" strokeWidth="1.2" />
        <path d={`M34 ${FLOOR}H46L40 ${FLOOR - 8}Z`} fill="var(--color-ink)" />
        <line x1="40" y1={FLOOR - 8} x2="40" y2={FLOOR - 18} stroke="var(--color-ink)" strokeWidth="0.8" />
        <rect x="33" y={FLOOR - 32} width="14" height="14" fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="0.8" />
        <text x="40" y={FLOOR - 21.5} textAnchor="middle" className="font-mono" fontSize="9" fill="var(--color-ink)">
          A
        </text>

        {/* end-effector trace */}
        {pose.trail.length > 1 && (
          <polyline
            points={pose.trail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
            fill="none"
            stroke="var(--color-blue)"
            strokeWidth="1"
            strokeDasharray="1 3"
            strokeLinecap="round"
          />
        )}

        {/* pedestal */}
        <path
          d={`M${BASE.x - 30} ${FLOOR}V${BASE.y + 2}H${BASE.x - 16}A16 16 0 0 1 ${BASE.x + 16} ${BASE.y + 2}H${BASE.x + 30}V${FLOOR}Z`}
          fill="url(#arm-hatch)"
          stroke="var(--color-ink)"
          strokeWidth="1.2"
        />

        {/* payload: a box, crossed as drawings show one */}
        <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}>
          <rect x={-BOX / 2} y={-BOX / 2} width={BOX} height={BOX} fill="var(--color-bg)" stroke="var(--color-red)" strokeWidth="1.3" />
          <path d={`M${-BOX / 2} ${-BOX / 2}L${BOX / 2} ${BOX / 2}M${BOX / 2} ${-BOX / 2}L${-BOX / 2} ${BOX / 2}`} stroke="var(--color-red)" strokeWidth="0.7" />
          {!b.held && (
            <>
              <path d={`M${BOX / 2 + 1} ${-BOX / 2 - 1}l12 -14h22`} fill="none" stroke="var(--color-ink-3)" strokeWidth="0.7" />
              <text x={BOX / 2 + 36} y={-BOX / 2 - 12} className="font-mono" fontSize="8.5" fill="var(--color-ink-2)">
                PAYLOAD
              </text>
            </>
          )}
        </g>

        {/* links: outlined bodies */}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${j[i].x.toFixed(1)} ${j[i].y.toFixed(1)}) rotate(${((-phi[i] * 180) / Math.PI).toFixed(2)})`}>
            <rect
              x={-LINK_WIDTH[i] / 2}
              y={-LINK_WIDTH[i] / 2}
              width={LENGTHS[i] + LINK_WIDTH[i]}
              height={LINK_WIDTH[i]}
              rx={LINK_WIDTH[i] / 2}
              fill="var(--color-bg)"
              stroke="var(--color-ink)"
              strokeWidth="1.3"
            />
          </g>
        ))}

        {/* centreline through the chain */}
        <polyline
          points={j.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
          fill="none"
          stroke="var(--color-red)"
          strokeWidth="0.7"
          className="centreline"
        />

        {/* gripper jaws, pointing out along the last link */}
        <g transform={`translate(${j[3].x.toFixed(1)} ${j[3].y.toFixed(1)}) rotate(${((-phi[2] * 180) / Math.PI - 90).toFixed(2)})`}>
          <rect x={-jaw - 3.5} y="-1" width="3.5" height="17" fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="1.1" />
          <rect x={jaw} y="-1" width="3.5" height="17" fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="1.1" />
          <line x1={-jaw - 3.5} x2={jaw + 3.5} y1="-1" y2="-1" stroke="var(--color-ink)" strokeWidth="1.3" />
        </g>

        {/* angle dimensions, measured from the extension of the previous link */}
        {[0, 1, 2].map((i) => {
          const c = j[i];
          const ext = polar(c, ARC_R[i] + 9, from[i]);
          const label = polar(c, ARC_R[i] + 13, from[i] + theta[i] / 2);
          return (
            <g key={i}>
              <line x1={c.x} y1={c.y} x2={ext.x} y2={ext.y} stroke="var(--color-ink-3)" strokeWidth="0.6" strokeDasharray="3 2" />
              <path d={arc(c, ARC_R[i], from[i], theta[i])} fill="none" stroke="var(--color-blue)" strokeWidth="0.9" markerEnd="url(#arm-arrow)" />
              <text
                x={label.x}
                y={label.y + 3}
                textAnchor="middle"
                className="font-mono"
                fontSize="8.5"
                fill="var(--color-blue)"
                stroke="var(--color-bg)"
                strokeWidth="3"
                paintOrder="stroke"
              >
                θ{i + 1} {deg(theta[i])}°
              </text>
            </g>
          );
        })}

        {/* joints with centre marks */}
        {j.slice(0, 3).map((p, i) => {
          const r = 8 - i * 1.5;
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={r} fill="var(--color-bg)" stroke="var(--color-ink)" strokeWidth="1.3" />
              <path
                d={`M${p.x - r - 4} ${p.y}H${p.x + r + 4}M${p.x} ${p.y - r - 4}V${p.y + r + 4}`}
                stroke="var(--color-ink-2)"
                strokeWidth="0.6"
              />
            </g>
          );
        })}

        {/* pointer crosshair with coordinates from the base */}
        {target && (
          <g pointerEvents="none">
            <path d={`M0 ${target.y}H${W}M${target.x} 0V${FLOOR}`} stroke="var(--color-blue)" strokeWidth="0.5" strokeDasharray="4 3" opacity="0.7" />
            <rect x={target.x - 4} y={target.y - 4} width="8" height="8" fill="none" stroke="var(--color-blue)" strokeWidth="1" />
            <text
              x={target.x + (target.x > W - 110 ? -9 : 9)}
              y={target.y - 8}
              textAnchor={target.x > W - 110 ? "end" : "start"}
              className="font-mono"
              fontSize="9"
              fill="var(--color-blue)"
              stroke="var(--color-bg)"
              strokeWidth="3"
              paintOrder="stroke"
            >
              X{Math.round(target.x - BASE.x) >= 0 ? "+" : "−"}
              {Math.abs(Math.round(target.x - BASE.x))} Y+{Math.round(BASE.y - target.y)}
            </text>
          </g>
        )}
      </svg>

      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1">
        <span className="serif text-[15px] italic text-ink-3">Move over it to steer. Click to grab the box.</span>
        <span className="whitespace-pre font-mono text-[11.5px] tabular-nums text-ink-3">
          θ₁ {angle(theta[0])}  θ₂ {angle(theta[1])}  θ₃ {angle(theta[2])}
        </span>
      </figcaption>
    </figure>
  );
}

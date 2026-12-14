/**
 * How I got here: education and roles drawn as a launch trajectory, flown
 * by your scrolling. The climb draws itself as you scroll through the
 * chart, a little rocket rides the end of the line, and each milestone
 * appears as the rocket reaches it: lift-off at the start of the degree,
 * orbit at graduation, a transfer burn into the MSc, then a dashed line on
 * towards the dream. With reduced motion it's drawn complete.
 *
 * Below the chart (and on phones, instead of it) the same story as text,
 * then the toolkit and honours as plain rows, and a link to the /cv page.
 */
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { profile } from "../../content/profile";
import { Arrow, Reveal, Section, SectionHeading } from "./ui";

type Pt = [number, number];

// Two cubic Bézier segments: the climb to orbit, then the transfer (future, dashed).
const CLIMB: [Pt, Pt, Pt, Pt] = [[70, 300], [230, 300], [330, 126], [620, 112]];
const TRANSFER: [Pt, Pt, Pt, Pt] = [[620, 112], [730, 108], [850, 82], [950, 34]];
/** Share of the scroll spent on the climb; the rest flies the transfer. */
const SPLIT = 0.72;

function bezier([p0, p1, p2, p3]: [Pt, Pt, Pt, Pt], t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}
const pathOf = ([p0, p1, p2, p3]: [Pt, Pt, Pt, Pt]) => `M${p0}C${p1} ${p2} ${p3}`;

const YEARS = [2022, 2023, 2024, 2025, 2026, 2027];
const yearX = (y: number) => 70 + (y - 2022) * 137.5;

interface Milestone {
  at: Pt;
  /** Scroll progress (0..1) at which the rocket reaches it. */
  when: number;
  dx: number;
  dy: number;
  /** Where the leader line meets the label, relative to the label's origin. */
  lead: Pt;
  phase: string;
  title: string;
  sub: string;
  future?: boolean;
}

const MILESTONES: Milestone[] = [
  { at: bezier(CLIMB, 0), when: 0, dx: 22, dy: -190, lead: [-6, 12], phase: "2022, lift-off", title: "BEng Robotics", sub: "University of the West of England" },
  { at: bezier(CLIMB, 0.5), when: 0.3, dx: 26, dy: 34, lead: [-6, 12], phase: "2022 to 2026, alongside", title: "Students' Union", sub: "International Officer, School Rep, PAL Leader" },
  { at: bezier(CLIMB, 1), when: SPLIT - 0.02, dx: -250, dy: -92, lead: [230, 42], phase: "2026, orbit", title: "First Class Honours", sub: "ICSR submission, Student STEM Awards winner" },
  { at: bezier(TRANSFER, 0.28), when: SPLIT + 0.06, dx: -20, dy: 44, lead: [-6, 12], phase: "2026, transfer burn", title: "MSc Biorobotics", sub: "University of Bristol, Think Big scholar" },
  { at: bezier(TRANSFER, 1), when: 0.97, dx: -178, dy: 0, lead: [110, 12], phase: "next", title: "Space", sub: "Working on it.", future: true },
];

function MilestoneMark({ m, progress, still }: { m: Milestone; progress: MotionValue<number>; still: boolean }) {
  const opacity = useTransform(progress, [m.when - 0.03, m.when + 0.02], [still ? 1 : 0, 1]);
  const [x, y] = m.at;
  const tx = x + m.dx;
  const ty = y + m.dy;
  return (
    <motion.g style={{ opacity }}>
      <line x1={x} y1={y} x2={tx + m.lead[0]} y2={ty + m.lead[1]} stroke="var(--color-ink-3)" strokeWidth="0.7" />
      <circle cx={x} cy={y} r="6" fill="var(--color-bg)" stroke={m.future ? "var(--color-red)" : "var(--color-ink)"} strokeWidth="1.4" />
      <circle cx={x} cy={y} r="2" fill={m.future ? "var(--color-red)" : "var(--color-ink)"} />
      <text x={tx} y={ty} fontSize="14" fontStyle="italic" fill="var(--color-red)" style={{ fontFamily: "var(--font-serif)" }}>
        {m.phase}
      </text>
      <text x={tx} y={ty + 22} fontSize="18" fontWeight="600" fill="var(--color-ink)" style={{ fontFamily: "var(--font-display)", fontStretch: "112%" }}>
        {m.title}
      </text>
      <text x={tx} y={ty + 40} fontSize="12.5" fill="var(--color-ink-2)">
        {m.sub}
      </text>
    </motion.g>
  );
}

function Trajectory() {
  const ref = useRef<HTMLDivElement>(null);
  const climbPath = useRef<SVGPathElement>(null);
  const transferPath = useRef<SVGPathElement>(null);
  const rocket = useRef<SVGGElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 40%"] });
  const climb = useTransform(scrollYProgress, [0, SPLIT], [still ? 1 : 0, 1], { clamp: true });
  const transfer = useTransform(scrollYProgress, [SPLIT, 1], [still ? 1 : 0, 1], { clamp: true });

  // Put the rocket at the tip of the line, pointing along it.
  const place = (v: number) => {
    const a = climbPath.current;
    const b = transferPath.current;
    const g = rocket.current;
    if (!a || !b || !g) return;
    const p = still ? 1 : Math.min(1, Math.max(0, v));
    const onClimb = p < SPLIT;
    const path = onClimb ? a : b;
    const len = path.getTotalLength();
    const s = (onClimb ? p / SPLIT : (p - SPLIT) / (1 - SPLIT)) * len;
    const here = path.getPointAtLength(Math.min(s, len));
    const ahead = path.getPointAtLength(Math.min(s + 1, len));
    const behind = path.getPointAtLength(Math.max(s - 1, 0));
    const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    g.setAttribute("transform", `translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
  };
  useMotionValueEvent(scrollYProgress, "change", place);
  useEffect(() => place(scrollYProgress.get()));

  return (
    <div ref={ref} className="hidden md:block">
    <svg viewBox="0 0 1000 360" className="block h-auto w-full overflow-visible" role="img" aria-label="Trajectory chart of my education and roles from 2022 onwards">
      <defs>
        <pattern id="mp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-ink-3)" strokeWidth="0.8" />
        </pattern>
        <mask id="mp-transfer-mask" maskUnits="userSpaceOnUse">
          <motion.path d={pathOf(TRANSFER)} fill="none" stroke="#fff" strokeWidth="6" style={{ pathLength: transfer }} />
        </mask>
      </defs>

      {/* orbit line */}
      <line x1="560" x2="990" y1="112" y2="112" stroke="var(--color-rule-2)" strokeDasharray="2 4" />
      <text x="990" y="104" textAnchor="end" fontSize="13" fontStyle="italic" fill="var(--color-ink-3)" style={{ fontFamily: "var(--font-serif)" }}>
        graduation orbit
      </text>

      {/* ground + years */}
      <rect x="30" y="300" width="960" height="10" fill="url(#mp-hatch)" />
      <line x1="30" x2="990" y1="300" y2="300" stroke="var(--color-ink)" strokeWidth="1.2" />
      {YEARS.map((y) => (
        <text key={y} x={yearX(y)} y="334" textAnchor="middle" className="font-mono" fontSize="11" fill="var(--color-ink-2)">
          {y}
        </text>
      ))}

      {/* the flight path */}
      <motion.path ref={climbPath} d={pathOf(CLIMB)} fill="none" stroke="var(--color-ink)" strokeWidth="2" style={{ pathLength: climb }} />
      <path ref={transferPath} d={pathOf(TRANSFER)} fill="none" stroke="var(--color-red)" strokeWidth="1.6" strokeDasharray="6 5" mask="url(#mp-transfer-mask)" />

      {MILESTONES.map((m) => (
        <MilestoneMark key={m.title} m={m} progress={scrollYProgress} still={still} />
      ))}

      <g ref={rocket} aria-hidden="true">
        <path d="M9 0L-6 -5.5L-3 0L-6 5.5Z" fill="var(--color-red)" />
        <path d="M-5 0H-14" stroke="var(--color-amber)" strokeWidth="2.4" strokeLinecap="round" className="flame" />
      </g>
    </svg>
    </div>
  );
}

/** Plain rows of a label and a line: the skills and the honours under the timeline. */
function Rows({ title, rows }: { title: string; rows: { label: string; text: string }[] }) {
  return (
    <div>
      <p className="serif text-[1.4rem] italic text-ink-2">{title}</p>
      <dl className="mt-4 border-b border-rule">
        {rows.map((r, i) => (
          <Reveal key={r.label + r.text} delay={i * 0.05} className="grid gap-x-8 gap-y-1 border-t border-rule py-4 sm:grid-cols-[9.5rem_1fr]">
            <dt className="font-mono text-[12px] text-ink-3 sm:pt-0.5">{r.label}</dt>
            <dd className="text-[15px] leading-snug text-ink">{r.text}</dd>
          </Reveal>
        ))}
      </dl>
    </div>
  );
}

export default function MissionProfile() {
  return (
    <Section id="experience">
      <SectionHeading title="Experience" kicker="Study and roles, 2022 to now. Altitude not to scale." />
      <Trajectory />

      <div className="mt-8 grid gap-14 md:mt-20 md:grid-cols-2">
        <div>
          <p className="serif text-[1.4rem] italic text-ink-2">Study</p>
          <ol className="mt-4 border-b border-rule">
            {profile.education.map((edu, i) => (
              <li key={edu.id} className="border-t border-rule py-6">
                <Reveal delay={i * 0.06}>
                  <p className="font-mono text-[12px] text-ink-3">{edu.dates}</p>
                  <p className="display mt-2 text-[1.4rem] leading-tight">{edu.credential}</p>
                  <p className="mt-1 text-[15px] text-ink">{edu.school}</p>
                  {edu.details && <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{edu.details}</p>}
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="serif text-[1.4rem] italic text-ink-2">Roles</p>
          <ol className="mt-4 border-b border-rule">
            {profile.experience.map((job, i) => (
              <li key={job.id} className="border-t border-rule py-6">
                <Reveal delay={i * 0.06}>
                  <p className="font-mono text-[12px] text-ink-3">{job.dates}</p>
                  <p className="display mt-2 text-[1.4rem] leading-tight">{job.company}</p>
                  <p className="mt-1 text-[15px] text-ink">{job.role}</p>
                  <ul className="mt-3 space-y-2">
                    {job.bullets.map((b) => (
                      <li key={b} className="flex gap-3.5 text-[14px] leading-relaxed text-ink-2">
                        <span className="mt-[0.7em] h-px w-4 shrink-0 bg-red" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-16 grid gap-14 md:grid-cols-2">
        <Rows title="Toolkit" rows={profile.skills.map((g) => ({ label: g.category, text: g.items.join(", ") }))} />
        <Rows title="Recognition" rows={profile.honors.map((h) => ({ label: h.kind, text: h.text }))} />
      </div>

      <Link to="/cv" className="btn mt-12">
        All of this on one printable page <Arrow />
      </Link>
    </Section>
  );
}

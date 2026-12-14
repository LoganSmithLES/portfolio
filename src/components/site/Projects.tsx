/**
 * Work. On big screens the featured projects sit side by side on a long
 * strip that pins to the screen and slides sideways as you scroll down, one
 * project per screen, with a progress rule underneath. Each project's system
 * diagram draws itself as it slides in. Phones, short windows and visitors
 * who prefer reduced motion get the same projects stacked normally.
 *
 * Smaller projects follow as a plain list. Anything that can be tried on
 * this site (the moon, the miner game) gets a red "play" link.
 */
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { profile, type ProjectEntry } from "../../content/profile";
import { diagrams } from "../../content/diagrams";
import { EXTERNAL_REL, safeHref } from "../../lib/safety";
import { PIN_QUERY, useMediaQuery } from "../../lib/useMediaQuery";
import { Arrow, Reveal, Section, SectionHeading, Stack } from "./ui";
import SystemDiagram from "./SystemDiagram";

/** "Play it" (on this site) and the code link, whichever the project has. */
function ProjectLinks({ project, className = "" }: { project: ProjectEntry; className?: string }) {
  const href = safeHref(project.link);
  if (!href && !project.play) return null;
  return (
    <div className={`flex flex-wrap items-baseline gap-x-7 gap-y-3 ${className}`}>
      {project.play && (
        <Link to={project.play} className="btn btn-red">
          {project.playLabel ?? "Try it"} <Arrow />
        </Link>
      )}
      {href && (
        <a href={href} target="_blank" rel={EXTERNAL_REL} className="btn">
          {project.linkLabel ?? "View"} <Arrow dir="up-right" />
        </a>
      )}
    </div>
  );
}

function ProjectPanel({ project, index, total, pinned }: { project: ProjectEntry; index: number; total: number; pinned: boolean }) {
  const diagram = diagrams[project.id];
  return (
    <article className={`grid gap-10 lg:grid-cols-[1fr_1.12fr] lg:gap-14 ${pinned ? "h-full content-center" : ""}`}>
      <div className="min-w-0">
        <p className="font-mono text-[12px] text-ink-3">
          <span className="text-red">{String(index + 1).padStart(2, "0")}</span>
          <span className="mx-2">/</span>
          {String(total).padStart(2, "0")}
          {project.status && <span className="ml-5 text-ink-2">{project.status}</span>}
        </p>
        <h3 className="display mt-5 text-[clamp(2rem,3.7vw,3.4rem)] leading-[0.95]">{project.name}</h3>
        <p className="serif mt-4 text-[1.35rem] italic leading-snug text-ink-2">{project.summary}</p>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-2">{project.description}</p>
        {project.highlights && (
          <ul className="mt-5 max-w-xl space-y-2.5">
            {project.highlights.map((h) => (
              <li key={h} className="flex gap-3.5 text-[14px] leading-snug text-ink">
                <span className="mt-[0.62em] h-px w-4 shrink-0 bg-red" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        )}
        <Stack items={project.tech} className="mt-6" />
        <ProjectLinks project={project} className="mt-6" />
      </div>

      {/* min-w-0: let the diagram scroll sideways on phones instead of widening the page */}
      <div className="min-w-0 space-y-6">
        {diagram && <SystemDiagram id={project.id} diagram={diagram} title={project.name} />}
        {project.image && (
          <figure>
            <img
              src={`${import.meta.env.BASE_URL}${project.image}`}
              alt={project.imageAlt ?? ""}
              loading="lazy"
              decoding="async"
              className={`block w-full object-cover ${pinned ? "aspect-[3/1]" : "aspect-[2/1]"}`}
            />
            {project.imageAlt && <figcaption className="serif mt-2 text-[14px] italic leading-snug text-ink-3">{project.imageAlt}</figcaption>}
          </figure>
        )}
      </div>
    </article>
  );
}

/** The pinned strip: as many screens tall as there are projects, sliding one screen sideways per screen scrolled. */
function SlidingStrip({ projects }: { projects: ProjectEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `${(-(n - 1) / n) * 100}%`]);

  return (
    <div ref={ref} className="relative" style={{ height: `${n * 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="flex h-full" style={{ x, width: `${n * 100}%` }}>
          {projects.map((p, i) => (
            <div key={p.id} className="h-full" style={{ width: `${100 / n}%` }}>
              <div className="mx-auto h-full max-w-7xl px-10 pt-20 pb-24">
                <ProjectPanel project={p} index={i} total={n} pinned />
              </div>
            </div>
          ))}
        </motion.div>
        <div className="absolute inset-x-0 bottom-10 mx-auto max-w-7xl px-10" aria-hidden="true">
          <div className="relative h-px bg-rule-2">
            <motion.div className="absolute inset-y-0 left-0 w-full origin-left bg-red" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Smaller({ projects }: { projects: ProjectEntry[] }) {
  return (
    <Section className="!pt-12">
      <p className="serif text-[1.5rem] italic text-ink-2">More projects</p>
      <ul className="mt-6 border-b border-rule">
        {projects.map((p, i) => (
          <li key={p.id}>
            <Reveal delay={i * 0.06} className="grid gap-x-10 gap-y-3 border-t border-rule py-8 md:grid-cols-[1.1fr_1.6fr_auto]">
              <div>
                <h3 className="display text-[1.55rem] leading-tight">{p.name}</h3>
                <p className="mt-1.5 text-[14px] text-ink-3">{p.summary}</p>
              </div>
              <div>
                <p className="text-[14.5px] leading-relaxed text-ink-2">{p.description}</p>
                <Stack items={p.tech} className="mt-3" />
              </div>
              <ProjectLinks project={p} className="self-start md:flex-col md:items-end md:gap-y-2.5 md:pt-1.5" />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default function Projects() {
  const featured = profile.projects.filter((p) => p.featured);
  const rest = profile.projects.filter((p) => !p.featured);
  const roomy = useMediaQuery(PIN_QUERY);
  const reduce = useReducedMotion();
  const pinned = roomy && !reduce;

  return (
    <div id="projects" className="scroll-mt-16">
      <Section className="!pb-0">
        <SectionHeading title="Selected work" kicker="From a robot that draws while you talk to a lab arm that got the top mark in my year." />
      </Section>
      {pinned ? (
        <SlidingStrip projects={featured} />
      ) : (
        <div className="mx-auto max-w-7xl space-y-24 px-5 pt-4 sm:px-10">
          {featured.map((p, i) => (
            <Reveal key={p.id}>
              <ProjectPanel project={p} index={i} total={featured.length} pinned={false} />
            </Reveal>
          ))}
        </div>
      )}
      <Smaller projects={rest} />
    </div>
  );
}

/**
 * Papers I've been reading, presented as printed pages.
 *
 *  - PaperSheet: the first page of a paper, journal line, title, authors and
 *    a one-line "abstract" in my words, on real paper colour in both themes.
 *  - CiteButton: copies the paper's BibTeX to the clipboard (no network).
 *    Trying to cite the joke paper finds a secret.
 *  - ReadingPile (home page): on big screens the section pins and the
 *    papers drop onto a pile one at a time as you scroll, oldest first, each
 *    landing at its own slight angle. Elsewhere they're simply listed.
 */
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { bibtex, reading, shortAuthors, type Paper } from "../../content/research";
import { EXTERNAL_REL } from "../../lib/safety";
import { useSecrets } from "../../lib/secrets";
import { PIN_QUERY, useMediaQuery } from "../../lib/useMediaQuery";
import { Arrow, Reveal, SectionHeading } from "./ui";

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;

export function venueLine(p: Paper) {
  const where = [p.volume, p.article].filter(Boolean).join(", ");
  return `${p.journal}${where ? ` ${where}` : ""} (${p.year})`;
}

export function CiteButton({ paper, className = "" }: { paper: Paper; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "show">("idle");
  const find = useSecrets((s) => s.find);
  const text = bibtex(paper);

  const cite = async () => {
    if (paper.joke) find("paper", "Copied. Please don't actually cite this.");
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("show"); // no clipboard (old browser, insecure context): show it to copy by hand
    }
  };

  return (
    <span className={className}>
      <button type="button" onClick={cite} className="btn btn-ghost text-[14px]" aria-live="polite">
        {state === "copied" ? "BibTeX copied" : "Cite"}
      </button>
      {state === "show" && (
        <pre className="mt-3 overflow-x-auto bg-bg-2 p-4 font-mono text-[12px] leading-relaxed text-ink-2 select-all">{text}</pre>
      )}
    </span>
  );
}

export function PaperSheet({ paper, className = "" }: { paper: Paper; className?: string }) {
  const href = paper.href ?? (paper.doi ? doiUrl(paper.doi) : undefined);
  const inner = (
    <>
      <div className="flex items-baseline justify-between gap-4 border-b border-black/15 pb-2.5 font-serif text-[11.5px] uppercase tracking-[0.12em] text-black/65">
        <span className="truncate">{paper.journal}</span>
        <span>{paper.year}</span>
      </div>
      <h3 className="mt-5 font-serif text-[clamp(1.15rem,1.6vw,1.45rem)] font-semibold leading-[1.2] text-black/90">{paper.title}</h3>
      <p className="mt-3 font-serif text-[14px] italic leading-snug text-black/65">{shortAuthors(paper.authors)}</p>
      <p className="mt-6 font-serif text-[13px] font-semibold uppercase tracking-[0.1em] text-black/65">Abstract</p>
      <p className="mt-1.5 font-serif text-[15px] leading-[1.45] text-black/80">{paper.gist}</p>
      {paper.note && <p className="mt-3 font-serif text-[14px] italic leading-snug text-[#a3231f]">{paper.note}</p>}
      <div className="mt-auto flex items-baseline justify-between gap-4 pt-5 font-mono text-[10.5px] text-black/60">
        <span className="truncate">{paper.doi ? `doi:${paper.doi}` : "not on any server, anywhere"}</span>
        {paper.openAccess && <span className="shrink-0 text-[#1f7a43]">open access</span>}
      </div>
      {paper.joke && (
        <span className="pointer-events-none absolute right-6 top-[38%] rotate-[-14deg] border-2 border-[#c4302b] px-2.5 py-1 font-mono text-[12px] font-semibold tracking-[0.18em] text-[#c4302b] opacity-85">
          NOT PEER REVIEWED
        </span>
      )}
    </>
  );
  const cls = `sheet relative flex aspect-[4/5] flex-col p-6 sm:p-7 ${className}`;
  if (!href) return <div className={cls}>{inner}</div>;
  return paper.href ? (
    <Link to={href} className={cls} aria-label={`${paper.title} (a joke, opens the moon mission)`}>
      {inner}
    </Link>
  ) : (
    <a href={href} target="_blank" rel={EXTERNAL_REL} className={cls}>
      {inner}
    </a>
  );
}

// Oldest first, so the pile builds up through time, with the joke landing on top.
const PILE_IDS = ["ricotti2017", "morimoto2018", "ren2025", "chen2026", "balciunaite2026", "smith2026moon"];
const PILE = PILE_IDS.map((id) => reading.find((p) => p.id === id)).filter((p): p is Paper => Boolean(p));
// How each sheet lies once it lands: a small turn and nudge, fixed so it's the same every visit.
const LIE = [
  { r: -5, x: -22, y: 18 },
  { r: 3.5, x: 16, y: 8 },
  { r: -2, x: -8, y: -6 },
  { r: 6, x: 26, y: -2 },
  { r: -3.5, x: -18, y: -14 },
  { r: 2, x: 6, y: -22 },
];

function FallingSheet({ paper, index, count, progress }: { paper: Paper; index: number; count: number; progress: MotionValue<number> }) {
  const span = 0.86 / count;
  const start = 0.04 + index * span;
  const lie = LIE[index % LIE.length];
  // Start just below the screen (numbers, not "vh", so framer can interpolate to px).
  const [drop] = useState(() => (typeof window === "undefined" ? 900 : window.innerHeight * 1.1));
  const y = useTransform(progress, [start, start + span * 0.9], [drop, lie.y], { clamp: true });
  const rotate = useTransform(progress, [start, start + span * 0.9], [lie.r * 4 + (index % 2 ? 14 : -14), lie.r], { clamp: true });
  const x = useTransform(progress, [start, start + span * 0.9], [lie.x * 3, lie.x], { clamp: true });
  return (
    <motion.div className="absolute inset-0" style={{ y, rotate, x, zIndex: index }}>
      <PaperSheet paper={paper} className="h-full w-full" />
    </motion.div>
  );
}

function PinnedPile() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [landed, setLanded] = useState(0);
  const span = 0.86 / PILE.length;
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setLanded(Math.max(0, Math.min(PILE.length, Math.floor((v - 0.04) / span + 0.1))));
  });

  return (
    <div ref={ref} className="relative" style={{ height: `${PILE.length * 60 + 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="mx-auto grid h-full max-w-7xl grid-cols-[1fr_1.05fr] items-center gap-16 px-10">
          <Intro landed={landed} />
          <div className="relative mx-auto aspect-[4/5] w-[min(27rem,34vw,52svh)]">
            {PILE.map((p, i) => (
              <FallingSheet key={p.id} paper={p} index={i} count={PILE.length} progress={scrollYProgress} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Intro({ landed }: { landed?: number }) {
  const real = reading.filter((p) => !p.joke).length;
  return (
    <div>
      <SectionHeading title="Reading" kicker="Papers I've been reading lately, mostly about robots powered by living muscle. The abstracts are my one-line versions." className="!mb-0" />
      {landed !== undefined && (
        <p className="mt-8 font-mono text-[13px] text-ink-3">
          <span className="text-ink">{String(landed).padStart(2, "0")}</span> on the desk, {real} on the full list
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
        <Link to="/research" className="btn">
          The full reading list <Arrow />
        </Link>
      </div>
    </div>
  );
}

export default function ReadingPile() {
  const roomy = useMediaQuery(PIN_QUERY);
  const reduce = useReducedMotion();
  if (roomy && !reduce) {
    return (
      <section id="reading" aria-label="Reading" className="scroll-mt-16">
        <PinnedPile />
      </section>
    );
  }
  return (
    <section id="reading" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-24 sm:px-10 sm:py-32">
      <Intro />
      <ul className="mt-14 grid gap-10 sm:grid-cols-2">
        {PILE.slice(-4).map((p, i) => (
          <li key={p.id}>
            <Reveal delay={(i % 2) * 0.08}>
              <PaperSheet paper={p} className={i % 2 ? "rotate-[1.2deg]" : "rotate-[-1.2deg]"} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

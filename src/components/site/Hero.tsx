/**
 * The top of the home page: the name (letters rise in on load), role and
 * status, one line about me, four facts, the ways to get in touch (and the
 * CV), and the interactive robot arm, all straight on the page.
 *
 * On big screens the hero sticks while the work slides up over it
 * like a sheet of paper; as that happens it shrinks back, fades, and the
 * name and arm drift apart at different speeds. The sentinel is a plain,
 * non-sticky block the height of the screen that the scroll progress is
 * measured against (measuring the sticky element itself would read 0).
 *
 * Secret: "Hi, I'm" is a button. Say hi back and the name waves.
 */
import { Fragment, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { profile } from "../../content/profile";
import { EXTERNAL_REL, openEmail, safeHref } from "../../lib/safety";
import { useSecrets } from "../../lib/secrets";
import { Arrow, EASE_OUT } from "./ui";
import RoboticArm from "./RoboticArm";

function Letters({ text, delay = 0, wave = 0, waveDelay = 0 }: { text: string; delay?: number; wave?: number; waveDelay?: number }) {
  return (
    <span className="block overflow-hidden pt-[0.12em] pb-[0.06em] -mt-[0.12em]">
      {[...text].map((c, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "105%", rotate: 8 }}
          animate={{ y: "0%", rotate: 0 }}
          transition={{ duration: 1, delay: delay + i * 0.045, ease: EASE_OUT }}
        >
          {/* A second layer for the wave, so it never fights the entrance. */}
          <motion.span
            key={wave}
            className="inline-block"
            animate={wave ? { y: ["0em", "-0.1em", "0em"] } : undefined}
            transition={{ duration: 0.5, delay: waveDelay + i * 0.05, ease: "easeInOut" }}
          >
            {c}
          </motion.span>
        </motion.span>
      ))}
    </span>
  );
}

/** The facts a recruiter scans for, in a 2×2 grid of hairline-ruled cells. */
function Facts() {
  return (
    <dl className="mt-6 grid max-w-xl grid-cols-2 border-t border-rule">
      {profile.facts.map((f, i) => (
        <div key={f.label} className={`border-b border-rule py-3 ${i % 2 ? "pl-5" : "pr-5"}`}>
          <dt className="font-mono text-[11.5px] text-ink-3">{f.label}</dt>
          <dd className="mt-1 text-[14.5px] leading-snug text-ink">{f.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Links() {
  return (
    <div className="flex flex-wrap gap-x-7 gap-y-3">
      {profile.links.map((link) => {
        if (!link.url) {
          return (
            <Fragment key={link.label}>
              <button type="button" onClick={openEmail} className="btn btn-red">
                {link.label} me <Arrow />
              </button>
              <Link to="/cv" className="btn">
                CV <Arrow />
              </Link>
            </Fragment>
          );
        }
        const href = safeHref(link.url);
        return href ? (
          <a key={link.label} href={href} target="_blank" rel={EXTERNAL_REL} className="btn">
            {link.label} <Arrow dir="up-right" />
          </a>
        ) : null;
      })}
    </div>
  );
}

export default function Hero() {
  const sentinel = useRef<HTMLDivElement>(null);
  const [wave, setWave] = useState(0);
  const find = useSecrets((s) => s.find);
  const first = profile.name.split(" ")[0];
  const rest = profile.name.split(" ").slice(1).join(" ");
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sentinel, offset: ["start start", "end start"] });
  const still = reduce ?? false;
  const scale = useTransform(scrollYProgress, [0, 1], [1, still ? 1 : 0.9]);
  const fade = useTransform(scrollYProgress, [0, 0.95], [1, still ? 1 : 0.1]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -140]);
  const armY = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 90]);
  const armRotate = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -6]);
  const cue = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  return (
    <Fragment>
      <div ref={sentinel} className="pointer-events-none absolute inset-x-0 top-0 h-[100svh]" aria-hidden="true" />
      <section className="relative lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-hidden">
        <motion.div
          style={{ scale, opacity: fade }}
          className="mx-auto grid max-w-7xl origin-top items-center gap-10 px-5 pt-10 pb-16 sm:px-10 lg:h-full lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-6 lg:pb-24"
        >
          <motion.div style={{ y: textY }}>
            <motion.button
              type="button"
              className="serif cursor-pointer text-[1.35rem] italic text-ink-2 transition-colors hover:text-ink sm:text-[1.6rem]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              onClick={() => {
                setWave((w) => w + 1);
                find("wave", `Hi back! Nice to meet you.`);
              }}
            >
              Hi, I'm
            </motion.button>
            <h1 className="display mt-1 text-[clamp(4rem,11vw,7.75rem)] leading-[0.84]">
              <span className="sr-only">{profile.name}</span>
              <span aria-hidden="true">
                <Letters text={first} wave={wave} />
                <Letters text={rest} delay={0.18} wave={wave} waveDelay={first.length * 0.05} />
              </span>
            </h1>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: EASE_OUT }}>
              <p className="mt-6 font-mono text-[12.5px] text-ink-2">
                {profile.role}
                <span className="mx-3 text-ink-3">/</span>
                <span className="text-green">●</span> {profile.status}
              </p>
              <p className="mt-3 max-w-lg text-[1.12rem] leading-relaxed text-ink-2">{profile.tagline}</p>
              <Facts />
              <div className="mt-6">
                <Links />
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            style={{ y: armY, rotate: armRotate }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.3 }}
          >
            <RoboticArm />
          </motion.div>
        </motion.div>

        <motion.div style={{ opacity: cue }} className="pointer-events-none absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex" aria-hidden="true">
          <span className="serif text-[15px] italic text-ink-3">scroll</span>
          <span className="scroll-cue" />
        </motion.div>
      </section>
    </Fragment>
  );
}

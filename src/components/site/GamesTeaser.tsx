/**
 * Games, on the home page, as a scene: a big moon turns as you scroll, and
 * the pixel astronaut walks once round its rim, tracing a circle behind
 * him, with an odometer counting up to the real moon's 289 m lap. When the
 * circle closes he's back where he started, which is the whole joke of the
 * moon mission. On big screens the scene pins while that happens; elsewhere
 * it plays out as the section scrolls past. The game list and Steam status
 * sit alongside. The full page is /games.
 */
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { gamedev } from "../../content/profile";
import { EXTERNAL_REL, safeHref } from "../../lib/safety";
import { PIN_QUERY, useMediaQuery } from "../../lib/useMediaQuery";
import { Arrow, SectionHeading } from "./ui";
import { Astronaut } from "./glyphs";

/** One lap of the mission's moon in metres (2π × the 46 m radius in game/planet.ts, which isn't imported here because it pulls in three.js). */
const LAP = Math.round(2 * Math.PI * 46);

export function SteamStatus() {
  const steam = safeHref(gamedev.steamDeveloperUrl);
  return steam ? (
    <a href={steam} target="_blank" rel={EXTERNAL_REL} className="btn">
      Steam developer page <Arrow dir="up-right" />
    </a>
  ) : (
    <p className="serif text-[15px] italic text-ink-3">Not on Steam yet. Working on it.</p>
  );
}

function Moon({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  const spin = useTransform(progress, [0.05, 0.9], still ? [0, 0] : [0, 360], { clamp: true });
  const surface = useTransform(progress, [0, 1], still ? ["0% 50%", "0% 50%"] : ["0% 50%", "-200% 50%"]);
  const trail = useTransform(progress, [0.05, 0.9], [still ? 1 : 0, 1], { clamp: true });
  const home = useTransform(progress, [0.86, 0.94], [still ? 1 : 0, 1]);
  const odometer = useTransform(progress, (v) => `${Math.round(Math.min(1, Math.max(0, (v - 0.05) / 0.85)) * LAP)} m`);
  const lift = useTransform(progress, [0, 0.2], still ? [1, 1] : [0.82, 1]);

  return (
    <figure className="relative mx-auto w-[min(78vw,26rem)] lg:w-[min(60svh,38vw)]">
      <motion.div className="relative aspect-square" style={{ scale: lift }}>
        {/* the path he walks, drawing itself in behind him */}
        <svg viewBox="-50 -50 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <circle r="54" fill="none" stroke="var(--color-rule-2)" strokeWidth="0.25" strokeDasharray="0.6 1.4" />
          <motion.circle
            r="54"
            fill="none"
            stroke="var(--color-red)"
            strokeWidth="0.5"
            transform="rotate(-90)"
            style={{ pathLength: trail }}
          />
        </svg>
        <motion.span
          className="moon-shade absolute inset-0 rounded-full"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}textures/moon_lroc_1k.jpg)`, backgroundPosition: surface }}
          aria-hidden="true"
        />
        {/* the walker: a frame the size of the moon, turned about its centre, with him standing on top */}
        <motion.div className="pointer-events-none absolute inset-0" style={{ rotate: spin }} aria-hidden="true">
          <div className="absolute left-1/2 top-[0.6%] -translate-x-1/2 -translate-y-full text-ink">
            <Astronaut className="h-[clamp(36px,5.5svh,54px)] w-auto" />
          </div>
        </motion.div>
      </motion.div>
      <figcaption className="mt-[14%] flex items-baseline justify-between gap-6">
        <span className="serif text-[15px] italic text-ink-3">
          Walk in a straight line and you end up back where you started.
          <motion.span style={{ opacity: home }} className="ml-2 not-italic text-red">
            Home.
          </motion.span>
        </span>
        <motion.span className="font-mono text-[13px] tabular-nums text-ink">{odometer}</motion.span>
      </figcaption>
    </figure>
  );
}

function GameList() {
  return (
    <ul className="mt-10 border-b border-rule">
      {gamedev.games.map((g) => {
        const href = safeHref(g.link);
        return (
          <li key={g.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-rule py-5">
            <div>
              <p className="display text-[1.45rem] leading-tight">{g.title}</p>
              <p className="mt-1 text-[14.5px] text-ink-2">{g.summary}</p>
            </div>
            {g.play ? (
              <Link to={g.play} className="btn btn-red">
                Play <Arrow />
              </Link>
            ) : (
              href && (
                <a href={href} target="_blank" rel={EXTERNAL_REL} className="btn">
                  {g.linkLabel ?? "View"} <Arrow dir="up-right" />
                </a>
              )
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Scene({ pinned, still }: { pinned: boolean; still: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: pinned ? ["start start", "end end"] : ["start 90%", "end 20%"],
  });
  const stars = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["0%", "-18%"]);

  return (
    <div ref={ref} id="games" className={`relative scroll-mt-16 ${pinned ? "h-[200svh]" : ""}`}>
      <div className={`${pinned ? "sticky top-0 h-[100svh] overflow-hidden" : "overflow-x-clip"}`}>
        <motion.div className="starfield pointer-events-none absolute inset-x-0 -top-[10%] h-[140%]" style={{ y: stars }} aria-hidden="true" />
        <div
          className={`relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-10 lg:grid-cols-[1fr_1.1fr] lg:items-center ${
            pinned ? "h-full py-16" : "py-24 sm:py-32"
          }`}
        >
          <div>
            <SectionHeading title="Games" kicker={gamedev.intro} className="!mb-0" />
            <GameList />
            <div className="mt-7 flex flex-wrap items-center justify-between gap-5">
              <SteamStatus />
              <Link to="/games" className="btn">
                Games and dev log <Arrow />
              </Link>
            </div>
          </div>
          <Moon progress={scrollYProgress} still={still} />
        </div>
      </div>
    </div>
  );
}

export default function GamesTeaser() {
  const roomy = useMediaQuery(PIN_QUERY);
  const still = useReducedMotion() ?? false;
  const pinned = roomy && !still;
  // Remount when the layout flips so the scroll offsets are measured afresh.
  return <Scene key={pinned ? "pinned" : "flow"} pinned={pinned} still={still} />;
}

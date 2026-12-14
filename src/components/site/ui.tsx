/**
 * Shared building blocks for the site. Nothing here draws a box: headings,
 * text and links sit straight on the page, and the movement comes from
 * scrolling. Headings rise out of a mask and drift sideways as you pass,
 * paragraphs light up word by word, tickers speed up with your scroll, and
 * Parallax moves things at a different rate to the page.
 *
 * Everything checks useReducedMotion(): visitors who ask their OS for less
 * motion get the finished, still version of each effect.
 */
import { Fragment, useRef, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/**
 * A section title: each word rises out of its own mask when it first comes
 * on screen, and the whole line slides slowly sideways while you scroll past.
 */
export function SectionHeading({ title, kicker, className = "" }: { title: string; kicker?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["5%", "-5%"]);
  const words = title.split(" ");

  return (
    <header ref={ref} className={`mb-12 sm:mb-16 ${className}`}>
      <motion.h2 style={{ x }} className="display text-[clamp(2.9rem,10vw,8.5rem)] leading-[0.9]">
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
              <motion.span
                className="inline-block"
                initial={{ y: "110%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, margin: "-8%" }}
                transition={{ duration: 0.9, delay: i * 0.07, ease: EASE_OUT }}
              >
                {word}
              </motion.span>
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </motion.h2>
      {kicker && (
        <Reveal delay={0.2}>
          <p className="serif mt-5 max-w-xl text-[1.2rem] italic leading-snug text-ink-2 sm:text-[1.35rem]">{kicker}</p>
        </Reveal>
      )}
    </header>
  );
}

/** The big title at the top of an inner page: words rise in on load, then an optional line under it. */
export function PageTitle({ title, kicker }: { title: string; kicker?: ReactNode }) {
  const words = title.split(" ");
  return (
    <header className="mb-14 sm:mb-20">
      <h1 className="display text-[clamp(3.4rem,12vw,9rem)] leading-[0.88]">
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.1em] align-bottom">
              <motion.span
                className="inline-block"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.05 + i * 0.08, ease: EASE_OUT }}
              >
                {word}
              </motion.span>
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </h1>
      {kicker && (
        <motion.p
          className="serif mt-6 max-w-2xl text-[1.3rem] italic leading-snug text-ink-2 sm:text-[1.5rem]"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease: EASE_OUT }}
        >
          {kicker}
        </motion.p>
      )}
    </header>
  );
}

/** Fades its children up the first time they scroll on screen. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/** Standard section wrapper: the page's width and breathing room. */
export function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative mx-auto max-w-7xl scroll-mt-16 px-5 py-24 sm:px-10 sm:py-32 ${className}`}>
      {children}
    </section>
  );
}

function Word({ children, progress, range, still }: { children: ReactNode; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity: still ? 1 : opacity }}>{children}</motion.span>;
}

/**
 * A paragraph that lights up word by word as it scrolls up the screen.
 * Wrap a word in *asterisks* to set it in italics.
 */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const words = text.split(" ");
  const step = 1 / words.length;

  return (
    <p ref={ref} className={className}>
      {words.map((raw, i) => {
        const italic = raw.startsWith("*");
        const word = raw.replace(/\*/g, "");
        return (
          <Fragment key={i}>
            <Word progress={scrollYProgress} range={[i * step, (i + 1) * step]} still={reduce}>
              {italic ? <em>{word}</em> : word}
            </Word>
            {i < words.length - 1 && " "}
          </Fragment>
        );
      })}
    </p>
  );
}

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/**
 * An endless ticker. It drifts on its own, runs faster the faster you
 * scroll, and turns round when you scroll back up. `speed` is percent of
 * one copy per second; negative runs the other way.
 */
export function Marquee({ children, speed = 2, className = "" }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    let move = direction.current * speed * (delta / 1000);
    move += move * Math.abs(b);
    base.set(base.get() + move);
  });

  return (
    <div ref={ref} className={`overflow-hidden whitespace-nowrap ${className}`} aria-hidden="true">
      <motion.div className="flex w-max flex-nowrap" style={{ x }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** Moves its children at a different rate to the page (positive = lags behind, negative = runs ahead). */
export function Parallax({ children, speed = 0.15, className }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`${speed * 100}%`, `${-speed * 100}%`]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/** Tech stack as plain text, not chips. */
export function Stack({ items, className = "" }: { items: string[]; className?: string }) {
  return <p className={`font-mono text-[12px] leading-relaxed text-ink-3 ${className}`}>{items.join("  /  ")}</p>;
}

/** Arrow used on links; nudges along on hover inside a .btn. */
export function Arrow({ dir = "right" }: { dir?: "right" | "down" | "up-right" | "left" }) {
  const glyph = { right: "→", down: "↓", "up-right": "↗", left: "←" }[dir];
  return (
    <span className="arrow inline-block" aria-hidden="true">
      {glyph}
    </span>
  );
}

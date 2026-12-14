/**
 * Right now: what I'm up to (in the spirit of nownownow.com). Each line
 * slides in from alternate sides as it scrolls up the screen. Edit `now` in
 * content/profile.ts to keep it fresh.
 */
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { now } from "../../content/profile";
import { Section, SectionHeading } from "./ui";

function NowRow({ label, text, index }: { label: string; text: string; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 62%"] });
  const from = index % 2 ? 110 : -110;
  const x = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : from, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);

  return (
    <motion.li ref={ref} style={{ x, opacity }} className="grid gap-2 border-t border-rule py-7 sm:grid-cols-[12rem_1fr] sm:gap-10 sm:py-9">
      <span className="serif text-[1.3rem] italic text-red">{label}</span>
      <span className="text-[clamp(1.2rem,2.1vw,1.7rem)] leading-snug text-ink">{text}</span>
    </motion.li>
  );
}

export default function NowPanel() {
  const updated = new Date(now.updated + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <Section id="now" className="overflow-x-clip">
      <SectionHeading title="Right now" kicker={`Updated ${updated}.`} />
      <ul className="border-b border-rule">
        {now.items.map((item, i) => (
          <NowRow key={item.label} label={item.label} text={item.text} index={i} />
        ))}
      </ul>
    </Section>
  );
}

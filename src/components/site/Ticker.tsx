/**
 * Two endless tickers running opposite ways: what I do (with the little
 * arm, astronaut and moon drawings between the words) and, smaller, what I
 * do it with. They drift on their own and speed up with your scrolling.
 * The moving copies are hidden from screen readers, so the skills are also
 * listed once, invisibly, for them.
 */
import { profile } from "../../content/profile";
import { ArmGlyph, Astronaut, MoonGlyph } from "./glyphs";
import { Marquee } from "./ui";

const WORDS = [
  { word: "Robotics", glyph: <ArmGlyph className="h-[0.8em] w-[1.05em] text-ink" /> },
  { word: "Game dev", glyph: <Astronaut className="h-[0.75em] w-[0.62em] text-ink" /> },
  { word: "Space", glyph: <MoonGlyph className="h-[0.72em] w-[0.72em]" /> },
];

export default function Ticker() {
  const skills = profile.skills.flatMap((g) => g.items);

  return (
    <section aria-label="What I do and what I use" className="relative overflow-hidden py-10 sm:py-16">
      <Marquee speed={2.2} className="display text-[clamp(3.4rem,9vw,7.5rem)] leading-none">
        {WORDS.map(({ word, glyph }) => (
          <span key={word} className="flex items-center gap-[0.35em] pr-[0.35em]">
            <span>{word}</span>
            {glyph}
          </span>
        ))}
      </Marquee>
      <Marquee speed={-3} className="mt-6 font-mono text-[clamp(0.95rem,1.6vw,1.2rem)] text-ink-3">
        {skills.map((s) => (
          <span key={s} className="flex items-center">
            <span className="px-5">{s}</span>
            <span className="text-red">/</span>
          </span>
        ))}
      </Marquee>
      <ul className="sr-only">
        {skills.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </section>
  );
}

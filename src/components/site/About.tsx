/**
 * The longer introduction on /about: one paragraph that lights up word by
 * word as you scroll through it. The text is `intro` in content/profile.ts.
 */
import { profile } from "../../content/profile";
import { ScrollWords, Section } from "./ui";

export default function About() {
  return (
    <Section id="about" className="!pt-4 sm:!pt-8">
      <ScrollWords
        text={profile.intro}
        className="serif max-w-5xl text-[clamp(1.6rem,3.4vw,3rem)] leading-[1.2] tracking-[-0.01em] text-ink"
      />
    </Section>
  );
}

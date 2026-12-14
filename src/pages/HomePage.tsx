/**
 * The home page, work first. The hero (name, role, facts, contact, CV)
 * sticks while the selected work slides up over it like a fresh sheet of
 * paper; the work strip then pins and slides sideways. After that:
 * experience (a rocket flies the timeline, then the toolkit and honours),
 * research and the latest notes, the games (a moon turns as you scroll),
 * and contact.
 *
 * The personal side (the longer intro, what I'm up to now, the papers on
 * my desk, live trackers and the travel map) lives on /about.
 */
import Hero from "../components/site/Hero";
import Projects from "../components/site/Projects";
import MissionProfile from "../components/site/MissionProfile";
import Research from "../components/site/Research";
import GamesTeaser from "../components/site/GamesTeaser";
import Contact from "../components/site/Contact";
import { usePageTitle } from "../lib/usePageTitle";

export default function HomePage() {
  usePageTitle();
  return (
    <>
      <div className="relative">
        <Hero />
        {/* The sheet that slides up over the hero. */}
        <div className="relative z-10 border-t border-rule bg-bg shadow-[0_-34px_60px_-28px_rgba(0,0,0,0.55)]">
          <Projects />
        </div>
      </div>
      <MissionProfile />
      <Research />
      <GamesTeaser />
      <Contact />
    </>
  );
}

/**
 * /live — live trackers: the Moon, Voyager 1, Mars, the last moonwalk, and
 * the space station on a world map. Everything is computed in the visitor's
 * browser (lib/astro.ts, lib/iss.ts); the page explains how, and whose
 * mathematics it stands on.
 */
import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/usePageTitle";
import { EXTERNAL_REL } from "../lib/safety";
import { Arrow, PageTitle, Reveal } from "../components/site/ui";
import { TrackerTiles } from "../components/site/LiveTrackers";

// The map shares d3-geo and the world outline with the travel map; load it on demand.
const IssMap = lazy(() => import("../components/site/IssMap"));

const WORKING: { what: string; how: string; who: string; href: string }[] = [
  {
    what: "The Moon",
    how: "Its position comes from a short series of sines and cosines of the date; the lit fraction follows from the angle between Moon and Sun.",
    who: "The Astronomical Almanac's low-precision formulae, and Jean Meeus, Astronomical Algorithms",
    href: "https://aa.usno.navy.mil/publications/asa",
  },
  {
    what: "Earth and Mars",
    how: "Six orbital elements per planet, drifting slowly with time, turned into a position by solving Kepler's equation (published 1609).",
    who: "E. M. Standish, Keplerian Elements for Approximate Positions of the Major Planets, NASA JPL",
    href: "https://ssd.jpl.nasa.gov/planets/approx_pos.html",
  },
  {
    what: "Voyager 1",
    how: "One position and velocity from NASA's trajectory solution, carried forward in a straight line. This far from the Sun, that's accurate for years.",
    who: "NASA JPL Horizons, and everyone who has flown Voyager since 1977",
    href: "https://ssd.jpl.nasa.gov/horizons/",
  },
  {
    what: "The space station",
    how: "A published set of orbital elements, flown forward with the drag term it carries and the slow twist Earth's equatorial bulge gives the orbit.",
    who: "Elements from CelesTrak (T. S. Kelso), from US Space Force tracking",
    href: "https://celestrak.org/",
  },
];

export default function LivePage() {
  usePageTitle("Live");

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle
        title="Live"
        kicker="What's going on out there right now, worked out in your browser from orbital mechanics. No tracking API is called, so nobody learns you looked."
      />

      <TrackerTiles />

      <section aria-labelledby="iss" className="mt-24">
        <h2 id="iss" className="serif text-[1.5rem] italic text-ink-2">
          The International Space Station
        </h2>
        <div className="mt-6">
          <Suspense fallback={<div className="aspect-[960/470] w-full" aria-hidden="true" />}>
            <IssMap />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="working" className="mt-24">
        <h2 id="working" className="serif text-[1.5rem] italic text-ink-2">
          The working
        </h2>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-3">
          None of this is my mathematics. These are the people and tables it comes from; I checked my versions against
          NASA's Horizons system and they agree to within about a second of light time.
        </p>
        <ul className="mt-6 border-b border-rule">
          {WORKING.map((w, i) => (
            <li key={w.what} className="border-t border-rule py-6">
              <Reveal delay={i * 0.05} className="grid gap-x-10 gap-y-2 md:grid-cols-[12rem_1fr]">
                <p className="display text-[1.2rem] leading-tight">{w.what}</p>
                <div>
                  <p className="max-w-3xl text-[15.5px] leading-relaxed text-ink">{w.how}</p>
                  <p className="mt-2 text-[14px] text-ink-2">
                    <a href={w.href} target="_blank" rel={EXTERNAL_REL} className="link">
                      {w.who}
                    </a>
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
          <Link to="/privacy" className="btn">
            Privacy and full credits <Arrow />
          </Link>
          <Link to="/mission" className="btn btn-red">
            Go and stand on a moon yourself <Arrow />
          </Link>
        </div>
      </section>
    </div>
  );
}

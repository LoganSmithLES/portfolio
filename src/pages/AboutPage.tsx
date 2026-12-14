/**
 * /about — the personal side that used to fill the home page: the longer
 * intro, the tickers, what I'm up to right now, the papers on my desk (one
 * of which isn't a paper), the live space trackers, the travel map and the
 * support pitch. The home page keeps to the work.
 */
import { lazy } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow, PageTitle } from "../components/site/ui";
import About from "../components/site/About";
import Ticker from "../components/site/Ticker";
import NowPanel from "../components/site/NowPanel";
import ReadingPile from "../components/site/Papers";
import LiveStrip from "../components/site/LiveTrackers";
import SupportBand from "../components/site/SupportBand";
import LazyOnView from "../components/site/LazyOnView";

// The map pulls in d3-geo and world outline data, so load it when it's near.
const TravelMap = lazy(() => import("../components/site/TravelMap"));

export default function AboutPage() {
  usePageTitle("About");
  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-10 sm:pt-20">
        <PageTitle title="About" kicker="The longer version, and the things that don't fit on a CV." />
        <div className="-mt-6 flex flex-wrap gap-x-7 gap-y-3 sm:-mt-10">
          <Link to="/#projects" className="btn">
            The work <Arrow />
          </Link>
          <Link to="/cv" className="btn">
            CV <Arrow />
          </Link>
        </div>
      </div>
      <About />
      <Ticker />
      <NowPanel />
      <ReadingPile />
      <LiveStrip />
      <LazyOnView id="travel-map" minHeight={820}>
        <TravelMap />
      </LazyOnView>
      <SupportBand />
    </>
  );
}

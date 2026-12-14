/**
 * /games/miner — Miner's Treasure Hunt, playable. A console game I wrote in
 * C; the rules are ported line for line (src/games/miner/engine.ts) and
 * drawn in a terminal on the page. Nothing is downloaded from GitHub to play
 * it and nothing is saved.
 */
import { Link } from "react-router-dom";
import { EXTERNAL_REL } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow } from "../components/site/ui";
import MinerGame from "../games/miner/MinerGame";

const SOURCE = "https://github.com/LoganSmithLES/MinersTreasureHunt";

export default function MinerPage() {
  usePageTitle("Miner's Treasure Hunt");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-10 sm:py-16">
      <Link to="/games" className="btn btn-ghost text-[14px]">
        <Arrow dir="left" /> All games
      </Link>
      <header className="mt-8 mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h1 className="display text-[clamp(2.2rem,6vw,4rem)] leading-[0.95]">Miner's Treasure Hunt</h1>
          <p className="serif mt-3 max-w-xl text-[1.2rem] italic leading-snug text-ink-2">
            A console game I wrote in C. Clear three mines of ore, trade at the shop, and buy your way out before the air runs out.
          </p>
        </div>
        <a href={SOURCE} target="_blank" rel={EXTERNAL_REL} className="btn">
          The C source <Arrow dir="up-right" />
        </a>
      </header>

      <MinerGame />

      <p className="mt-10 max-w-2xl text-[14px] leading-relaxed text-ink-3">
        This is the same game as the C program, rule for rule: same mine size, odds, prices and exit toll. The only changes
        are the ones a browser needs. Keys act as you press them, and the leaderboard lasts until you close the tab, because
        this site stores nothing on your device.
      </p>
    </div>
  );
}

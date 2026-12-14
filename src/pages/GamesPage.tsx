/**
 * /games — the game-dev side: every game with how to play it, the Steam
 * hook-up (plain links, set in profile.ts → gamedev, no embedded widgets so
 * nobody's browser talks to Steam unless they click), and the dev log:
 * blog posts tagged "gamedev".
 */
import { Link } from "react-router-dom";
import { gamedev, type GameEntry } from "../content/profile";
import { posts } from "../lib/blog";
import { EXTERNAL_REL, safeHref } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow, PageTitle, Reveal, Stack } from "../components/site/ui";
import { PostRow } from "../components/site/LatestNotes";
import { SteamStatus } from "../components/site/GamesTeaser";
import WireGlobe from "../components/site/WireGlobe";

const CONTROLS = [
  ["WASD / arrows", "walk"],
  ["Shift (hold)", "run: a straight line laps the moon"],
  ["Space", "jump"],
  ["Drag, scroll", "look, zoom"],
  ["E", "interact"],
  ["F", "grab / throw a rock"],
  ["Q (hold)", "laser"],
  ["R", "drive / leave the rover"],
  ["L", "helmet lamp (on by itself at night)"],
  ["Gamepad", "left stick walks, right stick looks, A jumps"],
];

function Heading({ id, children }: { id?: string; children: string }) {
  return (
    <h2 id={id} className="serif text-[1.5rem] italic text-ink-2">
      {children}
    </h2>
  );
}

function GameSheet({ game, index }: { game: GameEntry; index: number }) {
  const link = safeHref(game.link);
  const steam = safeHref(game.steamUrl);
  return (
    <article className="grid gap-x-10 gap-y-5 border-t border-rule py-10 md:grid-cols-[1fr_auto]">
      <div>
        <p className="font-mono text-[12px] text-ink-3">
          <span className="text-red">{String(index + 1).padStart(2, "0")}</span>
          <span className="ml-4">{game.status}</span>
        </p>
        <h2 className="display mt-3 text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1]">{game.title}</h2>
        <p className="serif mt-3 text-[1.3rem] italic text-ink-2">{game.summary}</p>
        <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-2">{game.description}</p>
        <Stack items={game.stack} className="mt-5" />
      </div>
      <div className="flex flex-wrap items-start gap-x-7 gap-y-3 md:flex-col md:items-end">
        {game.play && (
          <Link to={game.play} className="btn btn-red">
            Play now <Arrow />
          </Link>
        )}
        {link && (
          <a href={link} target="_blank" rel={EXTERNAL_REL} className="btn">
            {game.linkLabel ?? "View"} <Arrow dir="up-right" />
          </a>
        )}
        {steam && (
          <a href={steam} target="_blank" rel={EXTERNAL_REL} className="btn">
            Wishlist on Steam <Arrow dir="up-right" />
          </a>
        )}
      </div>
    </article>
  );
}

function SteamPanel() {
  const itch = safeHref(gamedev.itchUrl);
  const steps = [
    ["Link", "A Steam developer page, or a store page for a game, goes in profile.ts. It shows up here and on each game as a plain link."],
    ["Wishlist", "Once a store page exists, a \"Wishlist on Steam\" link appears on that game. Wishlists are what Steam uses to decide what to show people."],
    ["Release", "Publishing on Steam goes through Steamworks (Steam Direct), with a one-off fee per game. Builds, store art and pricing are all managed there, not on this site."],
  ];
  return (
    <div>
      <SteamStatus />
      {itch && (
        <a href={itch} target="_blank" rel={EXTERNAL_REL} className="btn mt-3">
          itch.io page <Arrow dir="up-right" />
        </a>
      )}
      <ol className="mt-6 border-b border-rule">
        {steps.map(([title, body], i) => (
          <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-rule py-5">
            <span className="font-mono text-[13px] text-red">{i + 1}</span>
            <div>
              <p className="display text-[1.15rem]">{title}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] leading-relaxed text-ink-3">
        No Steam widgets are embedded here: they would load Steam's scripts and cookies for every visitor. Links only, so
        your browser only talks to Steam if you choose to go there.
      </p>
    </div>
  );
}

export default function GamesPage() {
  usePageTitle("Games");
  const devlog = posts.filter((p) => p.tags.includes("gamedev"));

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle title="Games" kicker={gamedev.intro} />

      <section aria-label="Games" className="border-b border-rule">
        {gamedev.games.map((g, i) => (
          <Reveal key={g.id}>
            <GameSheet game={g} index={i} />
          </Reveal>
        ))}
      </section>

      <section className="mt-24 grid gap-14 lg:grid-cols-2 lg:gap-20" aria-label="Moon mission controls and Steam">
        <div>
          <Heading>Moon mission controls</Heading>
          <ul className="mt-4 border-b border-rule">
            {CONTROLS.map(([key, what]) => (
              <li key={key} className="flex items-baseline border-t border-rule py-3 text-[14.5px]">
                <span className="font-mono text-[12.5px] text-ink">{key}</span>
                <span className="leader" aria-hidden="true" />
                <span className="text-ink-2">{what}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13.5px] text-ink-3">On a phone: joystick to walk (push it to the edge to run), drag to look, buttons for the rest.</p>
          <div className="mt-12">
            <WireGlobe />
          </div>
        </div>
        <div>
          <Heading>Steam</Heading>
          <div className="mt-4">
            <SteamPanel />
          </div>
        </div>
      </section>

      <section className="mt-24" aria-labelledby="devlog">
        <Heading id="devlog">Dev log</Heading>
        <ol className="mt-4 border-b border-rule">
          {devlog.map((post) => (
            <li key={post.slug}>
              <PostRow post={post} />
            </li>
          ))}
        </ol>
        {devlog.length === 0 && <p className="mt-4 text-[14px] text-ink-3">Nothing logged yet.</p>}
      </section>
    </div>
  );
}

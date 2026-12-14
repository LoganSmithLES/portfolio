/**
 * Live trackers: the Moon tonight, how far away Voyager 1 is, how long a
 * radio signal takes to reach Mars, and how long it's been since anyone
 * stood on the Moon. Every number is worked out in the visitor's browser
 * from the clock (lib/astro.ts). Nothing is fetched, so nobody learns who is
 * looking.
 *
 * `LiveStrip` is the compact row on the home page; /live shows the tiles
 * larger, with the ISS map and the working.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  duration,
  elapsedParts,
  LAST_ON_THE_MOON_MS,
  LIGHT_DAY_KM,
  marsNow,
  moonNow,
  probeNow,
  ROVERS,
  solsSince,
  VOYAGER_1,
  voyagerLightDayMs,
} from "../../lib/astro";
import { useSecrets } from "../../lib/secrets";
import { Arrow, Reveal } from "./ui";

/** The current time, re-rendered every `everyMs` (paused while the tab is hidden). */
export function useNow(everyMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      setNow(Date.now());
      timer = setInterval(() => setNow(Date.now()), everyMs);
    };
    const stop = () => clearInterval(timer);
    const onVisibility = () => (document.hidden ? stop() : (stop(), start()));
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [everyMs]);
  return now;
}

const int = (n: number) => Math.round(n).toLocaleString("en-GB");
const pad = (n: number) => String(n).padStart(2, "0");

/** The Moon as it looks right now (northern-hemisphere view): NASA's map with the unlit part shaded. */
export function MoonDisc({
  illuminated,
  waxing,
  capsule = false,
  className = "h-28 w-28",
}: {
  illuminated: number;
  waxing: boolean;
  /** Draw Méliès' capsule stuck in the Moon's eye (a secret). */
  capsule?: boolean;
  className?: string;
}) {
  const R = 50;
  const rx = R * Math.abs(1 - 2 * illuminated);
  // Dark part: the far limb's semicircle, closed by the terminator (an ellipse seen edge-on).
  const shadow = `M0 ${-R}A${R} ${R} 0 0 0 0 ${R}A${rx.toFixed(2)} ${R} 0 0 ${illuminated < 0.5 ? 0 : 1} 0 ${-R}Z`;
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-full ${className}`} role="img" aria-label={`The Moon, ${Math.round(illuminated * 100)}% lit`}>
      <span
        className="absolute inset-0 rounded-full bg-[#77736c]"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}textures/moon_small.jpg)`, backgroundSize: "200% 100%", backgroundPosition: "50% 50%" }}
      />
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={shadow} fill="rgba(7,8,10,0.88)" transform={waxing ? undefined : "scale(-1 1)"} />
        {capsule && (
          <g transform="translate(13 -9) rotate(38)">
            <ellipse cx="-12" cy="0" rx="9" ry="7" fill="rgba(7,8,10,0.55)" />
            <path d="M-12 -5.5H6C11 -5.5 15 -2.5 15 0C15 2.5 11 5.5 6 5.5H-12Z" fill="#d8d3c8" stroke="#1a1b1e" strokeWidth="1" />
            <path d="M-4 -5.5V5.5M3 -5.5V5.5" stroke="#1a1b1e" strokeWidth="0.8" />
          </g>
        )}
      </svg>
    </span>
  );
}

function Tile({ label, children, note }: { label: string; children: ReactNode; note?: ReactNode }) {
  return (
    <div className="border-t border-rule pt-5">
      <p className="serif text-[1.15rem] italic text-ink-2">{label}</p>
      <div className="mt-3">{children}</div>
      {note && <p className="mt-3 text-[13.5px] leading-relaxed text-ink-3">{note}</p>}
    </div>
  );
}

const BIG = "display text-[clamp(1.45rem,2.3vw,2.05rem)] leading-[1.05] tabular-nums";

function MoonTile({ now }: { now: number }) {
  const m = moonNow(now);
  const [pokes, setPokes] = useState(0);
  const find = useSecrets((s) => s.find);
  const poke = () => {
    setPokes((n) => n + 1);
    if (pokes + 1 === 3) find("melies", "Right in the eye. A Trip to the Moon, Georges Méliès, 1902.");
  };
  return (
    <Tile label="The Moon tonight" note={`${int(m.distanceKm)} km away, ${m.ageDays.toFixed(1)} days into its cycle.`}>
      <div className="flex items-center gap-5">
        <button type="button" onClick={poke} className="rounded-full transition-transform active:scale-95" aria-label="The Moon as it looks tonight">
          <MoonDisc illuminated={m.illuminated} waxing={m.waxing} capsule={pokes >= 3} className="h-20 w-20" />
        </button>
        <div>
          <p className={BIG}>{m.phase}</p>
          <p className="mt-1.5 font-mono text-[13px] text-ink-2">{(m.illuminated * 100).toFixed(m.illuminated < 0.1 ? 1 : 0)}% lit</p>
        </div>
      </div>
    </Tile>
  );
}

function VoyagerTile({ now }: { now: number }) {
  const v = probeNow(VOYAGER_1, now);
  const crossing = useMemo(() => voyagerLightDayMs(), []);
  const crossingDate = new Date(crossing).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const milestone =
    v.fromEarthKm < LIGHT_DAY_KM
      ? `One light-day from Earth in ${duration((crossing - now) / 1000, false)}, on about ${crossingDate}.`
      : `Passed one light-day from Earth on about ${crossingDate}: the first thing people have made to get that far.`;
  return (
    <Tile label="Voyager 1 is" note={milestone}>
      <p className={BIG}>
        {int(v.fromEarthKm)} <span className="text-[0.55em] text-ink-2">km away</span>
      </p>
      <p className="mt-1.5 font-mono text-[13px] text-ink-2">
        {duration(v.lightSeconds)} at the speed of light
      </p>
    </Tile>
  );
}

function MarsTile({ now }: { now: number }) {
  const m = marsNow(now);
  return (
    <Tile
      label="A radio signal to Mars takes"
      note={ROVERS.map((r) => `${r.name} has been there ${int(Math.floor(solsSince(r.landed, now)))} sols`).join(". ") + "."}
    >
      <p className={BIG}>{duration(m.lightSeconds)}</p>
      <p className="mt-1.5 font-mono text-[13px] text-ink-2">{(m.distanceKm / 1e6).toFixed(1)} million km, one way</p>
    </Tile>
  );
}

function MoonwalkTile({ now }: { now: number }) {
  const t = elapsedParts(LAST_ON_THE_MOON_MS, now);
  return (
    <Tile label="Since anyone stood on the Moon" note="Apollo 17 lifted off from the Taurus-Littrow valley on 14 December 1972.">
      <p className={BIG}>
        {t.years} <span className="text-[0.55em] text-ink-2">years</span> {t.days} <span className="text-[0.55em] text-ink-2">days</span>
      </p>
      <p className="mt-1.5 font-mono text-[13px] text-ink-2">
        {pad(t.hours)}:{pad(t.minutes)}:{pad(t.seconds)}
      </p>
    </Tile>
  );
}

export function TrackerTiles({ className = "" }: { className?: string }) {
  const now = useNow(1000);
  return (
    <div className={`grid gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-4 ${className}`}>
      <MoonTile now={now} />
      <VoyagerTile now={now} />
      <MarsTile now={now} />
      <MoonwalkTile now={now} />
    </div>
  );
}

/** Home page: the four trackers under a quiet heading, with the way through to /live. */
export default function LiveStrip() {
  return (
    <section id="live" aria-labelledby="live-title" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-20 sm:px-10 sm:py-24">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h2 id="live-title" className="display text-[clamp(1.9rem,4vw,3rem)] leading-none">
          Meanwhile, out there
        </h2>
        <p className="serif text-[1.05rem] italic text-ink-3">Live, and worked out in your browser. Nothing is fetched.</p>
      </div>
      <Reveal className="mt-10">
        <TrackerTiles />
      </Reveal>
      <Link to="/live" className="btn mt-10">
        Where the space station is right now <Arrow />
      </Link>
    </section>
  );
}

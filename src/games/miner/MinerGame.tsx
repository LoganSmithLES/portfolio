/**
 * Miner's Treasure Hunt on screen: a terminal that draws whatever state the
 * engine (engine.ts) is in and feeds it keys. Keyboard: WASD or arrows, I
 * for the shop, number keys in menus, Y/N at the exit, Enter for "press any
 * key". Every option is also a button and there's a D-pad, so it works by
 * touch and mouse too.
 *
 * The words (menu art, shop, how to play, credits) are the ones from the C
 * original. Scores are kept in memory only, until the tab closes.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { AIR_SECONDS, EXIT_TOLL, MAX_ORES, newGame, ORES, press, rankScores, SIZE, tick, timeRemaining, type Game } from "./engine";

const TITLE_ART = String.raw`#################################################################################
|   ,               p       ,---.                               .  .         .
|\ /| o                       |                                 |  |         |
| V | . ;-. ,-. ;-.   ,-.     |   ;-. ,-. ,-: ,-. . . ;-. ,-.   |--| . . ;-. |-
|   | | | | |-' |     ${"`"}-.     |   |   |-' | | ${"`"}-. | | |   |-'   |  | | | | | |
'   ' ' ' ' ${"`"}-' '     ${"`"}-'     '   '   ${"`"}-' ${"`"}-${"`"} ${"`"}-' ${"`"}-${"`"} '   ${"`"}-'   '  ' ${"`"}-${"`"} ' ' ${"`"}-
#################################################################################`;

const HOW_TO_PLAY = `Overview:
> Your goal as a miner is to exit the mines in a better state than your fellow miners!
> Leaving with more time, money & ores puts you higher on the leaderboard!
> If you run out of time while mining, you will suffocate!
> If you run out of money and can't pay the exit toll, you suffocate and die!

Controls:
> Use WASD (or the arrow keys) to move up, left, down and right
> Use I to open the store

Characters, Ores & Store:
> The store is where you can sell your ores and buy mining equipment.
> While in the store your timer stops!
> You can only carry ${MAX_ORES} of each ore!
> You can only sell all of one ore OR all of your ores at once.
> Clear every ore to move on. Level 3 has the exit.
> The following is each map character:
   # = Border Wall (can't walk through or interact with)
   P = Player (that's you!)
   X = Boulder (impassable, but removable!)
   G = Gold! ($5)
   C = Cobalt! ($4)
   I = Iron! ($3)
   N = Nickel ($2)
   E = Exit! ($${EXIT_TOLL} to exit!)`;

const CREDIT_ROLES = ["Design", "Engineering", "Writing", "Music", "Sound", "Art", "UI & Visual FX", "Operations", "Environment Art", "Store & Support", "Animation", "Business Development", "Marketing", "Voiceovers", "The Entire Project"];

const CELL_COLOUR: Record<string, string> = {
  "#": "text-ink-3",
  X: "text-ink-2",
  G: "text-amber",
  C: "text-blue",
  I: "text-ink",
  N: "text-green",
  P: "text-red font-semibold",
  E: "bg-amber text-bg font-semibold",
};

/** A line you can click or tap that sends a key, e.g. "1. Stop Watch". */
function Option({ k, onKey, children }: { k: string; onKey: (key: string) => void; children: ReactNode }) {
  return (
    <button type="button" onClick={() => onKey(k)} className="block w-full text-left transition-colors hover:bg-ink/10 focus-visible:bg-ink/10">
      {children}
    </button>
  );
}

function AnyKey({ onKey, label = "Press any key to continue" }: { onKey: (key: string) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onKey("enter")} className="mt-4 block animate-pulse-soft text-left text-ink-2 hover:text-ink">
      [ {label} ]
    </button>
  );
}

function Mine({ game, now }: { game: Game; now: number }) {
  const [gold, iron, cobalt, nickel] = game.inventory;
  return (
    <>
      <p>Level: {game.level}</p>
      <p>Time Remaining: {timeRemaining(game, now)} seconds</p>
      <p>Money: ${game.money}</p>
      <p>Ores left: {game.oresLeft}</p>
      <p>
        Inventory - Iron: {iron}/{MAX_ORES}, Gold: {gold}/{MAX_ORES}, Cobalt: {cobalt}/{MAX_ORES}, Nickel: {nickel}/{MAX_ORES}
        {game.hammer && " [SledgeHammer ready]"}
      </p>
      <div className="mt-3 grid w-max grid-cols-[repeat(12,1.25em)] text-center leading-[1.3]" role="img" aria-label={`The mine, level ${game.level}. You are at column ${game.x}, row ${game.y}.`}>
        {game.grid.flatMap((row, y) =>
          row.map((cell, x) => {
            const shown = x === game.x && y === game.y ? "P" : game.exit && x === game.exit.x && y === game.exit.y ? "E" : cell;
            return (
              <span key={`${x}-${y}`} className={game.blood ? undefined : CELL_COLOUR[shown]}>
                {shown === " " ? " " : shown}
              </span>
            );
          })
        )}
      </div>
    </>
  );
}

export default function MinerGame() {
  const [game, setGame] = useState<Game>(() => newGame());
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(0);
  const navigate = useNavigate();
  const screenRef = useRef(game.screen);
  const loadingRef = useRef(false);
  useEffect(() => {
    screenRef.current = game.screen;
  }, [game.screen]);

  const onKey = useCallback(
    (key: string) => {
      if (loadingRef.current) return;
      if (screenRef.current === "menu" && key === "5") {
        navigate("/games");
        return;
      }
      if (screenRef.current === "menu" && key === "1") {
        // "Loading.........." exactly as the original: ten dots, a tenth of a second apart.
        loadingRef.current = true;
        let dots = 0;
        setLoading(1);
        const timer = setInterval(() => {
          dots += 1;
          setLoading(dots + 1);
          if (dots >= 10) {
            clearInterval(timer);
            loadingRef.current = false;
            setLoading(0);
            const t = Date.now();
            setNow(t);
            setGame((g) => press(g, "1", t));
          }
        }, 100);
        return;
      }
      const t = Date.now();
      setNow(t);
      setGame((g) => press(g, key, t));
    },
    [navigate]
  );

  // Keyboard. Arrows and space are swallowed so the page doesn't scroll under the game.
  useEffect(() => {
    const ARROWS: Record<string, string> = { ArrowUp: "w", ArrowDown: "s", ArrowLeft: "a", ArrowRight: "d" };
    const onDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && (e.key === "Enter" || e.key === " ")) return; // let buttons click
      let key = ARROWS[e.key] ?? "";
      if (!key && (e.key === "Enter" || e.key === " " || e.key === "Escape")) key = "enter";
      if (!key && e.key.length === 1 && /[a-z0-9]/i.test(e.key)) key = e.key.toLowerCase();
      if (!key) return;
      if (e.key.startsWith("Arrow") || e.key === " ") e.preventDefault();
      onKey(key);
    };
    window.addEventListener("keydown", onDown);
    return () => window.removeEventListener("keydown", onDown);
  }, [onKey]);

  // The air supply runs whether or not you press anything.
  useEffect(() => {
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setGame((g) => tick(g, t));
    }, 250);
    return () => clearInterval(timer);
  }, []);

  const inMine = game.screen === "mine" || game.screen === "exit-prompt" || game.screen === "level-done";
  const [gold, iron, cobalt, nickel] = game.inventory;
  const ranked = rankScores(game.scores);

  return (
    <div>
      <div
        className={`force-night overflow-x-auto bg-[#0a0b0d] p-5 font-mono text-[clamp(13px,1.9vw,16px)] leading-[1.45] sm:p-8 ${game.blood ? "text-[#ff3b3b]" : "text-ink"}`}
      >
        <p className="sr-only" aria-live="polite">
          {game.note || game.ending}
        </p>
        <div className="min-h-[27em]">
          {loading > 0 && <p>Loading{".".repeat(Math.max(0, loading - 1))}</p>}

          {loading === 0 && game.screen === "menu" && (
            <>
              <pre className="hidden text-[0.72em] leading-[1.25] text-ink-2 lg:block" aria-hidden="true">
                {TITLE_ART}
              </pre>
              <p className="display text-[1.8em] leading-none lg:hidden">Miner's Treasure Hunt</p>
              <h2 className="sr-only">Miner's Treasure Hunt: main menu</h2>
              <div className="mt-6 max-w-[22em]">
                <Option k="1" onKey={onKey}>1 ~ Start Game</Option>
                <Option k="2" onKey={onKey}>2 ~ Leaderboard</Option>
                <Option k="3" onKey={onKey}>3 ~ Credits</Option>
                <Option k="4" onKey={onKey}>4 ~ How to Play</Option>
                <Option k="5" onKey={onKey}>5 ~ Exit</Option>
              </div>
              <p className="mt-6 text-ink-2">Please Enter The Number You Wish to Explore:<span className="animate-pulse-soft"> _</span></p>
            </>
          )}

          {inMine && <Mine game={game} now={now} />}
          {game.screen === "mine" && <p className="mt-3 min-h-[1.45em] text-ink-2">{game.note}</p>}
          {game.screen === "level-done" && (
            <>
              <p className="mt-3">{game.note}</p>
              <AnyKey onKey={onKey} />
            </>
          )}
          {game.screen === "exit-prompt" && (
            <div className="mt-3">
              <p>You have enough money and all ores are collected. Do you want to exit? (Y/N):</p>
              <div className="mt-2 flex gap-6">
                <button type="button" onClick={() => onKey("y")} className="hover:bg-ink/10">[ Y ] Leave the mine</button>
                <button type="button" onClick={() => onKey("n")} className="hover:bg-ink/10">[ N ] Keep mining</button>
              </div>
            </div>
          )}

          {game.screen === "shop" && (
            <>
              <p>Welcome to the Shop!</p>
              <p className="text-ink-2">
                Money: ${game.money} | Iron: {iron}, Gold: {gold}, Cobalt: {cobalt}, Nickel: {nickel} | Air: {timeRemaining(game, now)} s (stopped)
              </p>
              <div className="mt-3 max-w-[44em]">
                <Option k="1" onKey={onKey}>1. Stop Watch - $25 - Adds 30 seconds to your timer</Option>
                <Option k="2" onKey={onKey}>2. SledgeHammer - $50 - Removes next impassable wall (except border)</Option>
                <Option k="3" onKey={onKey}>3. BLOOD! - $1 - Changes the color of all text into red</Option>
                <Option k="4" onKey={onKey}>4. Sell Ores - Sell your collected ores for money</Option>
                <Option k="5" onKey={onKey}>5. Sell All Ores - Sell all your collected ores for money</Option>
                <Option k="6" onKey={onKey}>6. Exit Shop</Option>
              </div>
              <p className="mt-3">Enter choice:<span className="animate-pulse-soft"> _</span></p>
              <p className="mt-2 min-h-[1.45em] text-ink-2">{game.note}</p>
            </>
          )}

          {game.screen === "sell" && (
            <>
              <p>Selling Ores:</p>
              <div className="mt-3 max-w-[30em]">
                {ORES.map((ore, i) => (
                  <Option key={ore.char} k={String(i + 1)} onKey={onKey}>
                    {i + 1}. Sell {ore.name} (Value: ${ore.value}) - you have {game.inventory[i]}
                  </Option>
                ))}
                <Option k="5" onKey={onKey}>5. Cancel</Option>
              </div>
              <p className="mt-3">Enter choice:<span className="animate-pulse-soft"> _</span></p>
              <p className="mt-2 min-h-[1.45em] text-ink-2">{game.note}</p>
            </>
          )}

          {(game.screen === "won" || game.screen === "lost") && (
            <>
              <p className={game.screen === "won" ? "text-green" : "text-red"}>{game.ending}</p>
              <p className="mt-3">Money: ${game.money}</p>
              <p>Ores brought out: {game.totalOres}</p>
              <p>Level reached: {game.level}</p>
              {game.screen === "won" && <p className="mt-3 text-ink-2">Performance saved successfully! (Until you close this tab.)</p>}
              <AnyKey onKey={onKey} label="Press any key for the menu" />
            </>
          )}

          {game.screen === "leaderboard" && (
            <>
              <p>Leaderboard:</p>
              {ranked.length === 0 ? (
                <p className="mt-3 text-ink-2">Nobody has made it out yet this visit. Scores aren't stored anywhere, so the board is yours to fill.</p>
              ) : (
                <table className="mt-3 border-separate border-spacing-x-6">
                  <thead>
                    <tr className="text-left text-ink-2">
                      <th className="font-normal">#</th>
                      <th className="font-normal">Miner</th>
                      <th className="font-normal">Seconds</th>
                      <th className="font-normal">Money</th>
                      <th className="font-normal">Ores</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map((s, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{s.name}</td>
                        <td>{s.seconds}</td>
                        <td>${s.money}</td>
                        <td>{s.ores}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <AnyKey onKey={onKey} label="Press any key to go back" />
            </>
          )}

          {game.screen === "credits" && (
            <>
              <p>Thank You for Playing!</p>
              <div className="mt-3">
                {CREDIT_ROLES.map((role) => (
                  <p key={role}>Logan Smith ---- {role}</p>
                ))}
              </div>
              <AnyKey onKey={onKey} label="Press any key to go back" />
            </>
          )}

          {game.screen === "howto" && (
            <>
              <p>How to Play:</p>
              <pre className="mt-3 whitespace-pre-wrap font-mono">{HOW_TO_PLAY}</pre>
              <AnyKey onKey={onKey} label="Press any key to go back" />
            </>
          )}
        </div>
      </div>

      {/* Touch and mouse controls for the mine. */}
      {game.screen === "mine" && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Move">
            <span />
            <PadButton k="w" label="Up" onKey={onKey}>↑</PadButton>
            <span />
            <PadButton k="a" label="Left" onKey={onKey}>←</PadButton>
            <PadButton k="s" label="Down" onKey={onKey}>↓</PadButton>
            <PadButton k="d" label="Right" onKey={onKey}>→</PadButton>
          </div>
          <button type="button" onClick={() => onKey("i")} className="btn">
            Open the shop (I)
          </button>
        </div>
      )}
      <p className="mt-5 font-mono text-[12.5px] leading-relaxed text-ink-3">
        WASD or arrows to move, I for the shop, number keys in menus. {AIR_SECONDS} seconds of air; the {SIZE}×{SIZE} mine is different every time.
      </p>
    </div>
  );
}

function PadButton({ k, label, onKey, children }: { k: string; label: string; onKey: (key: string) => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => onKey(k)}
      className="flex h-12 w-12 touch-manipulation select-none items-center justify-center bg-bg-2 font-mono text-[1.1rem] text-ink transition-colors hover:bg-bg-3 active:bg-red active:text-white"
    >
      {children}
    </button>
  );
}

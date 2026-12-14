/**
 * Miner's Treasure Hunt: the game logic, ported from my C original
 * (github.com/LoganSmithLES/MinersTreasureHunt, main.c) rule for rule.
 *
 * Same 12×12 mine, same odds (boulders 15/17/20%, ores 20/25/30% by level),
 * same prices, same ten-per-ore carry limit, same 300-second air supply,
 * same exit rules on level 3. It's a pure state machine: `press` takes the
 * current game and a key and returns the next game, so it can be tested
 * without a screen (and the screen in MinerGame.tsx only draws).
 *
 * What differs from the C version, on purpose:
 *  - Keys act as you press them; the terminal needed Enter after each one.
 *  - Bumping into a wall shows its message without stopping the game.
 *  - The shop stays open until you leave it (the clock is stopped in there
 *    either way), where the original closed after one purchase.
 *  - Starting again resets everything; the original kept the old level.
 *  - The leaderboard lives in memory for this visit, not in a file: this
 *    site stores nothing on your device.
 */

export const SIZE = 12;
export const AIR_SECONDS = 300;
export const MAX_ORES = 10;
export const EXIT_TOLL = 100;

/** Inventory order matches the C array: gold, iron, cobalt, nickel. */
export const ORES = [
  { char: "G", name: "Gold", value: 5 },
  { char: "I", name: "Iron", value: 3 },
  { char: "C", name: "Cobalt", value: 4 },
  { char: "N", name: "Nickel", value: 2 },
] as const;

const ORE_CHARS = "GICN";

export type Screen = "menu" | "mine" | "shop" | "sell" | "exit-prompt" | "level-done" | "won" | "lost" | "leaderboard" | "credits" | "howto";

export interface Score {
  name: string;
  seconds: number;
  money: number;
  ores: number;
}

export interface Game {
  screen: Screen;
  level: number;
  hammer: boolean;
  /** Bought "BLOOD!": all text turns red. */
  blood: boolean;
  /** When the air started running out (ms). The shop and the stopwatch push it later. */
  startMs: number;
  /** When the shop was entered, while it's open. */
  shopSinceMs: number | null;
  exit: { x: number; y: number } | null;
  grid: string[][];
  money: number;
  x: number;
  y: number;
  inventory: [number, number, number, number];
  totalOres: number;
  oresLeft: number;
  /** One line under the mine or shop: the result of the last thing you did. */
  note: string;
  /** Final line on the won / lost screens. */
  ending: string;
  scores: Score[];
}

/** rand() % n */
type Rand = () => number;
const roll = (rand: Rand, n: number) => Math.floor(rand() * n);

export function newGame(scores: Score[] = []): Game {
  return {
    screen: "menu",
    level: 1,
    hammer: false,
    blood: false,
    startMs: 0,
    shopSinceMs: null,
    exit: null,
    grid: [],
    money: 0,
    x: 1,
    y: 1,
    inventory: [0, 0, 0, 0],
    totalOres: 0,
    oresLeft: 0,
    note: "",
    ending: "",
    scores,
  };
}

/** initGrid + placeBlocks. */
function buildLevel(game: Game, rand: Rand): Game {
  const { level } = game;
  const wallPercent = 15 + (level === 2 ? 2 : level === 3 ? 5 : 0);
  const orePercent = 20 + (level - 1) * 5;
  const exit = level === 3 ? { x: roll(rand, SIZE - 2) + 1, y: roll(rand, SIZE - 2) + 1 } : null;

  const grid: string[][] = [];
  let oresLeft = 0;
  for (let i = 0; i < SIZE; i++) {
    const row: string[] = [];
    for (let j = 0; j < SIZE; j++) {
      const border = i === 0 || j === 0 || i === SIZE - 1 || j === SIZE - 1;
      if (border) {
        row.push("#");
        continue;
      }
      // The top-left corner (where you start) and the exit are always kept clear.
      if ((i <= 2 && j <= 2) || (exit && i === exit.y && j === exit.x)) {
        row.push(" ");
        continue;
      }
      const chance = roll(rand, 100);
      if (chance < wallPercent) row.push("X");
      else if (chance < wallPercent + orePercent) {
        row.push(ORE_CHARS[roll(rand, 4)]);
        oresLeft++;
      } else row.push(" ");
    }
    grid.push(row);
  }
  return { ...game, grid, exit, oresLeft };
}

const countOres = (grid: string[][]) => grid.reduce((n, row) => n + row.filter((c) => ORE_CHARS.includes(c)).length, 0);

/** Seconds of air left. Frozen while the shop is open. */
export function timeRemaining(game: Game, now: number): number {
  const at = game.shopSinceMs ?? now;
  return Math.max(0, Math.ceil(AIR_SECONDS - (at - game.startMs) / 1000));
}

const secondsPassed = (game: Game, now: number) => Math.floor((now - game.startMs) / 1000);

export const rankScores = (scores: Score[]) => [...scores].sort((a, b) => b.money - a.money || a.seconds - b.seconds || b.ores - a.ores);

function lose(game: Game, ending: string): Game {
  return { ...game, screen: "lost", ending, shopSinceMs: null };
}

/** Call about once a second: runs out the air. */
export function tick(game: Game, now: number): Game {
  const breathing = game.screen === "mine" || game.screen === "exit-prompt" || game.screen === "level-done";
  if (breathing && now - game.startMs >= AIR_SECONDS * 1000) {
    return lose(game, "You ran out of time and suffocated in the mines. Game over!");
  }
  return game;
}

function move(game: Game, key: string): Game {
  let nx = game.x;
  let ny = game.y;
  if (key === "w") ny--;
  else if (key === "s") ny++;
  else if (key === "a") nx--;
  else if (key === "d") nx++;

  if (!(nx >= 1 && nx < SIZE - 1 && ny >= 1 && ny < SIZE - 1)) return { ...game, note: "Move out of bounds!" };

  let cell = game.grid[ny][nx];
  if (cell === "#" || (cell === "X" && !game.hammer)) return { ...game, note: "Can't move there!" };

  const grid = game.grid.map((row) => [...row]);
  let { hammer } = game;
  if (cell === "X" && hammer) {
    grid[ny][nx] = " ";
    cell = " ";
    hammer = false;
  }

  // The exit door: you don't step onto it, it asks.
  if (game.level === 3 && game.exit && nx === game.exit.x && ny === game.exit.y) {
    const next = { ...game, grid, hammer };
    if (game.oresLeft === 0 && game.money >= EXIT_TOLL) return { ...next, screen: "exit-prompt", note: "" };
    if (game.oresLeft === 0) return lose(next, "You don't have enough money and no ores left to collect. You lose!");
    return { ...next, note: "You cannot exit yet. Collect more ores or earn enough money." };
  }

  const inventory = [...game.inventory] as Game["inventory"];
  let { totalOres } = game;
  let note = "";
  const ore = ORE_CHARS.indexOf(cell);
  if (ore !== -1) {
    if (inventory[ore] < MAX_ORES) {
      inventory[ore]++;
      totalOres++;
      grid[ny][nx] = " ";
    } else {
      note = "Inventory full for this ore type, cannot collect more.";
    }
  }

  const oresLeft = countOres(grid);
  const moved: Game = { ...game, grid, hammer, inventory, totalOres, oresLeft, x: nx, y: ny, note };
  if (oresLeft === 0 && game.level < 3) {
    return { ...moved, level: game.level + 1, screen: "level-done", note: `Level completed. Moving to level ${game.level + 1}!` };
  }
  return moved;
}

function shop(game: Game, key: string, now: number): Game {
  const [gold, iron, cobalt, nickel] = game.inventory;
  switch (key) {
    case "1":
      if (game.money < 25) return { ...game, note: "Not enough money!" };
      return { ...game, money: game.money - 25, startMs: game.startMs + 30_000, note: "Timer increased by 30 seconds!" };
    case "2":
      if (game.money < 50) return { ...game, note: "Not enough money!" };
      return { ...game, money: game.money - 50, hammer: true, note: "SledgeHammer purchased! Use it on your next impassable wall!" };
    case "3":
      if (game.money < 1) return { ...game, note: "Not enough money!" };
      return { ...game, money: game.money - 1, blood: true, note: "BLOOD purchased! Enjoy the new look!" };
    case "4":
      return { ...game, screen: "sell", note: "" };
    case "5": {
      const total = gold * ORES[0].value + iron * ORES[1].value + cobalt * ORES[2].value + nickel * ORES[3].value;
      return { ...game, money: game.money + total, inventory: [0, 0, 0, 0], note: `You sold all your ores for $${total}` };
    }
    case "6":
    case "enter":
    case "i": {
      // Time spent in the shop doesn't count against your air.
      const spent = now - (game.shopSinceMs ?? now);
      return { ...game, screen: "mine", startMs: game.startMs + spent, shopSinceMs: null, note: "" };
    }
    default:
      return { ...game, note: "Invalid option." };
  }
}

function sell(game: Game, key: string): Game {
  if (key === "5" || key === "enter") return { ...game, screen: "shop", note: "Cancelled." };
  const index = key.length === 1 ? "1234".indexOf(key) : -1;
  if (index === -1) return { ...game, note: "Invalid option." };
  const ore = ORES[index];
  const held = game.inventory[index];
  if (held === 0) return { ...game, screen: "shop", note: `You don't have any ${ore.name} to sell.` };
  const inventory = [...game.inventory] as Game["inventory"];
  inventory[index] = 0;
  return { ...game, screen: "shop", inventory, money: game.money + ore.value * held, note: `Sold ${ore.name}.` };
}

/**
 * The whole game: one key in, the next state out.
 * Keys: "1".."6", "w" "a" "s" "d", "i" (shop), "y" "n", and "enter" for "press any key".
 */
export function press(game: Game, rawKey: string, now: number, rand: Rand = Math.random): Game {
  const key = rawKey.toLowerCase();
  switch (game.screen) {
    case "menu":
      if (key === "1") return buildLevel({ ...newGame(game.scores), screen: "mine", startMs: now }, rand);
      if (key === "2") return { ...game, screen: "leaderboard" };
      if (key === "3") return { ...game, screen: "credits" };
      if (key === "4") return { ...game, screen: "howto" };
      return game;

    case "leaderboard":
    case "credits":
    case "howto":
      return { ...game, screen: "menu" };

    case "mine": {
      const timed = tick(game, now);
      if (timed !== game) return timed;
      if (key === "i") return { ...game, screen: "shop", shopSinceMs: now, note: "" };
      if (key.length === 1 && "wasd".includes(key)) return move(game, key);
      return { ...game, note: "Invalid input! Please use WASD keys or I for Shop." };
    }

    case "shop":
      return shop(game, key, now);

    case "sell":
      return sell(game, key);

    case "exit-prompt":
      if (key === "y") {
        const score: Score = { name: "Player", seconds: secondsPassed(game, now), money: game.money, ores: game.totalOres };
        return { ...game, screen: "won", ending: `Exiting with $${EXIT_TOLL}. You win!`, scores: [...game.scores, score] };
      }
      if (key === "n" || key === "enter") return { ...game, screen: "mine", note: "" };
      return game;

    case "level-done":
      return buildLevel({ ...game, screen: "mine", note: "" }, rand);

    case "won":
    case "lost":
      return newGame(game.scores);
  }
}

import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 21,
  title: "Keypad Conundrum",
  url: "https://adventofcode.com/2024/day/21",
};

/** The numeric keypad on the door. The gap is shown as a space. */
export const NUMERIC_KEYPAD = ["789", "456", "123", " 0A"];

/** The directional keypad the robots use. */
export const DIRECTIONAL_KEYPAD = [" ^A", "<v>"];

/** A button position inside a keypad diagram. */
export type Position = readonly [number, number];

/** The button -> position lookup for a keypad. */
export type Keypad = Map<string, Position>;

/** Build the lookup for a keypad diagram. */
export function buildKeypad(rows: string[]): Keypad {
  const keypad: Keypad = new Map();
  for (let row = 0; row < rows.length; row += 1) {
    for (let col = 0; col < rows[row].length; col += 1) {
      const button = rows[row][col];
      if (button !== " ") keypad.set(button, [row, col]);
    }
  }
  return keypad;
}

const STEP_DELTA: Record<string, Position> = {
  "^": [-1, 0],
  v: [1, 0],
  "<": [0, -1],
  ">": [0, 1],
};

/**
 * Every shortest path of arm moves from `from` to `to` on `keypad`, never
 * touching the gap. Each string is only the move characters (no final `A`).
 *
 * Between two keys there are at most two shortest routes: vertical then
 * horizontal, or horizontal then vertical. A route is dropped when it would
 * pass over the gap.
 */
export function shortestMoves(keypad: Keypad, from: string, to: string): string[] {
  if (from === to) return [""];
  const start = keypad.get(from);
  const end = keypad.get(to);
  if (!start || !end) throw new Error(`unknown keypad button: ${from} -> ${to}`);

  const [startRow, startCol] = start;
  const [endRow, endCol] = end;
  const rowDelta = endRow - startRow;
  const colDelta = endCol - startCol;
  const vertical = (rowDelta > 0 ? "v" : "^").repeat(Math.abs(rowDelta));
  const horizontal = (colDelta > 0 ? ">" : "<").repeat(Math.abs(colDelta));
  const occupied = new Set([...keypad.values()].map(([r, c]) => `${r},${c}`));

  const routes = new Set<string>();
  for (const route of [`${vertical}${horizontal}`, `${horizontal}${vertical}`]) {
    let row = startRow;
    let col = startCol;
    let legal = true;
    for (const step of route) {
      const [dr, dc] = STEP_DELTA[step];
      row += dr;
      col += dc;
      if (!occupied.has(`${row},${col}`)) {
        legal = false;
        break;
      }
    }
    if (legal) routes.add(route);
  }
  return [...routes];
}

/** Parse the list of door codes, one per line. */
export function parseCodes(input: string): string[] {
  return normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** The numeric part of a code: the digits with leading zeroes dropped. */
export function numericPart(code: string): number {
  const digits = code.replace(/[^0-9]/g, "").replace(/^0+/, "");
  return Number(digits || "0");
}

const DIRECTIONAL = buildKeypad(DIRECTIONAL_KEYPAD);

/**
 * Cost in human button presses of making a single arm move from `from` to
 * `to` on the directional keypad and press `to`, when `depth` directional
 * keypads are stacked above this one.
 *
 * `depth = 1` means a human presses the buttons directly: the arm moves and
 * presses with one press per character, so a route of `n` moves plus the
 * press costs `n + 1`.
 */
const directionalMemo = new Map<string, number>();

export function directionalCost(from: string, to: string, depth: number): number {
  const memoKey = `${from}${to}${depth}`;
  const cached = directionalMemo.get(memoKey);
  if (cached !== undefined) return cached;

  let best = Infinity;
  for (const moves of shortestMoves(DIRECTIONAL, from, to)) {
    const text = `${moves}A`;
    let cost = 0;
    if (depth === 1) {
      cost = text.length;
    } else {
      let current = "A";
      for (const button of text) {
        cost += directionalCost(current, button, depth - 1);
        current = button;
      }
    }
    if (cost < best) best = cost;
  }

  directionalMemo.set(memoKey, best);
  return best;
}

/**
 * Cost in human button presses of making an arm on the numeric keypad type
 * `code`, when `robots` directional keypads are stacked above the door.
 */
export function codeCost(code: string, robots: number): number {
  const numeric = buildKeypad(NUMERIC_KEYPAD);
  let total = 0;
  let current = "A";

  for (const button of code) {
    let best = Infinity;
    for (const moves of shortestMoves(numeric, current, button)) {
      const text = `${moves}A`;
      let cost = 0;
      if (robots === 0) {
        cost = text.length;
      } else {
        let arm = "A";
        for (const step of text) {
          cost += directionalCost(arm, step, robots);
          arm = step;
        }
      }
      if (cost < best) best = cost;
    }
    total += best;
    current = button;
  }

  return total;
}

/** Sum of `codeCost(code, robots) * numericPart(code)` over all codes. */
export function totalComplexity(input: string, robots: number): number {
  let total = 0;
  for (const code of parseCodes(input)) {
    total += codeCost(code, robots) * numericPart(code);
  }
  return total;
}

/** Part 1: the example's 2 robots (three keypads between human and door). */
export function part1(input: string): number {
  return totalComplexity(input, 2);
}

/** Part 2: 25 robots stacked above the door. */
export function part2(input: string): number {
  return totalComplexity(input, 25);
}

import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 25,
  title: "Code Chronicle",
  url: "https://adventofcode.com/2024/day/25",
};

/** A schematic converted to its five column heights. */
export interface Schematic {
  kind: "lock" | "key";
  heights: number[];
}

/** The number of rows a schematic has (one pin per row beyond the border). */
export const SCHEMATIC_ROWS = 7;
/** And the number of columns (pins). */
export const SCHEMATIC_COLS = 5;

/**
 * Parse the blank-line separated schematic blocks.
 *
 * A lock has its top row filled with `#`; a key has its bottom row filled.
 * The heights count how many cells of a column are filled, not counting the
 * border row: for a lock that is the pins hanging from the top, for a key it
 * is the teeth pointing up from the bottom.
 */
export function parseSchematics(input: string): Schematic[] {
  const blocks = normalize(input)
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  return blocks.map((block) => {
    const rows = block.split("\n").map((row) => row.trimEnd());
    if (rows.length !== SCHEMATIC_ROWS) {
      throw new Error(`expected ${SCHEMATIC_ROWS} rows in a schematic, got ${rows.length}`);
    }
    for (const row of rows) {
      if (row.length !== SCHEMATIC_COLS) throw new Error(`expected ${SCHEMATIC_COLS} columns, got ${row.length}`);
    }

    const isLock = rows[0][0] === "#";
    const heights: number[] = [];
    for (let col = 0; col < SCHEMATIC_COLS; col += 1) {
      let height = 0;
      for (let row = 1; row < SCHEMATIC_ROWS - 1; row += 1) {
        if (rows[row][col] === "#") height += 1;
      }
      heights.push(height);
    }

    return { kind: isLock ? "lock" : "key", heights };
  });
}

/** Does `key` fit in `lock`? No column's pin and tooth may overlap. */
export function fits(lock: Schematic, key: Schematic): boolean {
  for (let col = 0; col < SCHEMATIC_COLS; col += 1) {
    // There are SCHEMATIC_ROWS - 2 usable rows in a column.
    if (lock.heights[col] + key.heights[col] > SCHEMATIC_ROWS - 2) return false;
  }
  return true;
}

/** Part 1: how many lock/key pairs fit together without overlapping? */
export function part1(input: string): number {
  const schematics = parseSchematics(input);
  const locks = schematics.filter((schematic) => schematic.kind === "lock");
  const keys = schematics.filter((schematic) => schematic.kind === "key");

  let count = 0;
  for (const lock of locks) {
    for (const key of keys) {
      if (fits(lock, key)) count += 1;
    }
  }
  return count;
}

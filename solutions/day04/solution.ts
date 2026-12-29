import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 4,
  title: "Ceres Search",
  url: "https://adventofcode.com/2024/day/4",
};

/** The word search as a grid of single-character rows. */
export type Grid = string[][];

/** Parse the word search, one row of letters per line (CRLF safe). */
export function parseGrid(input: string): Grid {
  return normalize(input)
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => [...line]);
}

/** The eight directions XMAS can run in: horizontal, vertical and diagonal. */
const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

function letterAt(grid: Grid, row: number, col: number): string | undefined {
  return grid[row]?.[col];
}

/** Does `word` start at (row, col) and continue along (dr, dc)? */
export function matchesWord(
  grid: Grid,
  row: number,
  col: number,
  dr: number,
  dc: number,
  word: string,
): boolean {
  for (let index = 0; index < word.length; index += 1) {
    if (letterAt(grid, row + dr * index, col + dc * index) !== word[index]) return false;
  }
  return true;
}

/** Every XMAS in the grid, counting all eight directions. */
export function countXmas(grid: Grid): number {
  let total = 0;
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (grid[row][col] !== "X") continue;
      for (const [dr, dc] of DIRECTIONS) {
        if (matchesWord(grid, row, col, dr, dc, "XMAS")) total += 1;
      }
    }
  }
  return total;
}

/**
 * Is there an X-shaped MAS centred on (row, col)? The centre must be `A`, and
 * both diagonals must read `M`..`S` in either direction:
 *
 *   M.S      S.M
 *   .A.  or  .A.  (and the other two mirror images)
 *   M.S      S.M
 */
export function hasMasCross(grid: Grid, row: number, col: number): boolean {
  if (letterAt(grid, row, col) !== "A") return false;

  const downRight = [letterAt(grid, row - 1, col - 1), letterAt(grid, row + 1, col + 1)];
  const downLeft = [letterAt(grid, row - 1, col + 1), letterAt(grid, row + 1, col - 1)];

  const isMas = ([first, second]: Array<string | undefined>): boolean =>
    (first === "M" && second === "S") || (first === "S" && second === "M");

  return isMas(downRight) && isMas(downLeft);
}

/** Every X-shaped MAS in the grid. */
export function countMasCrosses(grid: Grid): number {
  let total = 0;
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[row].length; col += 1) {
      if (hasMasCross(grid, row, col)) total += 1;
    }
  }
  return total;
}

/** Part 1: how many times does XMAS appear in the word search? */
export function part1(input: string): number {
  return countXmas(parseGrid(input));
}

/** Part 2: how many X-shaped MAS crosses are in the word search? */
export function part2(input: string): number {
  return countMasCrosses(parseGrid(input));
}

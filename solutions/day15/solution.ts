import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 15,
  title: "Warehouse Woes",
  url: "https://adventofcode.com/2024/day/15",
};

/** The warehouse map as a grid of single characters (mutable during a run). */
export type Warehouse = string[][];

/** A parsed puzzle: the starting warehouse and the robot's move sequence. */
export interface Puzzle {
  warehouse: Warehouse;
  moves: string;
}

const WALL = "#";
const BOX = "O";
const ROBOT = "@";
const BOX_LEFT = "[";
const BOX_RIGHT = "]";

/** Parse the map (until the blank line) and the concatenated move sequence. */
export function parsePuzzle(input: string): Puzzle {
  const [mapSection, movesSection = ""] = normalize(input).split(/\n\s*\n/);
  const warehouse = mapSection
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => [...line]);
  const moves = movesSection.replace(/\s+/g, "");
  return { warehouse, moves };
}

/** Where is the robot right now? */
export function findRobot(warehouse: Warehouse): { row: number; col: number } {
  for (let row = 0; row < warehouse.length; row += 1) {
    for (let col = 0; col < warehouse[row].length; col += 1) {
      if (warehouse[row][col] === ROBOT) return { row, col };
    }
  }
  throw new Error("the warehouse has no robot (@)");
}

const MOVES: Record<string, readonly [number, number]> = {
  "^": [-1, 0],
  v: [1, 0],
  "<": [0, -1],
  ">": [0, 1],
};

/**
 * Try to move whatever is at `(row, col)` one step in `(dr, dc)` for the
 * narrow (part 1) warehouse. Boxes push each other; walls block everything.
 * Returns true when the whole chain could move.
 */
function pushSmall(warehouse: Warehouse, row: number, col: number, dr: number, dc: number): boolean {
  const nextRow = row + dr;
  const nextCol = col + dc;
  const target = warehouse[nextRow][nextCol];

  if (target === WALL) return false;
  if (target === BOX && !pushSmall(warehouse, nextRow, nextCol, dr, dc)) return false;

  warehouse[nextRow][nextCol] = warehouse[row][col];
  warehouse[row][col] = ".";
  return true;
}

/** Run the whole move sequence on the narrow warehouse (part 1). */
export function runSmall(warehouse: Warehouse, moves: string): Warehouse {
  const { row: startRow, col: startCol } = findRobot(warehouse);
  let row = startRow;
  let col = startCol;

  for (const move of moves) {
    const [dr, dc] = MOVES[move];
    if (!pushSmall(warehouse, row, col, dr, dc)) continue;
    row += dr;
    col += dc;
  }
  return warehouse;
}

/** Sum of 100 * row + col for every box in a narrow warehouse. */
export function gpsSmall(warehouse: Warehouse): number {
  let total = 0;
  for (let row = 0; row < warehouse.length; row += 1) {
    for (let col = 0; col < warehouse[row].length; col += 1) {
      if (warehouse[row][col] === BOX) total += row * 100 + col;
    }
  }
  return total;
}

/** Widen the map for part 2: every cell becomes two cells. */
export function widen(warehouse: Warehouse): Warehouse {
  return warehouse.map((row) =>
    row.flatMap((cell) => {
      if (cell === WALL) return [WALL, WALL];
      if (cell === BOX) return [BOX_LEFT, BOX_RIGHT];
      if (cell === ROBOT) return [ROBOT, "."];
      return [".", "."];
    }),
  );
}

/** The column of the `[` half of the wide box that covers (row, col). */
function boxLeftOf(warehouse: Warehouse, row: number, col: number): number {
  return warehouse[row][col] === BOX_LEFT ? col : col - 1;
}

/**
 * Can the wide box whose left half is at (row, leftCol) move one step in
 * `(dr, dc)`? Vertical pushes can touch two boxes at once (the box's two
 * halves each push what is under them), so both must be able to move.
 */
export function canMoveWide(
  warehouse: Warehouse,
  row: number,
  leftCol: number,
  dr: number,
  dc: number,
): boolean {
  if (dc !== 0) {
    const targetCol = dc > 0 ? leftCol + 2 : leftCol - 1;
    const cell = warehouse[row][targetCol];
    if (cell === WALL) return false;
    if (cell === ".") return true;
    return canMoveWide(warehouse, row, boxLeftOf(warehouse, row, targetCol), dr, dc);
  }

  for (const col of [leftCol, leftCol + 1]) {
    const cell = warehouse[row + dr][col];
    if (cell === WALL) return false;
    if (cell === ".") continue;
    if (!canMoveWide(warehouse, row + dr, boxLeftOf(warehouse, row + dr, col), dr, dc)) return false;
  }
  return true;
}

/** Move the wide box at (row, leftCol) one step, assuming it fits. */
function moveWide(warehouse: Warehouse, row: number, leftCol: number, dr: number, dc: number): void {
  if (dc !== 0) {
    const targetCol = dc > 0 ? leftCol + 2 : leftCol - 1;
    const cell = warehouse[row][targetCol];
    if (cell === BOX_LEFT || cell === BOX_RIGHT) {
      moveWide(warehouse, row, boxLeftOf(warehouse, row, targetCol), dr, dc);
    }
    if (dc > 0) {
      warehouse[row][leftCol + 2] = BOX_RIGHT;
      warehouse[row][leftCol + 1] = BOX_LEFT;
    } else {
      warehouse[row][leftCol - 1] = BOX_LEFT;
      warehouse[row][leftCol] = BOX_RIGHT;
    }
    const leftGap = dc > 0 ? leftCol : leftCol + 1;
    warehouse[row][leftGap] = ".";
    return;
  }

  for (const col of [leftCol, leftCol + 1]) {
    const cell = warehouse[row + dr][col];
    if (cell === BOX_LEFT || cell === BOX_RIGHT) {
      moveWide(warehouse, row + dr, boxLeftOf(warehouse, row + dr, col), dr, dc);
    }
  }
  warehouse[row + dr][leftCol] = BOX_LEFT;
  warehouse[row + dr][leftCol + 1] = BOX_RIGHT;
  warehouse[row][leftCol] = ".";
  warehouse[row][leftCol + 1] = ".";
}

/** Run the whole move sequence on the widened warehouse (part 2). */
export function runWide(warehouse: Warehouse, moves: string): Warehouse {
  const { row: startRow, col: startCol } = findRobot(warehouse);
  let row = startRow;
  let col = startCol;

  for (const move of moves) {
    const [dr, dc] = MOVES[move];
    const nextRow = row + dr;
    const nextCol = col + dc;
    const cell = warehouse[nextRow][nextCol];

    if (cell === WALL) continue;
    if (cell === BOX_LEFT || cell === BOX_RIGHT) {
      const left = boxLeftOf(warehouse, nextRow, nextCol);
      if (!canMoveWide(warehouse, nextRow, left, dr, dc)) continue;
      moveWide(warehouse, nextRow, left, dr, dc);
    }
    warehouse[row][col] = ".";
    warehouse[nextRow][nextCol] = ROBOT;
    row = nextRow;
    col = nextCol;
  }
  return warehouse;
}

/** Sum of 100 * row + col for the left half of every wide box. */
export function gpsWide(warehouse: Warehouse): number {
  let total = 0;
  for (let row = 0; row < warehouse.length; row += 1) {
    for (let col = 0; col < warehouse[row].length; col += 1) {
      if (warehouse[row][col] === BOX_LEFT) total += row * 100 + col;
    }
  }
  return total;
}

/** Part 1: GPS sum of the narrow warehouse after all moves. */
export function part1(input: string): number {
  const { warehouse, moves } = parsePuzzle(input);
  return gpsSmall(runSmall(warehouse, moves));
}

/** Part 2: GPS sum of the widened warehouse after all moves. */
export function part2(input: string): number {
  const { warehouse, moves } = parsePuzzle(input);
  return gpsWide(runWide(widen(warehouse), moves));
}

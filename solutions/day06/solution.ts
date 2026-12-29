import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 6,
  title: "Guard Gallivant",
  url: "https://adventofcode.com/2024/day/6",
};

/** A position on the map. */
export interface Point {
  row: number;
  col: number;
}

/** Facing direction: 0 = up, 1 = right, 2 = down, 3 = left. */
export type Direction = 0 | 1 | 2 | 3;

export const DELTAS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/** The lab map: obstacles, the guard's start and the map size. */
export interface LabMap {
  width: number;
  height: number;
  obstacles: Set<number>; // row * width + col
  start: Point;
  startDirection: Direction;
}

const GUARD_MARKERS: Record<string, Direction> = { "^": 0, ">": 1, "v": 2, "<": 3 };

/** Parse the map, finding the guard's starting cell and facing direction. */
export function parseMap(input: string): LabMap {
  const rows = normalize(input)
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  const obstacles = new Set<number>();
  let start: Point | undefined;
  let startDirection: Direction = 0;

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const cell = rows[row][col];
      if (cell === "#") obstacles.add(row * width + col);
      else if (cell in GUARD_MARKERS) {
        start = { row, col };
        startDirection = GUARD_MARKERS[cell];
      }
    }
  }
  if (!start) throw new Error("the map has no guard marker (^, >, v or <)");

  return { width, height, obstacles, start, startDirection };
}

/** What happens when the guard walks the map (optionally with an extra obstacle). */
export interface WalkResult {
  /** Distinct cells the guard stood on. */
  visited: Set<number>;
  /** True if the guard walked into a state she had been in before (a loop). */
  looped: boolean;
}

export function walk(map: LabMap, extraObstacle = -1): WalkResult {
  const { width, height, obstacles, start, startDirection } = map;
  const visited = new Set<number>();
  const seenStates = new Set<number>();

  let { row, col } = start;
  let direction = startDirection;

  while (row >= 0 && row < height && col >= 0 && col < width) {
    const state = ((row * width + col) * 4 + direction);
    if (seenStates.has(state)) return { visited, looped: true };
    seenStates.add(state);
    visited.add(row * width + col);

    const [dr, dc] = DELTAS[direction];
    const nextRow = row + dr;
    const nextCol = col + dc;

    const inBounds = nextRow >= 0 && nextRow < height && nextCol >= 0 && nextCol < width;
    const blocked = inBounds && (obstacles.has(nextRow * width + nextCol) || nextRow * width + nextCol === extraObstacle);

    if (blocked) {
      direction = ((direction + 1) % 4) as Direction;
    } else {
      row = nextRow;
      col = nextCol;
    }
  }

  return { visited, looped: false };
}

/** Part 1: how many distinct cells does the guard visit before leaving? */
export function part1(input: string): number {
  return walk(parseMap(input)).visited.size;
}

/**
 * Part 2: how many cells, if they became an obstacle, would send the guard
 * into a loop? Only cells on the original path can matter — placing an
 * obstacle anywhere else leaves the path unchanged — and the guard's own
 * starting cell cannot hold an obstacle.
 */
export function part2(input: string): number {
  const map = parseMap(input);
  const { visited } = walk(map);
  const startCell = map.start.row * map.width + map.start.col;

  let count = 0;
  for (const cell of visited) {
    if (cell === startCell || map.obstacles.has(cell)) continue;
    if (walk(map, cell).looped) count += 1;
  }
  return count;
}

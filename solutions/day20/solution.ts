import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 20,
  title: "Race Condition",
  url: "https://adventofcode.com/2024/day/20",
};

/** The racetrack grid plus its start and end cells. */
export interface Track {
  width: number;
  height: number;
  walls: boolean[][];
  start: { row: number; col: number };
  end: { row: number; col: number };
}

const STEPS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/** Parse the racetrack, locating S and E. */
export function parseTrack(input: string): Track {
  const lines = normalize(input)
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  let start: Track["start"] | undefined;
  let end: Track["end"] | undefined;
  const walls = lines.map((line, row) =>
    [...line].map((char, col) => {
      if (char === "S") start = { row, col };
      if (char === "E") end = { row, col };
      return char === "#";
    }),
  );

  if (!start || !end) throw new Error("the racetrack needs both an S and an E cell");
  return { width: lines[0].length, height: lines.length, walls, start, end };
}

/**
 * Distance (in picoseconds) from the start to every track cell, following the
 * normal rules (no cheating). Walls are skipped.
 */
export function trackDistances(track: Track): Int32Array {
  const { width, height, walls, start } = track;
  const distance = new Int32Array(width * height).fill(-1);
  const startCell = start.row * width + start.col;
  distance[startCell] = 0;
  const queue: number[] = [startCell];

  for (let head = 0; head < queue.length; head += 1) {
    const cell = queue[head];
    const row = Math.floor(cell / width);
    const col = cell % width;

    for (const [dr, dc] of STEPS) {
      const nextRow = row + dr;
      const nextCol = col + dc;
      if (nextRow < 0 || nextRow >= height || nextCol < 0 || nextCol >= width) continue;
      if (walls[nextRow][nextCol]) continue;
      const next = nextRow * width + nextCol;
      if (distance[next] !== -1) continue;
      distance[next] = distance[cell] + 1;
      queue.push(next);
    }
  }

  return distance;
}

/**
 * Count the cheats that save at least `threshold` picoseconds.
 *
 * A cheat is a pair (start cell, end cell) of track cells whose Manhattan
 * distance is at most `budget` (2 for part 1, 20 for part 2). Cheating lets
 * the program go straight from one to the other in that many picoseconds, so
 * the time saved is `dist[end] - dist[start] - distance`.
 */
export function countCheats(track: Track, budget: number, threshold: number): number {
  const { width, height } = track;
  const distance = trackDistances(track);

  // Only cells on the (unique, single) track path have a distance; anything
  // else is inside walls and cannot be reached without cheating all the way.
  let count = 0;
  for (let cell = 0; cell < distance.length; cell += 1) {
    if (distance[cell] === -1) continue;
    const row = Math.floor(cell / width);
    const col = cell % width;

    // Every cell within Manhattan `budget` of this one, as an offset walk.
    for (let dr = -budget; dr <= budget; dr += 1) {
      const remaining = budget - Math.abs(dr);
      for (let dc = -remaining; dc <= remaining; dc += 1) {
        const jump = Math.abs(dr) + Math.abs(dc);
        if (jump === 0) continue;
        const toRow = row + dr;
        const toCol = col + dc;
        if (toRow < 0 || toRow >= height || toCol < 0 || toCol >= width) continue;
        const to = distance[toRow * width + toCol];
        if (to === -1) continue;
        if (to - distance[cell] - jump >= threshold) count += 1;
      }
    }
  }

  return count;
}

/** Part 1: cheats of up to 2 picoseconds that save at least 100. */
export function part1(input: string): number {
  return countCheats(parseTrack(input), 2, 100);
}

/** Part 2: cheats of up to 20 picoseconds that save at least 100. */
export function part2(input: string): number {
  return countCheats(parseTrack(input), 20, 100);
}

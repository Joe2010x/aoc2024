import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 10,
  title: "Hoof It",
  url: "https://adventofcode.com/2024/day/10",
};

/** The topographic map: heights 0..9 per cell. */
export interface TopoMap {
  width: number;
  height: number;
  /** heights[row][col] */
  heights: number[][];
}

const STEP_DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/** Parse the map of digits into a grid of heights. */
export function parseMap(input: string): TopoMap {
  const rows = normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const heights = rows.map((row) =>
    [...row].map((char) => {
      const value = Number(char);
      if (!Number.isInteger(value) || value < 0 || value > 9) {
        throw new Error(`not a height: ${JSON.stringify(char)}`);
      }
      return value;
    }),
  );

  return { width: heights[0]?.length ?? 0, height: heights.length, heights };
}

/** Every trailhead (a cell of height 0) as `row * width + col`. */
export function trailheads(map: TopoMap): number[] {
  const found: number[] = [];
  for (let row = 0; row < map.height; row += 1) {
    for (let col = 0; col < map.width; col += 1) {
      if (map.heights[row][col] === 0) found.push(row * map.width + col);
    }
  }
  return found;
}

/**
 * Explore every uphill trail from a trailhead, collecting the height-9 cells
 * it reaches (`peaks`). Distinct trails are counted as well (part 2).
 */
export function explore(map: TopoMap, startCell: number): { peaks: Set<number>; trails: number } {
  const { width, height, heights } = map;
  const startRow = Math.floor(startCell / width);
  const startCol = startCell % width;
  const peaks = new Set<number>();
  let trails = 0;

  const walk = (row: number, col: number, currentHeight: number): void => {
    if (currentHeight === 9) {
      peaks.add(row * width + col);
      trails += 1;
      return;
    }
    for (const [dr, dc] of STEP_DIRECTIONS) {
      const nextRow = row + dr;
      const nextCol = col + dc;
      if (nextRow < 0 || nextRow >= height || nextCol < 0 || nextCol >= width) continue;
      if (heights[nextRow][nextCol] !== currentHeight + 1) continue;
      walk(nextRow, nextCol, currentHeight + 1);
    }
  };

  walk(startRow, startCol, 0);
  return { peaks, trails };
}

/** Part 1: sum of trailhead scores (distinct 9s reachable from each 0). */
export function part1(input: string): number {
  const map = parseMap(input);
  let total = 0;
  for (const start of trailheads(map)) total += explore(map, start).peaks.size;
  return total;
}

/** Part 2: sum of trailhead ratings (distinct hiking trails from each 0). */
export function part2(input: string): number {
  const map = parseMap(input);
  let total = 0;
  for (const start of trailheads(map)) total += explore(map, start).trails;
  return total;
}

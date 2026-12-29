import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 8,
  title: "Resonant Collinearity",
  url: "https://adventofcode.com/2024/day/8",
};

/** A position on the antenna map. */
export interface Point {
  row: number;
  col: number;
}

/** The antenna map: its size and the antennas grouped by frequency. */
export interface AntennaMap {
  width: number;
  height: number;
  /** frequency -> all antenna positions with that frequency. */
  antennas: Map<string, Point[]>;
}

/** Parse the grid of `.` and frequency characters into grouped antennas. */
export function parseMap(input: string): AntennaMap {
  const rows = normalize(input)
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  const antennas = new Map<string, Point[]>();

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const frequency = rows[row][col];
      if (frequency === "." || frequency === undefined) continue;
      const list = antennas.get(frequency) ?? [];
      list.push({ row, col });
      antennas.set(frequency, list);
    }
  }

  return { width, height, antennas };
}

function inBounds(map: AntennaMap, point: Point): boolean {
  return point.row >= 0 && point.row < map.height && point.col >= 0 && point.col < map.width;
}

function key(point: Point): number {
  return point.row * 10000 + point.col;
}

/**
 * Every antinode created by pairs of antennas with the same frequency.
 *
 * `repeat` controls part 1 vs part 2: with `false`, only the two points at
 * double the distance from the midpoint are antinodes; with `true`, every
 * point on the line through the pair (including the antennas themselves) is.
 */
export function antinodes(map: AntennaMap, repeat: boolean): Set<number> {
  const found = new Set<number>();

  for (const points of map.antennas.values()) {
    for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        const a = points[first];
        const b = points[second];
        const dr = b.row - a.row;
        const dc = b.col - a.col;

        if (repeat) {
          // Walk from `a` backwards and from `b` forwards along the line.
          for (const [origin, step] of [
            [a, -1],
            [b, 1],
          ] as const) {
            for (let n = 0; ; n += 1) {
              const point = { row: origin.row + dr * step * n, col: origin.col + dc * step * n };
              if (!inBounds(map, point)) break;
              found.add(key(point));
            }
          }
        } else {
          for (const point of [
            { row: 2 * b.row - a.row, col: 2 * b.col - a.col },
            { row: 2 * a.row - b.row, col: 2 * a.col - b.col },
          ]) {
            if (inBounds(map, point)) found.add(key(point));
          }
        }
      }
    }
  }

  return found;
}

/** Part 1: unique in-bounds antinodes, exactly twice as far from one antenna. */
export function part1(input: string): number {
  return antinodes(parseMap(input), false).size;
}

/** Part 2: unique in-bounds antinodes, on any line through two antennas. */
export function part2(input: string): number {
  return antinodes(parseMap(input), true).size;
}

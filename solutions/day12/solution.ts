import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 12,
  title: "Garden Groups",
  url: "https://adventofcode.com/2024/day/12",
};

/** The garden map: one plant letter per plot. */
export interface GardenMap {
  width: number;
  height: number;
  plots: string[][];
}

/** A connected group of same-plant plots. */
export interface Region {
  plant: string;
  area: number;
  perimeter: number;
  sides: number;
}

const NEIGHBOURS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/** Parse the garden map, one row of letters per line (CRLF safe). */
export function parseGarden(input: string): GardenMap {
  const plots = normalize(input)
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => [...line]);

  return { width: plots[0]?.length ?? 0, height: plots.length, plots };
}

function plantAt(map: GardenMap, row: number, col: number): string | undefined {
  return map.plots[row]?.[col];
}

/**
 * Split the garden into regions by flood fill. For each region we record:
 *
 *   - area: how many plots it holds
 *   - perimeter: plot edges that do not touch the same region
 *   - sides: distinct straight fence sides. A square region has 4 sides no
 *     matter how zigzag its border is; counting corners per plot gives the
 *     same total: each cell contributes 1 for each convex corner (two open
 *     neighbours at a right angle) and 1 for each concave corner (two same-
 *     region diagonal neighbours meeting), which is the standard trick.
 */
export function findRegions(map: GardenMap): Region[] {
  const seen = new Set<number>();
  const regions: Region[] = [];

  for (let startRow = 0; startRow < map.height; startRow += 1) {
    for (let startCol = 0; startCol < map.width; startCol += 1) {
      const startCell = startRow * map.width + startCol;
      if (seen.has(startCell)) continue;

      const plant = map.plots[startRow][startCol];
      const stack: Array<[number, number]> = [[startRow, startCol]];
      seen.add(startCell);

      let area = 0;
      let perimeter = 0;
      let corners = 0;

      while (stack.length > 0) {
        const [row, col] = stack.pop()!;
        area += 1;

        for (const [dr, dc] of NEIGHBOURS) {
          const nextRow = row + dr;
          const nextCol = col + dc;
          if (plantAt(map, nextRow, nextCol) !== plant) {
            perimeter += 1;
          } else if (!seen.has(nextRow * map.width + nextCol)) {
            seen.add(nextRow * map.width + nextCol);
            stack.push([nextRow, nextCol]);
          }
        }

        // Count corners: for each of the four 2x2 windows around this plot,
        // a corner exists when the cell's own two edges in that window are
        // both border, or when the two edges are border and the diagonal is
        // inside the same region (a concave corner).
        for (const [rowStep, colStep] of [
          [-1, -1],
          [-1, 1],
          [1, -1],
          [1, 1],
        ] as const) {
          const vertical = plantAt(map, row + rowStep, col) === plant;
          const horizontal = plantAt(map, row, col + colStep) === plant;
          const diagonal = plantAt(map, row + rowStep, col + colStep) === plant;
          if ((!vertical && !horizontal) || (vertical && horizontal && !diagonal)) corners += 1;
        }
      }

      regions.push({ plant, area, perimeter, sides: corners });
    }
  }

  return regions;
}

/** Part 1: sum of area * perimeter over every region. */
export function part1(input: string): number {
  return findRegions(parseGarden(input)).reduce(
    (total, region) => total + region.area * region.perimeter,
    0,
  );
}

/** Part 2: sum of area * sides over every region. */
export function part2(input: string): number {
  return findRegions(parseGarden(input)).reduce((total, region) => total + region.area * region.sides, 0);
}

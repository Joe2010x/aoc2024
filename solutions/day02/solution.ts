import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 2,
  title: "Red-Nosed Reports",
  url: "https://adventofcode.com/2024/day/2",
};

/** One report: the levels recorded on a single line. */
export type Report = number[];

/** Parse one report per line, each a list of space separated levels. */
export function parseReports(input: string): Report[] {
  const lines = normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines.map((line) => {
    const levels = line.split(/\s+/).map((token) => {
      const value = Number(token);
      if (!Number.isInteger(value)) throw new Error(`not a level: ${JSON.stringify(token)}`);
      return value;
    });
    return levels;
  });
}

/**
 * Are the levels all increasing or all decreasing, with every neighbouring
 * pair 1..3 apart?
 */
export function isSafeReport(levels: Report): boolean {
  if (levels.length < 2) return true;

  let direction = 0;
  for (let index = 1; index < levels.length; index += 1) {
    const step = levels[index] - levels[index - 1];
    const size = Math.abs(step);
    if (size < 1 || size > 3) return false;

    const sign = Math.sign(step);
    if (direction === 0) direction = sign;
    else if (direction !== sign) return false;
  }
  return true;
}

/**
 * The dampener lets one level be removed. A report is safe if it already is,
 * or if dropping any single level makes it safe.
 */
export function isSafeWithDampener(levels: Report): boolean {
  if (isSafeReport(levels)) return true;
  return levels.some((_, index) => isSafeReport(levels.filter((_, other) => other !== index)));
}

/** Part 1: how many reports are safe? */
export function part1(input: string): number {
  return parseReports(input).filter(isSafeReport).length;
}

/** Part 2: how many reports are safe once the dampener is available? */
export function part2(input: string): number {
  return parseReports(input).filter(isSafeWithDampener).length;
}

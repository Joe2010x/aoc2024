import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 19,
  title: "Linen Layout",
  url: "https://adventofcode.com/2024/day/19",
};

/** The towel patterns and the designs to display. */
export interface Onsen {
  patterns: string[];
  designs: string[];
}

/** Parse the comma-separated pattern line, a blank line, then designs. */
export function parseOnsen(input: string): Onsen {
  const [patternSection, designSection = ""] = normalize(input).split(/\n\s*\n/);
  const patterns = patternSection
    .split(",")
    .map((pattern) => pattern.trim())
    .filter((pattern) => pattern.length > 0);
  const designs = designSection
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return { patterns, designs };
}

/**
 * How many ways can `design` be built from `patterns`?
 *
 * Dynamic programming over prefixes: `ways[i]` counts the layouts of the
 * first `i` stripes. `ways[i + pattern.length] += ways[i]` for every pattern
 * matching at `i`. Counts are BigInt because the real puzzle's total is big.
 */
export function countWays(design: string, patterns: string[]): bigint {
  const ways: bigint[] = Array.from({ length: design.length + 1 }, () => 0n);
  ways[0] = 1n;

  for (let index = 0; index < design.length; index += 1) {
    if (ways[index] === 0n) continue;
    for (const pattern of patterns) {
      if (design.startsWith(pattern, index)) {
        ways[index + pattern.length] += ways[index];
      }
    }
  }
  return ways[design.length];
}

/** Part 1: how many designs can be built at all? */
export function part1(input: string): number {
  const { patterns, designs } = parseOnsen(input);
  return designs.filter((design) => countWays(design, patterns) > 0n).length;
}

/** Part 2: total number of ways to build all the designs. */
export function part2(input: string): bigint {
  const { patterns, designs } = parseOnsen(input);
  let total = 0n;
  for (const design of designs) total += countWays(design, patterns);
  return total;
}

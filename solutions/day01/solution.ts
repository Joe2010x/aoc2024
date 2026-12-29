import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 1,
  title: "Historian Hysteria",
  url: "https://adventofcode.com/2024/day/1",
};

/** The two location-ID lists, each sorted ascending and the same length. */
export interface LocationLists {
  left: number[];
  right: number[];
}

/** Parse one `left right` pair per line out of the puzzle input (CRLF safe). */
export function parseLists(input: string): LocationLists {
  const pairs = normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const match = /^(-?\d+)\s+(-?\d+)$/.exec(line);
      if (!match) throw new Error(`cannot parse location pair: ${JSON.stringify(line)}`);
      return [Number(match[1]), Number(match[2])] as const;
    });

  const left = pairs.map(([first]) => first).sort((a, b) => a - b);
  const right = pairs.map(([, second]) => second).sort((a, b) => a - b);
  return { left, right };
}

/** Pair the sorted lists index by index and sum the absolute differences. */
export function totalDistance({ left, right }: LocationLists): number {
  let total = 0;
  for (let index = 0; index < left.length; index += 1) {
    total += Math.abs(left[index] - right[index]);
  }
  return total;
}

/** How often does each ID appear in a list? */
export function countIds(ids: number[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  return counts;
}

/**
 * Similarity score: for every number in the left list, multiply it by how
 * many times it appears in the right list, then add all of those up.
 */
export function similarityScore({ left, right }: LocationLists): number {
  const counts = countIds(right);
  let total = 0;
  for (const id of left) total += id * (counts.get(id) ?? 0);
  return total;
}

/** Part 1: the total distance between the two sorted lists. */
export function part1(input: string): number {
  return totalDistance(parseLists(input));
}

/** Part 2: the similarity score between the two lists. */
export function part2(input: string): number {
  return similarityScore(parseLists(input));
}

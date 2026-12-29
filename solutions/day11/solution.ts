import { parseInts } from "../../lib/aoc.ts";

export const meta = {
  day: 11,
  title: "Plutonian Pebbles",
  url: "https://adventofcode.com/2024/day/11",
};

/** The engraved numbers on the stones, left to right. */
export function parseStones(input: string): number[] {
  return parseInts(input);
}

/**
 * One blink for a single stone, returning the one or two stones it becomes.
 *
 *   - 0 becomes 1
 *   - an even number of digits splits into its two halves (leading zeroes lost)
 *   - otherwise it becomes the number times 2024
 */
export function blinkStone(value: number): number[] {
  if (value === 0) return [1];

  const digits = String(value);
  if (digits.length % 2 === 0) {
    const half = digits.length / 2;
    return [Number(digits.slice(0, half)), Number(digits.slice(half))];
  }
  return [value * 2024];
}

/** Simulate `times` blinks literally (fine for part 1's 25 blinks). */
export function blinkAll(stones: number[], times: number): number[] {
  let current = stones;
  for (let step = 0; step < times; step += 1) {
    const next: number[] = [];
    for (const stone of current) for (const result of blinkStone(stone)) next.push(result);
    current = next;
  }
  return current;
}

/**
 * How many stones will `value` turn into after `times` blinks? Memoised on
 * `(value, times)`, because 75 blinks produce far too many stones to list.
 */
export function countAfter(value: number, times: number, memo: Map<string, number>): number {
  if (times === 0) return 1;

  const key = `${value}:${times}`;
  const cached = memo.get(key);
  if (cached !== undefined) return cached;

  let total = 0;
  for (const result of blinkStone(value)) total += countAfter(result, times - 1, memo);
  memo.set(key, total);
  return total;
}

/** Total stones after `times` blinks, counted without expanding the line. */
export function stoneCount(stones: number[], times: number): number {
  const memo = new Map<string, number>();
  let total = 0;
  for (const stone of stones) total += countAfter(stone, times, memo);
  return total;
}

/** Part 1: number of stones after 25 blinks. */
export function part1(input: string): number {
  return blinkAll(parseStones(input), 25).length;
}

/** Part 2: number of stones after 75 blinks. */
export function part2(input: string): number {
  return stoneCount(parseStones(input), 75);
}

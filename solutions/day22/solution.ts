import { parseInts } from "../../lib/aoc.ts";

export const meta = {
  day: 22,
  title: "Monkey Market",
  url: "https://adventofcode.com/2024/day/22",
};

/** The prune modulus: 2^24. */
export const PRUNE_MODULUS = 16_777_216;

/** The parrot's price for a secret number: its last digit. */
export function priceOf(secret: number): number {
  return secret % 10;
}

/**
 * The next secret number: mix in `secret * 64`, then `floor(secret / 32)`,
 * then `secret * 2048`, pruning modulo 2^24 after each mix.
 *
 * "Mix" is XOR; "prune" is modulo 2^24, which for non-negative XOR results is
 * just the low 24 bits (`& 0xffffff`).
 */
export function nextSecret(secret: number): number {
  let value = secret;
  value ^= value * 64;
  value &= 0xffffff;
  value ^= Math.floor(value / 32);
  value &= 0xffffff;
  value ^= value * 2048;
  value &= 0xffffff;
  return value;
}

/** The secret number `count` steps after `start`. */
export function secretAfter(start: number, count: number): number {
  let secret = start;
  for (let step = 0; step < count; step += 1) secret = nextSecret(secret);
  return secret;
}

/** The 4-in-a-row price-change sequences and the price that follows each. */
export function priceChangeWindows(start: number, days = 2000): Map<string, number> {
  const windows = new Map<string, number>();
  let secret = start;
  let previousPrice = priceOf(secret);
  const changes: number[] = [];

  for (let day = 0; day < days; day += 1) {
    secret = nextSecret(secret);
    const price = priceOf(secret);
    changes.push(price - previousPrice);
    previousPrice = price;

    if (changes.length >= 4) {
      const key = changes.slice(-4).join(",");
      // Only the first time this buyer shows the sequence counts.
      if (!windows.has(key)) windows.set(key, price);
    }
  }

  return windows;
}

/** Parse the buyer list (one initial secret per line). */
export function parseBuyers(input: string): number[] {
  return parseInts(input);
}

/** Part 1: sum of the 2000th secret number of every buyer. */
export function part1(input: string): number {
  let total = 0;
  for (const buyer of parseBuyers(input)) total += secretAfter(buyer, 2000);
  return total;
}

/** Part 2: the most bananas obtainable with one 4-change sequence. */
export function part2(input: string): number {
  const totals = new Map<string, number>();

  for (const buyer of parseBuyers(input)) {
    for (const [sequence, price] of priceChangeWindows(buyer)) {
      totals.set(sequence, (totals.get(sequence) ?? 0) + price);
    }
  }

  let best = 0;
  for (const bananas of totals.values()) if (bananas > best) best = bananas;
  return best;
}

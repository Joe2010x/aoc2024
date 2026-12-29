import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 13,
  title: "Claw Contraption",
  url: "https://adventofcode.com/2024/day/13",
};

/** One claw machine: what A and B move the claw by, and where the prize is. */
export interface Machine {
  aX: number;
  aY: number;
  bX: number;
  bY: number;
  prizeX: number;
  prizeY: number;
}

/** Parse the machine blocks: 3 lines each, separated by blank lines. */
export function parseMachines(input: string): Machine[] {
  const blocks = normalize(input)
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  return blocks.map((block) => {
    const buttonA = /Button A:\s*X([+-]\d+),\s*Y([+-]\d+)/.exec(block);
    const buttonB = /Button B:\s*X([+-]\d+),\s*Y([+-]\d+)/.exec(block);
    const prize = /Prize:\s*X=(\d+),\s*Y=(\d+)/.exec(block);
    if (!buttonA || !buttonB || !prize) {
      throw new Error(`cannot parse machine: ${JSON.stringify(block)}`);
    }
    return {
      aX: Number(buttonA[1]),
      aY: Number(buttonA[2]),
      bX: Number(buttonB[1]),
      bY: Number(buttonB[2]),
      prizeX: Number(prize[1]),
      prizeY: Number(prize[2]),
    };
  });
}

/**
 * Solve for the number of A presses (x) and B presses (y):
 *
 *   aX * x + bX * y = prizeX
 *   aY * x + bY * y = prizeY
 *
 * Cramer's rule gives x = detX / det, y = detY / det. Only non-negative
 * *integer* solutions count (the claw cannot be pressed a fraction of a
 * time). Returns `null` when there is no such solution.
 *
 * Done in BigInt because part 2's prize coordinates are around 10^13 and
 * `prizeX * bY` is past the range where `number` is exact.
 */
export function solveMachine(machine: Machine): { aPresses: number; bPresses: number } | null {
  const { aX, aY, bX, bY, prizeX, prizeY } = machine;
  const A_X = BigInt(aX);
  const A_Y = BigInt(aY);
  const B_X = BigInt(bX);
  const B_Y = BigInt(bY);
  const P_X = BigInt(prizeX);
  const P_Y = BigInt(prizeY);

  const det = A_X * B_Y - A_Y * B_X;
  if (det === 0n) return null;

  const detX = P_X * B_Y - P_Y * B_X;
  const detY = A_X * P_Y - A_Y * P_X;
  if (detX % det !== 0n || detY % det !== 0n) return null;

  const aPresses = detX / det;
  const bPresses = detY / det;
  if (aPresses < 0n || bPresses < 0n) return null;
  return { aPresses: Number(aPresses), bPresses: Number(bPresses) };
}

/** What winning the machine costs: 3 tokens per A press, 1 per B press. */
export function machineCost(machine: Machine): number | null {
  const solution = solveMachine(machine);
  if (!solution) return null;
  return solution.aPresses * 3 + solution.bPresses;
}

/**
 * Part 1: total tokens to win every winnable machine. The puzzle says each
 * button is pressed at most 100 times, which the exact solution satisfies for
 * every prize within reach.
 */
export function part1(input: string): number {
  let total = 0;
  for (const machine of parseMachines(input)) {
    const cost = machineCost(machine);
    if (cost !== null) total += cost;
  }
  return total;
}

/** How far the unit conversion error moves the prize for part 2. */
export const PART2_OFFSET = 10_000_000_000_000;

/** Part 2: the prize coordinates are off by `PART2_OFFSET` in both axes. */
export function part2(input: string): number {
  let total = 0;
  for (const machine of parseMachines(input)) {
    const shifted: Machine = {
      ...machine,
      prizeX: machine.prizeX + PART2_OFFSET,
      prizeY: machine.prizeY + PART2_OFFSET,
    };
    const cost = machineCost(shifted);
    if (cost !== null) total += cost;
  }
  return total;
}

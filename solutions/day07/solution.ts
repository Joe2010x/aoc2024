import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 7,
  title: "Bridge Repair",
  url: "https://adventofcode.com/2024/day/7",
};

/** One calibration equation: a test value and the numbers to combine. */
export interface Equation {
  test: number;
  numbers: number[];
}

/** Parse `test: n n n` lines. */
export function parseEquations(input: string): Equation[] {
  const lines = normalize(input)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines.map((line) => {
    const match = /^(\d+):\s+(.+)$/.exec(line);
    if (!match) throw new Error(`cannot parse equation: ${JSON.stringify(line)}`);
    return {
      test: Number(match[1]),
      numbers: match[2].split(/\s+/).map(Number),
    };
  });
}

/** Which operators are allowed between the numbers. */
export interface OperatorSet {
  add: boolean;
  multiply: boolean;
  concatenate: boolean;
}

const PART1_OPERATORS: OperatorSet = { add: true, multiply: true, concatenate: false };
const PART2_OPERATORS: OperatorSet = { add: true, multiply: true, concatenate: true };

/**
 * Can the numbers be combined, left to right, to make the test value?
 *
 * The search walks the numbers in order and tries each enabled operator. All
 * numbers are positive, so every operation only makes the running total
 * bigger: once it passes the test value it can be abandoned. That pruning
 * keeps the exponential worst case cheap.
 */
export function isPossible(equation: Equation, operators: OperatorSet): boolean {
  const { test, numbers } = equation;
  if (numbers.length === 0) return false;

  const search = (index: number, total: number): boolean => {
    if (total > test) return false;
    if (index === numbers.length) return total === test;

    const next = numbers[index];
    if (operators.add && search(index + 1, total + next)) return true;
    if (operators.multiply && search(index + 1, total * next)) return true;
    if (operators.concatenate && search(index + 1, Number(`${total}${next}`))) return true;
    return false;
  };

  return search(1, numbers[0]);
}

/** Sum the test values of every equation that can be made true. */
export function calibrationTotal(input: string, operators: OperatorSet): number {
  let total = 0;
  for (const equation of parseEquations(input)) {
    if (isPossible(equation, operators)) total += equation.test;
  }
  return total;
}

/** Part 1: only `+` and `*` are available. */
export function part1(input: string): number {
  return calibrationTotal(input, PART1_OPERATORS);
}

/** Part 2: concatenation `||` joins two numbers as digits. */
export function part2(input: string): number {
  return calibrationTotal(input, PART2_OPERATORS);
}

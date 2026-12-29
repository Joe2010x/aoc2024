export const meta = {
  day: 3,
  title: "Mull It Over",
  url: "https://adventofcode.com/2024/day/3",
};

/** A real instruction: `mul(x,y)` (multiply), `do()` or `don't()` (toggle). */
export type Instruction =
  | { kind: "mul"; x: number; y: number }
  | { kind: "do" }
  | { kind: "dont" };

/**
 * One token of the corrupted program, matching only well-formed instructions.
 * Anything malformed (e.g. `mul(4*`, `mul ( 2 , 4 )`) simply does not match,
 * which is exactly the "ignore it" behaviour the puzzle asks for.
 */
const INSTRUCTION = /mul\((\d{1,3}),(\d{1,3})\)|do\(\)|don't\(\)/g;

/** Read the instruction stream from the corrupted memory, in order. */
export function parseInstructions(input: string): Instruction[] {
  const instructions: Instruction[] = [];
  for (const match of input.matchAll(INSTRUCTION)) {
    const text = match[0];
    if (text === "do()") {
      instructions.push({ kind: "do" });
    } else if (text === "don't()") {
      instructions.push({ kind: "dont" });
    } else {
      instructions.push({ kind: "mul", x: Number(match[1]), y: Number(match[2]) });
    }
  }
  return instructions;
}

/**
 * Run the instruction stream. Every `mul` is executed unless it sits between
 * a `don't()` and the next `do()`. Part 1 is the same walk with `respectToggles`
 * off, so both answers come from one pass.
 */
export function execute(instructions: Instruction[], respectToggles: boolean): number {
  let total = 0;
  let enabled = true;
  for (const instruction of instructions) {
    if (instruction.kind === "do") enabled = true;
    else if (instruction.kind === "dont") enabled = false;
    else if (!respectToggles || enabled) total += instruction.x * instruction.y;
  }
  return total;
}

/** Part 1: add up every uncorrupted multiplication. */
export function part1(input: string): number {
  return execute(parseInstructions(input), false);
}

/** Part 2: the same sum, honouring the `do()` / `don't()` switches. */
export function part2(input: string): number {
  return execute(parseInstructions(input), true);
}

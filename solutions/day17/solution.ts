import { normalize } from "../../lib/aoc.ts";

export const meta = {
  day: 17,
  title: "Chronospatial Computer",
  url: "https://adventofcode.com/2024/day/17",
};

/** The three registers and the program (a flat list of opcodes/operands). */
export interface Computer {
  a: bigint;
  b: bigint;
  c: bigint;
  program: number[];
}

/** Parse `Register A: n` lines, a blank line, then `Program: x,y,z`. */
export function parseComputer(input: string): Computer {
  const register = (name: string): bigint => {
    const match = new RegExp(`Register ${name}:\\s*(-?\\d+)`).exec(input);
    if (!match) throw new Error(`missing register ${name}`);
    return BigInt(match[1]);
  };
  const programMatch = /Program:\s*([\d,\s]+)/.exec(normalize(input));
  if (!programMatch) throw new Error("missing program");
  const program = programMatch[1].split(",").map((token) => Number(token.trim()));
  return { a: register("A"), b: register("B"), c: register("C"), program };
}

/** The value of a combo operand: 0-3 literal, 4=A, 5=B, 6=C. */
function combo(operand: number, a: bigint, b: bigint, c: bigint): bigint {
  if (operand <= 3) return BigInt(operand);
  if (operand === 4) return a;
  if (operand === 5) return b;
  if (operand === 6) return c;
  throw new Error(`reserved combo operand ${operand}`);
}

/** Run the program until it halts; returns the values `out` printed. */
export function run(computer: Computer): number[] {
  let { a, b, c } = computer;
  const { program } = computer;
  const output: number[] = [];
  let pointer = 0;

  while (pointer < program.length) {
    const opcode = program[pointer];
    const operand = program[pointer + 1];
    let jumped = false;

    switch (opcode) {
      case 0: // adv: A = A >> combo
        a = a >> combo(operand, a, b, c);
        break;
      case 1: // bxl: B = B xor literal
        b = b ^ BigInt(operand);
        break;
      case 2: // bst: B = combo & 7
        b = combo(operand, a, b, c) & 7n;
        break;
      case 3: // jnz: if A != 0, jump to the literal operand
        if (a !== 0n) {
          pointer = operand;
          jumped = true;
        }
        break;
      case 4: // bxc: B = B xor C (operand ignored)
        b = b ^ c;
        break;
      case 5: // out: print combo & 7
        output.push(Number(combo(operand, a, b, c) & 7n));
        break;
      case 6: // bdv: B = A >> combo
        b = a >> combo(operand, a, b, c);
        break;
      case 7: // cdv: C = A >> combo
        c = a >> combo(operand, a, b, c);
        break;
      default:
        throw new Error(`unknown opcode ${opcode}`);
    }

    if (!jumped) pointer += 2;
  }

  return output;
}

/** Output as the comma-joined string the puzzle asks for. */
export function runToString(computer: Computer): string {
  return run(computer).join(",");
}

/**
 * The smallest register A (with B and C zero) that makes the program output
 * itself. Built digit by digit from the lowest output position upwards:
 * the outputs produced from the high bits are already fixed by earlier
 * (higher) digits, so at each step we only have to look at the 8 children
 * `a * 8 + digit` and keep those whose output ends with the right suffix.
 */
export function smallestSelfPrintingA(program: number[]): bigint {
  const target = program.join(",");

  let candidates: bigint[] = [0n];
  for (let length = 1; length <= program.length; length += 1) {
    const next: bigint[] = [];
    const wantedSuffix = program.slice(program.length - length).join(",");

    for (const prefix of candidates) {
      for (let digit = 0n; digit < 8n; digit += 1n) {
        const a = prefix * 8n + digit;
        const output = run({ a, b: 0n, c: 0n, program }).join(",");
        if (output === wantedSuffix || output.endsWith(`,${wantedSuffix}`)) next.push(a);
      }
    }
    if (next.length === 0) throw new Error("no A reproduces the program");
    candidates = next;
  }

  candidates = candidates.filter((a) => run({ a, b: 0n, c: 0n, program }).join(",") === target);
  if (candidates.length === 0) throw new Error("no A reproduces the program");
  return candidates.reduce((best, a) => (a < best ? a : best));
}

/** Part 1: run the program and join the output with commas. */
export function part1(input: string): string {
  return runToString(parseComputer(input));
}

/** Part 2: the smallest A that makes the program output its own code. */
export function part2(input: string): bigint {
  const { program } = parseComputer(input);
  return smallestSelfPrintingA(program);
}

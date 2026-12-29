import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { parseComputer, part1, part2, run, runToString, smallestSelfPrintingA } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example parses registers and program", () => {
  const computer = parseComputer(example);
  assert.equal(computer.a, 729n);
  assert.equal(computer.b, 0n);
  assert.equal(computer.c, 0n);
  assert.deepEqual(computer.program, [0, 1, 5, 4, 3, 0]);
});

test("part 1 of the example is 4,6,3,5,6,3,5,2,1,0", () => {
  assert.equal(part1(example), "4,6,3,5,6,3,5,2,1,0");
});

test("the puzzle text's single-instruction examples hold", () => {
  // C=9, program 2,6 sets B to 1.
  const c9 = run({ a: 0n, b: 0n, c: 9n, program: [2, 6] });
  assert.deepEqual(c9, []);
  // Verify via the register effect: run `2,6` then `5,5` (out B).
  assert.equal(
    runToString({ a: 0n, b: 0n, c: 9n, program: [2, 6, 5, 5] }),
    "1",
  );
  // A=10, program 5,0,5,1,5,4 outputs 0,1,2.
  assert.equal(runToString({ a: 10n, b: 0n, c: 0n, program: [5, 0, 5, 1, 5, 4] }), "0,1,2");
  // B=29, program 1,7 sets B to 26 (26 & 7 = 2 when printed).
  assert.equal(runToString({ a: 0n, b: 29n, c: 0n, program: [1, 7, 5, 5] }), "2");
  // B=2024, C=43690, program 4,0 sets B to 44354 (44354 & 7 = 2).
  assert.equal(runToString({ a: 0n, b: 2024n, c: 43690n, program: [4, 0, 5, 5] }), "2");
  // A=2024, program 0,1,5,4,3,0 outputs 4,2,5,6,7,7,7,7,3,1,0 and leaves A=0.
  assert.equal(
    runToString({ a: 2024n, b: 0n, c: 0n, program: [0, 1, 5, 4, 3, 0] }),
    "4,2,5,6,7,7,7,7,3,1,0",
  );
});

test("output is a list of numbers, joined with commas", () => {
  assert.deepEqual(run({ a: 10n, b: 0n, c: 0n, program: [5, 0, 5, 1, 5, 4] }), [0, 1, 2]);
});

test("a program with a jnz loop terminates when A hits 0", () => {
  // 0,3: A >>= 3; 3,0 loops back until A is 0; 5,4 outputs A (0 by then).
  assert.deepEqual(run({ a: 1n, b: 0n, c: 0n, program: [0, 3, 3, 0, 5, 4] }), [0]);
});

/**
 * A program that really does print its own code for a suitable A. This is the
 * shape of the part 2 puzzle (the first example has no self-printing A).
 */
const selfPrintingProgram = [0, 3, 5, 4, 3, 0];

test("part 2 finds the smallest A that prints the program itself", () => {
  const a = smallestSelfPrintingA(selfPrintingProgram);
  assert.equal(a, 117440n);
  assert.equal(runToString({ a, b: 0n, c: 0n, program: selfPrintingProgram }), selfPrintingProgram.join(","));
});

test("no smaller A reproduces that program", () => {
  for (let candidate = 0n; candidate < 117440n; candidate += 1n) {
    const output = runToString({ a: candidate, b: 0n, c: 0n, program: selfPrintingProgram });
    assert.notEqual(output, selfPrintingProgram.join(","));
  }
});

test("part 2 reads the program from the input", () => {
  const programText = selfPrintingProgram.join(",");
  const input = `Register A: 0\nRegister B: 0\nRegister C: 0\n\nProgram: ${programText}\n`;
  assert.equal(part2(input), 117440n);
});

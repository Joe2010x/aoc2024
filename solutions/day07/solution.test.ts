import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { isPossible, parseEquations, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

const PART1 = { add: true, multiply: true, concatenate: false };
const PART2 = { add: true, multiply: true, concatenate: true };

test("the example parses nine equations", () => {
  const equations = parseEquations(example);
  assert.equal(equations.length, 9);
  assert.deepEqual(equations[0], { test: 190, numbers: [10, 19] });
  assert.deepEqual(equations[8], { test: 292, numbers: [11, 6, 16, 20] });
});

test("equations are classified as the puzzle text explains", () => {
  const equations = parseEquations(example);
  assert.deepEqual(
    equations.map((equation) => isPossible(equation, PART1)),
    [true, true, false, false, false, false, false, false, true],
  );
});

test("part 1 of the example is 3749", () => {
  assert.equal(part1(example), 3749);
});

test("concatenation joins digits in order", () => {
  assert.equal(isPossible({ test: 156, numbers: [15, 6] }, PART2), true);
  assert.equal(isPossible({ test: 156, numbers: [15, 6] }, PART1), false);
  assert.equal(isPossible({ test: 7290, numbers: [6, 8, 6, 15] }, PART2), true);
  assert.equal(isPossible({ test: 1234, numbers: [12, 34] }, PART2), true);
});

test("part 2 of the example is 11387", () => {
  assert.equal(part2(example), 11387);
});

test("a single number equation is true only for that number", () => {
  assert.equal(isPossible({ test: 5, numbers: [5] }, PART1), true);
  assert.equal(isPossible({ test: 6, numbers: [5] }, PART1), false);
});

test("malformed equations are rejected", () => {
  assert.throws(() => parseEquations("190 10 19"), /cannot parse equation/);
  assert.throws(() => parseEquations("abc: 1 2"), /cannot parse equation/);
});

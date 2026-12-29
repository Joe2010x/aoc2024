import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { blinkAll, blinkStone, countAfter, parseStones, part1, part2, stoneCount } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example starts with the stones 125 and 17", () => {
  assert.deepEqual(parseStones(example), [125, 17]);
});

test("individual stones blink as documented", () => {
  assert.deepEqual(blinkStone(0), [1]);
  assert.deepEqual(blinkStone(1), [2024]);
  assert.deepEqual(blinkStone(10), [1, 0]);
  assert.deepEqual(blinkStone(99), [9, 9]);
  assert.deepEqual(blinkStone(999), [2021976]);
  assert.deepEqual(blinkStone(1000), [10, 0]);
});

test("the 0 1 10 99 999 example blinks once to 1 2024 1 0 9 9 2021976", () => {
  assert.deepEqual(blinkAll([0, 1, 10, 99, 999], 1), [1, 2024, 1, 0, 9, 9, 2021976]);
});

test("the 125 17 example matches the documented blink trace", () => {
  assert.deepEqual(blinkAll([125, 17], 1), [253000, 1, 7]);
  assert.deepEqual(blinkAll([125, 17], 2), [253, 0, 2024, 14168]);
  assert.equal(blinkAll([125, 17], 6).length, 22);
});

test("part 1 of the example is 55312", () => {
  assert.equal(part1(example), 55312);
});

test("memoised counting agrees with the literal simulation", () => {
  for (const times of [0, 1, 2, 5, 6, 10]) {
    assert.equal(stoneCount(parseStones(example), times), blinkAll([125, 17], times).length);
  }
});

test("countAfter memoises repeated values", () => {
  const memo = new Map<string, number>();
  assert.equal(countAfter(2024, 3, memo), blinkAll([2024], 3).length);
  assert.equal(countAfter(2024, 3, memo), blinkAll([2024], 3).length);
  assert.equal(memo.get("2024:3"), blinkAll([2024], 3).length);
});

test("part 2 on the example is beyond literal simulation but still a number", () => {
  const total = part2(example);
  assert.equal(Number.isFinite(total), true);
  assert.ok(total > 55312);
});

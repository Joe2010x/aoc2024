import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { countWays, parseOnsen, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example has 8 patterns and 8 designs", () => {
  const { patterns, designs } = parseOnsen(example);
  assert.equal(patterns.length, 8);
  assert.equal(designs.length, 8);
  assert.equal(patterns[0], "r");
  assert.equal(patterns[7], "br");
  assert.equal(designs[0], "brwrr");
});

test("the designs are possible or impossible as the puzzle text explains", () => {
  const { patterns, designs } = parseOnsen(example);
  assert.deepEqual(
    designs.map((design) => countWays(design, patterns) > 0n),
    [true, true, true, true, false, true, true, false],
  );
});

test("part 1 of the example is 6", () => {
  assert.equal(part1(example), 6);
});

test("countWays counts every distinct tiling", () => {
  // brwrr: br+wr+r and b+r+r+wr+r ... count them via DP.
  const { patterns } = parseOnsen(example);
  assert.equal(countWays("brwrr", patterns), 2n);
  assert.equal(countWays("bggr", patterns), 1n);
  assert.equal(countWays("gbbr", patterns), 4n);
  assert.equal(countWays("rrbgbr", patterns), 6n);
  assert.equal(countWays("bwurrg", patterns), 1n);
  assert.equal(countWays("brgr", patterns), 2n);
});

test("part 2 of the example is 16", () => {
  assert.equal(part2(example), 16n);
});

test("an empty design has exactly one layout (use no towels)", () => {
  assert.equal(countWays("", ["r"]), 1n);
});

test("designs are built left to right only", () => {
  // `rw` cannot be built from `wr` alone.
  assert.equal(countWays("rw", ["wr"]), 0n);
});


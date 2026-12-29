import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  DIRECTIONAL_KEYPAD,
  NUMERIC_KEYPAD,
  buildKeypad,
  codeCost,
  numericPart,
  parseCodes,
  part1,
  part2,
  shortestMoves,
} from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example lists the five documented codes", () => {
  assert.deepEqual(parseCodes(example), ["029A", "980A", "179A", "456A", "379A"]);
});

test("numeric parts drop the trailing A and leading zeroes", () => {
  assert.equal(numericPart("029A"), 29);
  assert.equal(numericPart("980A"), 980);
  assert.equal(numericPart("000A"), 0);
});

test("shortestMoves never crosses the keypad gap", () => {
  const numeric = buildKeypad(NUMERIC_KEYPAD);
  // 7 is at the top left, 0 at the bottom next to the gap. Going down first
  // would land on the gap, so only right-then-down is legal.
  assert.deepEqual(shortestMoves(numeric, "7", "0"), [">vvv"]);
  const directional = buildKeypad(DIRECTIONAL_KEYPAD);
  // From ^ to <: only the path that stays on the keypad is legal.
  assert.deepEqual(shortestMoves(directional, "^", "<"), ["v<"]);
});

test("029A costs 68 presses with two robots", () => {
  assert.equal(codeCost("029A", 2), 68);
});

test("part 1 of the example is 126384", () => {
  assert.equal(part1(example), 126384);
});

test("a lone A press costs one press per robot layer", () => {
  // Typing just A: the door arm is already pointing at A; each robot layer
  // needs one A press to tell the layer below to press A.
  assert.equal(codeCost("A", 0), 1);
  assert.equal(codeCost("A", 1), 1);
  assert.equal(codeCost("A", 2), 1);
});

test("part 2 on the example is 154115708116294", () => {
  assert.equal(part2(example), 154115708116294);
});

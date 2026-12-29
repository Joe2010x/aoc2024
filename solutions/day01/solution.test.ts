import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { countIds, parseLists, part1, part2, similarityScore, totalDistance } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example parses into two sorted lists", () => {
  const lists = parseLists(example);
  assert.deepEqual(lists.left, [1, 2, 3, 3, 3, 4]);
  assert.deepEqual(lists.right, [3, 3, 3, 4, 5, 9]);
});

test("total distance pairs sorted lists and sums the gaps", () => {
  assert.equal(totalDistance(parseLists(example)), 11);
});

test("part 1 of the example is 11", () => {
  assert.equal(part1(example), 11);
});

test("countIds counts repeats", () => {
  const counts = countIds([3, 4, 2, 1, 3, 3]);
  assert.equal(counts.get(3), 3);
  assert.equal(counts.get(4), 1);
  assert.equal(counts.has(9), false);
});

test("similarity score multiplies each left ID by its right-list count", () => {
  assert.equal(similarityScore(parseLists(example)), 31);
});

test("part 2 of the example is 31", () => {
  assert.equal(part2(example), 31);
});

test("part 1 tolerates CRLF and blank lines", () => {
  // left [1, 2] vs right [2, 5] -> |1-2| + |2-5| = 4
  assert.equal(part1("1   2\r\n\r\n2   5\r\n"), 4);
  assert.equal(part1("1   2\n2   5"), 4);
});

test("malformed location pairs are rejected", () => {
  assert.throws(() => parseLists("3"), /cannot parse location pair/);
  assert.throws(() => parseLists("a b"), /cannot parse location pair/);
});

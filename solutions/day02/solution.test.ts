import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { isSafeReport, isSafeWithDampener, parseReports, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example holds six reports of five levels", () => {
  const reports = parseReports(example);
  assert.equal(reports.length, 6);
  assert.deepEqual(reports[0], [7, 6, 4, 2, 1]);
  assert.deepEqual(reports[5], [1, 3, 6, 7, 9]);
});

test("reports are classified exactly as the puzzle text explains", () => {
  assert.equal(isSafeReport([7, 6, 4, 2, 1]), true);
  assert.equal(isSafeReport([1, 2, 7, 8, 9]), false);
  assert.equal(isSafeReport([9, 7, 6, 2, 1]), false);
  assert.equal(isSafeReport([1, 3, 2, 4, 5]), false);
  assert.equal(isSafeReport([8, 6, 4, 4, 1]), false);
  assert.equal(isSafeReport([1, 3, 6, 7, 9]), true);
});

test("part 1 of the example is 2", () => {
  assert.equal(part1(example), 2);
});

test("the dampener can rescue a report by dropping one level", () => {
  assert.equal(isSafeWithDampener([1, 3, 2, 4, 5]), true);
  assert.equal(isSafeWithDampener([8, 6, 4, 4, 1]), true);
  assert.equal(isSafeWithDampener([1, 2, 7, 8, 9]), false);
  assert.equal(isSafeWithDampener([9, 7, 6, 2, 1]), false);
});

test("part 2 of the example is 4", () => {
  assert.equal(part2(example), 4);
});

test("a level jumping by 0 or 4 is never safe", () => {
  assert.equal(isSafeReport([1, 1]), false);
  assert.equal(isSafeReport([1, 5]), false);
  assert.equal(isSafeReport([5, 1]), false);
  assert.equal(isSafeReport([1, 4]), true);
});

test("part 1 tolerates CRLF and blank lines", () => {
  assert.equal(part1("1 2 3\r\n\r\n3 2 1\r\n"), 2);
});

test("malformed levels are rejected", () => {
  assert.throws(() => parseReports("1 2 x"), /not a level/);
  assert.throws(() => parseReports("1 2 3.5"), /not a level/);
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { countMasCrosses, countXmas, hasMasCross, parseGrid, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example grid is ten rows of ten letters", () => {
  const grid = parseGrid(example);
  assert.equal(grid.length, 10);
  assert.equal(grid[0].join(""), "MMMSXXMASM");
  assert.equal(grid[9].join(""), "MXMXAXMASX");
});

test("part 1 of the example is 18", () => {
  assert.equal(part1(example), 18);
});

test("XMAS is found in all eight directions", () => {
  assert.equal(part1("XMAS"), 1);
  assert.equal(part1("SAMX"), 1);
  assert.equal(part1("X\nM\nA\nS"), 1);
  assert.equal(part1("S\nA\nM\nX"), 1);
  assert.equal(part1("X...\n.M..\n..A.\n...S"), 1);
  assert.equal(part1("...S\n..A.\n.M..\nX..."), 1);
});

test("overlapping occurrences are counted separately", () => {
  // "XMASAMX" has XMAS at the start and again read backwards from the final X.
  assert.equal(part1("XMASAMX"), 2);
  assert.equal(part1("XMASSAMX"), 2);
});

test("an X-shaped MAS cross is centred on an A", () => {
  const cross = parseGrid("M.S\n.A.\nM.S");
  assert.equal(hasMasCross(cross, 1, 1), true);
  const mirrored = parseGrid("S.M\n.A.\nS.M");
  assert.equal(hasMasCross(mirrored, 1, 1), true);
  const notCross = parseGrid("M.M\n.A.\nM.M");
  assert.equal(hasMasCross(notCross, 1, 1), false);
});

test("part 2 of the example is 9", () => {
  assert.equal(part2(example), 9);
});

test("countMasCrosses needs both diagonals to be MAS", () => {
  assert.equal(countMasCrosses(parseGrid("M.S\n.A.\nM.S")), 1);
  assert.equal(countMasCrosses(parseGrid("S.M\n.A.\nS.M")), 1);
  assert.equal(countMasCrosses(parseGrid("M.M\n.A.\nM.M")), 0);
});

test("countXmas on the example equals 18 via the lower-level helper", () => {
  assert.equal(countXmas(parseGrid(example)), 18);
});

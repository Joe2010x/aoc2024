import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { findRegions, parseGarden, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

const firstExample = "AAAA\nBBCD\nBBCC\nEEEC";
const secondExample = "OOOOO\nOXOXO\nOOOOO\nOXOXO\nOOOOO";

test("the example garden is 10x10", () => {
  const map = parseGarden(example);
  assert.equal(map.width, 10);
  assert.equal(map.height, 10);
});

test("the first tiny example has the documented regions", () => {
  const regions = findRegions(parseGarden(firstExample));
  const summary = regions.map((region) => [region.plant, region.area, region.perimeter]);
  assert.deepEqual(summary, [
    ["A", 4, 10],
    ["B", 4, 8],
    ["C", 4, 10],
    ["D", 1, 4],
    ["E", 3, 8],
  ]);
});

test("part 1 of the first tiny example is 140", () => {
  assert.equal(part1(firstExample), 140);
});

test("the nested-X example has five regions and a price of 772", () => {
  assert.equal(findRegions(parseGarden(secondExample)).length, 5);
  assert.equal(part1(secondExample), 772);
});

test("part 1 of the larger example is 1930", () => {
  assert.equal(part1(example), 1930);
});

test("side counts match the documented part 2 examples", () => {
  assert.equal(part2(firstExample), 80);
  assert.equal(part2(secondExample), 436);
  assert.equal(part2(example), 1206);
});

test("a single plot has one side per edge", () => {
  const regions = findRegions(parseGarden("A"));
  assert.deepEqual(regions, [{ plant: "A", area: 1, perimeter: 4, sides: 4 }]);
});

test("a rectangle keeps four sides regardless of size", () => {
  const regions = findRegions(parseGarden("AAAA\nAAAA\nAAAA"));
  assert.equal(regions.length, 1);
  assert.equal(regions[0].sides, 4);
  assert.equal(regions[0].perimeter, 14);
});

test("a diagonal touch does not join regions", () => {
  const regions = findRegions(parseGarden("AB\nBA"));
  assert.equal(regions.length, 4);
});

test("part 1 and part 2 tolerate CRLF", () => {
  // 2x2 block of A: area 4, perimeter 8 -> 32; sides 4 -> 16.
  assert.equal(part1("AA\r\nAA\r\n"), 32);
  assert.equal(part2("AA\r\nAA\r\n"), 16);
});

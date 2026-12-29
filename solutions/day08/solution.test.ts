import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { antinodes, parseMap, part1, part2 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example map is 12x12 with two frequencies", () => {
  const map = parseMap(example);
  assert.equal(map.width, 12);
  assert.equal(map.height, 12);
  assert.equal(map.antennas.size, 2);
  assert.equal(map.antennas.get("0")?.length, 4);
  assert.equal(map.antennas.get("A")?.length, 3);
});

test("part 1 of the example is 14", () => {
  assert.equal(part1(example), 14);
});

test("part 2 of the example is 34", () => {
  assert.equal(part2(example), 34);
});

test("two antennas produce two antinodes at double spacing", () => {
  // a at (1,1), b at (2,3): antinode (2a-b) = (0,-1) is off-map, the other is (3,5).
  assert.equal(part1("......\n.a....\n...a..\n......"), 1);
  // Wider map so both antinodes land inside.
  assert.equal(part1("........\n..a.....\n....a...\n........"), 2);
});

test("antinodes can land on another antenna's cell", () => {
  // a at (1,2) and (2,2) create antinodes at (0,2) and (3,2); a `c` sits on (0,2).
  const map = parseMap("..c...\n..a...\n..a...\n......");
  const points = antinodes(map, false);
  assert.equal(points.has(0 * 10000 + 2), true);
  assert.equal(points.has(3 * 10000 + 2), true);
});

test("every antenna gets an antinode in repeat mode", () => {
  // a at (1,1) and (3,2): the whole line through them, in bounds, is (1,1) and (3,2)
  // when the next steps fall off the 4x4 map.
  const map = parseMap("....\n.a..\n....\n..a.");
  const line = antinodes(map, true);
  assert.equal(line.has(1 * 10000 + 1), true);
  assert.equal(line.has(3 * 10000 + 2), true);
});

test("a lone antenna creates no antinodes", () => {
  assert.equal(part1("...\n.A.\n..."), 0);
  assert.equal(part2("...\n.A.\n..."), 0);
});

test("different frequencies never interact", () => {
  assert.equal(part1("a.......\n........\n.......b"), 0);
});

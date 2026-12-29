import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { explore, parseMap, part1, part2, trailheads } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the larger example is 8x8 with 9 trailheads", () => {
  const map = parseMap(example);
  assert.equal(map.width, 8);
  assert.equal(map.height, 8);
  assert.equal(trailheads(map).length, 9);
});

test("the trailheads score 5, 6, 5, 3, 1, 3, 5, 3, 5 in reading order", () => {
  const map = parseMap(example);
  const scores = trailheads(map).map((cell) => explore(map, cell).peaks.size);
  assert.deepEqual(scores, [5, 6, 5, 3, 1, 3, 5, 3, 5]);
});

test("part 1 of the example is 36", () => {
  assert.equal(part1(example), 36);
});

test("part 2 of the example is 81", () => {
  assert.equal(part2(example), 81);
});

test("a trailhead with no route to a 9 scores zero", () => {
  assert.equal(part1("999\n909\n999"), 0);
  assert.equal(part2("999\n909\n999"), 0);
});

test("a single straight trail scores 1 for both parts", () => {
  const map = "0123456789";
  assert.equal(part1(map), 1);
  assert.equal(part2(map), 1);
});

test("two different trails to the same 9 count once in part 1, twice in part 2", () => {
  // 0 at (0,0) can step right to 1 at (0,1) or down to 1 at (1,0); both lead
  // to the 2 at (1,1), and the rest of the map is a single stair up to 9.
  const map = ["01", "12", "33", "44", "55", "66", "77", "88", "99"].join("\n");
  assert.equal(part1(map), 1);
  assert.equal(part2(map), 2);
});

test("malformed heights are rejected", () => {
  assert.throws(() => parseMap("01x"), /not a height/);
  assert.throws(() => parseMap("789\n90a"), /not a height/);
});

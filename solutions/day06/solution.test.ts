import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { parseMap, part1, part2, walk } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example map is 10x10 with the guard at row 6, col 4 facing up", () => {
  const map = parseMap(example);
  assert.equal(map.width, 10);
  assert.equal(map.height, 10);
  assert.deepEqual(map.start, { row: 6, col: 4 });
  assert.equal(map.startDirection, 0);
  assert.equal(map.obstacles.size, 8);
});

test("the walk on the example visits 41 distinct positions and does not loop", () => {
  const result = walk(parseMap(example));
  assert.equal(result.visited.size, 41);
  assert.equal(result.looped, false);
});

test("part 1 of the example is 41", () => {
  assert.equal(part1(example), 41);
});

test("part 2 of the example is 6", () => {
  assert.equal(part2(example), 6);
});

test("an extra obstacle that traps the guard is detected as a loop", () => {
  // On the example map, putting an obstacle at row 6, col 3 sends the guard
  // into a cycle instead of letting her walk off the map.
  const map = parseMap(example);
  const result = walk(map, 6 * map.width + 3);
  assert.equal(result.looped, true);
  // Without the extra obstacle the same map is a clean walk out.
  assert.equal(walk(map).looped, false);
});

test("a guard that walks straight off the map does not loop", () => {
  const map = parseMap("^.\n..");
  const result = walk(map);
  assert.equal(result.looped, false);
  assert.equal(result.visited.size, 1);
});

test("maps without a guard are rejected and CRLF is tolerated", () => {
  assert.throws(() => parseMap("...\n..."), /no guard marker/);
  assert.equal(part1("^.\r\n..\r\n"), 1);
});

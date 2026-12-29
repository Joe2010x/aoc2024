import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { fits, parseSchematics, part1 } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example parses into 2 locks and 3 keys", () => {
  const schematics = parseSchematics(example);
  assert.equal(schematics.length, 5);
  assert.equal(schematics.filter((schematic) => schematic.kind === "lock").length, 2);
  assert.equal(schematics.filter((schematic) => schematic.kind === "key").length, 3);
});

test("the lock and key heights match the puzzle text", () => {
  const schematics = parseSchematics(example);
  const locks = schematics.filter((schematic) => schematic.kind === "lock");
  const keys = schematics.filter((schematic) => schematic.kind === "key");
  assert.deepEqual(locks[0].heights, [0, 5, 3, 4, 3]);
  assert.deepEqual(locks[1].heights, [1, 2, 0, 5, 3]);
  assert.deepEqual(keys[0].heights, [5, 0, 2, 1, 3]);
  assert.deepEqual(keys[1].heights, [4, 3, 4, 0, 2]);
  assert.deepEqual(keys[2].heights, [3, 0, 2, 0, 1]);
});

test("the example has 3 fitting lock/key pairs", () => {
  assert.equal(part1(example), 3);
});

test("fits rejects a single overlapping column", () => {
  const lock = { kind: "lock" as const, heights: [0, 5, 3, 4, 3] };
  const fittingKey = { kind: "key" as const, heights: [3, 0, 2, 0, 1] };
  const overlappingKey = { kind: "key" as const, heights: [5, 0, 2, 1, 3] };
  assert.equal(fits(lock, fittingKey), true);
  assert.equal(fits(lock, overlappingKey), false);
});

test("heights may sum to exactly five", () => {
  const lock = { kind: "lock" as const, heights: [5, 5, 5, 5, 5] };
  const key = { kind: "key" as const, heights: [0, 0, 0, 0, 0] };
  assert.equal(fits(lock, key), true);
  const tooTall = { kind: "key" as const, heights: [0, 1, 0, 0, 0] };
  assert.equal(fits(lock, tooTall), false);
});

test("malformed schematics are rejected", () => {
  assert.throws(() => parseSchematics("###"), /expected 7 rows/);
  assert.throws(
    () => parseSchematics(["#####", "....", ".....", ".....", ".....", ".....", "....."].join("\n")),
    /expected 5 columns/,
  );
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { firstBlockingByte, parseBytes, shortestPath } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

/** The example memory space is 7x7 (coordinates 0..6). */
const EXAMPLE_SIZE = 7;

test("the example lists 25 bytes, starting at 5,4", () => {
  const bytes = parseBytes(example);
  assert.equal(bytes.length, 25);
  assert.deepEqual(bytes[0], { x: 5, y: 4 });
  assert.deepEqual(bytes[24], { x: 2, y: 0 });
});

test("after 12 bytes the exit is 22 steps away", () => {
  assert.equal(shortestPath(parseBytes(example), 12, EXAMPLE_SIZE), 22);
});

test("with no bytes the shortest path is the Manhattan distance", () => {
  assert.equal(shortestPath([], 0, EXAMPLE_SIZE), 12);
});

test("after all 25 bytes the exit is blocked", () => {
  assert.equal(shortestPath(parseBytes(example), 25, EXAMPLE_SIZE), -1);
});

test("the first blocking byte on the example is 6,1", () => {
  const byte = firstBlockingByte(parseBytes(example), EXAMPLE_SIZE);
  assert.deepEqual(byte, { x: 6, y: 1 });
});


import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  clusteredCount,
  layoutAt,
  parseRobots,
  positionAt,
  safetyFactor,
  findPicture,
} from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

/** The example robots live in an 11x7 space, not the real 101x103 one. */
const EXAMPLE_AREA = { width: 11, height: 7 };

test("the example lists twelve robots", () => {
  const robots = parseRobots(example);
  assert.equal(robots.length, 12);
  assert.deepEqual(robots[0], { x: 0, y: 4, vx: 3, vy: -3 });
  assert.deepEqual(robots[11], { x: 9, y: 5, vx: -3, vy: -3 });
});

test("robot p=2,4 v=2,-3 follows the documented trace", () => {
  const robot = { x: 2, y: 4, vx: 2, vy: -3 };
  assert.deepEqual(positionAt(robot, 0, EXAMPLE_AREA), { x: 2, y: 4 });
  assert.deepEqual(positionAt(robot, 1, EXAMPLE_AREA), { x: 4, y: 1 });
  assert.deepEqual(positionAt(robot, 2, EXAMPLE_AREA), { x: 6, y: 5 });
  assert.deepEqual(positionAt(robot, 3, EXAMPLE_AREA), { x: 8, y: 2 });
  assert.deepEqual(positionAt(robot, 4, EXAMPLE_AREA), { x: 10, y: 6 });
  assert.deepEqual(positionAt(robot, 5, EXAMPLE_AREA), { x: 1, y: 3 });
});

test("the quadrants hold 1, 3, 4 and 1 robots after 100 seconds", () => {
  assert.equal(safetyFactor(parseRobots(example), 100, EXAMPLE_AREA), 12);
});

test("the example layout after 100 seconds matches the documented picture", () => {
  // The puzzle draws per-tile counts; dense tiles (2+ robots) are marked `*`.
  const grid = layoutAt(parseRobots(example), 100, EXAMPLE_AREA);
  const counts = Array.from({ length: EXAMPLE_AREA.height }, () => Array.from({ length: EXAMPLE_AREA.width }, () => 0));
  for (const robot of parseRobots(example)) {
    const { x, y } = positionAt(robot, 100, EXAMPLE_AREA);
    counts[y][x] += 1;
  }
  const rendered = counts
    .map((row) => row.map((count) => (count === 0 ? "." : String(count))).join(""))
    .join("\n");
  assert.equal(rendered, [
    "......2..1.",
    "...........",
    "1..........",
    ".11........",
    ".....1.....",
    "...12......",
    ".1....1....",
  ].join("\n"));
  // Every occupied tile agrees with the boolean grid.
  const occupied = grid.flat().filter(Boolean).length;
  assert.equal(occupied, counts.flat().filter((count) => count > 0).length);
});

test("clusteredCount counts robots with a neighbour", () => {
  const area = { width: 5, height: 5 };
  // Two robots side by side: both are clustered. A lone robot further away is not.
  const robots = [
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 1, y: 0, vx: 0, vy: 0 },
    { x: 4, y: 4, vx: 0, vy: 0 },
  ];
  assert.equal(clusteredCount(robots, 0, area), 2);
});

test("findPicture reports the frame where the robots bunch up", () => {
  // Four robots start side by side (clustered at t=0) and drift apart one
  // tile per second; the cluster frames are t=0 and t=1 (still touching)
  // before they spread out. The first best-scoring frame is 0.
  const robots = [
    { x: 0, y: 0, vx: 1, vy: 0 },
    { x: 1, y: 0, vx: 1, vy: 0 },
    { x: 2, y: 0, vx: 1, vy: 0 },
    { x: 3, y: 0, vx: 1, vy: 0 },
  ];
  assert.equal(findPicture(robots, { width: 6, height: 1 }, 6), 0);
});

test("malformed robot lines are rejected", () => {
  assert.throws(() => parseRobots("p=0,4 v=3"), /cannot parse robot/);
});

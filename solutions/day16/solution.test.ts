import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { bestScore, dijkstra, parseMaze, part1, part2, stateKey, tilesOnBestPaths } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

const secondExample = [
  "#################",
  "#...#...#...#..E#",
  "#.#.#.#.#.#.#.#.#",
  "#.#.#.#...#...#.#",
  "#.#.#.#.###.#.#.#",
  "#...#.#.#.....#.#",
  "#.#.#.#.#.#####.#",
  "#.#...#.#.#.....#",
  "#.#.#####.#.###.#",
  "#.#.#.......#...#",
  "#.#.###.#####.###",
  "#.#.#...#.....#.#",
  "#.#.#.#####.###.#",
  "#.#.#.........#.#",
  "#.#.#.#########.#",
  "#S#.............#",
  "#################",
].join("\n");

test("the example maze is 15x15 with S and E located", () => {
  const maze = parseMaze(example);
  assert.equal(maze.width, 15);
  assert.equal(maze.height, 15);
  assert.deepEqual(maze.start, { row: 13, col: 1 });
  assert.deepEqual(maze.end, { row: 1, col: 13 });
});

test("part 1 of the first example is 7036", () => {
  assert.equal(part1(example), 7036);
});

test("part 2 of the first example is 45", () => {
  assert.equal(part2(example), 45);
});

test("the second example scores 11048 and has 64 best-path tiles", () => {
  assert.equal(part1(secondExample), 11048);
  assert.equal(part2(secondExample), 64);
});

test("the start state is free and turning costs 1000", () => {
  const maze = parseMaze("#####\n#S.E#\n#####");
  const distances = dijkstra(maze, [{ ...maze.start, facing: 1 }], false);
  assert.equal(distances.get(stateKey({ ...maze.start, facing: 1 })), 0);
  assert.equal(distances.get(stateKey({ ...maze.start, facing: 0 })), 1000);
  assert.equal(distances.get(stateKey({ ...maze.start, facing: 2 })), 1000);
  assert.equal(distances.get(stateKey({ ...maze.start, facing: 3 })), 2000);
});

test("a straight walk east costs one per step", () => {
  // S at (1,1), E at (1,3): two steps east, no turns.
  assert.equal(part1("#####\n#S.E#\n#####"), 2);
  assert.equal(part2("#####\n#S.E#\n#####"), 3);
});

test("the best-path tiles include only tiles on optimal routes", () => {
  const tiles = tilesOnBestPaths(parseMaze(example));
  assert.equal(tiles.size, 45);
  assert.equal(tiles.has("13,1"), true);
  assert.equal(tiles.has("1,13"), true);
});

test("mazes without S or E are rejected", () => {
  assert.throws(() => parseMaze("###\n#.#\n###"), /needs both an S and an E/);
});

test("bestScore agrees with part1", () => {
  assert.equal(bestScore(parseMaze(example)), part1(example));
});

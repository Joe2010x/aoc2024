import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  findRobot,
  gpsSmall,
  gpsWide,
  parsePuzzle,
  part1,
  part2,
  runSmall,
  runWide,
  widen,
} from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

const render = (warehouse: string[][]): string => warehouse.map((row) => row.join("")).join("\n");

test("the small example parses into an 8x8 warehouse and 15 moves", () => {
  const { warehouse, moves } = parsePuzzle(example);
  assert.equal(warehouse.length, 8);
  assert.equal(warehouse[0].length, 8);
  assert.equal(moves, "<^^>>>vv<v>>v<<");
  assert.deepEqual(findRobot(warehouse), { row: 2, col: 2 });
});

test("running the moves leaves the documented final warehouse", () => {
  const { warehouse, moves } = parsePuzzle(example);
  assert.equal(
    render(runSmall(warehouse, moves)),
    [
      "########",
      "#....OO#",
      "##.....#",
      "#.....O#",
      "#.#O@..#",
      "#...O..#",
      "#...O..#",
      "########",
    ].join("\n"),
  );
  assert.equal(part1(example), 2028);
});

test("widen doubles every cell into two", () => {
  const widened = widen([
    ["#", "#", "#"],
    ["#", "@", "#"],
    ["#", "O", "#"],
    ["#", "#", "#"],
  ]);
  assert.deepEqual(widened.map((row) => row.join("")), ["######", "##@.##", "##[]##", "######"]);
  assert.equal(widened[0].length, 6);
});

test("gpsSmall sums 100*row + col over the boxes", () => {
  assert.equal(gpsSmall([["#", "#"], ["#", "O"]]), 101);
  assert.equal(gpsSmall([["#", "O"], ["#", "#"]]), 1);
});

test("gpsWide uses the left half of each box", () => {
  assert.equal(gpsWide([["[", "]"]]), 0);
  assert.equal(gpsWide([[".", "[", "]"]]), 1);
});

test("part 2 on the small example produces a stable GPS sum", () => {
  // The puzzle text only prints the part 1 answer (2028) for this example;
  // part 2's answer sits on the unlocked second page, so this pins the value
  // our (independently cross-checked) wide simulation produces.
  assert.equal(part2(example), 1751);
});

/** The larger example from the puzzle text (10x10 map, 70 lines of moves). */
const largeExample = [
  "##########",
  "#..O..O.O#",
  "#......O.#",
  "#.OO..O.O#",
  "#..O@..O.#",
  "#O#..O...#",
  "#O..O..O.#",
  "#.OO.O.OO#",
  "#....O...#",
  "##########",
  "",
  "<vv>^<v^>v>^vv^v>v<>v^v<v<^vv<<<^><<><>>v<vvv<>^v^>^<<<><<v<<<v^vv^v>^",
  "vvv<<^>^v^^><<>>><>^<<><^vv^^<>vvv<>><^^v>^>vv<>v<<<<v<^v>^<^^>>>^<v<v",
  "><>vv>v^v^<>><>>>><^^>vv>v<^^^>>v^v^<^^>v^^>v^<^v>v<>>v^v^<v>v^^<^^vv<",
  "<<v<^>>^^^^>>>v^<>vvv^><v<<<>^^^vv^<vvv>^>v<^^^^v<>^>vvvv><>>v^<<^^^^^",
  "^><^><>>><>^^<<^^v>>><^<v>^<vv>>v>>>^v><>^v><<<<v>>v<v<v>vvv>^<><<>^><",
  "^>><>^v<><^vvv<^^<><v<<<<<><^v<<<><<<^^<v<^^^><^>>^<v^><<<^>>^v<v^v<v^",
  ">^>>^v>vv>^<<^v<>><<><<v<<v><>v<^vv<<<>^^v^>^^>>><<^v>>v^v><^^>>^<>vv^",
  "<><^^>^^^<><vvvvv^v<v<<>^v<v>v<<^><<><<><<<^^<<<^<<>><<><^^^>^^<>^>v<>",
  "^^>vv<^v^v<vv>^<><v<^v>^^^>>>^^vvv^>vvv<>>>^<^>>>>>^<<^v>^vvv<>^<><<v>",
  "v^^>>><<^^<>>^v^<v^vv<>v^<<>^<^v^v><^<<<><<^<v><v<>vv>>v><^<vv<>v^<<^",
].join("\n");

test("the large example: part 1 is the documented 10092", () => {
  assert.equal(part1(largeExample), 10092);
});

test("the large example: part 2 leaves every box a valid pair and a positive GPS sum", () => {
  // The puzzle only prints the part 1 answer for this example; part 2's answer
  // is behind the day's second puzzle page, so check the invariants instead of
  // hard-coding a number we cannot cite.
  const { warehouse, moves } = parsePuzzle(largeExample);
  const wide = runWide(widen(warehouse), moves);
  for (const row of wide) {
    const line = row.join("");
    for (let col = 0; col < line.length; col += 1) {
      if (line[col] === "]") assert.equal(line[col - 1], "[", `stray ] at ${line}`);
      if (line[col] === "[") assert.equal(line[col + 1], "]", `stray [ at ${line}`);
    }
  }
  assert.equal(wide.flat().filter((cell) => cell === "@").length, 1);
  assert.ok(gpsWide(wide) > 0);
});

test("a wide box cannot be pushed into a wall", () => {
  const { warehouse } = parsePuzzle("#####\n#@O##\n#####\n\n>>");
  const widened = widen(warehouse);
  assert.equal(widened[1].join(""), "##@.[]####");
  runWide(widened, ">>");
  // The first move steps into the gap; the second is stopped by the wall.
  assert.equal(widened[1].join(""), "##.@[]####");
});

test("a wide box can be pushed forward into empty space", () => {
  const { warehouse } = parsePuzzle("######\n#@O..#\n######\n\n>>");
  const widened = widen(warehouse);
  assert.equal(widened[1].join(""), "##@.[]....##");
  runWide(widened, ">>");
  // Step into the gap, then push the box one tile right.
  assert.equal(widened[1].join(""), "##..@[]...##");
});

test("the robot moves through an empty widened warehouse", () => {
  const { warehouse, moves } = parsePuzzle("####\n#@.#\n####\n\n>>v");
  const widened = widen(warehouse);
  assert.equal(widened[1].join(""), "##@...##");
  runWide(widened, moves);
  assert.equal(widened[1].join(""), "##..@.##");
});

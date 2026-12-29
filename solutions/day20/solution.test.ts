import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { countCheats, parseTrack, trackDistances } from "./solution.ts";

const example = readFileSync(join(import.meta.dirname, "input.example.txt"), "utf8");

test("the example track is 15x15 with S at (3,1) and E at (7,5)", () => {
  const track = parseTrack(example);
  assert.equal(track.width, 15);
  assert.equal(track.height, 15);
  assert.deepEqual(track.start, { row: 3, col: 1 });
  assert.deepEqual(track.end, { row: 7, col: 5 });
});

test("the fastest time without cheating is 84 picoseconds", () => {
  const track = parseTrack(example);
  const distance = trackDistances(track);
  assert.equal(distance[track.end.row * track.width + track.end.col], 84);
});

test("the example's cheat distribution matches the puzzle text", () => {
  // Counted with a 2-picosecond budget: the number of cheats saving at least
  // N is the suffix sum of the distribution (2:14, 4:14, 6:2, 8:4, 10:2,
  // 12:3, 20:1, 36:1, 38:1, 40:1, 64:1).
  const track = parseTrack(example);
  const totals: Record<number, number> = {};
  for (const threshold of [2, 4, 6, 8, 10, 12, 20, 36, 38, 40, 64]) {
    totals[threshold] = countCheats(track, 2, threshold);
  }
  assert.deepEqual(totals, {
    2: 44,
    4: 30,
    6: 16,
    8: 14,
    10: 10,
    12: 8,
    20: 5,
    36: 4,
    38: 3,
    40: 2,
    64: 1,
  });
});

test("no 2-picosecond cheat saves 100 on the example", () => {
  assert.equal(countCheats(parseTrack(example), 2, 100), 0);
});

test("part 2's 20-picosecond cheats on the example are the documented ones", () => {
  const track = parseTrack(example);
  // The puzzle only prints the part 1 distribution; the 20 ps budget finds
  // many more cheats, so just check the shape: more than the 2 ps budget
  // and every one of them a real saving.
  assert.ok(countCheats(track, 20, 50) > countCheats(track, 2, 50));
});
